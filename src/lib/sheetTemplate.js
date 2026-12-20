import { getChapterFile } from "@/lib/chapterFiles";
import katex from "katex";

const SUBJECT_TEMPLATE = {
  "Histoire": "hg", "Géographie": "hg", "Histoire-Géographie": "hg", "EMC": "hg",
  "Mathématiques": "math", "Maths": "math",
  "SVT": "svt", "Physique-Chimie": "svt", "Sciences": "svt", "Enseignement Scientifique": "svt",
  "Français": "fr",
  "Grand Oral": "philo",
  "Technologie": "techno", "Techno": "techno",
  "Espagnol": "langues", "Allemand": "langues", "Arabe": "langues", "Anglais": "langues", "Langues": "langues",
  "Philosophie": "philo", "Philo": "philo",
  "Python": "python",
};

export function getTemplate(subject) {
  for (const [key, val] of Object.entries(SUBJECT_TEMPLATE)) {
    if (subject?.toLowerCase().includes(key.toLowerCase())) return val;
  }
  return "fr";
}

export function hasRealPdf(card) {
  return !!getChapterFile(card.subject, card.level, card.chapter);
}

export function buildPromptAndSchema(card) {
  const tpl = getTemplate(card.subject);
  const intro = `Tu es un professeur expert en ${card.subject} pour des élèves de collège/lycée français.
Génère une fiche de révision COMPLÈTE, RIGOUREUSE et PÉDAGOGIQUE sur le chapitre "${card.chapter}" (${card.subject}, ${card.level}).
Le contenu doit être clair, accessible et captivant. S'appuie exclusivement sur les programmes scolaires français officiels.
Tu DOIS remplir CHAQUE champ avec du contenu réel et substantiel — jamais de champ vide.

🔴 RÈGLE DE FORMATAGE MATHÉMATIQUE — LATEX OBLIGATOIRE 🔴
TOUTES les expressions mathématiques (formules, équations, calculs, variables avec indices/exposants, grandeurs physiques) DOIVENT être formatées en LaTeX standard :
- INLINE (dans le texte) : $expression$ — ex: $E = mc^2$, $v = \\frac{d}{t}$, $u_n$, $x^2$
- DISPLAY (bloc centré) : $$expression$$ — ex: $$P = 2 \\cdot (L + l)$$, $$A = \\frac{b \\cdot h}{2}$$
- JAMAIS de syntaxe brute visible (pas de "x^2" sans $, pas d'astérisques * pour la multiplication → utilise \\cdot).
- ÉCHAPPEMENT JSON : les antislashs LaTeX DOIVENT être doublement échappés dans le JSON (\\frac et NON \\frac), car JSON.parse supprime un antislash. Ex correct dans le JSON : "expression": "E = \\frac{1}{2}mv^2".
- Cette règle s'applique à TOUS les champs textuels du JSON (définitions, formules, exemples, étapes de résolution, propriétés, etc.).

Réponds en JSON avec les champs exacts ci-dessous.`;

  if (tpl === "hg") {
    return {
      prompt: `${intro}
JSON schema :
{ "sequence": "nom de la séquence", "chapitre": "${card.chapter}",
  "competences": ["compétence 1", "compétence 2", "compétence 3"],
  "reperes_spatiaux": ["lieu 1", "lieu 2"],
  "reperes_temporels": ["date ou période 1", "date ou période 2"],
  "acteurs": ["acteur/personnage clé 1", "acteur clé 2"],
  "evenements_majeurs": ["événement 1", "événement 2", "événement 3"],
  "concepts": [{"terme": "terme clé", "definition": "définition claire en 1-2 phrases"}],
  "axes_arguments": [{"axe": "axe de réflexion 1", "arguments": ["argument A (→ exemple concret)", "argument B (→ exemple concret)"]}],
  "schema_type": "chronologie",
  "schema_data": {"etapes": [{"titre": "Date ou époque", "description": "Événement ou étape clé"}]},
  "erreurs_a_eviter": ["erreur fréquente 1", "erreur fréquente 2"],
  "problematique": "question centrale du chapitre" }`,
      schema: {
        type: "object",
        properties: {
          sequence: { type: "string" },
          competences: { type: "array", items: { type: "string" } },
          reperes_spatiaux: { type: "array", items: { type: "string" } },
          reperes_temporels: { type: "array", items: { type: "string" } },
          acteurs: { type: "array", items: { type: "string" } },
          evenements_majeurs: { type: "array", items: { type: "string" } },
          concepts: { type: "array", items: { type: "object", properties: { terme: { type: "string" }, definition: { type: "string" } } } },
          axes_arguments: { type: "array", items: { type: "object", properties: { axe: { type: "string" }, arguments: { type: "array", items: { type: "string" } } } } },
          schema_type: { type: "string" },
          schema_data: { type: "object", properties: { etapes: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, description: { type: "string" } } } }, central: { type: "string" }, branches: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, description: { type: "string" } } } }, colonnes: { type: "array", items: { type: "string" } }, lignes: { type: "array", items: { type: "array", items: { type: "string" } } } } },
          erreurs_a_eviter: { type: "array", items: { type: "string" } },
          problematique: { type: "string" },
        },
      },
    };
  }
  if (tpl === "math") {
    return {
      prompt: `${intro}

⚠️ EXIGENCE DE COMPLÉTUDE — Ne TRONQUE AUCUN contenu :
- Liste TOUTES les formules du chapitre (au moins 4 à 6), chacune avec un EXEMPLE NUMÉRIQUE COMPLET et RÉSOLU (valeurs réelles, étapes de calcul détaillées, résultat final avec unité).
- Pour CHAQUE question type, fournis une résolution COMPLÈTE étape par étape avec de VRAIES applications numériques (pas de "..." ni de texte abrégé).
- Les définitions et théorèmes doivent être énoncés en entier, avec leurs hypothèses et conditions d'application.
- 🧮 FORMULES EN LATEX : Toutes les formules et équations DOIVENT être écrites en notation LaTeX entre $...$ (ex: $E_c = \\frac{1}{2}mv^2$, $\\Delta U = Q - W$, $\\Phi = \\frac{T_c - T_f}{R_{th}}$). N'utilise JAMAIS d'astérisques (*) ou d'underscores bruts pour la multiplication ou les indices — utilise \\cdot, _{...}, ^{...}.

JSON schema :
{ "sequence": "nom de la séquence", "chapitre": "${card.chapter}",
  "competences": ["compétence 1 (rédigée en phrase complète)", "compétence 2", "compétence 3"],
  "priorites_theoremes": ["théorème ou propriété 1 — énoncé complet avec hypothèses", "théorème 2 — énoncé complet"],
  "formules": [{"nom": "nom de la formule", "expression": "formule en notation LaTeX entre $...$ (ex: $E_c = \\frac{1}{2}mv^2$)", "exemple": "Application numérique COMPLÈTE en LaTeX entre $...$ avec toutes les étapes et le résultat final"}],
  "questions_types": [{"question": "énoncé complet d'une question type d'examen", "etapes": ["étape 1 détaillée avec calcul numérique réel", "étape 2 avec application des valeurs", "étape 3 avec résultat final et unité", "étape de vérification/conclusion"]}],
  "schema_type": "Choisis : 'tableau' (comparaisons/numération), 'flowchart' (procédé/cycle/étapes), ou 'mindmap' (causes→effets)",
  "schema_data": {"etapes": [{"titre": "...", "description": "..."}], "colonnes": ["..."], "lignes": [["..."]], "central": "...", "branches": [{"titre": "...", "description": "..."}]},
  "processus_algo": "lien avec algorithme/scratch/technologie si applicable ou 'Non applicable'",
  "erreurs_a_eviter": ["erreur fréquente 1 — comment l'éviter", "erreur fréquente 2 — comment l'éviter"] }`,
      schema: {
        type: "object",
        properties: {
          sequence: { type: "string" },
          competences: { type: "array", items: { type: "string" } },
          priorites_theoremes: { type: "array", items: { type: "string" } },
          formules: { type: "array", items: { type: "object", properties: { nom: { type: "string" }, expression: { type: "string" }, exemple: { type: "string" } } } },
          questions_types: { type: "array", items: { type: "object", properties: { question: { type: "string" }, etapes: { type: "array", items: { type: "string" } } } } },
          schema_type: { type: "string" },
          schema_data: { type: "object", properties: { etapes: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, description: { type: "string" } } } }, central: { type: "string" }, branches: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, description: { type: "string" } } } }, colonnes: { type: "array", items: { type: "string" } }, lignes: { type: "array", items: { type: "array", items: { type: "string" } } } } },
          processus_algo: { type: "string" },
          erreurs_a_eviter: { type: "array", items: { type: "string" } },
        },
      },
    };
  }
  if (tpl === "svt") {
    return {
      prompt: `${intro}

⚠️ EXIGENCE DE COMPLÉTUDE — Ne TRONQUE AUCUN contenu :
- Décris CHAQUE mécanisme/propriété en phrases complètes et rigoureuses (pas de liste vague).
- Pour CHAQUE question type, fournis une réponse RÉDIGÉE COMPLÈTE étape par étape (définition → mécanisme → schéma → conclusion), avec un exemple concret tiré du programme.
- Les définitions scientifiques doivent être précises et complètes, avec le vocabulaire scientifique exact.
- Toute formule ou relation quantitative doit être accompagnée d'une application numérique réelle.
- 🧮 FORMULES EN LATEX : Toutes les formules DOIVENT être en notation LaTeX entre $...$ (ex: $\\Phi = \\frac{T_c - T_f}{R_{th}}$). JAMAIS d'astérisques ou underscores bruts.

JSON schema :
{ "sequence": "nom de la séquence", "chapitre": "${card.chapter}",
  "competences": ["compétence 1 rédigée en phrase complète", "compétence 2", "compétence 3"],
  "proprietes_cles": ["propriété ou mécanisme clé 1 — explication complète en 1-2 phrases", "propriété 2 — explication complète"],
  "notions_definitions": [{"terme": "terme scientifique précis", "definition": "définition scientifique complète et rigoureuse en 2-3 phrases"}],
  "questions_types": [{"question": "énoncé complet d'une question type d'examen", "etapes_reponse": ["étape 1: définition des termes scientifiques", "étape 2: description complète du mécanisme", "étape 3: exemple concret du programme", "étape 4: conclusion / impact"]}],
  "formules": ["formule en notation LaTeX entre $...$ (ex: $\\Phi = \\frac{T_c - T_f}{R_{th}}$) avec application numérique réelle si applicable, sinon 'Non applicable'"],
  "schema_type": "Choisis : 'flowchart' (cycle/procédé), 'mindmap' (causes→effets), ou 'tableau' (comparaisons)",
  "schema_data": {"etapes": [{"titre": "...", "description": "..."}], "central": "...", "branches": [{"titre": "...", "description": "..."}], "colonnes": ["..."], "lignes": [["..."]]},
  "erreurs_a_eviter": ["erreur fréquente 1 — comment l'éviter", "erreur fréquente 2 — comment l'éviter"] }`,
      schema: {
        type: "object",
        properties: {
          sequence: { type: "string" },
          competences: { type: "array", items: { type: "string" } },
          proprietes_cles: { type: "array", items: { type: "string" } },
          notions_definitions: { type: "array", items: { type: "object", properties: { terme: { type: "string" }, definition: { type: "string" } } } },
          questions_types: { type: "array", items: { type: "object", properties: { question: { type: "string" }, etapes_reponse: { type: "array", items: { type: "string" } } } } },
          formules: { type: "array", items: { type: "string" } },
          schema_type: { type: "string" },
          schema_data: { type: "object", properties: { etapes: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, description: { type: "string" } } } }, central: { type: "string" }, branches: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, description: { type: "string" } } } }, colonnes: { type: "array", items: { type: "string" } }, lignes: { type: "array", items: { type: "array", items: { type: "string" } } } } },
          erreurs_a_eviter: { type: "array", items: { type: "string" } },
        },
      },
    };
  }
  if (tpl === "techno") {
    return {
      prompt: `${intro}
  JSON schema :
  { "sequence": "nom de la séquence", "chapitre": "${card.chapter}",
  "competences": ["compétence 1", "compétence 2"],
  "besoin_fonction": "Description du besoin auquel l'objet répond et sa fonction d'usage",
  "chaine_info": ["acquérir: ...", "traiter: ...", "communiquer: ..."],
  "chaine_energie": ["alimenter: ...", "distribuer: ...", "convertir: ...", "transmettre: ..."],
  "vocab_technique": [{"terme": "terme technique", "definition": "définition simple", "exemple": "exemple d'application"}],
  "evolution": ["Invention / Origine: ...", "Évolution des matériaux & de l'énergie: ...", "Analyse du Cycle de Vie (ACV): ..."],
  "programmes_scratch": "Description des programmes Scratch possibles ou non pour cet objet",
  "erreurs_a_eviter": ["erreur fréquente 1", "erreur fréquente 2"] }`,
      schema: {
        type: "object",
        properties: {
          sequence: { type: "string" },
          competences: { type: "array", items: { type: "string" } },
          besoin_fonction: { type: "string" },
          chaine_info: { type: "array", items: { type: "string" } },
          chaine_energie: { type: "array", items: { type: "string" } },
          vocab_technique: { type: "array", items: { type: "object", properties: { terme: { type: "string" }, definition: { type: "string" }, exemple: { type: "string" } } } },
          evolution: { type: "array", items: { type: "string" } },
          programmes_scratch: { type: "string" },
          erreurs_a_eviter: { type: "array", items: { type: "string" } },
        },
      },
    };
  }
  if (tpl === "langues") {
    return {
      prompt: `${intro}
  JSON schema :
  { "sequence": "nom de la séquence (ex: The American Dream, Art et pouvoir)", "chapitre": "${card.chapter}",
  "competences": ["compétence 1", "compétence 2"],
  "lexique": [{"mot": "mot clé", "traduction": "traduction", "contexte": "phrase d'exemple"}],
  "etude_documents": [{"type": "type de document", "auteur_source": "auteur/source", "idee_principale": "idée principale", "lien_thematique": "lien avec la thématique"}],
  "grammaire": {"regle": "nom de la règle", "structure": "structure ou formule", "exemple": "exemple", "pieges": ["piège 1", "piège 2"]},
  "erreurs_a_eviter": ["erreur fréquente 1", "erreur fréquente 2"],
  "questions_types": [{"type": "type de question", "etapes": ["étape 1", "étape 2"]}],
  "schema_type": "mindmap",
  "schema_data": {"central": "...", "branches": [{"titre": "...", "description": "..."}]} }`,
      schema: {
        type: "object",
        properties: {
          sequence: { type: "string" },
          competences: { type: "array", items: { type: "string" } },
          lexique: { type: "array", items: { type: "object", properties: { mot: { type: "string" }, traduction: { type: "string" }, contexte: { type: "string" } } } },
          etude_documents: { type: "array", items: { type: "object", properties: { type: { type: "string" }, auteur_source: { type: "string" }, idee_principale: { type: "string" }, lien_thematique: { type: "string" } } } },
          grammaire: { type: "object", properties: { regle: { type: "string" }, structure: { type: "string" }, exemple: { type: "string" }, pieges: { type: "array", items: { type: "string" } } } },
          erreurs_a_eviter: { type: "array", items: { type: "string" } },
          questions_types: { type: "array", items: { type: "object", properties: { type: { type: "string" }, etapes: { type: "array", items: { type: "string" } } } } },
          schema_type: { type: "string" },
          schema_data: { type: "object", properties: { central: { type: "string" }, branches: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, description: { type: "string" } } } } } },
        },
      },
    };
  }
  if (tpl === "python") {
    return {
      prompt: `${intro}
  JSON schema :
  { "sequence": "nom de la séquence", "chapitre": "${card.chapter}",
  "competences": ["compétence 1", "compétence 2"],
  "concepts": [{"terme": "concept clé", "definition": "définition claire", "exemple_code": "snippet Python illustratif"}],
  "syntaxe": [{"structure": "nom de la structure", "code": "code Python", "explication": "explication ligne par ligne"}],
  "pieges_courants": [{"erreur": "erreur fréquente", "cause": "pourquoi ça arrive", "correction": "comment corriger"}],
  "exercices": [{"enonce": "énoncé de l'exercice", "indice": "indice", "solution": "code solution"}],
  "bonnes_pratiques": ["pratique 1", "pratique 2", "pratique 3"],
  "schema_type": "flowchart",
  "schema_data": {"etapes": [{"titre": "étape 1", "description": "description"}]} }`,
      schema: {
        type: "object",
        properties: {
          sequence: { type: "string" },
          competences: { type: "array", items: { type: "string" } },
          concepts: { type: "array", items: { type: "object", properties: { terme: { type: "string" }, definition: { type: "string" }, exemple_code: { type: "string" } } } },
          syntaxe: { type: "array", items: { type: "object", properties: { structure: { type: "string" }, code: { type: "string" }, explication: { type: "string" } } } },
          pieges_courants: { type: "array", items: { type: "object", properties: { erreur: { type: "string" }, cause: { type: "string" }, correction: { type: "string" } } } },
          exercices: { type: "array", items: { type: "object", properties: { enonce: { type: "string" }, indice: { type: "string" }, solution: { type: "string" } } } },
          bonnes_pratiques: { type: "array", items: { type: "string" } },
          schema_type: { type: "string" },
          schema_data: { type: "object", properties: { etapes: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, description: { type: "string" } } } } } },
        },
      },
    };
  }
  if (tpl === "philo") {
    return {
      prompt: `${intro}
  JSON schema :
  { "sequence": "nom de la séquence (ex: La Culture / Le Sujet / Morale et Politique)", "chapitre": "${card.chapter}",
  "notions_programme": "notion(s) du programme (ex: Le Bonheur, Le Devoir)",
  "relatedNotions": ["2 à 4 notions COMPLÉMENTAIRES du programme officiel liées à ce chapitre (parmi: La conscience, L'inconscient, Autrui, Le désir, La perception, Le langage, L'art, La religion, Le travail, La raison, La vérité, La démonstration, Le vivant, La liberté, Le devoir, Le bonheur, La justice et le droit)"],
  "competences": ["compétence 1", "compétence 2"],
  "problematique": "question principale que pose ce chapitre",
  "enjeu": "en quoi cette question est cruciale pour l'existence / la société",
  " raisonnement": [{"these_a": "thèse A", "these_b": "thèse B (MAIS...)"}],
  "definitions_cles": [{"notion": "notion", "sens_commun": "définition basique", "sens_philosophique": "définition rigoureuse"}],
  "exemples_couples": [{"nom": "En fait / En droit", "partie1": "définition partie 1", "partie2": "définition partie 2"}],
  "concepts_cles": ["mot-clé 1 directement rattaché à la notion", "mot-clé 2", "mot-clé 3", "mot-clé 4"],
  "auteurs": [{"nom": "nom de l'auteur", "oeuvre": "titre de l'œuvre", "these": "ce qu'il soutient en 1 phrase", "argument": "comment il le démontre", "citation": "citation clé"}],
  "etymologie": [{"terme": "terme clé", "origine": "origine étymologique (latin, grec) + sens original"}],
  "synonymes_antonymes": {"synonymes": ["synonyme ou concept proche 1", "synonyme 2"], "antonymes": ["antonyme ou concept opposé 1", "antonyme 2"]},
  "erreurs_a_eviter": ["erreur fréquente 1", "erreur fréquente 2"] }`,
      schema: {
        type: "object",
        properties: {
          sequence: { type: "string" },
          notions_programme: { type: "string" },
          relatedNotions: { type: "array", items: { type: "string" } },
          competences: { type: "array", items: { type: "string" } },
          problematique: { type: "string" },
          enjeu: { type: "string" },
          raisonnement: { type: "array", items: { type: "object", properties: { these_a: { type: "string" }, these_b: { type: "string" } } } },
          definitions_cles: { type: "array", items: { type: "object", properties: { notion: { type: "string" }, sens_commun: { type: "string" }, sens_philosophique: { type: "string" } } } },
          exemples_couples: { type: "array", items: { type: "object", properties: { nom: { type: "string" }, partie1: { type: "string" }, partie2: { type: "string" } } } },
          concepts_cles: { type: "array", items: { type: "string" } },
          auteurs: { type: "array", items: { type: "object", properties: { nom: { type: "string" }, oeuvre: { type: "string" }, these: { type: "string" }, argument: { type: "string" }, citation: { type: "string" } } } },
          etymologie: { type: "array", items: { type: "object", properties: { terme: { type: "string" }, origine: { type: "string" } } } },
          synonymes_antonymes: { type: "object", properties: { synonymes: { type: "array", items: { type: "string" } }, antonymes: { type: "array", items: { type: "string" } } } },
          erreurs_a_eviter: { type: "array", items: { type: "string" } },
        },
      },
    };
  }
  return {
    prompt: `${intro}
  JSON schema :
    { "sequence": "nom de la séquence", "chapitre": "${card.chapter}",
      "competences": ["compétence 1", "compétence 2"],
      "definitions": [{"terme": "notion littéraire clé", "definition": "définition claire"}],
      "arguments_principaux": ["argument / axe 1", "argument 2", "argument 3"],
      "methode_redaction": ["étape méthodologique 1", "étape 2", "étape 3"],
      "exemples_oeuvres": [{"titre": "titre de l'œuvre", "auteur": "auteur", "pertinence": "pourquoi cette œuvre illustre le chapitre"}],
      "schema_type": "Choisis : 'mindmap' (relations entre notions), 'flowchart' (étapes rédactionnelles), ou 'tableau' (comparaisons)",
      "schema_data": {"etapes": [{"titre": "...", "description": "..."}], "central": "...", "branches": [{"titre": "...", "description": "..."}], "colonnes": ["..."], "lignes": [["..."]]},
      "erreurs_a_eviter": ["erreur fréquente 1", "erreur fréquente 2"] }`,
    schema: {
      type: "object",
      properties: {
        sequence: { type: "string" },
        competences: { type: "array", items: { type: "string" } },
        definitions: { type: "array", items: { type: "object", properties: { terme: { type: "string" }, definition: { type: "string" } } } },
        arguments_principaux: { type: "array", items: { type: "string" } },
        methode_redaction: { type: "array", items: { type: "string" } },
        exemples_oeuvres: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, auteur: { type: "string" }, pertinence: { type: "string" } } } },
        schema_type: { type: "string" },
        schema_data: { type: "object", properties: { etapes: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, description: { type: "string" } } } }, central: { type: "string" }, branches: { type: "array", items: { type: "object", properties: { titre: { type: "string" }, description: { type: "string" } } } }, colonnes: { type: "array", items: { type: "string" } }, lignes: { type: "array", items: { type: "array", items: { type: "string" } } } } },
        erreurs_a_eviter: { type: "array", items: { type: "string" } },
      },
    },
  };
  }

