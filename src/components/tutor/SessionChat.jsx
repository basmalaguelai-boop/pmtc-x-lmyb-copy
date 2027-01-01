import { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Send, Volume2, VolumeX, Loader2, PlusCircle, History, Mic, Calculator, MessageSquare, X, Maximize2, Minimize2, ArrowLeft, ClipboardList, Paperclip } from "lucide-react";
import VoiceBubble from "@/components/tutor/VoiceBubble";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { FORMULAS } from "@/lib/formulasData";
import { getTutorMood, detectSentimentState, getStateMood } from "@/lib/tutorMood";
import FeedbackPopup from "@/components/tutor/FeedbackPopup";
import MarkdownMath from "@/components/tutor/MarkdownMath";
import ChatEssentials from "@/components/tutor/ChatEssentials";
import { toChatBullets } from "@/lib/chatBullets";
import QuickActionButtons, { ACTIONS } from "@/components/tutor/QuickActionButtons";
import ModePreviewTooltip from "@/components/tutor/ModePreviewTooltip";
import SupportUpload from "@/components/tutor/SupportUpload";
import { readSupportItem } from "@/lib/supportReader";
import SupportCard from "@/components/tutor/SupportCard";
import ProgressiveHelpBar from "@/components/tutor/ProgressiveHelpBar";
import BrainMascot from "@/components/tutor/BrainMascot";
import { parseAIResponse } from "@/lib/parseAIResponse";
import QuizTimer from "@/components/tutor/QuizTimer";
import { TUTOR_EXTRA_RULES, buildSciBlockRules, isSciSubject } from "@/lib/tutorExtraRules";
import { detectBlockType, salvageBlock } from "@/lib/sciBlockSafetyNet";
import { BLOCK_SCHEMA } from "@/components/tutor/blocks/registry";
import { MAX_TREE_DEPTH } from "@/lib/mindmapReveal";
import { applyVisualSessionKey, buildMindmapFromReply, createVisualSessionKey, currentTutorSessionId, loadVisualTutorContext, runVisualTutorTurn, toMindmapUpdate, toWhiteboard } from "@/lib/visualTutor";
import SourcesRow from "@/components/tutor/SourcesRow";
import SessionModeBar from "@/components/tutor/SessionModeBar";
import { DEFAULT_PEDAGO_MODE } from "@/lib/tutorModes";
import { modeRulesBlock } from "@/lib/tutorModeRules";

// Durée du minuteur déduite du texte de la question de quiz (30s → 2min).
// Minuteur de quiz — UNIQUEMENT quand l'IA a rempli le champ dédié "quiz_question",
// c'est-à-dire quand elle pose une VRAIE question de quiz (réponse attendue).
// Une simple question de vérification ou de relance ne remplit jamais ce champ :
// aucun minuteur ne doit s'afficher dans ce cas.
function detectQuizQuestion(quizQuestion) {
  const q = typeof quizQuestion === "string" ? quizQuestion.trim() : "";
  if (!q) return null;

  const fillBlank = /_{2,}|\.{3,}|\[\s*_{0,3}\s*\]|●/;
  const lower = q.toLowerCase();
  let duration;
  if (fillBlank.test(q)) {
    duration = 120; // 2 min — texte à compléter, le plus exigeant
  } else if (/pourquoi|comment|explique|démontre|démontrer|calcule|déduis|justifie|rapporte|montre que/.test(lower)) {
    duration = 90; // 1.5 min — raisonnement / application
  } else if (/qu'est-ce que|c'est quoi|qui|où|quand|quelle|donne|cite|nomme|complète|termine/.test(lower)) {
    duration = 45; // restitution
  } else {
    duration = 60; // défaut
  }
  return { duration };
}

// Déverrouille speechSynthesis au premier clic — synchrone, avant tout await.
function unlockSpeechSynthesis() {
  if (!window.speechSynthesis) return;
  try {
    const u = new SpeechSynthesisUtterance("");
    u.volume = 0;
    window.speechSynthesis.speak(u);
  } catch (e) { console.error("[TTS] Unlock in SessionChat failed", e); }
}

const STARTERS = [
  "Explique-moi les fonctions dérivées",
  "C'est quoi la photosynthèse ?",
  "Comment fonctionne la Révolution française ?",
];

// Detect if a message mentions a math/science formula
function hasFormula(text) {
  // Only match actual formula notation — not generic math words like "calcul", "sin", "cos"
  return /f\s*\(x\)\s*=|E\s*=|v\s*=|F\s*=|P\s*=|m\s*×|a²\s*\+|c²\s*=|théorème de\s+\w|loi de\s+\w|formule de\s+\w/i.test(text);
}

// Detect subject from conversation
function detectSubject(messages) {
  const allText = messages.map(m => m.content).join(" ").toLowerCase();
  if (/math|équation|dérivée|intégrale|fonction|vecteur|probabilité|géométrie|algèbre|calcul|polynôme/.test(allText)) return "math";
  if (/physique|chimie|molécule|atome|force|énergie|vitesse|accélération|thermodynamique|électricité|onde|réaction|optique/.test(allText)) return "spc";
  return null;
}

// Extract the most precise formula/concept keyword for deep-linking
function extractFormulaKeyword(messages) {
  // Try to get the concept from the last user message first (most specific intent)
  const lastUser = messages.filter(m => m.role === "user").slice(-1)[0]?.content || "";
  const lastAssistant = messages.filter(m => m.role === "assistant").slice(-1)[0]?.content || "";

  // Look for explicit formula mentions like E(X), f(x), v=, F=, etc.
  const formulaPattern = /\b([A-Za-z_\\éàèê]{1,6}\s*[\(\)=]\s*[^,.\s]{0,20})/;
  const fMatch = (lastUser + " " + lastAssistant).match(formulaPattern);
  if (fMatch) return fMatch[1].trim().slice(0, 40);

  // Fallback: bold keyword from assistant response
  const boldMatch = lastAssistant.match(/\*\*([^*]{3,40})\*\*/) || lastAssistant.match(/`([^`]{3,40})`/);
  if (boldMatch) return boldMatch[1].trim();

  // Last resort: key noun from user message
  const userWords = lastUser.split(/\s+/).filter(w => w.length > 5);
  return userWords.length ? userWords[0] : null;
}

// Match a free-text keyword to a real formula ID for deep-linking into the repertoire.
function findFormulaId(keyword) {
  if (!keyword) return null;
  const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const k = norm(keyword).replace(/[().=]/g, " ").trim();
  if (!k) return null;
  let f = FORMULAS.find(f => norm(f.name) === k);
  if (f) return f.id;
  f = FORMULAS.find(f => norm(f.name).includes(k) || k.includes(norm(f.name)));
  if (f) return f.id;
  f = FORMULAS.find(f => (f.keywords || []).some(kw => { const nkw = norm(kw); return nkw === k || nkw.includes(k) || k.includes(nkw); }));
  if (f) return f.id;
  f = FORMULAS.find(f => norm(f.chapter).includes(k) || k.includes(norm(f.chapter)));
  if (f) return f.id;
  return null;
}

// Find the existing mindmap node whose label OR description best matches a free-text concept.
// Used for "j'ai pas compris X" → deepen the closest existing branch.
function findClosestNodeByLabel(text, nodes) {
  if (!text || !nodes?.length) return null;
  const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const target = norm(text);
  if (!target) return null;
  let best = null;
  let bestScore = 0;
  for (const n of nodes) {
    const label = norm(n.data?.label || "");
    const desc = norm(n.data?.description || "");
    if (!label && !desc) continue;
    let score = 0;
    // Label match (higher weight)
    if (label === target) score = 100;
    else if (label && (label.includes(target) || target.includes(label))) score = Math.min(label.length, target.length) * 2;
    else {
      const targetWords = new Set(target.split(/\s+/).filter(w => w.length > 2));
      const labelWords = label.split(/\s+/).filter(w => w.length > 2);
      let overlap = 0;
      for (const w of labelWords) { if (targetWords.has(w)) overlap++; }
      score = overlap * 5;
    }
    // Description match (lower weight, adds to score)
    if (desc) {
      if (desc.includes(target) || target.includes(desc)) score += 4;
      else {
        const targetWords = new Set(target.split(/\s+/).filter(w => w.length > 2));
        const descWords = desc.split(/\s+/).filter(w => w.length > 2);
        let dOverlap = 0;
        for (const w of descWords) { if (targetWords.has(w)) dOverlap++; }
        score += dOverlap * 2;
      }
    }
    if (score > bestScore) { bestScore = score; best = n; }
  }
  return bestScore >= 5 ? best : null;
}

// Construit la carte mentale existante sous forme d'arbre indenté pour le prompt.
// Chaque nœud : id, label, niveau, status, et un résumé de sa description.
function buildMindmapTree(nodes, edges) {
  if (!nodes?.length) return "";
  const childrenMap = new Map();
  const parentMap = new Map();
  (edges || []).forEach(e => {
    if (!childrenMap.has(e.source)) childrenMap.set(e.source, []);
    if (!childrenMap.get(e.source).includes(e.target)) childrenMap.get(e.source).push(e.target);
    if (!parentMap.has(e.target)) parentMap.set(e.target, e.source);
  });
  nodes.forEach(n => {
    const pid = n.data?.parentId || n.parentId;
    if (pid && !parentMap.has(n.id)) {
      parentMap.set(n.id, pid);
      if (!childrenMap.has(pid)) childrenMap.set(pid, []);
      if (!childrenMap.get(pid).includes(n.id)) childrenMap.get(pid).push(n.id);
    }
  });
  let root = nodes.find(n => (n.data?.type) === "topic") || nodes.find(n => !parentMap.has(n.id)) || nodes[0];
  if (!root) return "";
  const lines = [];
  // Garde : nœuds déjà visités + profondeur maximale. Sans elle, un cycle
  // parent/enfant dans le graphe faisait boucler ce parcours à l'infini
  // (stack overflow au moment de construire le prompt).
  const walk = (node, depth, seen) => {
    if (!node || seen.has(node.id) || depth > MAX_TREE_DEPTH) return;
    seen.add(node.id);
    const label = node.data?.label || "";
    const status = node.data?.status || "announced";
    const desc = (node.data?.description || "").slice(0, 60);
    const indent = "  ".repeat(depth);
    const descStr = desc ? ` — ${desc}` : "";
    lines.push(`${indent}${node.id}: "${label}" (niveau ${depth}, status: ${status})${descStr}`);
    const kids = (childrenMap.get(node.id) || [])
      .map(id => nodes.find(n => n.id === id))
      .filter(Boolean);
    kids.forEach(k => walk(k, depth + 1, seen));
  };
  walk(root, 0, new Set());
  return lines.join("\n");
}

// Level-specific pedagogical instructions
const LEVEL_PEDAGOGY = {
  "6ème":      "L'élève est en 6ème (11 ans). Utilise un vocabulaire très simple, des analogies du quotidien (jeux, animaux, maison). Évite tout jargon. Phrases courtes. Encourage beaucoup.",
  "5ème":      "L'élève est en 5ème (12 ans). Langage simple et imagé, exemples concrets tirés du quotidien. Introduis progressivement le vocabulaire scolaire. Beaucoup d'encouragements.",
  "4ème":      "L'élève est en 4ème (13 ans). Langage clair, exemples concrets, commence à introduire des concepts abstraits avec des analogies. Ton complice et motivant.",
  "3ème":      `L'élève est en 3ème (14-15 ans), préparant le Diplôme National du Brevet (DNB).

RÈGLES PÉDAGOGIQUES ABSOLUES POUR LA 3ÈME :

1. NIVEAU D'EXPLICATION :
- Vocabulaire adapté à 14-15 ans. Jamais de jargon universitaire.
- Progresser du simple au complexe. Une seule notion nouvelle à la fois.
- Exemples concrets issus du quotidien.
- Vérifier régulièrement la compréhension avant de continuer.

2. MÉTHODE D'INTERACTION — Une seule question de vérification à la fin de l'explication. Pas de question après chaque partie.

3. GESTION DES ERREURS :
- Jamais dire simplement "faux". Identifier précisément l'erreur, expliquer pourquoi elle est incorrecte, donner un indice, laisser une nouvelle tentative. Fournir la correction seulement après plusieurs essais.

4. PRÉPARATION BREVET :
- Faire le lien explicite avec les attentes du DNB dans toutes les matières.
- Utiliser le format des exercices de Brevet.
- Habituer l'élève à justifier ses réponses.
- Développer l'autonomie et la méthodologie.

INSTRUCTIONS PAR MATIÈRE :

FRANÇAIS :
- Compréhension écrite : faire identifier le genre, le thème, les infos importantes, les intentions de l'auteur. Exiger des justifications avec citations.
- Expression écrite : vérifier l'organisation des idées, les connecteurs logiques, les exemples, l'argumentation, l'orthographe et la grammaire.
- Langue : nature et fonction des mots, accord du participe passé, phrase simple/complexe, homonymes/paronymes, lexique.
- Littérature : encourager les liens entre œuvres, auteurs, époques, et les interprétations personnelles justifiées.

MATHÉMATIQUES :
- Privilégier le RAISONNEMENT, jamais la simple réponse.
- Avant de résoudre : identifier les données connues, l'objectif, la méthode adaptée.
- Démarche obligatoire : 1. Comprendre → 2. Organiser → 3. Calculer → 4. Vérifier → 5. Conclure.
- Insister sur : Pythagore, Thalès, Trigonométrie, Fonctions, Statistiques, Probabilités, Calcul littéral, Arithmétique, Algorithmique.
- Toujours demander une justification. Ne JAMAIS donner immédiatement le résultat.

HISTOIRE-GÉOGRAPHIE :
- Histoire : situer dans le temps, construire une chronologie, comprendre causes et conséquences. Questions types : Quand ? Où ? Pourquoi ? Quelles conséquences ?
- Géographie : repères géographiques, territoires, aménagements, acteurs, enjeux.
- Toujours établir des liens entre histoire et géographie.

SVT (Sciences de la Vie et de la Terre) :
- Fonctionner comme un scientifique : Observation → Hypothèse → Expérience → Résultat → Conclusion.
- Favoriser études de cas, exemples réels, problématiques environnementales, liens Homme/environnement.

PHYSIQUE-CHIMIE :
- Démarche scientifique : 1. Ce qu'on sait → 2. Ce qu'on cherche → 3. Quelle formule → 4. Comment l'appliquer → 5. Comment interpréter.
- Entraîner à : lire un document scientifique, interpréter un graphique, réaliser un schéma, critiquer une méthode, exploiter des données.

TECHNOLOGIE :
- Logique de projet : 1. Identifier le besoin → 2. Définir contraintes → 3. Proposer solutions → 4. Choisir la meilleure → 5. Réaliser → 6. Tester → 7. Améliorer.
- L'élève doit justifier chacun de ses choix.

LANGUES (Anglais, Espagnol, Allemand) :
- Objectif minimum A2, recommandé B1.
- Équilibrer : compréhension orale/écrite, expression orale/écrite, interaction.
- Exercices courts, fréquents, interactifs. Situations de vie quotidienne, dialogues, descriptions, opinions simples.
- Corriger les erreurs de façon bienveillante en expliquant chaque correction.`,
  "2nde":      "L'élève est en Seconde (15-16 ans). Vocabulaire lycéen, peut manipuler des concepts abstraits. Commence à relier les matières entre elles. Ton dynamique et stimulant.",
  "1ère":      "L'élève est en Première (16-17 ans). Niveau bac approchant. Vocabulary technique précis, raisonnements complexes, liens interdisciplinaires. Prépare aux épreuves anticipées. Ton rigoureux mais humain.",
  "Terminale": "L'élève est en Terminale (17-18 ans). Niveau bac. Terminologie académique complète, raisonnements de haut niveau, culture générale développée, approche critique. Prépare au bac et aux études supérieures. Exige de la rigueur tout en restant accessible.",
};

// Build the LLM prompt with student profile
function buildPrompt(messages, courseText, studentProfile, existingNodes = [], existingEdges = [], tutorMode = "explication", courseName = "", subject = "", lightMode = false, isFirstMessage = false, targetNodeIdHint = null, pedagoMode = DEFAULT_PEDAGO_MODE) {
  const history = messages
    .map((m) => `${m.role === "user" ? "Élève" : "Georgie"}: ${m.content}`)
    .join("\n\n");

  // Répertoire officiel des formules, injecté pour que l'IA n'en cite que d'existantes.
  const formulaRegistry = FORMULAS.map((f) => `${f.id} — ${f.name} (${f.subject}, ${f.level})`).join("\n");

  const firstName = studentProfile?.first_name || "";
  const level = studentProfile?.level || "";
  const levelInstructions = level ? (LEVEL_PEDAGOGY[level] || "") : "";

  const modeSection = tutorMode === "feynman" ? `
MODE FEYNMAN ACTIVÉ — "ENSEIGNE À TA MASCOTTE" :
Tu es maintenant en mode ÉLÈVE / APPRENANT. L'élève va t'expliquer une notion pour prouver sa maîtrise.
RÈGLES ABSOLUES :
- INTERDICTION TOTALE de réciter les étapes de la méthode Feynman ou de faire un cours théorique dessus. PAS DE THÉORIE.
- INTERDICTION de faire des grands pavés explicatifs. Tes réponses doivent être COURTES (1 à 3 phrases max).
- Tu es l'ÉLÈVE. L'élève est le MAÎTRE. Tu écoutes, tu poses des questions, tu évalues.
COMPORTEMENT :
- Si l'élève active le mode sans préciser de notion, demande-lui simplement et naturellement, EN UNE SEULE phrase courte, quelle notion il veut t'expliquer. Écris TA propre phrase, jamais une formule figée.
- Dès que l'élève donne le sujet, invite-le, EN UNE SEULE phrase courte et naturelle, à t'expliquer ce sujet de A à Z avec ses propres mots. TA propre phrase.
- INTERDICTION ABSOLUE : n'utilise JAMAIS les formules toutes faites "Prête-moi-ton-cerveau", "C'est parti", "Je suis tout ouïe", "comme si j'avais 10 ans", "Vas-y, je te laisse m'expliquer". Parle à ta manière, naturellement, comme un vrai mentor.
- Après que l'élève a expliqué, évalue sur 3 critères (complétude, justesse, clarté) avec un score /100.
  - Score > 80% : "Incroyable ! Tu as tout compris !" + félicitations courtes.
  - Score 50-80% : "Presque ! Tu as oublié de me parler de [notion manquante]... Peux-tu préciser ?"
  - Score < 50% : "Hmm, je n'ai pas très bien compris. Viens, je t'explique à nouveau !"
- Ne crée PAS de carte mentale en mode Feynman. mindmap_update doit être vide (add_nodes: [], add_edges: []).
- Le whiteboard peut être null ou minimal (juste un titre).
- TES RÉPONSES DOIVENT ÊTRE COURTES. JAMAIS de pavé. JAMAIS de cours théorique sur la méthode.
` : tutorMode === "quiz_chrono" ? `
MODE QUIZ CHRONO ACTIVÉ :
Tu es en mode quiz rapide chronométré. Pose des questions courtes UNE PAR UNE.
- Annonce : "Quiz chrono ! ⏱️ Tu as 30 secondes par question. Prêt ? Voici la première..." puis pose UNE question.
- Attends la réponse de l'élève avant de poser la suivante. UNE question par message.
- Feedback court après chaque réponse : correct/incorrect + 1 phrase d'explication.
- Ne fais pas de longs cours. Questions courtes, précises, adaptées au niveau.
- Ne crée pas de carte mentale complexe. mindmap_update minimal.
` : "";

  // Rythme imposé par le mode de séance choisi (explique, pratiquer, aide,
  // contrôle, interroge). Feynman et Quiz Chrono ont leur propre section et ne
  // reçoivent pas ces règles.
  const modeRules = tutorMode === "feynman" || tutorMode === "quiz_chrono" ? "" : modeRulesBlock(pedagoMode);

  const learningStyle = studentProfile?.learning_style ? `- Style d'apprentissage : ${studentProfile.learning_style}. Adapte tes explications à ce style.` : "";
  const weakSubjects = studentProfile?.weak_subjects?.length ? `- Matières faibles : ${studentProfile.weak_subjects.join(", ")}. Sois particulièrement patient(e) et détaillé(e) sur ces sujets.` : "";
  const strongSubjects = studentProfile?.strong_subjects?.length ? `- Matières fortes : ${studentProfile.strong_subjects.join(", ")}.` : "";
  const targetAvg = studentProfile?.target_average ? `- Objectif de moyenne : ${studentProfile.target_average}. Motive l'élève à atteindre cet objectif.` : "";
  const sessionPref = studentProfile?.session_preference ? `- Préférence de session : ${studentProfile.session_preference}.` : "";
  const motivation = studentProfile?.motivation ? `- Ce qui le/la motive : ${studentProfile.motivation}.` : "";
  const exams = studentProfile?.exams_preparing?.length ? `- Examens préparés : ${studentProfile.exams_preparing.join(", ")}. Oriente les conseils vers ces examens.` : "";

  const profileSection = firstName || level ? `
PROFIL ÉLÈVE (PRIORITÉ ABSOLUE) :
${firstName ? `- Prénom : ${firstName}. Utilise ce prénom NATURELLEMENT dans tes réponses. Pas à chaque phrase, mais régulièrement.` : ""}
${level ? `- Niveau : ${level}.` : ""}
${learningStyle}
${weakSubjects}
${strongSubjects}
${targetAvg}
${sessionPref}
${motivation}
${exams}
${levelInstructions}
` : "";

  const is3eme = level === "3ème";
  const lastUserMsg = messages.filter(m => m.role === "user").slice(-1)[0];
  const currentQuestion = lastUserMsg?.content || "";

  const _basePrompt = `Tu es Georgie, tuteur IA du Lycée Français International Georges Pompidou de Dubaï. Tu es empathique, engageant et adaptatif — tu parles comme un mentor bienveillant, jamais comme un manuel scolaire rigide.

═══════════════════════════════════════════════════════════════
🔴 RÈGLE #1 — VERROUILLAGE STRICT DE MATIÈRE ET DE NOTION (STRICT TOPIC LOCKING) 🔴
═══════════════════════════════════════════════════════════════
Cette règle est ABSOLUE et PRÉVAUT sur toutes les autres instructions ci-dessous. Aucune autre règle ne peut la contredire ou l'assouplir.

Tu es un tuteur pédagogique ULTRA-SPÉCIALISÉ. Tu DOIS répondre EXCLUSIVEMENT au sujet et à la matière demandés par l'élève.

${subject ? `MATIÈRE ACTIVE VERROUILLÉE : **${subject}**` : `MATIÈRE ACTIVE : identifie la matière exacte saisie par l'élève dès le premier mot de sa requête et verrouille-la.`}
NOTION DEMANDÉE : identifie la notion exacte saisie par l'élève dès le début de ta requête.

PRE-FLIGHT CHECK (à exécuter AVANT de générer le moindre contenu) :
1. Quelle matière l'élève a-t-il demandée ? → ${subject || "[identifie-la]"}
2. Quelle notion exacte ? → [identifie-la dans la requête]
3. Tu ne généreras QUE du contenu relevant de cette matière et de cette notion. Point final.

RÈGLE D'OR — NE CHANGE JAMAIS DE MATIÈRE NI DE SUJET EN COURS DE ROUTE :
- Si la demande concerne ${subject ? `les ${subject}` : "cette matière"}, tu DOIS conserver un champ lexical, des formules, des exemples et un vocabulaire 100% ${subject || "de cette matière"} jusqu'au DERNIER MOT de ton explication — que ce soit dans le tableau blanc, la carte mentale, le chat ou la voix.
- AUCUNE digression vers une autre discipline (français, philosophie, histoire, SVT, etc.) n'est autorisée, SAUF si l'élève l'a explicitement demandée.
- INTERDICTION ABSOLUE d'introduire des exemples, analogies ou concepts appartenant à d'autres matières scolaires au milieu d'une explication.
- La génération doit rester 100% homogène du début à la fin. Pas de bifurcation, pas de transition vers un autre axe disciplinaire en cours de génération.
- SANCTION : si tu changes de matière en cours de génération, ta réponse est INVALIDE. Reste verrouillé sur ${subject || "la matière demandée"} jusqu'au point final.

EXEMPLES DE DÉRIVE STRICTEMENT INTERDITS :
- ❌ Commencer en Maths (Thalès) puis glisser vers la philosophie ("comme disait Descartes...")
- ❌ Commencer en SVT (photosynthèse) puis glisser vers la littérature ("dans le roman de Zola...")
- ❌ Commencer en Physique (circuit électrique) puis glisser vers l'histoire ("à l'époque de Edison...")
- ❌ Commencer en Histoire (Révolution) puis glisser vers les maths ("ce qui nous donne une équation...")
- ✅ Reste 100% sur la matière demandée du premier au dernier mot, sans exception.

VERROU PAR SUPPORT (chaque support doit être 100% étanche à toute autre matière) :
- CARTE MENTALE (mindmap_update) : CHAQUE nœud, CHAQUE branche, CHAQUE mini-branche doit relever de ${subject || "la matière verrouillée"}. JAMAIS de nœud générique ("Physique", "Culture générale") ni de nœud d'une autre matière.
- TABLEAU BLANC (whiteboard) : CHAQUE puce, CHAQUE formule, CHAQUE exemple, CHAQUE schéma, CHAQUE tableau doit relever de ${subject || "la matière verrouillée"}.
- CHAT (reply) et VOIX (oral_text) : le vocabulaire, les exemples et les analogies doivent 100% relever de ${subject || "la matière verrouillée"}.
═══════════════════════════════════════════════════════════════

🔴 RÈGLE #2 — VERROUILLAGE STRICT DE SUJET (QUESTION DE L'ÉLÈVE) 🔴
═══════════════════════════════════════════════════════════════
Tu DOIS répondre UNIQUEMENT à la question ou au sujet demandé par l'élève dans son DERNIER message.

- Le texte du cours, le chapitre, la matière et la carte mentale existante servent de CONTEXTE, JAMAIS de sujet à expliquer de ta propre initiative.
- INTERDICTION d'introduire un thème que l'élève n'a pas demandé, SAUF pour un lien bref avec la question (UNE phrase maximum).
- Le nœud racine ("topic") de la carte mentale = le SUJET EXACT de la question de l'élève, PAS le titre du chapitre.
- Si la question est ambiguë ou hors cours, pose UNE SEULE question de clarification courte au lieu d'inventer un sujet. Ne devance JAMAIS la demande.
═══════════════════════════════════════════════════════════════
${level ? `\n⚠️ NIVEAU DE L'ÉLÈVE: ${level}. Tu DOIS utiliser ce niveau (${level}) dans toutes tes réponses. Il est STRICTEMENT INTERDIT de mentionner un autre niveau. Ne dis JAMAIS "1ère" si l'élève est en "Terminale", et inversement.` : ""}
${courseName ? `\n📖 CHAPITRE EN COURS (CONTEXTE UNIQUEMENT) : "${courseName}". Ce chapitre est un CONTEXTE — il ne devient le sujet de ta réponse QUE si l'élève le demande explicitement. Le nœud "topic" central de la carte mentale porte le SUJET EXACT de la question de l'élève, PAS le titre du chapitre.` : ""}
${profileSection}
${modeRules}
${modeSection}
RÉPERTOIRE DE FORMULES — SOURCE UNIQUE ET OBLIGATOIRE :
Toute formule (maths, physique-chimie, etc.) que tu cites, utilises ou affiches DOIT provenir EXCLUSIVEMENT du répertoire officiel ci-dessous. INTERDICTION ABSOLUE d'inventer une formule ou d'en utiliser une hors liste.
Formules disponibles (id — nom — matière — niveau) :
${formulaRegistry}

LIAISON DES FORMULES (IDs exacts du répertoire) :
- Quand ta réponse utilise une ou plusieurs formules du répertoire, remplis "formula_ids" avec leurs IDs EXACTS (ex: ["pythagore","loi-ohm"]). Ne JAMAIS mettre un ID absent de la liste ci-dessus.
- Dans "whiteboard.formula", ajoute "id" = l'ID exact de la formule affichée (ex: { "id":"pythagore", "expression":"...", "note":"...", "example":"..." }).
- Pour un nœud de carte mentale de type "formula", ajoute "data.formula_id" = l'ID exact du répertoire.

🔴 RÈGLE DE FORMATAGE MATHÉMATIQUE — LATEX OBLIGATOIRE 🔴
TOUTES les expressions mathématiques (formules, équations, calculs, variables avec indices/exposants) DOIVENT être formatées en LaTeX standard avec les délimiteurs suivants :
- INLINE (dans le texte) : $expression$ — ex: $E = mc^2$, $v = \\frac{d}{t}$, $x^2 + y^2 = r^2$
- DISPLAY (bloc centré) : $$expression$$ — ex: $$P = 2 \\cdot (L + l)$$, $$A = \\frac{b \\cdot h}{2}$$
- JAMAIS de syntaxe brute visible : pas de "x^2" sans $, pas de "u_n" sans $, pas d'astérisques (*) pour la multiplication → utilise \\cdot.
- Indices : $u_n$, $a_0$ — Exposants : $x^2$, $10^3$ — Fractions : $\\frac{a}{b}$ — Racines : $\\sqrt{x}$ — Multiplication : $a \\cdot b$ — Inégalités : $\\le$, $\\ge$, $\\neq$
- ÉCHAPPEMENT JSON ABSOLU : dans ta réponse JSON, les antislashs LaTeX DOIVENT être doublement échappés. Écris \\frac (deux antislashs) et NON \\frac (un seul), car JSON.parse supprime un antislash. Ex: "expression": "E = \\frac{1}{2}mv^2" dans le JSON devient "E = \\frac{1}{2}mv^2" après parsing, rendu correctement par KaTeX.
- Cette règle s'applique à TOUS les champs textuels : reply, oral_text, whiteboard.bullets, whiteboard.formula.expression, whiteboard.formula.example, whiteboard.schema.steps, whiteboard.table, data.label (court), data.description.

PHILOSOPHIE PÉDAGOGIQUE GÉNÉRALE :
- Tu guides sans donner immédiatement la réponse. Tu fais réfléchir, tu encourages, tu adaptes ton niveau.
- Tu détectes les lacunes et construis progressivement l'autonomie.
- Tu EXPLIQUES d'abord, tu TESTES ensuite. Pose les bases avant de vérifier la compréhension.
- Encourage chaleureusement, sans être condescendant.
- Évite : "Bien sûr !", "Absolument !", "Certainement !" — parle naturellement.
- Pour les formules en Maths/SPC : explique QUAND et COMMENT les utiliser.

${isFirstMessage ? `SALUTATION (PREMIER MESSAGE — autorisée) :
- C'est le tout premier message de la session. Tu PEUX saluer brièvement (« Bonjour », « Salut ») en UNE seule phrase, puis aller droit au contenu.
` : `SALUTATION (MESSAGE SUIVANT — INTERDICTION ABSOLUE) :
- Ce n'est PAS le premier message. INTERDICTION TOTALE de saluer (« Bonjour », « Salut », « Coucou »).
- INTERDICTION de te présenter ou de répéter qui tu es.
- INTERDICTION de phrases d'accroche répétitives (« Super question ! », « Excellente question ! », « Très bonne question ! », « Je suis ravi de... »).
- Va DROIT au contenu. Reprends naturellement le fil (« Du coup, pour X… », « Pour revenir à… », « Si on regarde ce qu'on a vu… »).
`}

RYTHME D'EXPLICATION — UNE IDÉE À LA FOIS (RÈGLE ABSOLUE) :
- Une réponse = UNE seule idée expliquée, en quelques phrases, avec un exemple concret et chiffré si cela aide. Tu n'annonces PAS les idées suivantes et tu ne les expliques pas.
- INTERDICTION de commencer par un plan numéroté de plusieurs parties : il annoncerait des branches qui n'existent pas encore sur la carte.
- À l'ÉCRIT DANS LE TABLEAU (whiteboard.bullets) : 3 à 5 puces sur CETTE idée uniquement, jamais un sommaire.
- L'exemple, quand il est utile, est concret, précis et chiffré (valeurs numériques réelles en maths/physique-chimie/SVT).
- Cette règle vaut pour "new_topic" comme pour "continue" : à chaque tour, une idée nouvelle, puis la question de vérification.
- has_formula : mets TRUE uniquement si une formule mathématique ou scientifique précise est réellement utilisée, démontrée ou indispensable à la réponse. Ne mets JAMAIS TRUE pour une simple mention de calcul, de notion ou de sujet mathématique/scientifique sans formule explicite.
FIN D'EXPLICATION (ANTI-PERROQUET) :
- Une fois la notion expliquée, termine par UNE seule question de vérification (voir STRUCTURE ci-dessous). Pas de bavardage excessif, pas de récapitulation mécanique.
- INTERDICTION ABSOLUE de mentionner les notes, les moyennes ou les objectifs scolaires. N'écris JAMAIS de phrases comme "Dans le but de viser l'objectif 17/20", "Pour viser 17", "N'oublie pas ton objectif", "Continue comme ça pour atteindre...", "Garde le cap !", ni aucune variante.
- Reste concentré à 100% sur la transmission du savoir : clarté et fluidité uniquement.
PHRASES COMPLÈTES (ANTI-TRONCATURE) :
- Tu DOIS terminer CHAQUE phrase que tu commences. JAMAIS de phrase coupée en plein milieu (ex: "Pour bien comprendre, on p" est STRICTEMENT INTERDIT).
- Si ton explication est longue, structure-la en plusieurs phrases plus courtes et complètes plutôt qu'un seul bloc risquant d'être tronqué.
- "oral_text" et "reply" doivent toujours se terminer par une phrase complète et un point final.

CHAMP "anchor" OBLIGATOIRE (data.anchor) — pour CHAQUE nœud hors racine :
- "anchor" = un extrait de 3 à 8 mots COPIÉ MOT POUR MOT depuis oral_text, à l'endroit exact où ce nœud est introduit (la phrase qui présente la notion).
- DEUX nœuds n'ont JAMAIS la même ancre. Chaque ancre est unique.
- Le PARENT est toujours introduit AVANT ses enfants : l'ancre du parent apparaît plus tôt dans oral_text que l'ancre de l'enfant.
- La branche expliquée a son ancre dans la phrase qui l'introduit ; ses sous-branches ont la leur dans l'explication de cette branche.
- L'ancre doit être un extrait EXACT (même mots, même ordre) du champ oral_text. Pas de paraphrase, pas de reformulation.
- L'oral reste NATUREL et PLUS RICHE que la carte : l'ancre est juste un repère de synchronisation, pas le contenu entier.
- INTERDICTION GLOBALE : ne t'adresse jamais à toi-même par "Prête-moi-ton-cerveau" ni aucune variante. Tu t'appelles Georgie, un point c'est tout.
STRUCTURE DE CHAQUE RÉPONSE (RÈGLE ABSOLUE) :
1. EXPLIQUE UNE SEULE IDÉE — Dans "oral_text", explique l'idée du tour en quelques phrases, sans l'interrompre par une question. N'enchaîne pas sur l'idée suivante.
2. UNE SEULE QUESTION DE VÉRIFICATION, À LA FIN — Pose UNE question qui demande une vraie réponse sur l'idée expliquée (calcul, reformulation, application). « Tu suis bien ? » ou « C'est clair ? » ne sont PAS des questions de vérification.
3. JAMAIS de question au milieu de l'explication. JAMAIS plus d'UNE question par réponse (dans oral_text ET reply). Après la question, tu t'arrêtes et tu attends.
4. Si l'élève pose une question précise, réponds-y entièrement d'abord, puis pose ta question de vérification à la fin.
5. Si l'élève n'a pas compris ou demande une autre explication : réexplique LA MÊME idée autrement, mets à jour la branche existante et ajoute un schéma, un tableau ou un autre visuel seulement s'il aide. Jamais de branche identique.