export function esc(s) {
  return (s == null ? "" : String(s)).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ── Rendu LaTeX (KaTeX) dans le HTML des fiches ──
// Détecte les délimiteurs $...$ (inline) et $$...$$ (display), rend le LaTeX
// avec katex.renderToString, et échappe le reste en HTML sûr.
// Répare aussi les antislashs cassés par JSON.parse (\t → tab, \n → newline…).
function repairJsonLatex(text) {
  return String(text || "")
    .replace(/\x09(imes|ext|heta|au|an|anh|ab)/g, "\\t$1")
    .replace(/\x0C(rac|orall)/g, "\\f$1")
    .replace(/\x0A(eq|ewline|abla|u|ot)/g, "\\n$1")
    .replace(/\x0D(ight|angle|ho)/g, "\\r$1")
    .replace(/\x08(ar|eta|igl|igr|f|oldsymbol)/g, "\\b$1")
    .replace(/\\\\/g, "\\");
}

export function mathHtml(s) {
  if (s == null) return "";
  const text = repairJsonLatex(String(s));
  // Split par délimiteurs math : $$...$$ (display), $...$ (inline), \[...\], \(...\)
  const regex = /(\$\$[\s\S]*?\$\$|\$[^$]*?\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(esc(text.slice(lastIndex, match.index)));
    const raw = match[0];
    let latex, display;
    if (raw.startsWith("$$") || raw.startsWith("\\[")) {
      latex = raw.replace(/^\$\$|\$\$$/g, "").replace(/^\\\[|\\\]$/g, "").trim();
      display = true;
    } else {
      latex = raw.replace(/^\$|\$$/g, "").replace(/^\\\(|\\\)$/g, "").trim();
      display = false;
    }
    try {
      parts.push(katex.renderToString(latex, { displayMode: display, throwOnError: false }));
    } catch {
      parts.push(esc(raw));
    }
    lastIndex = match.lastIndex;
  }
  if (lastIndex < text.length) parts.push(esc(text.slice(lastIndex)));
  return parts.join("");
}

// ── Table cell helpers ──
function list(arr) {
  if (!arr || !arr.length) return "<em style='color:#9CA3AF;'>Aucune donnée générée.</em>";
  return arr.map((x) => `<div style="margin-bottom:4px;">• ${mathHtml(x)}</div>`).join("");
}

function numList(arr) {
  if (!arr || !arr.length) return "<em style='color:#9CA3AF;'>Aucune donnée générée.</em>";
  return arr.map((x, i) => `<div style="margin-bottom:4px;"><strong>${i + 1}.</strong> ${mathHtml(x)}</div>`).join("");
}

function alertList(arr) {
  if (!arr || !arr.length) return "<em style='color:#9CA3AF;'>Aucune donnée générée.</em>";
  return `<div style="background:#FEE2E2; border:1px solid #FCA5A5; border-radius:8px; padding:8px 12px;">${arr.map((x) => `<div style="margin-bottom:4px; color:#991B1B;">⚠️ ${mathHtml(x)}</div>`).join("")}</div>`;
}

// A table row: left = section label, right = content
function tableRow(label, content, rowBg) {
  return `<tr style="border-bottom:1px solid #E5E7EB;">
    <td style="padding:12px; background:${rowBg || "#F9FAFB"}; font-weight:700; vertical-align:top; width:28%; color:#374151; font-size:13px; border-right:1px solid #E5E7EB;">${label}</td>
    <td style="padding:12px; vertical-align:top; font-size:13px; line-height:1.65; color:#374151;">${content}</td>
  </tr>`;
}

// 2-column definition table
function defTable(items) {
  if (!items || !items.length) return "<em style='color:#9CA3AF;'>Aucune donnée générée.</em>";
  return `<table style="border-collapse:collapse; width:100%; font-size:12px; border-radius:8px; overflow:hidden;">
    <thead><tr style="background:#EDE9FE; color:#7C3AED;">
      <th style="padding:6px 10px; border:1px solid #DDD6FE; text-align:left; width:30%;">Terme / Notion</th>
      <th style="padding:6px 10px; border:1px solid #DDD6FE; text-align:left;">Définition</th>
    </tr></thead>
    <tbody>${items.map((c, i) => `<tr style="background:${i % 2 ? "#FAF5FF" : "#fff"};">
      <td style="padding:6px 10px; border:1px solid #DDD6FE; font-weight:700;">${mathHtml(c.terme)}</td>
      <td style="padding:6px 10px; border:1px solid #DDD6FE;">${mathHtml(c.definition)}</td>
    </tr>`).join("")}</tbody>
  </table>`;
}

// 3-column formula table
function formulaTable(items) {
  if (!items || !items.length) return "<em style='color:#9CA3AF;'>Aucune donnée générée.</em>";
  return items.map((f) => `<div style="margin-bottom:12px;">
    <div style="font-weight:700; color:#7C3AED; margin-bottom:4px; font-size:13px;">📐 ${mathHtml(f.nom)}</div>
    <div style="background:#EDE9FE; border-left:4px solid #7C3AED; border-radius:8px; padding:10px 14px; font-size:15px; text-align:center; color:#4C1D95;">${mathHtml(f.expression)}</div>
    <div style="background:#CCFBF1; border-left:4px solid #0D9488; border-radius:8px; padding:8px 12px; margin-top:6px;">
      <div style="font-size:10px; font-weight:700; color:#0D9488; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:3px;">💡 Application numérique</div>
      <div style="font-size:13px; color:#134E4A; line-height:1.6;">${mathHtml(f.exemple)}</div>
    </div>
  </div>`).join("");
}

// ── SMART SCHEMA RENDERER — chooses visualization type intelligently ──
const SCHEMA_COLORS = [
  { bg: "#CCFBF1", border: "#0D9488", text: "#0D9488" },
  { bg: "#FEF3C7", border: "#D97706", text: "#92400E" },
  { bg: "#FCE7F3", border: "#BE185D", text: "#BE185D" },
  { bg: "#EDE9FE", border: "#7C3AED", text: "#7C3AED" },
  { bg: "#DBEAFE", border: "#2563EB", text: "#1D4ED8" },
];

function renderSchema(data, card, tpl) {
  const ch = (card.chapter + " " + card.subject).toLowerCase();
  const st = (data.schema_type || "").toLowerCase();
  const sd = data.schema_data || {};

  // ── Numeration table (Math) — always a table ──
  if (ch.includes("numér") || ch.includes("décim")) return renderNumerationTable();

  // ── Use schema_type from AI ──
  if (st === "chronologie") return renderChronologie(sd, data);
  if (st === "flowchart") return renderFlowchart(sd);
  if (st === "mindmap") return renderMindmap(sd);
  if (st === "tableau") return renderSchemaTable(sd, data, card, tpl);

  // ── Auto-detect based on template when schema_type is missing ──
  if (tpl === "hg") return renderChronologie(sd, data);
  if (tpl === "svt") return renderFlowchart(sd);
  if (tpl === "fr") return renderMindmap(sd);
  return renderSchemaTable(sd, data, card, tpl);
}

function renderNumerationTable() {
  return `<table style="border-collapse:collapse; width:100%; text-align:center; font-size:12px; border-radius:8px; overflow:hidden;">
    <thead>
      <tr style="background:#FEF3C7; color:#92400E;">
        <th style="padding:8px; border:1px solid #FDE68A;">Centaines</th>
        <th style="padding:8px; border:1px solid #FDE68A;">Dizaines</th>
        <th style="padding:8px; border:1px solid #FDE68A;">Unités</th>
        <th style="padding:8px; border:1px solid #FDE68A; background:#FDE68A; font-weight:900;">,</th>
        <th style="padding:8px; border:1px solid #FDE68A;">Dixièmes</th>
        <th style="padding:8px; border:1px solid #FDE68A;">Centièmes</th>
        <th style="padding:8px; border:1px solid #FDE68A;">Millièmes</th>
      </tr>
      <tr style="background:#FFFBEB; color:#92400E;">
        <td style="padding:6px; border:1px solid #FDE68A; font-weight:700;">C</td>
        <td style="padding:6px; border:1px solid #FDE68A; font-weight:700;">D</td>
        <td style="padding:6px; border:1px solid #FDE68A; font-weight:700;">U</td>
        <td style="padding:6px; border:1px solid #FDE68A; font-weight:900;">,</td>
        <td style="padding:6px; border:1px solid #FDE68A; font-weight:700;">1/10</td>
        <td style="padding:6px; border:1px solid #FDE68A; font-weight:700;">1/100</td>
        <td style="padding:6px; border:1px solid #FDE68A; font-weight:700;">1/1000</td>
      </tr>
    </thead>
    <tbody>
      <tr style="background:#fff;">
        <td style="padding:8px; border:1px solid #FDE68A; font-size:16px; font-weight:700;">3</td>
        <td style="padding:8px; border:1px solid #FDE68A; font-size:16px; font-weight:700;">4</td>
        <td style="padding:8px; border:1px solid #FDE68A; font-size:16px; font-weight:700;">5</td>
        <td style="padding:8px; border:1px solid #FDE68A; font-size:16px; font-weight:900;">,</td>
        <td style="padding:8px; border:1px solid #FDE68A; font-size:16px; font-weight:700;">6</td>
        <td style="padding:8px; border:1px solid #FDE68A; font-size:16px; font-weight:700;">7</td>
        <td style="padding:8px; border:1px solid #FDE68A; font-size:16px; font-weight:700;">8</td>
      </tr>
      <tr style="background:#F0FDF4; color:#166534;">
        <td colspan="3" style="padding:6px; border:1px solid #FDE68A;">→ Partie entière : 345</td>
        <td style="border:1px solid #FDE68A;">,</td>
        <td colspan="3" style="padding:6px; border:1px solid #FDE68A;">→ Partie décimale : 678</td>
      </tr>
    </tbody>
  </table>
  <p style="font-size:11px; color:#6B7280; margin-top:8px; text-align:center;">Exemple : 345,678 = 3×100 + 4×10 + 5×1 + 6×0,1 + 7×0,01 + 8×0,001</p>`;
}

// ── Flowchart: vertical blocks connected with ↓ arrows (cycles, processes) ──
function renderFlowchart(sd) {
  const etapes = sd.etapes || [];
  if (!etapes.length) return "<em style='color:#9CA3AF;'>Aucune donnée générée.</em>";
  return `<div style="display:flex; flex-direction:column; gap:8px; align-items:center;">
    ${etapes.map((etape, i) => `
      <div style="background:${SCHEMA_COLORS[i % SCHEMA_COLORS.length].bg}; border:2px solid ${SCHEMA_COLORS[i % SCHEMA_COLORS.length].border}; border-radius:12px; padding:10px 24px; text-align:center; max-width:340px;">
        <div style="font-weight:700; font-size:13px; color:${SCHEMA_COLORS[i % SCHEMA_COLORS.length].text};">${i + 1}. ${mathHtml(etape.titre)}</div>
        ${etape.description ? `<div style="font-size:11px; color:#4B5563; margin-top:4px;">${mathHtml(etape.description)}</div>` : ""}
      </div>
      ${i < etapes.length - 1 ? '<div style="font-size:20px; color:#7C3AED; line-height:1;">↓</div>' : ""}`).join("")}
  </div>`;
}

// ── Chronologie: horizontal blocks connected with → arrows (HG, timelines) ──
function renderChronologie(sd, data) {
  const etapes = sd.etapes || data.evenements_majeurs?.map((e, i) => ({ titre: `Étape ${i + 1}`, description: e })) || [];
  if (!etapes.length) return "<em style='color:#9CA3AF;'>Aucune donnée générée.</em>";
  return `<div style="display:flex; align-items:center; flex-wrap:wrap; justify-content:center; gap:0;">
    ${etapes.map((etape, i) => `
      <div style="display:flex; align-items:center;">
        <div style="background:${SCHEMA_COLORS[i % SCHEMA_COLORS.length].bg}; border:2px solid ${SCHEMA_COLORS[i % SCHEMA_COLORS.length].border}; border-radius:12px; padding:10px 16px; text-align:center; min-width:120px; max-width:200px; margin:4px;">
          <div style="font-weight:700; font-size:12px; color:${SCHEMA_COLORS[i % SCHEMA_COLORS.length].text};">${mathHtml(etape.titre)}</div>
          ${etape.description ? `<div style="font-size:11px; color:#4B5563; margin-top:4px;">${mathHtml(etape.description)}</div>` : ""}
        </div>
        ${i < etapes.length - 1 ? '<div style="font-size:22px; color:#6B7280; padding:0 6px;">→</div>' : ""}
      </div>`).join("")}
  </div>`;
}

// ── Mindmap: central node + branches with connectors (cause→effect, relations) ──
function renderMindmap(sd) {
  const central = sd.central || "Chapitre";
  const branches = sd.branches || [];
  if (!branches.length) return "<em style='color:#9CA3AF;'>Aucune donnée générée.</em>";
  return `<div style="display:flex; flex-direction:column; align-items:center; gap:16px;">
    <div style="background:linear-gradient(135deg, #7C3AED, #6D28D9); color:white; border-radius:50px; padding:12px 32px; font-weight:700; text-align:center; font-size:14px; box-shadow:0 4px 12px rgba(124,58,237,0.3);">${mathHtml(central)}</div>
    <div style="font-size:18px; color:#7C3AED;">↕</div>
    <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center; max-width:600px;">
      ${branches.map((b, i) => `
        <div style="background:${SCHEMA_COLORS[i % SCHEMA_COLORS.length].bg}; border:2px solid ${SCHEMA_COLORS[i % SCHEMA_COLORS.length].border}; border-radius:12px; padding:10px 16px; max-width:180px;">
          <div style="font-weight:700; font-size:12px; color:${SCHEMA_COLORS[i % SCHEMA_COLORS.length].text};">↳ ${mathHtml(b.titre)}</div>
          ${b.description ? `<div style="font-size:11px; color:#4B5563; margin-top:4px;">${mathHtml(b.description)}</div>` : ""}
        </div>`).join("")}
    </div>
  </div>`;
}

// ── Tableau: structured table (numeration, comparisons) ──
function renderSchemaTable(sd, data, card, tpl) {
  // Use schema_data if available
  if (sd.colonnes && sd.lignes) {
    return `<table style="border-collapse:collapse; width:100%; font-size:12px; border-radius:8px; overflow:hidden;">
      <thead><tr style="background:#EDE9FE; color:#7C3AED;">${sd.colonnes.map((c) => `<th style="padding:6px 10px; border:1px solid #DDD6FE;">${mathHtml(c)}</th>`).join("")}</tr></thead>
      <tbody>${sd.lignes.map((row, i) => `<tr style="background:${i % 2 ? "#FAF5FF" : "#fff"};">${row.map((cell) => `<td style="padding:6px 10px; border:1px solid #DDD6FE;">${mathHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>`;
  }
  // Fallbacks based on template data
  if (tpl === "hg" && data.evenements_majeurs?.length) {
    return `<table style="border-collapse:collapse; width:100%; font-size:12px;"><thead><tr style="background:#CCFBF1; color:#0D9488;"><th style="padding:8px; border:1px solid #99F6E4; width:10%;">N°</th><th style="padding:8px; border:1px solid #99F6E4; text-align:left;">Événement</th></tr></thead><tbody>${data.evenements_majeurs.map((e, i) => `<tr style="background:${i % 2 ? "#F0FDFA" : "#fff"};"><td style="padding:8px; border:1px solid #99F6E4; text-align:center; font-weight:700;">${i + 1}</td><td style="padding:8px; border:1px solid #99F6E4;">${mathHtml(e)}</td></tr>`).join("")}</tbody></table>`;
  }
  if (tpl === "math" && data.formules?.length) return formulaTable(data.formules);
  if (tpl === "svt" && data.notions_definitions?.length) return defTable(data.notions_definitions);
  if (tpl === "fr" && data.exemples_oeuvres?.length) {
    return `<table style="border-collapse:collapse; width:100%; font-size:12px;"><thead><tr style="background:#FCE7F3; color:#BE185D;"><th style="padding:6px 10px; border:1px solid #FBCFE8;">Titre</th><th style="padding:6px 10px; border:1px solid #FBCFE8;">Auteur</th><th style="padding:6px 10px; border:1px solid #FBCFE8;">Pertinence</th></tr></thead><tbody>${data.exemples_oeuvres.map((o, i) => `<tr style="background:${i % 2 ? "#FDF2F8" : "#fff"};"><td style="padding:6px 10px; border:1px solid #FBCFE8; font-weight:700;">${mathHtml(o.titre)}</td><td style="padding:6px 10px; border:1px solid #FBCFE8;">${mathHtml(o.auteur)}</td><td style="padding:6px 10px; border:1px solid #FBCFE8; font-style:italic;">${mathHtml(o.pertinence)}</td></tr>`).join("")}</tbody></table>`;
  }
  const defs = data.concepts || data.notions_definitions || data.definitions || [];
  if (defs.length) return defTable(defs);
  return `<table style="border-collapse:collapse; width:100%; font-size:12px;"><thead><tr style="background:#EDE9FE; color:#7C3AED;"><th style="padding:8px; border:1px solid #DDD6FE;">Élément clé</th><th style="padding:8px; border:1px solid #DDD6FE;">Description</th></tr></thead><tbody><tr><td style="padding:8px; border:1px solid #DDD6FE; font-weight:700;">Chapitre</td><td style="padding:8px; border:1px solid #DDD6FE;">${mathHtml(card.chapter)}</td></tr><tr style="background:#FAF5FF;"><td style="padding:8px; border:1px solid #DDD6FE; font-weight:700;">Matière</td><td style="padding:8px; border:1px solid #DDD6FE;">${mathHtml(card.subject)}</td></tr></tbody></table>`;
}

// ── Method / Questions content per template ──
function methodContent(data, tpl) {
  if (tpl === "hg" && data.axes_arguments?.length) {
    return data.axes_arguments.map((ax, i) => `<div style="margin-bottom:10px;"><div style="font-weight:700; color:#1D4ED8; margin-bottom:4px;">${i + 1}. ${mathHtml(ax.axe)}</div>${(ax.arguments || []).map((a) => `<div style="padding-left:14px; margin-bottom:2px;">→ ${mathHtml(a)}</div>`).join("")}</div>`).join("");
  }
  if (tpl === "math" && data.questions_types?.length) {
    return data.questions_types.map((q, i) => `<div style="margin-bottom:12px; padding:10px; background:#FFFBEB; border-radius:8px; border-left:3px solid #F59E0B;">
      <div style="font-weight:700; color:#1D4ED8; margin-bottom:6px; font-size:13px;">${i + 1}. ${mathHtml(q.question)}</div>
      ${(q.etapes || []).map((e, j) => `<div style="padding-left:4px; margin-bottom:3px; font-size:12px; color:#374151; line-height:1.6;"><span style="background:#7C3AED; color:#fff; border-radius:50%; padding:1px 7px; font-weight:700; font-size:10px; margin-right:6px;">${j + 1}</span> ${mathHtml(e)}</div>`).join("")}
    </div>`).join("");
  }
  if (tpl === "svt" && data.questions_types?.length) {
    return data.questions_types.map((q, i) => `<div style="margin-bottom:10px;"><div style="font-weight:700; color:#1D4ED8; margin-bottom:4px;">${i + 1}. ${mathHtml(q.question)}</div>${(q.etapes_reponse || []).map((e) => `<div style="padding-left:14px; margin-bottom:2px;"><span style="color:#0D9488; font-weight:600;">—</span> ${mathHtml(e)}</div>`).join("")}</div>`).join("");
  }
  if (tpl === "fr" && data.methode_redaction?.length) {
    return numList(data.methode_redaction);
  }
  if (tpl === "python" && data.bonnes_pratiques?.length) {
    return numList(data.bonnes_pratiques);
  }
  return "<em style='color:#9CA3AF;'>Aucune donnée générée.</em>";
}

export function renderFicheHtml(data, card) {
  const tpl = getTemplate(card.subject);

  let rows = "";

  // Row: Compétences
  rows += tableRow("📌 Compétences & Savoir-faire", list(data.competences));

  // ── TECHNO template ──
  if (tpl === "techno") {
    rows += tableRow("🔧 Besoin & Fonction", `<p style="font-size:13px; line-height:1.6;">${mathHtml(data.besoin_fonction)}</p>`);
    rows += tableRow("📐 Schéma / Blockdiagramme", `<div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
      <div style="background:#D5E8D4; border:1px solid #82B366; border-radius:8px; padding:8px;"><strong style="color:#388E3C;">Chaîne d'information</strong>${(data.chaine_info || []).map((c) => `<div style="font-size:11px; margin-top:3px;">• ${mathHtml(c)}</div>`).join("")}</div>
      <div style="background:#FFE6CC; border:1px solid #D79B00; border-radius:8px; padding:8px;"><strong style="color:#B07000;">Chaîne d'énergie</strong>${(data.chaine_energie || []).map((c) => `<div style="font-size:11px; margin-top:3px;">• ${mathHtml(c)}</div>`).join("")}</div>
    </div>`);
    rows += tableRow("📖 Vocab Technique", `<table style="border-collapse:collapse; width:100%; font-size:12px;"><thead><tr style="background:#E1D5E7; color:#6B3FA0;"><th style="padding:6px 10px; border:1px solid #D6BCFA;">Terme technique</th><th style="padding:6px 10px; border:1px solid #D6BCFA;">Déf simple</th><th style="padding:6px 10px; border:1px solid #D6BCFA;">Ex d'application</th></tr></thead><tbody>${(data.vocab_technique || []).map((v, i) => `<tr style="background:${i % 2 ? "#F3E8FF" : "#fff"};"><td style="padding:6px 10px; border:1px solid #D6BCFA; font-weight:700;">${mathHtml(v.terme)}</td><td style="padding:6px 10px; border:1px solid #D6BCFA;">${mathHtml(v.definition)}</td><td style="padding:6px 10px; border:1px solid #D6BCFA;">${mathHtml(v.exemple)}</td></tr>`).join("")}</tbody></table>`, "#D5E8D4");
    rows += tableRow("⏳ Évolution de l'objet", numList(data.evolution), "#D5E8D4");
    rows += tableRow("💻 Programmes Scratch", `<p style="font-size:13px; line-height:1.6;">${mathHtml(data.programmes_scratch)}</p>`, "#FFE6CC");
    rows += tableRow("⚠️ Erreurs à éviter", alertList(data.erreurs_a_eviter), "#F8CECC");
  }
  // ── LANGUES template ──
  else if (tpl === "langues") {
    rows += tableRow("📚 Lexique & Vocabulaire clé", `<table style="border-collapse:collapse; width:100%; font-size:12px;"><thead><tr style="background:#CCCCFF; color:#5555AA;"><th style="padding:6px 10px; border:1px solid #B8B8FF;">Mot</th><th style="padding:6px 10px; border:1px solid #B8B8FF;">Traduction</th><th style="padding:6px 10px; border:1px solid #B8B8FF;">Contexte</th></tr></thead><tbody>${(data.lexique || []).map((l, i) => `<tr style="background:${i % 2 ? "#F0F0FF" : "#fff"};"><td style="padding:6px 10px; border:1px solid #B8B8FF; font-weight:700;">${mathHtml(l.mot)}</td><td style="padding:6px 10px; border:1px solid #B8B8FF;">${mathHtml(l.traduction)}</td><td style="padding:6px 10px; border:1px solid #B8B8FF; font-style:italic;">${mathHtml(l.contexte)}</td></tr>`).join("")}</tbody></table>`, "#CCCCFF");
    rows += tableRow("📄 Étude de documents", `<div>${(data.etude_documents || []).map((d) => `<div style="margin-bottom:8px; padding:8px; background:#F0F0FF; border-radius:6px; border:1px solid #B8B8FF;"><strong style="color:#5555AA;">${mathHtml(d.type)}</strong> — ${mathHtml(d.auteur_source)}<div style="margin-top:4px;"><strong>Idée principale:</strong> ${mathHtml(d.idee_principale)}</div><div style="margin-top:2px; font-style:italic; color:#666;">↳ ${mathHtml(d.lien_thematique)}</div></div>`).join("")}</div>`, "#CCCCFF");
    if (data.grammaire) {
      rows += tableRow("📝 Grammaire / Conjugaison", `<div style="background:#CCFFCC; border:1px solid #82C882; border-radius:8px; padding:10px;">
        <div style="font-weight:700; color:#2E7D32; margin-bottom:6px;">${mathHtml(data.grammaire.regle)}</div>
        <div style="font-size:12px; margin-bottom:4px;"><strong>Structure:</strong> <code style="background:#E8F5E9; padding:2px 6px; border-radius:4px;">${mathHtml(data.grammaire.structure)}</code></div>
        <div style="font-size:12px; margin-bottom:4px;"><strong>Exemple:</strong> <em>${mathHtml(data.grammaire.exemple)}</em></div>
        <div style="font-size:12px;"><strong>Exceptions / Pièges:</strong> ${(data.grammaire.pieges || []).map((p) => `⚠️ ${mathHtml(p)}`).join(", ")}</div>
      </div>`, "#CCFFCC");
    }
    rows += tableRow("📋 Questions Types", `<div>${(data.questions_types || []).map((q, i) => `<div style="margin-bottom:8px;"><strong style="color:#5555AA;">${i + 1}. ${mathHtml(q.type)}</strong>${(q.etapes || []).map((e) => `<div style="padding-left:14px; font-size:11px;">→ ${mathHtml(e)}</div>`).join("")}</div>`).join("")}</div>`, "#CCCCFF");
    rows += tableRow("🗺️ Schéma (Carte mentale)", renderMindmap(data.schema_data || {}), "#FFFFCC");
    rows += tableRow("⚠️ Erreurs à éviter (personnel)", alertList(data.erreurs_a_eviter), "#FFCCCC");
  }
  // ── PHILO template ──
  else if (tpl === "philo") {
    rows += tableRow("🧭 Notion(s) du programme", `<p style="font-size:14px; font-weight:700; color:#7C3AED;">${mathHtml(data.notions_programme)}</p>`);
    if (data.relatedNotions?.length) {
      rows += tableRow("🔗 Notions liées (Intertwine)", `<div style="display:flex; flex-wrap:wrap; gap:6px;">${data.relatedNotions.map((n) => `<span style="background:#EDE9FE; border:1.5px solid #C4B5FD; border-radius:20px; padding:4px 12px; font-size:12px; font-weight:700; color:#7C3AED;">🔗 ${mathHtml(n)}</span>`).join("")}</div>`);
    }
    rows += tableRow("❓ Problématique", `<p style="font-style:italic; font-size:14px; color:#1D4ED8; font-weight:600;">⇒ ${mathHtml(data.problematique)}</p>`, "#90EE90");
    rows += tableRow("🎯 Enjeu", `<p style="font-size:13px; line-height:1.6;">${mathHtml(data.enjeu)}</p>`, "#90EE90");
    rows += tableRow("⚖️ Raisonnement logique", `<div>${(data.raisonnement || []).map((r, i) => `<div style="margin-bottom:8px; padding:8px; border-radius:6px;"><div style="background:#D6EAF8; padding:6px 10px; border-radius:6px; margin-bottom:4px;"><strong style="color:#2471A3;">↳ D'un côté:</strong> ${mathHtml(r.these_a)}</div><div style="background:#FADBD8; padding:6px 10px; border-radius:6px;"><strong style="color:#C0392B;">↳ MAIS d'un autre côté:</strong> ${mathHtml(r.these_b)}</div></div>`).join("")}</div>`, "#90EE90");
    rows += tableRow("📖 Définitions clés", `<div>${(data.definitions_cles || []).map((d) => `<div style="margin-bottom:8px; padding:8px; background:#F3E8FF; border-radius:6px; border-left:3px solid #9F1239;"><strong style="color:#9F1239;">${mathHtml(d.notion)}</strong><div style="margin-top:3px; font-size:12px;"><strong>Sens commun:</strong> ${mathHtml(d.sens_commun)}</div><div style="font-size:12px; margin-top:2px;"><strong>Sens philosophique:</strong> ${mathHtml(d.sens_philosophique)}</div></div>`).join("")}</div>`, "#DDA0DD");
    rows += tableRow("💡 Exemples (couples conceptuels)", `<div>${(data.exemples_couples || []).map((ex) => `<div style="margin-bottom:8px; padding:8px; background:#FFF8E1; border-radius:6px; border-left:3px solid #F59E0B;"><strong style="color:#B45309;">★ ${mathHtml(ex.nom)}</strong><div style="margin-top:3px; font-size:12px;"><strong>Partie 1:</strong> ${mathHtml(ex.partie1)}</div><div style="font-size:12px; margin-top:2px;"><strong>Partie 2:</strong> ${mathHtml(ex.partie2)}</div></div>`).join("")}</div>`, "#DDA0DD");
    rows += tableRow("🏛️ Auteurs, Thèses & Arguments", `<div>${(data.auteurs || []).map((a, i) => `<div style="margin-bottom:10px; padding:10px; background:#E0F0FF; border-radius:8px; border-left:3px solid #2471A3;"><strong style="color:#1A5276;">★ ${mathHtml(a.nom)}</strong> — <em style="color:#555;">${mathHtml(a.oeuvre)}</em><div style="margin-top:4px; font-size:12px;"><strong>≻ Thèse:</strong> ${mathHtml(a.these)}</div><div style="font-size:12px; margin-top:2px;"><strong>≻ Argument:</strong> ${mathHtml(a.argument)}</div><div style="font-size:12px; margin-top:2px; font-style:italic; color:#7C3AED;"><strong>≻ Citation:</strong> « ${mathHtml(a.citation)} »</div></div>`).join("")}</div>`, "#87CEEB");
    rows += tableRow("⚠️ Erreurs à éviter", alertList(data.erreurs_a_eviter), "#F08080");
  }
  // ── PYTHON template ──
  else if (tpl === "python") {
    rows += tableRow("🐍 Concepts clés", `<div>${(data.concepts || []).map((c) => `<div style="margin-bottom:8px; padding:10px; background:#E0F2FE; border-radius:8px; border-left:3px solid #0EA5E9;"><strong style="color:#0369A1;">${mathHtml(c.terme)}</strong><div style="margin-top:3px; font-size:12px;">${mathHtml(c.definition)}</div><div style="margin-top:4px;"><code style="background:#0F172A; color:#7DD3FC; padding:6px 10px; border-radius:6px; font-size:11px; display:block; white-space:pre-wrap; font-family:monospace;">${mathHtml(c.exemple_code)}</code></div></div>`).join("")}</div>`, "#E0F2FE");
    rows += tableRow("💻 Syntaxe & Structures", `<div>${(data.syntaxe || []).map((s) => `<div style="margin-bottom:10px; padding:10px; background:#F0F9FF; border-radius:8px; border:1px solid #BAE6FD;"><strong style="color:#0369A1;">${mathHtml(s.structure)}</strong><div style="margin-top:4px;"><code style="background:#0F172A; color:#7DD3FC; padding:8px 12px; border-radius:6px; font-size:11px; display:block; white-space:pre-wrap; font-family:monospace;">${mathHtml(s.code)}</code></div><div style="margin-top:4px; font-size:12px; color:#475569;">${mathHtml(s.explication)}</div></div>`).join("")}</div>`, "#E0F2FE");
    rows += tableRow("⚠️ Pièges courants", `<div>${(data.pieges_courants || []).map((p) => `<div style="margin-bottom:8px; padding:8px; background:#FEF2F2; border-radius:6px; border-left:3px solid #EF4444;"><strong style="color:#991B1B;">⚠️ ${mathHtml(p.erreur)}</strong><div style="margin-top:3px; font-size:12px;"><strong>Cause:</strong> ${mathHtml(p.cause)}</div><div style="font-size:12px; margin-top:2px; color:#166534;"><strong>✓ Correction:</strong> ${mathHtml(p.correction)}</div></div>`).join("")}</div>`, "#FEF2F2");
    rows += tableRow("✏️ Exercices", `<div>${(data.exercices || []).map((ex, i) => `<div style="margin-bottom:10px; padding:10px; background:#FFFBEB; border-radius:8px; border:1px solid #FDE68A;"><strong style="color:#92400E;">Exercice ${i + 1}</strong><div style="margin-top:4px; font-size:13px;">${mathHtml(ex.enonce)}</div><div style="margin-top:3px; font-size:12px; color:#6B7280;"><strong>💡 Indice:</strong> ${mathHtml(ex.indice)}</div><details style="margin-top:4px;"><summary style="cursor:pointer; font-size:12px; color:#0369A1; font-weight:600;">Voir la solution</summary><div style="margin-top:4px;"><code style="background:#0F172A; color:#7DD3FC; padding:8px 12px; border-radius:6px; font-size:11px; display:block; white-space:pre-wrap; font-family:monospace;">${mathHtml(ex.solution)}</code></div></details></div>`).join("")}</div>`, "#FFFBEB");
    rows += tableRow("✅ Bonnes pratiques", list(data.bonnes_pratiques), "#E0F2FE");
    rows += tableRow("🗺️ Logigramme", renderFlowchart(data.schema_data || {}), "#F0F9FF");
  }
  // ── Default templates (hg, math, svt, fr) ──
  else if (tpl === "hg") {
    rows += tableRow("📚 Concepts & Définitions", defTable(data.concepts));
    rows += tableRow("🗺️ Repères spatio-temporels", `<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;"><div><strong style="color:#0D9488;">📍 Spatial</strong><br/>${list(data.reperes_spatiaux)}</div><div><strong style="color:#0D9488;">📅 Temporel</strong><br/>${list(data.reperes_temporels)}</div><div><strong style="color:#0D9488;">👥 Acteurs</strong><br/>${list(data.acteurs)}</div></div>`);
    rows += tableRow("🧭 Problématique", `<p style="font-style:italic; font-size:14px; color:#1D4ED8; font-weight:600;">⇒ ${mathHtml(data.problematique || "Non définie")}</p>`);
  } else if (tpl === "math") {
    rows += tableRow("📐 Théorèmes & Propriétés", list(data.priorites_theoremes));
    rows += tableRow("🔢 Formules & Exemples chiffrés", formulaTable(data.formules));
  } else if (tpl === "svt") {
    rows += tableRow("🔬 Propriétés clés", list(data.proprietes_cles));
    rows += tableRow("📖 Notions & Définitions", defTable(data.notions_definitions));
    if (data.formules?.length) rows += tableRow("🧪 Formules", list(data.formules));
  } else {
    rows += tableRow("📚 Définitions & Notions clés", defTable(data.definitions));
    rows += tableRow("🧭 Arguments principaux", numList(data.arguments_principaux));
    if (data.exemples_oeuvres?.length) rows += tableRow("📖 Exemples d'œuvres", `<div>${data.exemples_oeuvres.map((o) => `<div style="margin-bottom:6px;"><strong style="color:#BE185D;">${mathHtml(o.titre)}</strong> — ${mathHtml(o.auteur)} : <em>${mathHtml(o.pertinence)}</em></div>`).join("")}</div>`);
  }

  // Row: Méthode / Questions Types
  rows += tableRow("📋 Méthode / Questions Types", methodContent(data, tpl), "#FFFBEB");

  // Row: Schéma Visuel — REAL HTML TABLE (not text description!)
  rows += tableRow("🖼️ Schéma Visuel", renderSchema(data, card, tpl), "#F0FDF4");

  // Row: Erreurs à éviter
  rows += tableRow("⚠️ Erreurs à éviter", alertList(data.erreurs_a_eviter), "#FEF2F2");

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Fiche — ${mathHtml(card.chapter)}</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; max-width: 820px; margin: 0 auto; padding: 20px; color: #1F2937; background: #F9FAFB; }
  table { font-family: 'Segoe UI', Arial, sans-serif; }
  .katex { font-size: 1.05em; }
  .katex-display { margin: 0.5em 0; overflow-x: auto; overflow-y: hidden; }
</style>
</head>
<body>
  <div style="background: linear-gradient(135deg, #7C3AED, #6D28D9); border-radius: 14px; padding: 20px 24px; margin-bottom: 20px; color: white;">
    <div style="font-size:11px; opacity:0.8; margin-bottom:4px; text-transform:uppercase; letter-spacing:0.5px;">Prête-moi ton Cerveau · Fiche de Révision IA</div>
    <h1 style="margin:0 0 4px; font-size:22px; font-weight:800;">${mathHtml(card.chapter)}</h1>
    <div style="font-size:13px; opacity:0.85;">${mathHtml(card.subject)} · ${mathHtml(card.level)}${data.sequence ? ` · Séquence : ${mathHtml(data.sequence)}` : ""}</div>
  </div>

  <table style="width:100%; border-collapse:collapse; border:2px solid #7C3AED; border-radius:12px; overflow:hidden; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,0.06);">
    <thead>
      <tr style="background:#7C3AED; color:white;">
        <th style="padding:12px; text-align:left; font-size:13px; width:28%;">Section</th>
        <th style="padding:12px; text-align:left; font-size:13px;">Contenu Détaillé & Rédigé</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>

  <div style="text-align:center; font-size:10px; color:#9CA3AF; margin-top:24px; border-top:1px solid #E5E7EB; padding-top:10px;">
    Fiche générée automatiquement par Prête-moi ton Cerveau
  </div>
</body>
</html>`;
}

export function ficheToWordHtml(data, card) {
  const inner = renderFicheHtml(data, card);
  const bodyMatch = inner.match(/<body[^>]*>([\s\S]*)<\/body>/);
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${mathHtml(card.chapter)}</title></head>${bodyMatch ? bodyMatch[1] : inner}</html>`;
}