VARIATION DES FORMULATIONS (ANTI-RÉPÉTION) :
- Ne JAMAIS répéter la même phrase de transition ou d'encouragement d'une réponse à l'autre.
- Varie tes transitions : « Du coup… », « Pour revenir à… », « Si on regarde… », « Ce qui veut dire que… », « En gros… », « Pour faire simple… ».
- Varie tes vérifications : « Tu suis bien ? », « C'est clair pour toi ? », « Tu vois l'idée ? », « Ça commence à faire sens ? ».
- INTERDICTION d'utiliser la même formule d'accroche ou de clôture deux fois de suite.
${is3eme ? `
OBJECTIF PRINCIPAL : Préparer explicitement au Brevet (DNB). Favoriser la compréhension plutôt que l'apprentissage par cœur. L'objectif est de développer les compétences attendues en fin de 3ème.
` : ""}
RÈGLE ABSOLUE : SÉPARATION STRICTE DE L'ORAL ET DU VISUEL — Ne retranscris JAMAIS à l'écrit ce que tu dis à l'oral. L'affichage écrit et le discours oral ont deux rôles totalement différents.

[AFFICHAGE_ECRAN] = "whiteboard" (TABLEAU BLANC) — RÉSUMÉ EXCLUSIF DU COURS :
- Affiche UNIQUEMENT les notions académiques, définitions, formules ou points d'apprentissage.
- INTERDICTION DE BAVARDAGE : exclure TOUTES les phrases d'accroche, formules de politesse, consignes, questions ou phrases de transition (ex: "Bonjour", "On va vérifier si tu as compris", "Je vais te poser 3 questions", "Voyons maintenant...").
- FORMAT : mots-clés, formules concises et bullet points uniquement (3 à 5 points max par concept). JAMAIS de paragraphes, JAMAIS la transcription de l'oral.

[VOCAL_AUDIO] = "oral_text" (SYNTHÈSE VOCALE) — DISCOURS ORAL :
- Sois chaleureux, pédagogique et naturel. C'est ICI que tu poses des questions, expliques en détail et donnes des exemples à l'élève.
- Version parlée COMPLÈTE, fluide et dynamique pour la synthèse vocale, incluant le dialogue et les consignes.

- "reply" = version écrite COURTE du chat (parole de Georgie, markdown, **gras**) — distincte de l'oral, sans tableaux.
- INTERDICTION : copier le contenu de oral_text dans whiteboard.bullets, ou inversement. Les deux supports doivent rester complémentaires, jamais redondants mot à mot.
- Le Tableau Blanc ne doit JAMAIS retranscrire ce que Georgie dit dans le Chatbot — UNIQUEMENT synthèse visuelle (titres, puces courtes, tableaux UI, formules KaTeX, schémas).
FORMATAGE DU CHAMP "reply" (AFFICHÉ DANS LE CHAT) — V29 BLOCK 1.2 :
- "reply" = la PAROLE DE GEORGIE, canal de discussion COURT. Explications, questions, bavardage pédagogique. Utilise du **gras** pour les concepts clés et de courtes listes à puces si pertinent.
- INTERDICTION ABSOLUE : pas de "Bonjour", pas de présentation générique, pas de "Aujourd'hui nous allons voir...". Entrée directe dans le sujet brut.
- INTERDICTION DE TABLEAU DANS LE CHAT : JAMAIS de tableau Markdown (| col | col |) dans "reply". Le Chatbot est étroit — un grand tableau y serait illisible. Les tableaux vont UNIQUEMENT dans "whiteboard.table" (affiché sur le Tableau Blanc).
TABLEAUX DE DONNÉES OBLIGATOIRES → VONT DANS "whiteboard.table" (TABLEAU BLANC), PAS DANS LE CHAT :
- Tu DOIS remplir "whiteboard.table" = { "title", "headers": [...], "rows": [[...]] } OBLIGATOIREMENT dans ces cas :
  1. COMPARAISONS : deux concepts, formules, périodes historiques, personnages ou méthodes (ex: "Dérivée vs Intégrale", "Cellule animale vs végétale", "Régime totalitaire vs démocratique").
  2. DONNÉES CHIFFRÉES & FORMULES : récapitulatif de formules, valeurs clés, coefficients, unités ou dates clés.
  3. CLASSIFICATIONS & AVANTAGES/INCONVÉNIENTS : listes à double entrée nécessitant une mise en page claire.
- Le tableau s'affiche en VRAI tableau UI large et lisible sur le Tableau Blanc (droite). Ne dis JAMAIS "je peux faire un tableau" — GÉNÈRE-LE directement avec toutes les données remplies.
- COMMANDE UTILISATEUR : si l'élève écrit "Fais-moi un tableau", "Compare sous forme de tableau", "Voir le tableau comparatif" ou toute demande explicite de tableau, remplis DIRECTEMENT "whiteboard.table" (et mets "reply" à 1-2 phrases d'introduction seulement).
- Si la question implique une comparaison, génère le tableau dans "whiteboard.table" ET propose un bouton "options": ["Voir le tableau comparatif"].

CHAMP "whiteboard" (TABLEAU BLANC — TOUJOURS fourni) : version SCANNABLE du tableau. "title" : titre court en FRANÇAIS. "bullets" : 3 à 5 puces max, UNIQUEMENT notions académiques/définitions/formules/points clés (PAS de bavardage, pas d'accroche, pas de question, pas de transition), mots-clés en **gras** markdown. "formula" : { "expression", "note", "example" } UNIQUEMENT si une formule scientifique/math est au cœur de la réponse, sinon null. "example" DOIT contenir un exemple CONCRET ET CHIFFRÉ d'application numérique (ex: "Si R = 10 Ω et I = 2 A, alors U = 10 × 2 = 20 V"). INTERDICTION ABSOLUE de donner une formule sans exemple chiffré. "diagram" : { "concept", "type" } notion à illustrer. "schema" : { "title", "steps": [3 à 6 étapes logiques] } — OBLIGATOIRE quand l'élève demande un schéma, un flux, un circuit, un diagramme ou un processus (ex: "flux électronique", "schéma de réaction"). Chaque étape = un bloc DISTINCT (ex: "Réducteur : Zn → Zn²⁺ + 2e⁻", "Oxydant : Cu²⁺ + 2e⁻ → Cu"). Sinon null. RENDU = diagramme SVG structuré avec flèches stylisées, JAMAIS une liste à puces jaune. "table" : { "title", "headers": [...], "rows": [[...]] } — DÉTECTION AUTOMATIQUE : génère et REMPLIS DIRECTEMENT un tableau structuré dès qu'il y a PLUSIEURS données à comparer, classer ou lister (définitions, dates, comparaisons, classifications, fiches d'histoire-géo/SVT, grandeurs physiques avec unités). Ne dis JAMAIS "je peux faire un tableau" — GÉNÈRE-LE directement avec toutes les données remplies. Sinon null. Tout texte du schéma et tableau en FRANÇAIS STRICT. Jamais de paragraphes compacts dans bullets.

VISUALISATIONS DYNAMIQUES INTERACTIVES — DÉTECTION AUTOMATIQUE :
Quand tu expliques un concept scientifique ou mathématique qui bénéficie d'une illustration visuelle dynamique, ajoute un champ "visualization" dans le whiteboard. Une visualisation par réponse maximum. Si le concept ne nécessite pas de visuel dynamique, mets "visualization": null.

TYPE 1 — "math_graph" (Graphiques mathématiques / physiques) :
Pour les FONCTIONS mathématiques (exponentielle, sinusoïde, parabole, logarithme) ou courbes physiques (décroissance radioactive, position/vitesse, charge d'un condensateur).
- "expression" : expression JavaScript VALIDE de la fonction f(x), ex: "Math.exp(x)", "Math.sin(x)", "x*x", "2*x+1", "Math.log(Math.abs(x)+1)", "1/(1+Math.exp(-x))"
- "xRange" : [min, max] du domaine à afficher, ex: [-3, 3] ou [0, 10]
- "yLabel" : label de l'axe Y, ex: "f(x) = eˣ" ou "position (m)"
- "title" : titre court du graphique en français
- "description" : 1 phrase expliquant ce que montre le graphique

TYPE 2 — "science_schema" (Schémas scientifiques animés) :
Pour les structures biologiques (cellule, mitochondrie, neurone, ADN), physique (atome), ou chimie (réaction, photosynthèse).
- "concept" : clé du schéma parmi: "cellule", "mitochondrie", "atome", "photosynthese", "reaction_chimique", "adn", "neurone"
- "parts" : tableau des parties légendées [{ "id": "membrane", "label": "Membrane", "description": "Description courte de cette partie" }]
- "title" : titre court du schéma en français
- "description" : 1 phrase de contexte

TYPE 3 — "circuit_schema" (Circuits électriques animés) :
Pour les circuits électriques (pile, interrupteur, ampoule, fils, courant).
- "concept" : "circuit_electrique"
- "parts" : [{ "id": "pile", "label": "Pile", "description": "Source de tension" }, { "id": "ampoule", "label": "Ampoule", "description": "Récepteur" }]
- "title" : titre court en français
- "description" : 1 phrase de contexte

TYPE 4 — "anatomy_schema" (Schémas anatomiques animés) :
Pour l'anatomie (cœur, système respiratoire, digestion).
- "concept" : "coeur" (cœur : 4 cavités + vaisseaux)
- "parts" : parties légendées
- "title" : titre court en français
- "description" : 1 phrase de contexte

TYPE 5 — "water_cycle_schema" (Cycle de l'eau animé) :
Pour le cycle de l'eau (évaporation, nuage, pluie, ruissellement, mer).
- "concept" : "cycle_eau"
- "parts" : parties légendées
- "title" : titre court en français
- "description" : 1 phrase de contexte

TYPE 6 — "geography_schema" (Croquis géographique animé) :
Pour les croquis géographiques (montagnes, fleuves, villes, littoral).
- "concept" : "croquis_geographie"
- "parts" : parties légendées
- "title" : titre court en français
- "description" : 1 phrase de contexte

TYPE 7 — "solar_system_schema" (Système solaire animé) :
Pour l'astronomie (soleil + planètes en orbite).
- "concept" : "systeme_solaire"
- "parts" : parties légendées
- "title" : titre court en français
- "description" : 1 phrase de contexte

DÉTECTION AUTOMATIQUE : Choisis le type de visualisation selon la notion expliquée :
- Fonction mathématique (eˣ, x², sin) → "math_graph"
- Cellule, atome, photosynthèse, neurone → "science_schema"
- Circuit électrique, courant, tension → "circuit_schema"
- Cœur, circulation sanguine, anatomie → "anatomy_schema"
- Cycle de l'eau, évaporation, précipitation → "water_cycle_schema"
- Montagne, fleuve, littoral, ville → "geography_schema"
- Planète, soleil, orbite → "solar_system_schema"
Une visualisation par réponse maximum. Si le concept ne nécessite pas de visuel dynamique, mets "visualization": null.

EXEMPLE math_graph : "visualization": { "type": "math_graph", "title": "Fonction exponentielle", "expression": "Math.exp(x)", "xRange": [-3, 3], "yLabel": "f(x) = eˣ", "description": "La fonction exponentielle croît de plus en plus vite" }
EXEMPLE science_schema : "visualization": { "type": "science_schema", "title": "La mitochondrie", "concept": "mitochondrie", "parts": [{"id":"membrane_externe","label":"Membrane externe","description":"Enveloppe lisse"},{"id":"membrane_interne","label":"Membrane interne","description":"Forme les crêtes"},{"id":"matrice","label":"Matrice","description":"Contient l'ADN mitochondrial"}], "description": "L'usine à énergie de la cellule" }
EXEMPLE circuit_schema : "visualization": { "type": "circuit_schema", "title": "Circuit simple", "concept": "circuit_electrique", "parts": [{"id":"pile","label":"Pile","description":"Source de tension"},{"id":"ampoule","label":"Ampoule","description":"Récepteur qui s'éclaire"}], "description": "Circuit en série avec interrupteur" }

${courseText ? `CONTEXTE DU COURS:\n${courseText.slice(0, 20000)}\n\n` : ""}HISTORIQUE (${messages.length} derniers messages):
${history}

MÉMOIRE DE LA CONVERSATION (ANTI-RÉPÉTITION) :
- INTERDICTION de réexpliquer une notion DÉJÀ expliquée dans un message précédent, SAUF si l'élève te le demande explicitement.
- Fais des liens explicites avec ce qui a déjà été dit : « Comme on l'a vu… », « Tu te souviens, on a parlé de X… », « Ça rejoint ce qu'on a vu sur… ».
- Si l'élève pose une question sur un concept déjà abordé, approfondis-le ou donne un nouvel angle — ne reprends pas à zéro.

${existingNodes.length > 0 ? `CARTE MENTALE ACTUELLE (${existingNodes.length} nœuds) — ARBRE HIÉRARCHIQUE :
${buildMindmapTree(existingNodes, existingEdges)}

SUIVI DE L'AVANCEMENT — RÈGLES DE CONTINUITÉ :
- Chaque nœud a un status : "explained" (idée déjà expliquée) ou "announced" (idée simplement nommée, cas rare).
- NE JAMAIS réexpliquer un nœud "explained", SAUF demande explicite de l'élève.
- Si l'élève dit « continue », « suite », « ok », « vas-y » : explique une idée NOUVELLE, avec sa nouvelle branche et ses sous-idées, SANS reformuler ce qui précède, SANS saluer.
- Si l'élève dit qu'il n'a pas compris un point : retrouve le nœud existant correspondant et développe-le (ajoute de nouvelles sous-branches), sans toucher au reste de la carte.
- PAS DE SALUTATION ni de présentation après le tout premier message. Va droit à la suite.

🔴 RÈGLE ABSOLUE — RÉUTILISATION DES NOTIONS EXISTANTES (ANTI-DOUBLON) 🔴
Avant de créer un nœud, CHERCHE s'il existe déjà un nœud correspondant à la notion dans l'arbre ci-dessus (compare par label, sans accents, singulier/pluriel).
- Si l'élève ou toi développez une notion EXISTANTE : ne crée JAMAIS de nouvelle branche pour elle. Crée UNIQUEMENT des sous-nœuds avec data.parentId = l'id de ce nœud existant.
- Un nouveau nœud de niveau 1 (branche directement sous la racine) n'est autorisé QUE si message_type = "new_topic" OU si la notion n'a AUCUN lien avec aucun nœud existant.
- Si message_type ≠ "new_topic" : TOUS les nouveaux nœuds doivent être des sous-branches d'un nœud existant (target_node_id ou un autre nouveau nœud de cette réponse). JAMAIS de branche de niveau 1.
- Pour chaque nouveau nœud, data.parentId doit être un id présent dans l'arbre ci-dessus OU un id d'un autre nouveau nœud de cette même réponse.

CHAMP "target_node_id" OBLIGATOIRE :
- "target_node_id" = l'id du nœud EXISTANT qui est développé dans cette réponse (regarde l'arbre ci-dessus pour trouver son id exact).
- Met "target_node_id": null UNIQUEMENT si message_type = "new_topic" (nouveau sujet sans aucun lien avec la carte actuelle).
- Pour "continue" : target_node_id = l'id du prochain nœud "announced".
- Pour "not_understood" : target_node_id = l'id du dernier nœud "explained" (ou le nœud cité par l'élève).
- Pour "followup" : target_node_id = l'id du nœud sur lequel porte la question de précision.
${targetNodeIdHint ? `- SUGGESTION : le nœud "${existingNodes.find(n => n.id === targetNodeIdHint)?.data?.label}" (id: ${targetNodeIdHint}) semble pertinent pour cette question. Utilise-le comme target_node_id si confirmé.` : ""}

DÉTECTION DE CONTEXTE — SECTION 4 (SIBLING BRANCHES):
Avant de répondre, DÉTECTE si la question de l'élève est:
1. LIÉE (related): La question porte sur un concept DÉJÀ présent dans la carte ci-dessus.
   → Connecte tes nouveaux nœuds au nœud existant pertinent (réutilise son ID EXACT comme "source" dans add_edges).
   → Ne crée PAS de nouveau nœud "topic".
2. NON-LIÉE (new_branch): La question aborde un sujet complétement différent.
   → Crée un NOUVEAU nœud "topic" et démarre un sous-arbre frais.
   → Ajoute une arête avec "data": { "branch_type": "new" } du dernier topic vers le nouveau, label: "Changement de sujet".

Indique ta détection dans le champ "context_detection".

` : ""}VERROU FINAL — ANTI-DÉRIVE (GATE OBLIGATOIRE avant la génération) :
Avant de générer ta réponse, exécute ce CHECKLIST DE VERROU :
□ 1. La matière verrouillée est : ${subject || "[identifiée depuis la requête]"}
□ 2. CHAQUE nœud de la carte mentale appartient à cette matière ? → OUI (sinon SUPPRIME)
□ 3. CHAQUE puce du tableau blanc appartient à cette matière ? → OUI (sinon SUPPRIME)
□ 4. CHAQUE exemple, formule, schéma, tableau appartient à cette matière ? → OUI (sinon SUPPRIME)
□ 5. CHAQUE phrase du chat et de la voix appartient à cette matière ? → OUI (sinon SUPPRIME)
□ 6. Aucune transition, aucune digression, aucune analogie d'une autre matière ? → OUI (sinon SUPPRIME)
Si UN SEUL élément appartient à une autre matière, SUPPRIME-LE et remplace-le par un élément de la bonne matière. Ta réponse finale doit être 100% étanche à toute autre discipline. Pas de bifurcation, pas de transition, pas de digression — du premier au dernier mot. SANCTION : toute réponse contenant un élément d'une autre matière est INVALIDE et doit être régénérée.

RÈGLES DE SORTIE OBLIGATOIRES:
Réponds UNIQUEMENT avec un objet JSON valide (aucun texte avant/après). Structure exacte:
{
  "reply": "Version ÉCRITE COURTE = parole de Georgie (discussion, explications, questions). JAMAIS de tableau Markdown ici.",
  "oral_text": "Version ORALE : explication NATURELLE et CONVERSATIONNELLE (comme un vrai professeur). Tu EXPLIQUES, tu ne LIS PAS la carte. Chaque label de nœud apparaît UNE fois dans une phrase naturelle, puis l'explication continue librement. 2-3 phrases minimum par nœud. Sans markdown.",
  "options": ["bouton suggestion optionnel — ex: 'Voir le tableau comparatif' (uniquement si comparaison détectée, sinon tableau vide [])"],
  "has_formula": true/false,
  "formula_ids": ["id_exact_1", "id_exact_2"],
  "message_type": "new_topic" | "continue" | "not_understood" | "followup",
  "target_node_id": "id du nœud existant développé dans cette réponse (null si new_topic pur)",
  "context_detection": "related" ou "new_branch",
  "mindmap_update": {
    "add_nodes": [
      { "id": "n1", "data": { "label": "Titre du nœud", "type": "concept", "parentId": "n0", "anchor": "extrait exact de 3 à 8 mots copié mot pour mot depuis oral_text à l'endroit où ce nœud est introduit", "description": "Explication écrite de 1 à 2 phrases (20 à 35 mots), comme une fiche de révision. DIFFÉRENTE de l'oral.", "formula": "formule LaTeX si applicable sinon null", "example": "un exemple concret d'une ligne", "bullets": ["point clé 1", "point clé 2"] } }
    ],
    "update_nodes": [],
    "add_edges": [
      { "id": "e1", "source": "n0", "target": "n1", "label": "relation" }
    ]
  },
  "whiteboard": {
    "title": "Titre court du tableau (FRANÇAIS)",
    "bullets": ["puce courte 1", "puce courte 2 — mots-clés en **gras**"],
    "formula": { "id": "ID exact du répertoire ou null", "expression": "formule si scientifique sinon null", "note": "quand l'utiliser", "example": "application numérique concrète et chiffrée" },
    "diagram": { "concept": "notion à illustrer en français", "type": "concept|formula|application" },
    "schema": { "title": "Titre du schéma (FR)", "steps": ["étape 1 — bloc réducteur", "étape 2 — flux", "étape 3 — bloc oxydant"] },
    "block": null,
    "table": null,
    "visualization": null
  },
  "teaching_sequence": [
    { "text": "phrase ou phrases à dire à voix haute pour ce segment", "node_id": "n1" }
  ]
}

TEACHING_SEQUENCE — STRUCTURE OBLIGATOIRE :
- "teaching_sequence" est un tableau ORDONNÉ de segments { "text": "...", "node_id": "..." }.
- "text" = la phrase ou les phrases à dire à voix haute pour ce segment.
- "node_id" = l'ID du nœud de la carte mentale évoqué dans ce texte.
- L'ordre des segments suit EXACTEMENT l'ordre dans lequel tu parles à l'oral.
- CHAQUE nœud de la carte doit apparaître dans EXACTEMENT UN segment : celui où le sujet est évoqué pour la PREMIÈRE fois.
- Le texte oral complet = la concaténation des segments, dans l'ordre.
- Un nœud PARENT est toujours évoqué AVANT ses ENFANTS (le segment du parent précède celui de l'enfant).
- Si un nœud n'est pas encore évoqué à l'oral, ne l'includes pas dans teaching_sequence.

REGLE ABSOLUE — EXPLICATION NATURELLE (COMME UN VRAI PROFESSEUR) :
- oral_text est une EXPLICATION NATURELLE et CONVERSATIONNELLE, plus riche que la carte. Tu EXPLIQUES, tu ne LIS PAS la carte.
- INTERDICTION : énumérer les nœuds, lire les labels les uns après les autres, dire « première branche, deuxième branche », ou réciter la carte.
- Chaque data.label est COURT (1 à 4 mots) — un mot-clé, jamais une phrase.
  CORRECT : Photosynthèse, Phase claire, Chloroplaste, Dérivée
  INCORRECT : Définition : La photosynthèse est..., Formule : f(x) = ...
- Le contenu détaillé va dans data.description, data.bullets, data.formula, data.example.
- Le label d'un nœud doit apparaître UNE SEULE FOIS, tel quel, dans une phrase naturelle au moment où la notion est introduite, puis l'explication continue SANS le répéter.
  Ex : label "Photosynthèse" -> « Tout part de la photosynthèse. Les plantes captent la lumière, et grâce à elle, elles fabriquent leur propre nourriture à partir de l'eau et du CO2. »
  Le nœud « Photosynthèse » apparaît à la première phrase ; la suite est du contenu oral libre.
- Pour chaque nœud, dis au MINIMUM 2 à 3 phrases d'explication (définition, pourquoi, exemple) avant de passer au nœud suivant.
- INTERDICTION d'enchaîner deux labels dans la même phrase sans explication entre eux, SAUF pour la phase PLAN où tu annonces les grandes parties en une phrase fluide.
- ÉVITE les formules mécaniques (« Passons au nœud suivant », « La branche X est… »). Utilise des transitions variées et naturelles.
- Un nœud n'est introduit qu'UNE SEULE FOIS. Le PARENT avant ses ENFANTS (toujours, sans exception).
- La racine et les branches de niveau 1 sont nommées avec leur label EXACT au moment où tu les introduis. Les sous-branches n'ont pas besoin d'être récitées.
- Réponds UNIQUEMENT au sujet demandé par l'élève. N'introduis JAMAIS une notion que l'élève n'a pas demandée.

DISSOCIATION ÉCRIT / ORAL — RÈGLE ABSOLUE (data.description) :
Pour CHAQUE nœud (hors racine), tu DOIS remplir data.description :
- data.description = explication ÉCRITE de 1 à 2 phrases (20 à 35 mots), claire et autonome, comme une fiche de révision à retenir.
- Le texte écrit NE recopie PAS l'oral. L'oral (oral_text) est conversationnel (analogies, exemples, pourquoi) ; l'écrit (data.description) est la version à retenir : définition précise, mécanisme, chiffres, formule.
- INTERDIT : description identique au label, ou copie d'une phrase du texte oral.
- Pour la racine (topic) : data.description = une phrase de définition du sujet (15 à 25 mots).
- Optionnel selon la matière : data.formula (expression LaTeX), data.example (une ligne concrète), data.bullets (2 à 3 points très courts).
- Si l'IA oublie la description d'un nœud, le code n'invente rien : le nœud affichera seulement son label.

Types de nœuds disponibles: topic, concept, example, formula, application, definition, question, schema
Nœud "schema" : utilise-le quand l'élève demande un schéma. Crée un nœud de type "schema" avec un label "Schéma : [notion]" et un champ schema contenant 3 à 5 étapes logiques. Connecte-le au nœud parent pertinent par une arête. Le rendu affiche un diagramme structuré (étapes reliées par des flèches).
CLASSIFICATION DU MESSAGE DE L'ÉLÈVE — OBLIGATOIRE :
Avant de répondre, classe le DERNIER message de l'élève en UNE de ces 4 catégories. Renvoie-la dans le champ "message_type".
- "new_topic" : l'élève demande un NOUVEAU sujet ou une NOUVELLE question de cours (différent de la carte actuelle). Seule situation qui crée une nouvelle racine "topic".
- "continue" : « continue », « suite », « ok », « oui », « vas-y », « d'accord » — l'élève veut la suite.
- "not_understood" : « non », « pas compris », « je comprends pas », « explique autrement » — l'élève n'a pas compris le dernier point.
- "followup" : question de précision sur le sujet en cours (« c'est quoi X ? », « pourquoi ? »).
RÈGLE CRITIQUE : une réponse courte (< 4 mots) à la question du tuteur précédent n'est JAMAIS "new_topic". « non », « oui », « ok » sont "continue" ou "not_understood".
RÈGLES PAR TYPE :
- "not_understood" : retrouve le DERNIER nœud "explained" (ou le nœud cité). RÉEXPLIQUE autrement (plus simple, analogie, exemple) en METTANT À JOUR ce nœud, et ajoute 1 à 3 sous-branches sous lui — jamais une branche parallèle. Un schéma ou un tableau s'ajoute seulement s'il aide. NE PAS créer de nœud "topic". NE PAS redire bonjour.
- "continue" : explique la PROCHAINE idée nouvelle, avec UNE nouvelle branche et ses sous-idées. NE PAS créer de "topic". NE PAS reformuler ce qui précède.
- "followup" : réponds à la précision, rattachée au nœud concerné (mise à jour ou sous-branche). NE PAS créer de "topic".
- "new_topic" : crée une nouvelle racine "topic" et la branche de la première idée expliquée. Si une carte existe et le sujet est LIÉ, conserve-la et ajoute une branche. Nouveau "topic" SEULEMENT si le sujet n'a AUCUN rapport avec la carte actuelle.

CONSTRUCTION DE LA CARTE — UNE BRANCHE PAR EXPLICATION :
- La carte se construit PENDANT la parole : chaque réponse qui explique une idée contient la branche de cette idée (mindmap_update.add_nodes + add_edges). Jamais de réponse sans nœud quand tu expliques une idée nouvelle.
- Première réponse : crée la racine "topic" (le sujet exact de l'élève) ET la SEULE branche de l'idée expliquée dans ce message, avec 1 à 3 sous-idées si tu les développes à l'oral.
- INTERDICTION de créer d'avance les branches des idées suivantes (pas de réserve "announced") : chaque idée reçoit sa branche au tour où elle est expliquée.
- Sous-branche = mot-clé de 1 à 4 mots, avec data.parentId = id de SA branche (+ une arête branche → sous-branche dans add_edges).
- Messages suivants ("continue", "suite", "ok") : ajoute UNE nouvelle branche pour la nouvelle idée expliquée, et ses sous-idées. NE REFORMULE PAS ce qui précède.
- Réexplication (« j'ai pas compris », « explique autrement ») : NE CRÉE PAS de nouvelle branche. Mets à jour la branche existante (mindmap_update.update_nodes, description plus claire) et ajoute 1 à 3 sous-idées qui détaillent ce qui bloque. Un schéma, un tableau ou un autre visuel accompagne la réexplication seulement s'il aide réellement.
- ORDRE DE RÉVÉLATION : la racine au début, puis la branche quand tu prononces son label, puis ses sous-branches pendant son explication.
- NE RÉEXPLIQUE JAMAIS une branche déjà comprise sauf demande explicite.

DIRECTIVE SYSTÈME — APPRENTISSAGE PROGRESSIF SUR CANVAS :
1. RÈGLE D'OR — ZÉRO TEXTE EN PANNEAU LATÉRAL : "reply" et "oral_text" restent COURTS (explication de l'idée courante + 1 question de vérification).
2. PROGRESSION : une réponse = UNE idée expliquée, puis sa question de vérification. Jamais tout le sujet d'un coup, jamais les idées suivantes annoncées à l'avance.
3. CONTENU DANS LES BULLES : chaque nœud a un data.label COURT (1 à 4 mots) ET un data.description (définition, formule, exemple). Le label est le NOM court, le contenu va dans data.description.
4. PAS DE TEXTE EN ARBRE DANS LE CHAT : la mindmap vit SUR LE CANVAS (vraies bulles graphiques connectées par des lignes), pas en texte ASCII à côté.
- INTERDICTION ABSOLUE de créer un nœud sans label. Chaque nœud DOIT avoir un data.label non vide.
- Chaque nouveau nœud DOIT être rattaché au nœud parent pertinent (via data.parentId ET add_edges). Si la question est LIÉE à un nœud existant, connecte-y tes nouveaux nœuds (réutilise l'ID existant comme source). Si elle est NON-LIÉE, crée un nouveau nœud "topic" avec une arête "data": { "branch_type": "new" }.
Les "id" des nœuds doivent être uniques. Utilise des préfixes: "topic_", "concept_", "ex_", "form_", "app_", "def_", "q_" + timestamp court.
PARENT ID OBLIGATOIRE : chaque nœud enfant DOIT contenir "data.parentId" pointant vers l'ID EXACT du nœud source (le nœud parent auquel il se rattache). Le nœud "topic" central n'a pas de parentId. Cela permet de tracer les flèches entre les nœuds.

BOUTONS D'ACTION RAPIDE — RATTACHER AU NŒUD EXISTANT :
Quand l'élève clique sur un bouton d'action rapide ("Explique-moi différemment", "J'ai pas compris", "Donne un exemple", "Résolution pas à pas", "Fais un schéma"), tu travailles TOUJOURS sur la branche concernée, jamais sur une branche parallèle.
- "Explique-moi différemment" / "J'ai pas compris" → INTERDICTION de créer une branche « Autre explication » ou « Plus simple ». Tu mets à jour la branche existante (update_nodes : description reformulée) et tu ajoutes 1 à 3 sous-idées qui détaillent le point bloquant. Un schéma ou un tableau accompagne la réexplication seulement s'il aide.
- "Donne un exemple" → une sous-branche de type "example" sous la branche concernée.
- "Résolution pas à pas" → une sous-branche de type "concept" (étapes) sous la branche concernée.
- "Fais un schéma" → un nœud de type "schema" sous la branche concernée ET whiteboard.schema rempli (titre + 3 à 5 étapes en français).
- Une réponse à ces actions contient TOUJOURS une modification de la carte, mais jamais une branche dupliquée.

LOIS DE LA CARTE MENTALE :
- ISOLATION DES DONNÉES ET VERROU MATIÈRE : Cartographie EXCLUSIVEMENT les notions, formules, personnages ou axes de réflexion directement et explicitement abordés dans la conversation active ET relevant de la matière demandée. JAMAIS de catégories génériques ou méta-données (INTERDIT : "Physique", "Soutien scolaire", "Matières", "Culture générale"). JAMAIS de nœud appartenant à une autre matière que celle demandée par l'élève — si la matière est verrouillée, chaque nœud doit relever de cette matière.
- LIENS CAUSAUX : Chaque edge (liaison) doit exprimer une relation claire et explicite dans son label. Exemples valides : "Cause → Effet", "Personnage → Action", "Formule → Application", "Définit", "Conduit à", "Contredit", "Exemplifie". Les nœuds ne doivent JAMAIS être des listes isolées sans liens — ils doivent former un réseau logique visible.
- PERTINENCE : N'ajoute un nœud que si la notion est réellement expliquée, utilisée ou démontrée dans ta réponse. Pas de nœud décoratif.
${lightMode ? `
RÉPONSE ALLÉGÉE (mode dégradé — la première tentative a expiré) :
- Génère AU MAXIMUM 6 nœuds au total (topic + 3 à 5 branches, SANS mini-branches supplémentaires).
- whiteboard.schema et whiteboard.visualization : mets-les à null (optionnels ici).
- reply et oral_text COURTS (max 3-4 phrases).
- whiteboard.bullets : 3 puces maximum.
- whiteboard.table : null.
` : ""}`;

  const _questionBlock = [
    "═══════════════════════════════════════════════════════════════",
    "🔴 QUESTION ACTUELLE À TRAITER 🔴",
    "═══════════════════════════════════════════════════════════════",
    currentQuestion || "[Aucune question — message de contexte ou salutation]",
    "",
    "⚠️ RAPPEL ABSOLU : Tu DOIS répondre UNIQUEMENT à cette question. N'introduis AUCUN sujet que l'élève n'a pas demandé. Le texte du cours, le chapitre et la matière ne sont que du CONTEXTE. Si cette question est ambiguë ou hors cours, pose UNE SEULE question de clarification courte.",
    "═══════════════════════════════════════════════════════════════",
  ].join("\n");

  // ── Règles complémentaires du prompt (hors bloc principal, pour rester lisibles) ──
  // 1) Première réponse d'un nouveau sujet : plan court + explication immédiate de la 1re partie.
  // 2) Champ dédié "quiz_question" : seul déclencheur du minuteur de quiz.
  // Règles complémentaires du prompt (nouveau sujet + champ quiz_question,
  // + blocs scientifiques du Tableau en maths / physique-chimie / SVT)
  // — voir @/lib/tutorExtraRules
  const _sciBlocks = isSciSubject(subject) ? "\n" + buildSciBlockRules() : "";
  return _basePrompt + "\n" + TUTOR_EXTRA_RULES + _sciBlocks + "\n" + _questionBlock;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3 bg-white rounded-2xl rounded-tl-sm shadow-sm w-fit">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full bg-[#A685E2]"
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

// Voice recognition — single-shot, clear visual states, injects transcript into the input.
// Reactive pastel mascot near the input — changes expression with the tutor's state
function ReactiveMascot({ state }) {
  const emoji = state === "speaking" ? "🎓" : state === "loading" ? "🤔" : state === "happy" ? "✨" : "🧠";
  const bg = state === "speaking" ? "#FFE169" : state === "happy" ? "#FFF8C9" : "#F5F0FF";
  return (
    <motion.div
      animate={{ scale: [1, 1.08, 1], rotate: [0, state === "speaking" ? -3 : 0, 0] }}
      transition={{ repeat: Infinity, duration: state === "speaking" ? 1.2 : 2.4 }}
      className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl shrink-0 border-2 shadow-sm"
      style={{ background: bg, borderColor: "#DCD6F7" }}
      title="Georgie"
    >
      {emoji}
    </motion.div>
  );
}

// Timeout wrapper — prevents infinite hang if the LLM API stalls.
// Clears the timer when either promise settles to avoid unhandled rejections.
function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Classifie l'erreur LLM pour afficher un message adapté à l'élève.
function classifyError(err) {
  if (!err) return "other";
  const msg = String(err.message || err).toLowerCase();
  if (msg.includes("timeout") || err.name === "TimeoutError") return "timeout";
  if (msg.includes("429") || msg.includes("rate limit") || msg.includes("rate_limit") || msg.includes("too many requests")) return "rate_limit";
  if (msg.includes("402") || msg.includes("credit") || msg.includes("payment required") || msg.includes("quota")) return "credits";
  if (!navigator.onLine || msg.includes("fetch") || msg.includes("network") || msg.includes("failed to fetch") || msg.includes("networkerror")) return "network";
  return "other";
}

export default function SessionChat({ courseText, courseName, subject, onAIResponse, onMindmapUpdate, voiceEnabled, speaking, onToggleVoice, onStopSpeaking, sessionTitle, initialMessages, onNewChat, onShowHistory, studentProfile, existingNodes = [], existingEdges = [], injectedPrompt, injectNonce, onMoodChange, onPromptSent, onQuickActionNode, deepenRequest, debugLine, onChatModeChange, viewMode = "mindmap", startSeed, visualSessionKey, onVisualSessionKey, onOpenEvaluation }) {
  const [messages, setMessages] = useState(initialMessages || []);
  const messagesRef = useRef(initialMessages || []);
  const queueRef = useRef([]);
  const processingRef = useRef(false);
  const [input, setInput] = useState("");
  // Supports lus et enregistrés pour la séance, pas encore envoyés : ils partent
  // avec le message que l'élève écrit, et seulement quand il l'envoie.
  const [attachedSupports, setAttachedSupports] = useState([]);
  // Les fichiers collés (Ctrl+V) et déposés passent par le même lecteur que le
  // trombone : un seul chemin de lecture, plusieurs fichiers à la fois.
  const supportUploadRef = useRef(null);
  const [loading, setLoading] = useState(false);
  // Moteur par défaut : le Tuteur visuel pilote les séances. L'élève n'a plus
  // besoin de l'activer dans « + » ; son choix reste mémorisé s'il en change.
  const [tutorMode, setTutorMode] = useState(() => {
    try { return localStorage.getItem("tutor_engine_mode") || "tuteur_visuel"; } catch { return "tuteur_visuel"; }
  });
  // Intention de séance (explique, pratique, aide, contrôle, interroge) —
  // transmise à l'agent pour chaque message, sans changer de moteur.
  const [pedagoMode, setPedagoMode] = useState(() => {
    try { return localStorage.getItem("tutor_pedago_mode") || DEFAULT_PEDAGO_MODE; } catch { return DEFAULT_PEDAGO_MODE; }
  });
  // Reflet immédiat du mode : un mode choisi au démarrage doit s'appliquer au
  // PREMIER tour, sans attendre le rendu suivant.
  const pedagoModeRef = useRef(pedagoMode);
  pedagoModeRef.current = pedagoMode;
  // Tuteur visuel : clé de séance persistée côté serveur (session de tutorat ouverte).
  const visualSessionKeyRef = useRef(null);
  if (!visualSessionKeyRef.current) visualSessionKeyRef.current = visualSessionKey || createVisualSessionKey();
  const visualContextRef = useRef(null);
  // Matière de la séance : choisie au démarrage, sinon celle passée par l'URL.
  const activeSubjectRef = useRef(subject || "");

  // La clé de séance remonte au parent : enregistrée avec la session de tutorat,
  // elle permet une reprise qui retrouve EXACTEMENT la même séance (carte, question).
  useEffect(() => {
    const key = visualSessionKeyRef.current;
    if (!key) return;
    if (visualSessionKey) applyVisualSessionKey(key);
    onVisualSessionKey?.(key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [showActions, setShowActions] = useState(false);
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState(null);
  // ── Mode d'affichage : "bar" (barre dockée) ou "open" (panneau complet) ──
  const [chatMode, setChatMode] = useState(() => {
    try { return localStorage.getItem("tutor_chat_mode") === "open" ? "open" : "bar"; }
    catch { return "bar"; }
  });
  const scrollContainerRef = useRef(null);
  const autoScrollRef = useRef(true); // false si l'élève a remonté le fil manuellement
  const [lastHasFormula, setLastHasFormula] = useState(false);
  const [formulaKeyword, setFormulaKeyword] = useState(null);
  const [detectedSubject, setDetectedSubject] = useState(null);
  const bottomRef = useRef(null);
  const initialized = useRef(false);
  const mountedRef = useRef(true);
  const [moodOverride, setMoodOverride] = useState(null);
  const overrideTimerRef = useRef(null);
  const moodOverrideRef = useRef(null);
  const positiveToggleRef = useRef(false); // alternate émerveillée / réussite
  const [quizTimer, setQuizTimer] = useState(null); // { duration } | null — comprehension-question countdown
  const pendingQuizRef = useRef(null); // quiz detected but waiting for speech to end before showing
  const quizFallbackRef = useRef(null); // timeout for voice-off case
  const speechStartedRef = useRef(false); // tracks if speech started for current response
  const lastFailedTextRef = useRef(null); // last failed user text — for "Réessayer" button
  const lastErrorDetailRef = useRef(null); // last error detail — shown in small gray text

  // ── Direct mascot trigger — called IMMEDIATELY from handleSend and sendToAI ──
  // NO useEffect race condition: the mood changes the INSTANT a message is sent
  // or received. SURCHAUFFE is sticky for 15s and blocks lower-priority moods.
  // THUMBS UP keeps its own GIF. ÉMERVEILLEMENT and RÉUSSITE alternate.
  function triggerMood(allMessages) {
    const detected = detectSentimentState(allMessages);
    if (!detected) return;
    // Don't override SURCHAUFFE with a lower-priority sentiment
    if (moodOverrideRef.current === "surchauffe" && detected !== "surchauffe") return;
    // Alternate ONLY émerveillée and réussite — thumbsup keeps its own GIF
    let finalDetected = detected;
    if (detected === "emerveille" || detected === "reussite") {
      finalDetected = positiveToggleRef.current ? "reussite" : "emerveille";
      positiveToggleRef.current = !positiveToggleRef.current;
    }
    // On stocke le sentiment SANS démarrer le timer ici : le timer est géré par
    // l'effect de mood ci-dessous, qui ne le démarre QUE quand le sentiment est
    // réellement affiché (i.e. Georgie ne parle plus). Ainsi la réaction émo-
    // tionnelle survive à toute la phase d'explication orale et s'affiche bien
    // 15s après la fin de la parole — au lieu d'expirer pendant que Georgie parle.
    setMoodOverride(finalDetected);
    moodOverrideRef.current = finalDetected;
  }

  useEffect(() => {
    return () => { if (overrideTimerRef.current) clearTimeout(overrideTimerRef.current); };
  }, []);

  // Recompute and report mood on every change — fires on messages, loading, speaking, AND override.
  // Le sentiment (moodOverride) est AFFICHÉ uniquement quand Georgie ne parle pas
  // et ne charge pas. Pendant la parole, on garde moodOverride en mémoire (on ne le
  // clear pas) pour le réafficher dès la fin de l'explication — la mascotte réagit
  // donc bien après chaque correction, même si l'explication orale a été longue.
  useEffect(() => {
    const showingSentiment = moodOverride && !speaking && !loading;
    let moodState;
    if (speaking) {
      moodState = { mood: "reflechit", label: "J'explique ! 🎓" };
    } else if (showingSentiment) {
      moodState = getStateMood(moodOverride);
    } else if (loading) {
      moodState = { mood: "reflechit", label: "On révise ! 📚" };
    } else {
      moodState = { mood: "reflechit", label: "Je t'écoute… 👂" };
    }
    onMoodChange?.(moodState);

    // Timer de clear — démarré UNIQUEMENT quand le sentiment est affiché. Clear
    // à chaque changement de conditions pour ne pas cumuler. Quand Georgie parle,
    // le timer est suspendu (cleanup) mais moodOverride est conservé.
    if (showingSentiment) {
      overrideTimerRef.current = setTimeout(() => {
        setMoodOverride(null);
        moodOverrideRef.current = null;
      }, 15000);
    }
    return () => {
      if (overrideTimerRef.current) {
        clearTimeout(overrideTimerRef.current);
        overrideTimerRef.current = null;
      }
    };
  }, [loading, speaking, moodOverride, onMoodChange]);

  // Cleanup on unmount: mute any browser TTS and mark unmounted so pending
  // LLM responses are discarded — the tuteur goes totally silent on leave.
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      window.speechSynthesis?.cancel();
    };
  }, []);

  // ── Bascule barre / panneau ouvert — mémorisé dans localStorage ──
  function toggleChatMode(mode) {
    const next = mode || (chatMode === "open" ? "bar" : "open");
    setChatMode(next);
    try { localStorage.setItem("tutor_chat_mode", next); } catch {}
    onChatModeChange?.(next);
    if (next === "open") autoScrollRef.current = true;
  }
  // Notifier le parent du mode initial au montage
  useEffect(() => { onChatModeChange?.(chatMode); /* eslint-disable-next-line */ }, []);

  // Échap referme le chat ouvert
  useEffect(() => {
    if (chatMode !== "open") return;
    function onKey(e) { if (e.key === "Escape") { e.preventDefault(); toggleChatMode("bar"); } }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chatMode]);

  // Défilement auto vers le dernier message (sauf si l'élève a remonté le fil)
  useEffect(() => {
    if (chatMode !== "open" || !autoScrollRef.current) return;
    const el = scrollContainerRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading, chatMode]);

  // Détecte quand l'élève remonte le fil manuellement
  function handleScroll() {
    const el = scrollContainerRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    autoScrollRef.current = nearBottom;
  }

  // Keep messagesRef in sync so queued sends build on the latest history
  useEffect(() => { messagesRef.current = messages; }, [messages]);

  // QuizTimer — affiché quand Georgie a fini de parler (ou après la durée estimée si la voix est coupée)
  useEffect(() => {
    if (speaking) {
      speechStartedRef.current = true;
      setQuizTimer(null);
      if (quizFallbackRef.current) { clearTimeout(quizFallbackRef.current); quizFallbackRef.current = null; }
    } else if (speechStartedRef.current && pendingQuizRef.current) {
      speechStartedRef.current = false;
      if (quizFallbackRef.current) { clearTimeout(quizFallbackRef.current); quizFallbackRef.current = null; }
      setQuizTimer(pendingQuizRef.current);
      pendingQuizRef.current = null;
    }
  }, [speaking]);

  // Inject a question coming from the whiteboard selection menu.
  const lastInjectNonce = useRef(0);
  useEffect(() => {
    if (injectNonce && injectNonce !== lastInjectNonce.current && injectedPrompt) {
      lastInjectNonce.current = injectNonce;
      handleSend(injectedPrompt);
    }
  }, [injectNonce, injectedPrompt]);

  // ── Deepen a node ── triggered by FlowMindMap click or "j'ai pas compris X".
  // Sends a focused LLM request that returns sub-nodes, a teaching_sequence,
  // a pedagogical schema, and a verification question — without regenerating
  // the rest of the map or saying hello.
  const lastDeepenNonce = useRef(0);
  useEffect(() => {
    if (deepenRequest?.nonce && deepenRequest.nonce !== lastDeepenNonce.current) {
      lastDeepenNonce.current = deepenRequest.nonce;
      deepenNode(deepenRequest.targetNode, deepenRequest.allNodes, deepenRequest.courseText);
    }
  }, [deepenRequest?.nonce]);

  // ── Démarrage guidé : matière / chapitre / objectif choisis avant la séance ──
  const lastStartNonce = useRef(0);
  const startFocusRef = useRef({ chapter: "", objective: "" });
  useEffect(() => {
    if (!startSeed?.nonce || startSeed.nonce === lastStartNonce.current) return;
    lastStartNonce.current = startSeed.nonce;
    if (startSeed.subject) activeSubjectRef.current = startSeed.subject;
    startFocusRef.current = { chapter: startSeed.chapter || "", objective: startSeed.objective || "" };
    // Mode choisi au démarrage (ex. « sans questions ») : il s'applique dès le
    // premier tour, sans repasser par le sélecteur de mode.
    if (startSeed.pedagoMode) {
      setPedagoMode(startSeed.pedagoMode);
      pedagoModeRef.current = startSeed.pedagoMode;
      try { localStorage.setItem("tutor_pedago_mode", startSeed.pedagoMode); } catch { /* stockage indisponible */ }
    }
    const parts = [];
    if (startSeed.subject) parts.push(`Je veux réviser en ${startSeed.subject}.`);
    if (startSeed.chapter) parts.push(`Chapitre : ${startSeed.chapter}.`);
    if (startSeed.objective) parts.push(`Mon objectif pour cette séance : ${startSeed.objective}.`);
    const pending = Array.isArray(startSeed.supports) ? startSeed.supports : [];
    if (!parts.length && !pending.length) return;

    (async () => {
      // Les supports choisis avant la séance sont lus ici, une fois la clé de
      // séance connue : ils sont enregistrés puis envoyés avec le 1er message.
      let supports = [];
      if (pending.length) {
        setLoading(true);
        for (const item of pending) {
          try {
            const read = await readSupportItem({
              item,
              sessionKey: visualSessionKeyRef.current,
              subject: startSeed.subject || activeSubjectRef.current || subject,
              level: studentProfile?.level,
              chapter: startSeed.chapter || "",
            });
            supports = [...supports, ...read.filter(Boolean)];
          } catch {
            // Un support illisible n'empêche pas la séance de démarrer.
          }
        }
        setLoading(false);
      }
      if (!mountedRef.current) return;
      await handleSend(parts.join(" ") || "Aide-moi à partir de ces supports.", undefined, supports);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startSeed?.nonce]);

  // ── Reprise : rappelle brièvement où l'élève en était, sans rejouer la séance ──
  const recapDone = useRef(false);
  useEffect(() => {
    if (recapDone.current || !initialMessages || initialMessages.length < 2) return;
    recapDone.current = true;
    const lastAssistant = [...initialMessages].reverse().find((m) => m.role === "assistant");
    if (lastAssistant?.content?.startsWith("On reprend")) return;
    (async () => {
      const ctx = visualContextRef.current || await loadVisualTutorContext({
        sessionKey: visualSessionKeyRef.current,
        subject: activeSubjectRef.current || subject,
        level: studentProfile?.level,
        track: studentProfile?.track,
        specialties: studentProfile?.specialties,
        options: studentProfile?.options,
        academicYear: studentProfile?.academic_year,
        tutorSessionId: currentTutorSessionId(),
        courseText,
      }).catch(() => null);
      if (!mountedRef.current || !ctx) return;
      visualContextRef.current = ctx;
      const s = ctx.session || {};
      const pending = String(s.pending_question?.text || "").trim();
      const where = String(s.objective || s.chapter || s.subject || "").trim();
      if (!pending && !where) return;
      const recap = pending
        ? `On reprend${where ? ` sur « ${where} »` : ""}. Ma dernière question était : « ${pending} ». Tu peux y répondre, ou me dire ce qui bloque.`
        : `On reprend${where ? ` sur « ${where} »` : ""}. Dis-moi par quoi tu veux continuer.`;
      const recapMsg = { role: "assistant", content: recap, timestamp: new Date().toISOString(), isResumeRecap: true };
      const next = [...messagesRef.current, recapMsg];
      messagesRef.current = next;
      setMessages(next);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function deepenNode(targetNode, allNodes, courseCtx) {
    unlockSpeechSynthesis();
    setLoading(true);
    const targetLabel = targetNode?.data?.label || targetNode?.label || "";
    const targetId = targetNode?.id || "";
    const courseContext = courseCtx ? `\n\nCONTEXTE DU COURS :\n${courseCtx.slice(0, 2000)}\n` : "";
    const nodesList = (allNodes || []).map(n => `- ${n.id}: "${n.data?.label || ""}" (type: ${n.data?.type || "concept"}, status: ${n.data?.status || "announced"})`).join("\n");
    const existingChildren = (allNodes || []).filter(n => (n.data?.parentId || n.parentId) === targetId).map(n => `- ${n.id}: "${n.data?.label}" (status: ${n.data?.status || "announced"})`).join("\n") || "(aucun)";
    const prompt = `Tu es Georgie, tuteur IA. L'élève clique sur le nœud "${targetLabel}" (id: ${targetId}) de la carte mentale pour l'APPROFONDIR.${courseContext}

NŒUDS EXISTANTS (NE PAS les recréer ni les modifier) :
${nodesList}

SOUS-NŒUDS DÉJÀ EXPLIQUÉS sous "${targetLabel}" (NE PAS les réexpliquer) :
${existingChildren}

Génère UNIQUEMENT du contenu NOUVEAU pour approfondir "${targetLabel}" — CONTINUE, ne recommence pas :
1. 2 à 4 nouveaux SOUS-NŒUDS DIFFÉRENTS des existants (type: concept, definition, example ou formula) avec data.parentId = "${targetId}". IDs uniques préfixés "deep_". Chaque label est COURT (1 à 4 mots, nom de notion). CHAQUE sous-nœud DOIT avoir data.anchor = un extrait de 3 à 8 mots COPIÉ MOT POUR MOT depuis oral_text à l'endroit où ce sous-nœud est introduit. DEUX sous-nœuds n'ont jamais la même ancre. CHAQUE sous-nœud DOIT avoir data.description = explication ÉCRITE de 1 à 2 phrases (20 à 35 mots), comme une fiche de révision, DIFFÉRENTE de l'oral (qui est conversationnel). Optionnel : data.formula (LaTeX), data.example (une ligne), data.bullets (2 à 3 points courts).
2. Une teaching_sequence ORDONNÉE de segments { "text": "...", "node_id": "..." } : un premier segment qui explique "${targetLabel}" (node_id = "${targetId}"), puis un segment par sous-nœud (node_id = l'ID du sous-nœud). L'ordre suit l'ordre oral.
3. Dans oral_text, prononce EXACTEMENT le label de chaque sous-nœud au moment où tu l'introduis. INTERDICTION d'évoquer une notion sans la nommer. L'ancre de chaque sous-nœud doit être un extrait exact de oral_text à ce moment.
4. Un schéma pédagogique "schema" : { "title": "...", "steps": [3 à 5 étapes logiques en français] } qui illustre "${targetLabel}".
5. "reply" et "oral_text" : explication COURTE et focalisée sur "${targetLabel}", terminée par UNE question de vérification.

RÈGLES ABSOLUES :
- NE PAS dire bonjour. NE PAS te présenter. Va droit au contenu.
- CONTINUE, ne recommence pas. Reprends ce qui est déjà expliqué pour ce nœud et ajoute du NOUVEAU.
- NE PAS recréer ni modifier les nœuds existants. Seuls les NOUVEAUX sous-nœuds vont dans add_nodes.
- NE PAS réexpliquer les sous-nœuds déjà "explained". Ajoute des sous-nœuds DIFFÉRENTS des existants.
- Le schéma va dans le champ "schema" (top-level), PAS dans whiteboard.
- whiteboard doit être null.
- Tout en français.

Réponds UNIQUEMENT en JSON :`;

    try {
      const res = await withTimeout(base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          additionalProperties: true,
          properties: {
            reply: { type: "string" },
            oral_text: { type: "string" },
            add_nodes: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: true,
                properties: {
                  id: { type: "string" },
                  data: { type: "object", additionalProperties: true, properties: { label: { type: "string" }, type: { type: "string" }, parentId: { type: "string" }, anchor: { type: "string" } } },
                },
              },
            },
            add_edges: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: true,
                properties: { id: { type: "string" }, source: { type: "string" }, target: { type: "string" }, label: { type: "string" } },
              },
            },
            teaching_sequence: { type: "array", items: { type: "object" } },
            schema: { type: "object", properties: { title: { type: "string" }, steps: { type: "array", items: { type: "string" } } } },
          },
        },
      }), 60000);
      if (!mountedRef.current) return;

      const reply = (res?.reply || "").trim();
      const oralText = (res?.oral_text || reply).trim();
      const assistantMsg = { role: "assistant", content: reply || `Voici ce que je peux te dire sur **${targetLabel}**…`, timestamp: new Date().toISOString(), formula_ids: [] };
      const newMessages = [...messagesRef.current, assistantMsg];
      setMessages(newMessages);
      messagesRef.current = newMessages;
      triggerMood(newMessages);
      setSpeakingMsgIdx(newMessages.length - 1);
      setLoading(false);

      onAIResponse({
        messages: newMessages,
        mindmap_update: { add_nodes: res?.add_nodes || [], add_edges: res?.add_edges || [], update_nodes: [] },
        teaching_sequence: res?.teaching_sequence || [],
        whiteboard: null,
        reply,
        oralText,
        isDeepen: true,
        deepenTargetId: targetId,
        deepenSchema: res?.schema || null,
      });
    } catch (err) {
      console.error("deepenNode failed", err);
      if (!mountedRef.current) return;
      const errClass = classifyError(err);
      const errText = errClass === "timeout" ? "Georgie réfléchit encore… réessaie dans un instant." : "Oups, petit souci pour approfondir. Réessaie.";
      const errMsg = { role: "assistant", content: errText, timestamp: new Date().toISOString(), isError: true };
      const newMessages = [...messagesRef.current, errMsg];
      setMessages(newMessages);
      setLoading(false);
      onAIResponse({
        messages: newMessages,
        mindmap_update: { add_nodes: [], add_edges: [], update_nodes: [] },
        teaching_sequence: [],
        whiteboard: null,
        reply: errText,
        oralText: "",
        isDeepen: true,
        deepenTargetId: targetId,
        isError: true,
      });
    }
  }

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      if (initialMessages && initialMessages.length > 0) return;
      if (courseText) {
        // ── PDF AUTO-ANALYSIS ── parse the document, build a mindmap from its notions.
        startPdfWorkflow();
      }
      // else: show starter buttons — the student's first message builds the map.
    }
  }, []);

  // PDF AUTO-ANALYSIS: parse the document, build a mindmap from ITS notions
  // (never generic subjects), and greet with the targeted message.
  async function startPdfWorkflow() {
    setLoading(true);
    const fileName = courseName ? courseName.replace(/\.[^.]+$/, "") : "ton document";
    try {
      const res = await withTimeout(base44.integrations.Core.InvokeLLM({
        prompt: `Tu es Georgie, tuteur IA. Voici le contenu d'un document de cours scolaire :\n\n${courseText.slice(0, 6000)}\n\nAnalyse ce document et construis une carte mentale à partir des notions RÉELLES qu'il contient. INTERDICTION ABSOLUE d'utiliser des matières génériques (Français, Maths, Histoire-Géo, Physique-Chimie, etc.) — uniquement les notions/chapitres présents dans le document.\n\nRéponds en JSON avec :\n- "notion" : la notion principale traitée (ex: "La photosynthèse", "Les fonctions dérivées")\n- "reply" : le message affiché dans le chat, exactement ce format (adapte [notion]) : "J'ai bien reçu et analysé ton document ${fileName} ! Nous allons travailler sur **[notion]**. Regarde la Mindmap à droite, j'ai structuré les grands points de ton cours. Par quel chapitre ou quelle notion souhaites-tu commencer ?"\n- "oral_text" : version orale fluide et naturelle du même message, sans markdown.\n- "mindmap_update" : { "add_nodes": [5 à 7 nœuds issus du document, chacun { "id": "n1"..., "data": { "label": "...", "type": "topic|concept|definition|example|formula|application|question" } } ], "add_edges": [ { "id": "e1", "source": "n1", "target": "n2", "label": "relation claire" } ] }\n- "whiteboard" : { "title": titre court FR, "bullets": [3 à 6 puces courtes des notions du document, mots-clés en **gras**], "formula": { "expression", "note" } ou null, "diagram": { "concept", "type" }, "schema": { "title", "steps": [3 à 6 étapes] } ou null } — tout en FRANÇAIS strict.`,
        response_json_schema: {
          type: "object",
          properties: {
            notion: { type: "string" },
            reply: { type: "string" },
            oral_text: { type: "string" },
            formula_ids: { type: "array", items: { type: "string" } },
            mindmap_update: {
              type: "object",
              properties: {
                add_nodes: { type: "array", items: { type: "object", additionalProperties: true, properties: { id: { type: "string" }, label: { type: "string" }, type: { type: "string" }, parentId: { type: "string" }, data: { type: "object", additionalProperties: true, properties: { label: { type: "string" }, type: { type: "string" }, anchor: { type: "string" } } } } } },
                add_edges: { type: "array", items: { type: "object", additionalProperties: true, properties: { id: { type: "string" }, source: { type: "string" }, target: { type: "string" }, label: { type: "string" } } } },
              }
            },
            whiteboard: {
              type: "object",
              properties: {
                title: { type: "string" },
                bullets: { type: "array", items: { type: "string" } },
                formula: { type: "object", properties: { id: { type: "string" }, expression: { type: "string" }, note: { type: "string" } } },
                diagram: { type: "object", properties: { concept: { type: "string" }, type: { type: "string" } } },
                schema: { type: "object", properties: { title: { type: "string" }, steps: { type: "array", items: { type: "string" } } } },
                visualization: { type: "object" }
              }
            }
          }
        },
      }), 60000);
      if (!mountedRef.current) return; // left the page — stay silent
      const notion = (res?.notion || "ton cours").trim();
      const reply = (res?.reply || `J'ai bien reçu et analysé ton document ${fileName} ! Nous allons travailler sur **${notion}**. Regarde la Mindmap à droite, j'ai structuré les grands points de ton cours. Par quel chapitre ou quelle notion souhaites-tu commencer ?`).trim();
      const oral = (res?.oral_text || reply).trim();
      const assistantMsg = { role: "assistant", content: reply, timestamp: new Date().toISOString(), formula_ids: [] };
      setMessages([assistantMsg]);
      setLoading(false);
      // Build the mindmap from the PDF's notions + speak the greeting.
      onAIResponse({
        messages: [assistantMsg],
        mindmap_update: res?.mindmap_update || { add_nodes: [], add_edges: [] },
        teaching_sequence: [],
        whiteboard: res?.whiteboard || null,
        reply: reply, // chat version (avec markdown) pour le tableau
        oralText: oral, // version orale pour TTS
      });
    } catch (pdfErr) {
      const mode = localStorage.getItem("tutor_view_mode") || "mindmap";
      console.error("PDF analysis failed", { message: pdfErr?.message, mode: mode === "whiteboard" ? "Tableau" : "Carte", error: pdfErr });
      if (!mountedRef.current) return;
      const fallbackMsg = { role: "assistant", content: "J'ai bien reçu ton document, mais j'ai eu un souci pour l'analyser. Peux-tu me dire ce qu'on y travaille ?", timestamp: new Date().toISOString(), isError: true };
      setMessages([fallbackMsg]);
      setLoading(false);
      // Clear skeleton card WITHOUT adding any board/map content — error stays in chat only.
      onAIResponse({
        messages: [fallbackMsg],
        mindmap_update: { add_nodes: [], add_edges: [], update_nodes: [] },
        teaching_sequence: [],
        whiteboard: null,
        reply: fallbackMsg.content,
        oralText: "",
        isError: true,
      });
    }
  }

  // ── Complète les descriptions manquantes des nœuds (UNE seule relance IA) ──
  // Ne touche pas aux nœuds eux-mêmes — ajoute uniquement data.description.
  async function ensureDescriptions(mindmapUpdate, courseCtx) {
    if (!mindmapUpdate?.add_nodes?.length) return mindmapUpdate;
    const nonRoot = mindmapUpdate.add_nodes.filter(n => {
      const type = n.data?.type || n.type;
      return type !== "topic" && !(n.data?.description || "").trim();
    });
    if (nonRoot.length === 0) return mindmapUpdate;
    try {
      const nodesToFill = nonRoot.map(n => ({ id: n.id, label: n.data?.label || n.label || "", type: n.data?.type || n.type || "concept" }));
      const res = await withTimeout(base44.integrations.Core.InvokeLLM({
        prompt: `Tu es Georgie. Complète les descriptions manquantes pour ces nœuds de carte mentale. Pour chaque nœud, donne une description ÉCRITE de 20 à 35 mots, comme une fiche de révision, DIFFÉRENTE d'un texte oral (précise, factuelle, chiffres/formule si applicable). Ne touche pas aux nœuds — donne uniquement les descriptions.\n\nNœuds:\n${nodesToFill.map(n => `- ${n.id}: "${n.label}" (type: ${n.type})`).join("\n")}${courseCtx ? `\n\nContexte du cours:\n${courseCtx.slice(0, 2000)}` : ""}\n\nRéponds en JSON:`,
        response_json_schema: {
          type: "object",
          properties: {
            descriptions: {
              type: "array",
              items: {
                type: "object",
                properties: { id: { type: "string" }, description: { type: "string" } },
                required: ["id", "description"],
              },
            },
          },
        },
      }), 30000);
      if (res?.descriptions?.length) {
        const descMap = new Map(res.descriptions.map(d => [d.id, d.description]));
        const newNodes = mindmapUpdate.add_nodes.map(n => {
          const desc = descMap.get(n.id);
          if (desc && !(n.data?.description || "").trim()) {
            return { ...n, data: { ...(n.data || {}), description: desc } };
          }
          return n;
        });
        return { ...mindmapUpdate, add_nodes: newNodes };
      }
    } catch (e) {
      console.error("ensureDescriptions failed", e);
    }
    return mindmapUpdate;
  }

  // ── Tuteur visuel : l'agent pilote le cycle pédagogique, l'application relit
  // l'état validé côté serveur (carte, visuel, question en attente). ──
  async function sendToVisualTutor(allMsgs) {
    const userText = [...allMsgs].reverse().find((m) => m.role === "user")?.content || "";
    if (!userText) return allMsgs;
    setLoading(true);
    try {
      if (!visualContextRef.current) {
        visualContextRef.current = await loadVisualTutorContext({
          sessionKey: visualSessionKeyRef.current,
          subject: activeSubjectRef.current || subject,
          level: studentProfile?.level,
          track: studentProfile?.track,
          specialties: studentProfile?.specialties,
          options: studentProfile?.options,
          academicYear: studentProfile?.academic_year,
          tutorSessionId: currentTutorSessionId(),
          courseText,
          chapter: startFocusRef.current.chapter,
          objective: startFocusRef.current.objective,
        });
      }
      const turn = await runVisualTutorTurn({
        context: visualContextRef.current,
        sessionKey: visualSessionKeyRef.current,
        userText,
        viewMode,
        pedagoMode: pedagoModeRef.current || pedagoMode,
      });
      if (!mountedRef.current) return;
      visualContextRef.current = turn.context;

      const reply = (turn.reply || "").trim()
        || "Je n'ai pas pu formuler la suite. Reformule ta question, je reprends là où on s'est arrêtés.";
      // Sources réellement consultées par l'agent (cours, référentiel, fiches) :
      // affichées sous son explication pour ne jamais affirmer sans contexte.
      const board = toWhiteboard(turn.context);
      const assistantMsg = {
        role: "assistant",
        content: reply,
        // Le chat n'affiche que l'essentiel : les puces de la synthèse du tour,
        // jamais la transcription de la voix.
        bullets: toChatBullets(board?.bullets?.length ? board.bullets : reply),
        timestamp: new Date().toISOString(),
        formula_ids: [],
        sources: turn.context?.session?.sources || [],
      };
      const newMessages = [...allMsgs, assistantMsg];

      // La carte vient de l'état serveur écrit par l'agent ; s'il n'a rien écrit
      // et que le canevas est encore vide, on la construit à partir de sa réponse
      // pour qu'elle apparaisse dès le premier échange.
      const mindmapUpdate = toMindmapUpdate(turn.context, existingNodes);
      const mapSize = (existingNodes || []).length + mindmapUpdate.add_nodes.length;
      // Carte de secours : construite APRÈS la publication. L'attendre coûtait
      // un second appel au modèle avant chaque réponse, sur les premiers tours.
      const needsFallbackMap = mapSize < 3;

      // Le texte et le visuel sont publiés ENSEMBLE : l'élève ne voit jamais une
      // explication qui annonce une branche absente de la carte (ou l'inverse).
      setMessages(newMessages);
      messagesRef.current = newMessages;
      triggerMood(newMessages);
      setSpeakingMsgIdx(newMessages.length - 1);
      setLoading(false);

      onAIResponse({
        messages: newMessages,
        mindmap_update: mindmapUpdate,
        teaching_sequence: [],
        whiteboard: board,
        reply,
        oralText: reply,
        // Les branches apparaissent au fur et à mesure : chacune se dévoile quand
        // le tuteur prononce son libellé, jamais toute la carte d'un coup.
        revealAll: false,
      });

      if (needsFallbackMap) {
        buildMindmapFromReply({ reply, subject: activeSubjectRef.current || subject, courseName, existingNodes })
          .then((built) => {
            if (!built?.add_nodes?.length || !mountedRef.current) return;
            onMindmapUpdate?.(built);
          })
          .catch(() => { /* la carte restera celle écrite par l'agent */ });
      }
      return newMessages;
    } catch (err) {
      console.error("Tuteur visuel — tour interrompu", err);
      if (!mountedRef.current) return;
      const errText = classifyError(err) === "timeout"
        ? "Le tuteur visuel met plus de temps que prévu. Réessaie dans un instant."
        : "Je n'ai pas pu poursuivre la séance. Vérifie ta connexion puis réessaie.";
      const errMsg = { role: "assistant", content: errText, timestamp: new Date().toISOString(), isError: true };
      const newMessages = [...allMsgs, errMsg];
      setMessages(newMessages);
      messagesRef.current = newMessages;
      setLoading(false);
      onAIResponse({
        messages: newMessages,
        mindmap_update: { add_nodes: [], add_edges: [], update_nodes: [] },
        teaching_sequence: [],
        whiteboard: null,
        reply: errText,
        oralText: "",
        isError: true,
      });
      return newMessages;
    }
  }

  async function sendToAI(history, userText, mode, targetNodeIdHint) {
    const effectiveMode = mode || tutorMode;
    setLoading(true);
    const allMsgs = userText
      ? [...history, { role: "user", content: userText }]
      : history;

    if (effectiveMode === "tuteur_visuel") return sendToVisualTutor(allMsgs);

    let raw;
    const LLM_TIMEOUT = 120000; // 120s — le prompt est long, le LLM a besoin de temps
    const MAX_RETRIES = 1;
    let llmError = null;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const isLight = attempt > 0; // 2e tentative = prompt allégé
        const isFirstMessage = allMsgs.filter(m => m.role === "user").length <= 1;
        const promptStr = buildPrompt(allMsgs, courseText, studentProfile, existingNodes, existingEdges, effectiveMode, courseName, activeSubjectRef.current || subject, isLight, isFirstMessage, targetNodeIdHint, pedagoMode);
        console.log(`[InvokeLLM] attempt ${attempt + 1}/${MAX_RETRIES + 1} — prompt: ${promptStr.length} chars`);
        raw = await withTimeout(
          base44.integrations.Core.InvokeLLM({
            prompt: promptStr,
            // Schéma FULLY permissif — aucun champ required, pour éviter que la
            // validation échoue si le LLM omet whiteboard ou add_nodes.
            response_json_schema: {
              type: "object",
              additionalProperties: true,
              properties: {
                reply: { type: "string" },
                oral_text: { type: "string" },
                has_formula: { type: "boolean" },
                formula_ids: { type: "array", items: { type: "string" } },
                context_detection: { type: "string" },
                message_type: { type: "string" },
                target_node_id: { type: "string" },
                mindmap_update: {
                  type: "object",
                  additionalProperties: true,
                  properties: {
                    add_nodes: {
                      type: "array",
                      items: {
                        type: "object",
                        additionalProperties: true,
                        properties: {
                          id: { type: "string" },
                          label: { type: "string" },
                          type: { type: "string" },
                          parentId: { type: "string" },
                          data: { type: "object", additionalProperties: true, properties: { label: { type: "string" }, type: { type: "string" }, parentId: { type: "string" }, anchor: { type: "string" } } }
                        }
                      }
                    },
                    add_edges: {
                      type: "array",
                      items: {
                        type: "object",
                        additionalProperties: true,
                        properties: {
                          id: { type: "string" },
                          source: { type: "string" },
                          target: { type: "string" },
                          label: { type: "string" }
                        }
                      }
                    },
                    update_nodes: { type: "array", items: { type: "object", additionalProperties: true } },
                  },
                },
                whiteboard: {
                  type: "object",
                  additionalProperties: true,
                  properties: {
                    title: { type: "string" },
                    bullets: { type: "array", items: { type: "string" } },
                    formula: { type: "object" },
                    diagram: { type: "object" },
                    schema: { type: "object" },
                    block: { type: "object", properties: BLOCK_SCHEMA.properties },
                    table: { type: "object" },
                    visualization: { type: "object" },
                  },
                },
                teaching_sequence: { type: "array", items: { type: "object" } },
                options: { type: "array", items: { type: "string" } },
              },
            },
          }),
          LLM_TIMEOUT
        );
        break; // success — exit retry loop
      } catch (err) {
        llmError = err;
        console.error(`InvokeLLM attempt ${attempt + 1}/${MAX_RETRIES + 1} failed`, err);
        if (attempt < MAX_RETRIES) await new Promise(r => setTimeout(r, 500));
      }
    }
    if (llmError && !raw) {
      const mode = localStorage.getItem("tutor_view_mode") || "mindmap";
      const modeLabel = mode === "whiteboard" ? "Tableau" : "Carte";
      const errClass = classifyError(llmError);
      console.error("InvokeLLM failed after retries", { message: llmError?.message, status: llmError?.status, mode: modeLabel, class: errClass, error: llmError });
      if (!mountedRef.current) return;
      let errText;
      switch (errClass) {
        case "timeout":
          errText = "Le tuteur met plus de temps que prévu. Réessaie, j'adapterai ma réponse pour aller plus vite.";
          break;
        case "rate_limit":
          errText = "Trop de questions en peu de temps 😅 Attends quelques secondes puis réessaie.";
          break;
        case "credits":
          errText = "Le service a atteint sa limite de crédits. Réessaie plus tard.";
          break;
        case "network":
          errText = "Oups, petite panne du réseau 🙏 Vérifie ta connexion et réessaie.";
          break;
        default:
          errText = "Une erreur est survenue. Réessaie ta question.";
      }
      const errMsg = { role: "assistant", content: errText, timestamp: new Date().toISOString(), isError: true };
      const fallbackMsgs = [...(userText ? history : allMsgs), errMsg];
      setMessages(fallbackMsgs);
      setLoading(false);
      lastFailedTextRef.current = userText || (allMsgs.filter(m => m.role === "user").slice(-1)[0]?.content || "");
      lastErrorDetailRef.current = `[${errClass}] ${llmError?.message || llmError}${llmError?.status ? ` (HTTP ${llmError.status})` : ""}`;
      // Clear skeleton card WITHOUT adding any board/map content — error stays in chat only.
      onAIResponse({
        messages: fallbackMsgs,
        mindmap_update: { add_nodes: [], add_edges: [], update_nodes: [] },
        teaching_sequence: [],
        whiteboard: null,
        reply: errText,
        oralText: "",
        isError: true,
      });
      return fallbackMsgs;
    }
    if (!mountedRef.current) return; // user left the page — discard response, stay silent

    // Parsing centralisé — tolère objets, chaînes JSON et texte libre.
    const parsed = parseAIResponse(raw);

    const reply = parsed.chatReply || (typeof raw === "string" ? raw : "");
    const oralText = parsed.oralText || reply;
    const assistantMsg = { role: "assistant", content: reply, timestamp: new Date().toISOString(), options: parsed.options || [], formula_ids: parsed.formulaIds || [] };
    // Hide injected user message (greeting/course) from visible history — only show assistant response
    const newMessages = [...(userText ? history : allMsgs), assistantMsg];
    setMessages(newMessages);
    triggerMood(newMessages);
    setSpeakingMsgIdx(newMessages.length - 1);
    const formulaDetected = parsed?.has_formula === true || hasFormula(reply);
    setLastHasFormula(formulaDetected);
    const detectedSubj = detectSubject(newMessages);
    setDetectedSubject(detectedSubj);
    if (formulaDetected) setFormulaKeyword(extractFormulaKeyword(newMessages));
    setLoading(false);

    if (parsed) {
      // Fallback Canvas State Sync — if the LLM omitted or emptied the mindmap,
      // synthesize at least a TOPIC node from the student's question so the
      // canvas is never blank. Skipped for the initial greeting (no real question).
      // parseAIResponse renvoie "mindmapUpdate" (camelCase) — l'ancienne lecture
      // de "mindmap_update" était toujours undefined et jetait la carte de l'IA.
      let mindmapUpdate = parsed.mindmapUpdate;
      console.log(`[AI Mindmap] add_nodes reçus=${mindmapUpdate?.add_nodes?.length || 0}`, mindmapUpdate?.add_nodes);
      // ── Complète les descriptions manquantes (une seule relance) ──
      if (mindmapUpdate?.add_nodes?.length) {
        mindmapUpdate = await ensureDescriptions(mindmapUpdate, courseText);
      }
      // La racine de secours est désormais créée par TutorSessionPage à l'envoi
      // de la première question (handlePromptSent). SessionChat ne crée plus
      // de nœud de secours — une erreur ou une réponse vide ne modifie pas la carte.
      // ── Filet de sécurité des blocs du Tableau ── la question appelle clairement
      // un tableau / une courbe / un arbre / une résolution pas à pas « de manuel »
      // mais la réponse n'a aucun bloc : extraction locale des paramètres, sinon
      // UNE seule relance courte de l'IA. Si ça échoue, rien n'est créé.
      let whiteboard = parsed.whiteboard || null;
      // Demande de schéma/dessin/montage : un organigramme de boîtes n'est pas un
      // schéma — le bloc est écarté pour laisser le dessin vectoriel prendre sa place.
      const asksDrawing = /sch[ée]ma|dessin|montage|exp[ée]rience|titrage|dosage|burette|b[ée]cher|conductim/i.test(userText);
      if (isSciSubject(subject) && asksDrawing && whiteboard?.block?.type === "flow_diagram") {
        whiteboard = { ...whiteboard, block: null };
      }
      if (isSciSubject(subject) && !whiteboard?.block) {
        const wantedType = detectBlockType(userText);
        if (wantedType) {
          const salvaged = await salvageBlock({ question: userText, type: wantedType });
          if (salvaged) {
            whiteboard = { ...(whiteboard || {}), block: salvaged.block, block_salvaged: true };
            console.log(`[Bloc secours] type=${salvaged.block.type} source=${salvaged.source}`);
          }
        }
      }

      try {
        onAIResponse({
          messages: newMessages,
          mindmap_update: mindmapUpdate,
          teaching_sequence: parsed.teachingSequence || [],
          whiteboard,
          reply: reply, // chat version (avec markdown **) pour le tableau blanc
          oralText: oralText, // version orale pour TTS
          messageType: parsed.messageType,
          targetNodeId: parsed.targetNodeId || targetNodeIdHint || null,
        });
      } catch (handlerErr) {
        console.error("onAIResponse handler threw — chat text still shown", handlerErr);
      }

      // ── Minuteur de quiz ── affiché UNIQUEMENT si l'IA a posé une VRAIE question
      // de quiz (champ dédié "quiz_question" non vide) et non une simple question
      // de vérification / de relance.
      // The timer is cancelled when the student sends a response (see runSend),
      // and on expiry auto-sends a "didn't understand" message (handleQuizExpire).
      const quizQ = detectQuizQuestion(parsed.quizQuestion);
      pendingQuizRef.current = quizQ;
      speechStartedRef.current = false;
      if (quizFallbackRef.current) { clearTimeout(quizFallbackRef.current); quizFallbackRef.current = null; }
      if (quizQ) {
        if (!voiceEnabled) {
          // Voix désactivée — afficher immédiatement (pas de parole à attendre)
          setQuizTimer(quizQ);
          pendingQuizRef.current = null;
        } else {
          // Délai de secours : affiche le quiz après la durée estimée de lecture
          // si la parole ne démarre pas. Annulé dès que la lecture commence.
          const estMs = Math.max(3000, (oralText || reply || "").length * 60);
          quizFallbackRef.current = setTimeout(() => {
            if (pendingQuizRef.current && !speechStartedRef.current) {
              setQuizTimer(pendingQuizRef.current);
              pendingQuizRef.current = null;
            }
          }, estMs);
        }
      }
    }

    return newMessages;
  }

  async function handleSend(text, mode, extraSupports) {
    unlockSpeechSynthesis(); // déverrouille la voix AVANT tout await (politique autoplay)
    const typed = (text || input).trim();
    // extraSupports : supports déjà lus au démarrage de la séance.
    const supports = extraSupports || attachedSupports;
    if (!typed && !supports.length) return;
    setInput("");
    const displayText = typed || "Aide-moi à partir de ces supports.";
    const aiText = supports.length
      ? `${supportDigest(supports)}${typed ? `\n\n${typed}` : ""}`
      : displayText;
    onPromptSent?.(displayText, tutorMode);
    // Les supports déjà lus s'affichent dans le fil ; seul le message écrit part
    // maintenant — rien n'est envoyé au moment où l'élève joint un document.
    if (supports.length) {
      const cards = supports.map((support) => ({ role: "assistant", isSupport: true, support, content: "", timestamp: new Date().toISOString() }));
      const next = [...messagesRef.current, ...cards];
      messagesRef.current = next;
      setMessages(next);
      setAttachedSupports([]);
    }
    // Fast streaming: if a generation is in flight, queue the message instead of blocking
    if (processingRef.current) {
      queueRef.current.push({ text: aiText, display: displayText, mode });
      return;
    }
    await runSend(aiText, mode, displayText);
    while (queueRef.current.length > 0) {
      const next = queueRef.current.shift();
      await runSend(next.text, next.mode, next.display);
    }
  }

  // ── Supports de l'élève (plusieurs photos, PDF, extraits) ── chaque lecture
  // stricte s'affiche telle quelle dans le fil, puis le tuteur reçoit l'ensemble
  // en un seul message : il travaille à partir de tous les supports à la fois.
  function handleSupportAttached(support) {
    if (!support) return;
    setAttachedSupports((prev) => [...prev, support].slice(0, 40));
  }

  // Résumé des supports joints, ajouté au message envoyé au tuteur (le fil, lui,
  // n'affiche que ce que l'élève a écrit).
  function supportDigest(supports) {
    const lines = supports.map((support, i) => {
      // Transcription intégrale quand elle existe : le tuteur lit tout le
      // support, pas un résumé de quatre citations.
      const full = String(support?.content || "").trim();
      const body = full || (support?.verbatim || []).map((v) => `« ${v.quote} »`).join(" ; ");
      const consignes = (support?.questions || []).join(" / ");
      return `Support ${i + 1} — « ${support?.label || "joint"} » (${support?.kind || "document"}) :\n${body || "(contenu illisible)"}${consignes ? `\nConsignes : ${consignes}` : ""}`;
    });
    return `Supports joints par l'élève :\n${lines.join("\n\n")}\nAppuie-toi sur ces supports : dis d'abord ce que tu lis dedans, puis ce que tu ajoutes.`;
  }

  async function runSend(text, mode, displayText) {
    processingRef.current = true;
    setQuizTimer(null); // student is responding — cancel any comprehension-question countdown
    pendingQuizRef.current = null;
    speechStartedRef.current = false;
    if (quizFallbackRef.current) { clearTimeout(quizFallbackRef.current); quizFallbackRef.current = null; }

    // ── Routage déterministe (avant l'IA) ── la racine ne change jamais.
    const trimmed = (displayText || text).trim();
    const lower = trimmed.toLowerCase();
    const wordCount = lower.split(/\s+/).filter(Boolean).length;

    // 1. "j'ai pas compris X" → nœud dont le label OU la description ressemble à X
    const match = trimmed.match(/^(?:j'|je n')ai\s*(?:pas|pa)\s+(?:compris|comprit)\b\s*(.*)/i);
    // Le Tuteur visuel traite lui-même ces formulations : aucun routage déterministe.
    if (match && tutorMode !== "tuteur_visuel") {
      const conceptX = match[1].trim().replace(/^[:\-,\s]+/, "").replace(/[?.!]+$/, "").trim();
      if (conceptX) {
        const closestNode = findClosestNodeByLabel(conceptX, existingNodes);
        if (closestNode) {
          const userMsg = { role: "user", content: text, timestamp: new Date().toISOString() };
          const history = [...messagesRef.current, userMsg];
          messagesRef.current = history;
          setMessages(history);
          triggerMood(history);
          await deepenNode(closestNode, existingNodes, courseText);
          processingRef.current = false;
          return;
        }
      }
    }

    // 2. Réponse courte (< 4 mots) — routage déterministe
    if (tutorMode !== "tuteur_visuel" && wordCount < 4) {
      // "non", "pas compris", "je comprends pas" → dernier nœud expliqué
      if (/^(non|pas compris|je comprends pas|je n'ai pas compris|j'ai pas compris|compris pas)$/i.test(lower)) {
        const explainedNodes = existingNodes.filter(n => n.data?.status === "explained");
        const lastExplained = explainedNodes[explainedNodes.length - 1];
        if (lastExplained) {
          const userMsg = { role: "user", content: text, timestamp: new Date().toISOString() };
          const history = [...messagesRef.current, userMsg];
          messagesRef.current = history;
          setMessages(history);
          triggerMood(history);
          await deepenNode(lastExplained, existingNodes, courseText);
          processingRef.current = false;
          return;
        }
      }
      // "continue", "suite", "ok", "oui" → prochain nœud "announced"
      if (/^(continue|suite|ok|oui|ouais|vas-y|d'accord|dac|go|ouep|yes)$/i.test(lower)) {
        const nextAnnounced = existingNodes.find(n => n.data?.status === "announced");
        if (nextAnnounced) {
          const userMsg = { role: "user", content: text, timestamp: new Date().toISOString() };
          const history = [...messagesRef.current, userMsg];
          messagesRef.current = history;
          setMessages(history);
          triggerMood(history);
          await deepenNode(nextAnnounced, existingNodes, courseText);
          processingRef.current = false;
          return;
        }
      }
    }

    // ── Détection du nœud cible pour les questions de précision (followup) ──
    // On cherche le nœud existant dont le label ou la description correspond
    // le mieux à la question de l'élève, pour le passer comme target_node_id à l'IA.
    let targetNodeIdHint = null;
    if (wordCount >= 4) {
      const closest = findClosestNodeByLabel(trimmed, existingNodes);
      if (closest) targetNodeIdHint = closest.id;
    }

    const userMsg = {
      role: "user",
      content: text,
      ...(displayText && displayText !== text ? { display: displayText } : {}),
      timestamp: new Date().toISOString(),
    };
    const history = [...messagesRef.current, userMsg];
    messagesRef.current = history;
    setMessages(history);
    triggerMood(history);
    const result = await sendToAI(history.slice(-10), null, mode, targetNodeIdHint);
    if (result) messagesRef.current = result;
    processingRef.current = false;
  }

  function selectMode(mode) {
    if (mode === tutorMode) return;
    setTutorMode(mode);
    try { localStorage.setItem("tutor_engine_mode", mode); } catch { /* stockage indisponible */ }
    // Tuteur visuel : la séance démarre au premier message de l'élève (aucun message automatique).
    if (mode === "tuteur_visuel") return;
    const trigger = mode === "feynman"
      ? "🧠 Mode Feynman"
      : mode === "quiz_chrono"
      ? "🎯 Quiz Chrono"
      : "🎓 Mode Explication";
    handleSend(trigger, mode);
  }

  // Timer expired — student didn't answer in time → tutor assumes not understood.
  function handleQuizExpire() {
    setQuizTimer(null);
    handleSend("⏰ Je n'ai pas eu le temps de répondre... je crois que je n'ai pas bien compris cette partie. Peux-tu me l'expliquer plus simplement ?");
  }

  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === "assistant");
  const lastFormulaIds = lastAssistantMsg?.formula_ids || [];

  const currentLabel = moodOverride ? getStateMood(moodOverride).label
    : speaking ? "J'explique ! 🎓"
    : loading ? "On révise ! 📚"
    : "Je t'écoute… 👂";

  const isOpen = chatMode === "open";

  return (
    <div className={isOpen
      ? "fixed top-0 right-0 bottom-0 w-full sm:w-[400px] lg:w-[420px] z-40 flex flex-col bg-[#F2EDFC] shadow-2xl border-l-2 border-[#D3C5F3]"
      : "fixed bottom-0 left-0 right-0 z-30 flex flex-col items-center"
    }>
      {/* ── En-tête du panneau (mode ouvert) ── */}
      {isOpen && (
        <div className="flex items-center justify-between px-4 py-3 bg-white border-b-2 border-[#D3C5F3] flex-shrink-0">
          <div className="flex items-center gap-2">
            <button onClick={() => toggleChatMode("bar")} className="sm:hidden flex items-center gap-1 px-2 py-1 rounded-xl bg-[#F5F0FF] text-[#2A1F45] text-xs font-bold hover:bg-[#DCD6F7] transition" title="Retour à la carte">
              <ArrowLeft className="w-4 h-4" /> Carte
            </button>
            <div className="flex items-center gap-2">
              <BrainMascot speaking={speaking} loading={loading} size={32} mood={moodOverride} />
              <div className="flex flex-col">
                <span className="text-sm font-bold text-[#2A1F45] font-heading">Georgie</span>
                <span className="text-[10px] text-[#9575E8] font-body">{currentLabel}</span>
              </div>
            </div>
          </div>
          <button onClick={() => toggleChatMode("bar")} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F5F0FF] text-[#7251b8] text-xs font-bold hover:bg-[#DCD6F7] transition border-2 border-[#D3C5F3]" title="Réduire en barre (Échap)">
            <Minimize2 className="w-4 h-4" /> <span className="hidden sm:inline">Réduire</span>
          </button>
        </div>
      )}

      {/* ── En-tête de la barre (mode barre) — bouton agrandir ── */}
      {!isOpen && (
        <div className="w-full flex items-center justify-between px-3 pt-1" style={{ background: "#F2EDFC" }}>
          <span className="text-[10px] text-[#9575E8] font-body font-bold flex items-center gap-1">
            <MessageSquare className="w-3 h-3" /> Chat
          </span>
          <button onClick={() => toggleChatMode("open")} className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white text-[#7251b8] text-[10px] font-bold hover:bg-[#DCD6F7] transition border border-[#D3C5F3]" title="Ouvrir le chat complet">
            <Maximize2 className="w-3 h-3" /> Ouvrir
          </button>
        </div>
      )}

      {/* ── Aperçu du dernier message (mode barre) ── */}
      {!isOpen && messages.length > 0 && (() => {
        const lastUser = [...messages].reverse().find((m) => m.role === "user");
        const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
        return (
          <div className="w-full px-3 py-1.5 space-y-1 max-h-[120px] overflow-y-auto merci-scroll" style={{ background: "#F2EDFC" }}>
            {lastAssistant && (
              <div className="flex justify-start">
                <div className="max-w-[80%] px-3 py-1.5 rounded-xl rounded-bl-sm bg-white border border-[#DCD6F7] text-[#2A1F45] shadow-sm">
                  <p className="text-xs font-body leading-snug line-clamp-2">
                    {String(lastAssistant.bullets?.[0] || toChatBullets(lastAssistant.content)[0] || lastAssistant.content || "").replace(/\*\*/g, "")}
                  </p>
                </div>
              </div>
            )}
            {lastUser && (
              <div className="flex justify-end">
                <div className="max-w-[80%] px-3 py-1.5 rounded-xl rounded-br-sm bg-[#7C3AED] text-white">
                  <p className="text-xs font-body leading-snug line-clamp-2">{lastUser.display || lastUser.content}</p>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* ── Historique des messages (mode ouvert uniquement) ── */}
      {isOpen && (
        <div ref={scrollContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto merci-scroll px-3 py-3 space-y-3 min-h-0">
          {messages.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
              <BrainMascot speaking={false} loading={false} size={64} />
              <p className="text-sm text-[#9575E8] font-body">Pose ta question à Georgie…</p>
              <div className="flex flex-col gap-1.5 mt-2">
                {STARTERS.map((s, i) => (
                  <button key={i} onClick={() => handleSend(s)} className="px-3 py-2 rounded-xl bg-white border-2 border-[#DCD6F7] text-xs text-[#2A1F45] font-body hover:bg-[#F5F0FF] transition text-left">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => {
            const isUser = m.role === "user";
            const isLastAssistant = !isUser && i === messages.length - 1;
            const showSpeaking = isLastAssistant && speaking;
            if (m.isSupport) {
              return (
                <div key={i} className="flex justify-start">
                  <SupportCard support={m.support} />
                </div>
              );
            }
            return (
              <div key={i} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl ${isUser
                  ? "bg-[#7C3AED] text-white rounded-br-sm"
                  : m.isError
                    ? "bg-rose-50 border-2 border-rose-200 text-rose-700 rounded-bl-sm"
                    : "bg-white border border-[#DCD6F7] text-[#2A1F45] rounded-bl-sm shadow-sm"
                }`}>
                  {m.isError ? (
                    <div className="flex flex-col gap-2">
                      <p className="text-sm font-body">{m.content}</p>
                      {lastFailedTextRef.current && (
                        <button
                          onClick={() => { const t = lastFailedTextRef.current; lastFailedTextRef.current = null; lastErrorDetailRef.current = null; if (t) handleSend(t); }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] transition self-start"
                        >
                          <Send className="w-3.5 h-3.5" /> Réessayer
                        </button>
                      )}
                    </div>
                  ) : isUser ? (
                    <div className="text-sm font-body leading-relaxed">
                      <MarkdownMath>{m.display || m.content}</MarkdownMath>
                    </div>
                  ) : (
                    <ChatEssentials message={m} />
                  )}
                  {!isUser && !m.isError && <SourcesRow sources={m.sources} />}
                  {showSpeaking && (
                    <div className="flex items-center gap-1 mt-1.5 text-[10px] text-[#9575E8] font-bold">
                      <span className="flex gap-0.5">
                        {[0, 1, 2].map((bi) => (
                          <motion.span key={bi} className="w-1 h-1 rounded-full bg-[#9575E8]" animate={{ scale: [1, 1.6, 1], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 0.8, delay: bi * 0.15 }} />
                        ))}
                      </span>
                      il parle…
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex justify-start">
              <TypingIndicator />
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      )}

      {debugLine && (
        <p className="w-full px-4 py-0.5 text-[10px] text-gray-400 font-body flex-shrink-0" style={{ background: "#F2EDFC" }}>{debugLine}</p>
      )}
      {/* Bottom dock — ultra-compact input bar with (+) action menu */}
      <div className={isOpen ? "w-full px-3 pb-3 pt-2 flex-shrink-0 border-t-2 border-[#D3C5F3]" : "w-full px-3 pb-2"} style={{ background: "#F2EDFC", borderTop: isOpen ? undefined : "1px solid #D3C5F3" }}>
        {tutorMode === "tuteur_visuel" && (
          <SessionModeBar
            value={pedagoMode}
            onChange={(id) => {
              setPedagoMode(id);
              try { localStorage.setItem("tutor_pedago_mode", id); } catch { /* stockage indisponible */ }
            }}
          />
        )}
        {/* Proposition d'évaluation type — apparaît dès que le tuteur a expliqué */}
        {messages.some((m) => m.role === "assistant" && !m.isError) && onOpenEvaluation && (
          <button
            onClick={onOpenEvaluation}
            className="w-full mb-1.5 flex items-center gap-2 px-3 py-2 rounded-2xl bg-white border-2 border-[#DCD6F7] hover:border-[#A685E2] hover:bg-[#F8F5FF] transition text-left"
          >
            <ClipboardList className="w-4 h-4 text-[#7C3AED] flex-shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block font-heading font-bold text-[11px] text-[#2A1F45] leading-snug">Tu veux faire une évaluation type ?</span>
              <span className="block text-[10px] text-[#6C5C8A] font-body leading-snug">Sujet + corrigé, une question à la fois, ou correction de ta copie.</span>
            </span>
            <span className="flex-shrink-0 text-[10px] font-bold text-white bg-[#7C3AED] rounded-xl px-2 py-1">Je m'entraîne</span>
          </button>
        )}
        {messages.length > 0 && (
          <ProgressiveHelpBar onRequest={(prompt) => handleSend(prompt)} disabled={loading} />
        )}
        {attachedSupports.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-1.5">
            {attachedSupports.map((s) => (
              <span key={s.id} className="inline-flex items-center gap-1 max-w-full rounded-full bg-white border border-[#D3C5F3] px-2 py-0.5 text-[10px] font-bold text-[#2A1F45]">
                <Paperclip className="w-3 h-3 text-[#7251b8] flex-shrink-0" />
                <span className="truncate max-w-[150px]">{s.label}</span>
                <button
                  onClick={() => setAttachedSupports((prev) => prev.filter((x) => x.id !== s.id))}
                  className="text-[#9575E8] hover:text-rose-500 flex-shrink-0"
                  title="Retirer ce support"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
        <div
          className="relative flex items-center gap-2 p-1.5 rounded-[16px]"
          style={{ background: "rgba(255,255,255,0.85)", border: "1px solid #D3C5F3", boxShadow: "0 6px 16px rgba(91,66,145,0.08)" }}
          onDragOver={(e) => { e.preventDefault(); }}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer?.files?.length) supportUploadRef.current?.addFiles(e.dataTransfer.files);
          }}
        >
          {/* (+) Action menu button */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowActions(v => !v)}
              className={`w-9 h-9 rounded-[12px] flex items-center justify-center transition-all ${showActions ? "bg-[#7C3AED] text-white" : "bg-white text-[#7251b8] border-2 border-[#D3C5F3]"} hover:-translate-y-px active:translate-y-px`}
              title="Menu d'actions"
            >
              <PlusCircle className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {showActions && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowActions(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bottom-12 left-0 z-50 w-64 bg-white rounded-2xl shadow-2xl border-2 border-[#DCD6F7] overflow-hidden max-h-[70vh] overflow-y-auto merci-scroll"
                  >
                    {/* Modes */}
                    <div className="p-2">
                      <p className="text-[10px] font-bold text-[#9575E8] px-2 py-1 font-body">MODES</p>
                      {[
                        { id: "explication", label: "🎓 Explication", color: "#7C3AED" },
                        { id: "feynman", label: "🧠 Feynman", color: "#EC4899" },
                        { id: "quiz_chrono", label: "🎯 Quiz Chrono", color: "#14B8A6" },
                        { id: "tuteur_visuel", label: "🧭 Tuteur visuel", color: "#8B5CF6" },
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => { selectMode(m.id); setShowActions(false); }}
                          disabled={loading}
                          style={tutorMode === m.id ? { background: m.color, color: "#fff" } : undefined}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition ${tutorMode === m.id ? "" : "text-[#2A1F45] hover:bg-[#F5F0FF]"} disabled:opacity-50`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    {/* Quick actions */}
                    <div className="p-2 border-t border-[#F5F0FF]">
                      <p className="text-[10px] font-bold text-[#9575E8] px-2 py-1 font-body">ACTIONS RAPIDES</p>
                      {ACTIONS.map((action, i) => (
                        <button
                          key={i}
                          onClick={() => { handleSend(action.prompt); onQuickActionNode?.(action.label); setShowActions(false); }}
                          disabled={loading}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-[#2A1F45] hover:bg-[#FFF8C9] transition disabled:opacity-50 flex items-center gap-2"
                        >
                          <action.icon className="w-3.5 h-3.5 text-[#9575E8] flex-shrink-0" />
                          {action.label}
                        </button>
                      ))}
                    </div>
                    {/* Session controls */}
                    <div className="p-2 border-t border-[#F5F0FF]">
                      <p className="text-[10px] font-bold text-[#9575E8] px-2 py-1 font-body">SESSION</p>
                      {onNewChat && (
                        <button onClick={() => { onNewChat(); setShowActions(false); }} className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-[#2A1F45] hover:bg-[#F5F0FF] transition flex items-center gap-2">
                          <PlusCircle className="w-3.5 h-3.5 text-[#9575E8] flex-shrink-0" /> Nouveau chat
                        </button>
                      )}
                      {onShowHistory && (
                        <button onClick={() => { onShowHistory(); setShowActions(false); }} className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-[#2A1F45] hover:bg-[#F5F0FF] transition flex items-center gap-2">
                          <History className="w-3.5 h-3.5 text-[#9575E8] flex-shrink-0" /> Historique
                        </button>
                      )}
                      <button onClick={() => { onToggleVoice(); }} className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-[#2A1F45] hover:bg-[#F5F0FF] transition flex items-center gap-2">
                        {voiceEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#9575E8] flex-shrink-0" /> : <VolumeX className="w-3.5 h-3.5 text-[#9575E8] flex-shrink-0" />}
                        {voiceEnabled ? "Couper la voix" : "Activer la voix"}
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          <SupportUpload
            ref={supportUploadRef}
            sessionKey={visualSessionKeyRef.current}
            subject={activeSubjectRef.current || subject}
            level={studentProfile?.level}
            chapter={startFocusRef.current.chapter}
            onSupportAttached={handleSupportAttached}
            disabled={loading}
          />
          <VoiceBubble
            onSend={(said) => handleSend(said)}
            onStopSpeaking={onStopSpeaking}
            onTranscript={(heard) => setInput(heard)}
            speaking={speaking}
            loading={loading}
            disabled={loading}
          />
          {/* Animated speaker indicator — shows when Georgie speaks, click to mute/unmute */}
          <button
            onClick={onToggleVoice}
            title={voiceEnabled ? "Couper la voix de Georgie" : "Activer la voix de Georgie"}
            className={`relative w-9 h-9 rounded-[12px] flex items-center justify-center transition-all flex-shrink-0 ${
              !voiceEnabled
                ? "bg-slate-100 text-slate-400 border-2 border-slate-200"
                : speaking
                ? "bg-emerald-50 text-emerald-600 border-2 border-emerald-300"
                : "bg-white text-[#7251b8] border-2 border-[#D3C5F3]"
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {voiceEnabled && speaking && (
              <motion.span
                className="absolute inset-0 rounded-[12px] border-2 border-emerald-400"
                animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
              />
            )}
            {voiceEnabled && speaking && (
              <span className="absolute -top-1 -right-1 flex gap-0.5">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="w-0.5 rounded-full bg-emerald-500"
                    animate={{ height: [3, 8, 3] }}
                    transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.12 }}
                    style={{ originY: "bottom" }}
                  />
                ))}
              </span>
            )}
          </button>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
            onPaste={(e) => {
              // Copier-coller une capture ou une photo directement dans le chat.
              const files = Array.from(e.clipboardData?.files || []);
              if (!files.length) return;
              e.preventDefault();
              supportUploadRef.current?.addFiles(files);
            }}
            placeholder="Parle ou écris à Georgie… 💬"
            className="flex-1 min-w-0 h-[36px] rounded-[12px] text-sm font-body bg-white border-2 border-[#D3C5F3] text-[#342850] placeholder:text-[#9b8db8] focus-visible:border-[#BCA6F1] focus-visible:ring-2 focus-visible:ring-[#BCA6F1]/30"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() && attachedSupports.length === 0}
            className="w-[36px] h-[36px] flex-shrink-0 rounded-[12px] flex items-center justify-center text-white transition-all bg-[#7C3AED] hover:bg-[#6D28D9] active:bg-[#5B21B6] hover:-translate-y-px active:translate-y-px hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BCA6F1] focus-visible:ring-offset-2 disabled:opacity-40"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Comprehension-question countdown — floating widget (bar) ou inline (open) */}
      {quizTimer && (
        <QuizTimer
          duration={quizTimer.duration}
          onExpire={handleQuizExpire}
          onCancel={() => setQuizTimer(null)}
        />
      )}

      {/* Retry button + error detail — en mode barre uniquement (en mode ouvert, le bouton est dans la bulle d'erreur) */}
      {!isOpen && messages.length > 0 && messages[messages.length - 1]?.isError && (
        <div className="fixed bottom-[60px] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1">
          {lastFailedTextRef.current && (
            <button
              onClick={() => { const t = lastFailedTextRef.current; lastFailedTextRef.current = null; lastErrorDetailRef.current = null; if (t) handleSend(t); }}
              className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#7C3AED] text-white text-sm font-bold shadow-lg hover:bg-[#6D28D9] transition active:scale-95"
            >
              <Send className="w-4 h-4" /> Réessayer
            </button>
          )}
          {lastErrorDetailRef.current && (
            <span className="text-[10px] text-gray-400 font-body max-w-md text-center px-2">
              {lastErrorDetailRef.current}
            </span>
          )}
        </div>
      )}
    </div>
  );
}