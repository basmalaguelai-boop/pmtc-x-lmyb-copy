import { base44 } from "@/api/base44Client";
import { applyGrid } from "@/lib/evalGrid";
import { evalBlueprint, EXIGENCE } from "@/lib/evalFormats";
import { repairLatex } from "@/lib/latexRepair";

// Évaluation d'entraînement : sujet adapté à la matière, au chapitre et au
// niveau, avec son corrigé. Le corrigé est produit AVEC le sujet (une seule
// génération) : le PDF, le mode interactif et la correction de copie partent
// donc tous de la même référence.

const clean = (v, max = 900) => repairLatex(String(v || "")).replace(/\s+/g, " ").trim().slice(0, max);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const pct = (v, d = 0) => Math.min(100, Math.max(0, num(v, d)));

// Le document d'un exercice : ce que l'élève doit avoir sous les yeux. Sans
// lui, un énoncé qui dit « Document : » ou « Complétez le schéma » ne tient pas
// debout — c'est exactement ce que le générateur doit fournir ou ne pas écrire.
const DOC_SCHEMA = {
  type: "object",
  properties: {
    type: { type: "string", enum: ["tableau", "texte", "schema"] },
    titre: { type: "string" },
    entetes: { type: "array", items: { type: "string" } },
    lignes: { type: "array", items: { type: "array", items: { type: "string" } } },
    contenu: { type: "string" },
    legende: { type: "array", items: { type: "string" } },
  },
  required: ["type"],
};

const EVAL_SCHEMA = {
  type: "object",
  properties: {
    titre: { type: "string" },
    duree_minutes: { type: "number" },
    consignes: { type: "array", items: { type: "string" } },
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          numero: { type: "number" },
          enonce: { type: "string" },
          type: { type: "string" },
          points: { type: "number" },
          choix: { type: "array", items: { type: "string" } },
          document: DOC_SCHEMA,
          reponse: { type: "string" },
          corrige: { type: "string" },
          methode: { type: "string" },
        },
        required: ["enonce", "corrige"],
      },
    },
    references: {
      type: "array",
      items: {
        type: "object",
        properties: { label: { type: "string" }, type: { type: "string" } },
        required: ["label"],
      },
    },
  },
  required: ["questions"],
};

const REPAIR_SCHEMA = {
  type: "object",
  properties: {
    exercices: {
      type: "array",
      items: {
        type: "object",
        properties: {
          numero: { type: "number" },
          choix: { type: "array", items: { type: "string" } },
          reponse: { type: "string" },
          enonce: { type: "string" },
          document: DOC_SCHEMA,
        },
        required: ["numero"],
      },
    },
  },
  required: ["exercices"],
};

const DOC_TYPES = ["tableau", "texte", "schema"];

// Une séance ouverte depuis un cours collé n'a pas toujours de matière
// déclarée : sans elle, le sujet tombait sur un format par défaut (des
// mathématiques pour un chapitre de photosynthèse). La matière se déduit donc
// du chapitre et du cours, avant toute génération.
const SUBJECT_HINTS = [
  { subject: "SVT", re: /photosynth|chlorophyll|cellul|adn|arn|gene|genome|enzyme|vegetal|plante|feuille|ecosystem|immunit|meiose|mitose|metabol|hormone|neurone|sang|respiration|biodiversit|sol|tectonique/ },
  { subject: "Physique-Chimie", re: /atome|ion\b|molecule|reaction chimique|mole\b|acide|titrage|force|energie|tension|courant|onde|lumiere|optique|magnet|radioactiv|cinetique|newton|pression|champ/ },
  { subject: "Mathématiques", re: /fonction|derivee|integrale|limite|suite|equation|vecteur|probabilite|theoreme|geometri|logarithme|exponentielle|matrice|complexe|statistique/ },
  { subject: "Français", re: /roman|poeme|poesie|theatre|auteur|figure de style|dissertation|commentaire|argumentation|corpus|recit|personnage/ },
  { subject: "Histoire-Géographie", re: /revolution|guerre|siecle|empire|republique|chronolog|frontiere|territoire|mondialisation|geopoliti|colonisation/ },
  { subject: "Philosophie", re: /conscience|liberte|verite|morale|bonheur|raison|justice|etat\b|notion/ },
  { subject: "SES", re: /marche|offre et demande|pib|croissance|chomage|monnaie|socialisation|entreprise/ },
  { subject: "NSI", re: /algorithme|programme python|binaire|reseau|base de donnees|boucle/ },
];

export function guessSubject(...parts) {
  const text = norm(parts.filter(Boolean).join(" "));
  if (!text) return "";
  const hit = SUBJECT_HINTS.find((s) => s.re.test(text));
  return hit?.subject || "";
}

const norm = (v) =>
  String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Repère sûr du QCM : l'indice de la bonne proposition est calculé ici, en
// code, une fois pour toutes. Une correction ne peut pas dépendre d'un texte
// que le modèle aurait formulé autrement que ses propres propositions.
function resolveIndex(choix, reponse) {
  const list = (Array.isArray(choix) ? choix : []).map(norm);
  const target = norm(reponse);
  if (!target || !list.length) return -1;
  const exact = list.indexOf(target);
  if (exact >= 0) return exact;
  const contains = list.findIndex((c) => c && (c.includes(target) || target.includes(c)));
  if (contains >= 0) return contains;
  const words = new Set(target.split(" ").filter((w) => w.length > 2));
  if (!words.size) return -1;
  let best = -1;
  let bestScore = 0;
  list.forEach((c, i) => {
    const own = new Set(c.split(" ").filter((w) => w.length > 2));
    const common = [...words].filter((w) => own.has(w)).length;
    const score = common / words.size;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return bestScore >= 0.6 ? best : -1;
}

function docOf(raw) {
  const d = raw && typeof raw === "object" ? raw : null;
  if (!d) return null;
  const type = DOC_TYPES.includes(String(d.type || "").toLowerCase()) ? String(d.type).toLowerCase() : "";
  if (!type) return null;
  const titre = clean(d.titre, 90);
  const contenu = clean(d.contenu, 900);
  const legende = (Array.isArray(d.legende) ? d.legende : []).map((x) => clean(x, 50)).filter(Boolean).slice(0, 8);
  const entetes = (Array.isArray(d.entetes) ? d.entetes : []).map((x) => clean(x, 60)).filter(Boolean).slice(0, 6);
  const lignes = (Array.isArray(d.lignes) ? d.lignes : [])
    .map((r) => (Array.isArray(r) ? r : []).map((c) => clean(c, 80)).slice(0, entetes.length || 6))
    .filter((r) => r.some(Boolean))
    .slice(0, 8);
  if (type === "tableau" && (!entetes.length || !lignes.length)) return null;
  if (type === "texte" && !contenu) return null;
  if (type === "schema" && !legende.length) return null;
  return { type, titre, entetes, lignes, contenu, legende };
}

// Ce qu'un exercice annonce sans le fournir. Le contrôle est fait sur le texte
// réellement affiché : c'est lui que l'élève lit. Un schéma que l'élève doit
// DESSINER n'a pas besoin de document ; un schéma à COMPLÉTER, si.
const QCM_HINT = /(parmi les propositions|propositions suivantes|cochez la bonne|quelle (?:est la|est) (?:seule )?(?:bonne )?proposition)/i;
const SCHEMA_HINT = /sch[ée]ma|croquis/i;
const SCHEMA_A_COMPLETER = /(compl[ée]t|l[ée]gend|annot|rep[ée]r|placez)/i;
const DOC_HINT = /(document\s*:|le tableau|ce tableau|le graphique|ce graphique|la figure|d'apr[èe]s le document|texte ci-dessous|texte suivant|extrait ci-dessous|corpus suivant)/i;

// Ce qui manque à un exercice, dit en clair pour la demande de réparation.
const MANQUE_LABEL = {
  qcm: "les propositions du QCM",
  qcm_reponse: "la bonne proposition du QCM",
  schema: "le schéma à compléter",
  document: "le document",
};

function manque(q) {
  const e = q?.enonce || "";
  const choix = q?.choix || [];
  if (q?.type === "qcm" && choix.length < 4) return "qcm";
  if (QCM_HINT.test(e) && choix.length < 4) return "qcm";
  // Quatre propositions dont deux identiques ne laissent pas une seule bonne
  // réponse : le QCM est reconstruit.
  if (choix.length >= 4 && new Set(choix.map(norm)).size < 4) return "qcm";
  // Propositions fournies mais réponse attendue absente ou absente des
  // propositions : le corrigé et le QCM ne disent pas la même chose.
  if (choix.length >= 4 && (!q?.reponse || !choix.some((c) => norm(c) === norm(q.reponse)))) return "qcm_reponse";
  if (SCHEMA_HINT.test(e) && SCHEMA_A_COMPLETER.test(e) && q?.document?.type !== "schema") return "schema";
  if (q?.attendu_document && !q?.document) return "document";
  if (DOC_HINT.test(e) && !q?.document) return "document";
  return "";
}

const PAPER_SCHEMA = {
  type: "object",
  properties: {
    lisible: { type: "boolean" },
    problemes: { type: "array", items: { type: "string" } },
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          numero: { type: "number" },
          ce_qui_est_ecrit: { type: "string" },
          statut: { type: "string", enum: ["juste", "faux", "incomplet", "absent", "illisible"] },
          type_erreur: {
            type: "string",
            enum: ["notion", "methode", "calcul", "justification", "consigne", "orthographe", "aucune"],
          },
          correction: { type: "string" },
          explication: { type: "string" },
          regle: { type: "string" },
          note: { type: "string" },
          points: {
            type: "array",
            items: {
              type: "object",
              properties: {
                ecrit: { type: "string" },
                pourquoi: { type: "string" },
                juste: { type: "string" },
              },
              required: ["ecrit", "juste"],
            },
          },
          intitule: { type: "string" },
          page: { type: "number" },
          y_pct: { type: "number" },
          h_pct: { type: "number" },
        },
      },
    },
    bilan: {
      type: "object",
      properties: {
        erreurs_recurrentes: { type: "array", items: { type: "string" } },
        notions_a_revoir: { type: "array", items: { type: "string" } },
        exercices_conseilles: { type: "array", items: { type: "string" } },
      },
    },
  },
  required: ["questions"],
};

const list = (v, max = 6, len = 200) =>
  (Array.isArray(v) ? v : []).map((x) => clean(x, len)).filter(Boolean).slice(0, max);

// Les modèles situent mal les repères : certains répondent sur une grille
// 0-1000 au lieu de pourcentages, d'autres dépassent la page. On ramène tout
// dans la page au lieu de jeter l'annotation.
function box(a) {
  let x = num(a?.x_pct, 0);
  let y = num(a?.y_pct, 0);
  let w = num(a?.w_pct, 8);
  let h = num(a?.h_pct, 5);
  if ([x, y, w, h].some((v) => v > 100)) {
    x /= 10;
    y /= 10;
    w /= 10;
    h /= 10;
  }
  x = Math.min(94, Math.max(0, x));
  y = Math.min(95, Math.max(0, y));
  w = Math.min(100 - x, Math.max(4, w));
  h = Math.min(100 - y, Math.max(3, h));
  return { x_pct: Math.round(x * 10) / 10, y_pct: Math.round(y * 10) / 10, w_pct: Math.round(w * 10) / 10, h_pct: Math.round(h * 10) / 10 };
}

const STATUTS_OK = ["juste", "faux", "incomplet", "absent", "illisible"];
const TYPES_OK = ["notion", "methode", "calcul", "justification", "consigne", "orthographe", "aucune"];
function statutOf(v) {
  const t = String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  if (STATUTS_OK.includes(t)) return t;
  if (t.startsWith("juste") || t.startsWith("correct")) return "juste";
  if (t.startsWith("faux") || t.startsWith("errone")) return "faux";
  if (t.startsWith("absent") || t.startsWith("non fait") || t.startsWith("vide")) return "absent";
  if (t.startsWith("illisible")) return "illisible";
  return "incomplet";
}

// Un exercice qui annonce des propositions, un document ou un schéma sans les
// fournir est inutilisable : on lui demande la pièce manquante, une seule fois,
// pour tous les exercices fautifs. Ce qui reste incohérent est écarté — un
// sujet plus court vaut mieux qu'un sujet qui parle dans le vide.
async function repairIncoherences({ questions, subject = "", level = "", chapter = "" }) {
  const fautifs = questions.filter((q) => manque(q));
  if (!fautifs.length) return questions;

  const liste = fautifs
    .map(
      (q) =>
        `Exercice ${q.numero} — il manque : ${MANQUE_LABEL[manque(q)] || manque(q)}\nÉnoncé : ${q.enonce}\nRéponse attendue : ${q.reponse || "voir corrigé"}\nCorrigé : ${q.corrige}`,
    )
    .join("\n\n");

  const prompt = `Tu complètes un sujet d'évaluation${level ? ` (${level})` : ""}${subject ? ` en ${subject}` : ""}${chapter ? `, chapitre « ${chapter} »` : ""}. Certains exercices annoncent une pièce qu'ils ne fournissent pas. Tu fournis cette pièce, sans changer le fond ni le barème.

${liste}

Pour chaque exercice, tu réponds avec son numéro et :
- si c'est un QCM qui manque de propositions : "choix" = EXACTEMENT 4 propositions courtes et crédibles, une seule juste, et "reponse" = la proposition juste recopiée MOT POUR MOT. Les distracteurs doivent être des erreurs plausibles d'élève (confusion de notion, signe, unité, formule voisine), jamais des absurdités.
- si c'est un QCM dont les propositions existent déjà mais dont la réponse attendue manque ou n'est dans aucune : tu ne changes AUCUNE proposition ; "reponse" = la proposition juste, recopiée MOT POUR MOT depuis les propositions existantes.
- si c'est un schéma qui manque : "document" de type "schema" avec "titre", "contenu" (une phrase décrivant ce que représente le schéma) et "legende" (3 à 6 étiquettes à placer).
- si c'est un document qui manque : "document" avec "type" "tableau" ("entetes" + "lignes", valeurs réelles et cohérentes avec l'énoncé) ou "type" "texte" ("contenu" = le texte exact à lire).
- si l'exercice ne peut pas recevoir la pièce manquante : "enonce" = la question réécrite en question rédigée, sans aucune allusion à des propositions, un document ou un schéma.

Tout est en français, dans le même vocabulaire que l'énoncé. Aucune donnée inventée en contradiction avec l'énoncé ou le corrigé.`;

  const res = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: REPAIR_SCHEMA });
  const parNumero = new Map(
    (Array.isArray(res?.exercices) ? res.exercices : []).map((e) => [Math.round(num(e?.numero, 0)), e]),
  );

  const completes = questions.map((q) => {
    const raison = manque(q);
    if (!raison) return q;
    const fix = parNumero.get(q.numero);
    if (!fix) return q;

    // On ne garde QUE la pièce réellement manquante : un modèle bavard ajoute
    // volontiers des propositions à un exercice de calcul, ou un « document »
    // qui contient la réponse du QCM.
    if (raison === "qcm_reponse") {
      // Les propositions restent celles du sujet : on demande seulement
      // laquelle est juste, pour que le corrigé et le QCM disent la même chose.
      const declaree = clean(fix?.reponse, 400);
      const juste = (q.choix || []).find((c) => norm(c) === norm(declaree)) || "";
      return juste
        ? { ...q, reponse: juste, correct_index: (q.choix || []).findIndex((c) => norm(c) === norm(juste)) }
        : q;
    }

    const choix =
      raison === "qcm" ? (Array.isArray(fix?.choix) ? fix.choix : []).map((c) => clean(c, 200)).filter(Boolean).slice(0, 4) : [];
    const document = raison === "qcm" ? q.document : docOf(fix?.document) || q.document;

    if (raison === "qcm" && choix.length >= 4) {
      const declaree = clean(fix?.reponse, 400);
      const juste =
        choix.find((c) => norm(c) === norm(declaree)) || choix.find((c) => norm(c) === norm(q.reponse)) || "";
      const reponse = juste || declaree || q.reponse;
      return { ...q, type: "qcm", choix, reponse, correct_index: resolveIndex(choix, reponse), document };
    }

    const enonce = clean(fix?.enonce, 900);
    if (enonce && norm(enonce) !== norm(q.enonce)) {
      return { ...q, type: "courte", choix: [], enonce, document };
    }
    return { ...q, document };
  });

  // Un QCM dont la bonne proposition reste introuvable n'est pas écarté : il
  // garde ses propositions et sera corrigé sur la réponse rédigée de l'élève.
  return completes
    .filter((q) => {
      const raison = manque(q);
      return !raison || raison === "qcm_reponse";
    })
    .map((q, i) => ({ ...q, numero: i + 1, id: `q${i + 1}` }));
}

export async function generateEvaluation({
  subject = "",
  level = "",
  chapter = "",
  courseExcerpt = "",
  count = null,
  difficulty = "moyen",
  evalType = "formative",
  exerciseTypes = [],
  schoolSystem = "french",
}) {
  // Une matière absente (séance ouverte depuis un cours) se déduit du chapitre :
  // le sujet ne part jamais sur un format d'une autre discipline.
  subject = subject || guessSubject(chapter, courseExcerpt);

  // La structure vient de la base des épreuves réelles : le modèle n'a plus la
  // main sur le nombre d'exercices, ni sur leur format, ni sur le barème.
  const bp = evalBlueprint({ subject, level, evalType, difficulty, exerciseTypes, schoolSystem });
  const plan = bp.plan;
  const formats = Array.from(new Set(plan.map((p) => p.chip)));
  // Le libellé de l'épreuve réelle parle souvent d'un autre thème (« suites et
  // raisonnement ») : sur un chapitre donné, seule la FORME de l'exercice est
  // imposée, le contenu vient du chapitre.
  const ancreChapitre = !!chapter && ["maths", "physique", "svt", "nsi"].includes(bp.family);
  const planTxt = plan
    .map((p) => {
      // Sur un chapitre donné, l'intitulé ET l'indice de l'épreuve de référence
      // nomment LEUR thème (« suites et raisonnement », « démonstration par
      // récurrence ») : le modèle s'y raccrochait au lieu du chapitre demandé.
      // Seule la forme de l'exercice est alors transmise.
      const head = ancreChapitre ? p.forme : `${p.format}${p.hint ? ` (${p.hint})` : ""}`;
      const cible = chapter
        ? `contenu : uniquement le chapitre « ${chapter} » — ${EXIGENCE[difficulty] || EXIGENCE.moyen}`
        : `attendu : ${p.attente}`;
      return `${p.numero}. ${head} — ${p.points} points — type "${p.kind}" — ${cible}`;
    })
    .join("\n");
  const cadre =
    evalType === "sommative"
      ? "ÉVALUATION SOMMATIVE : elle doit ressembler au vrai devoir surveillé de cette matière et de ce niveau. Aucun indice, énoncés complets, barème strict."
      : "ÉVALUATION FORMATIVE : entraînement progressif sur le chapitre, chaque exercice cible une compétence précise.";

  const prompt = `Tu prépares une évaluation pour un élève${level ? ` de ${level}` : ""}${subject ? ` en ${subject}` : ""}${chapter ? `, chapitre « ${chapter} »` : ""}.

${cadre}
ÉPREUVE DE RÉFÉRENCE : ${bp.label}${chapter ? " — elle ne sert que de modèle de forme, de barème et de durée, JAMAIS de contenu." : "."}
STRUCTURE IMPOSÉE — tu la suis exercice par exercice, sans changer le nombre d'exercices, leur format ni leur barème${chapter ? " (les libellés ci-dessous ne décrivent que la forme : le contenu est imposé par le chapitre)" : ""} :
${planTxt}
Total : ${bp.bareme} points · Durée : ${bp.duree_minutes} minutes.
${bp.interdits ? `INTERDITS POUR CETTE MATIÈRE : ${bp.interdits}` : ""}

ÉCRITURE — OBLIGATOIRE :
- Toute expression mathématique est écrite en LaTeX entre $...$ : $f(x)=x^{3}$, $f''(x)$, $e^{2x}$, $\\frac{3x-1}{x}$, $]0\\,;+\\infty[$, $\\mathbb{R}$, $\\sqrt{x}$, $\\Delta$, $\\vec{u}\\cdot\\vec{v}$.
- JAMAIS de français entre les $ : un segment $...$ ne contient que des symboles, des nombres et des commandes LaTeX. Une phrase reste EN DEHORS des $. Correct : « On considère la fonction $f$ définie sur $\\mathbb{R}$ par $f(x)=x^{2}+1$. » Interdit : « $On considère la fonction f$ » (les mots se collent à l'affichage).
- Chaque commande LaTeX est écrite en entier, antislash compris : \\frac, \\sqrt, \\leq, \\geq, \\mathbb, \\vec, \\infty. Jamais « rac{ », « qrt{ », « eq ».
- \\text{...} est réservé aux unités (m, cm, mol) : jamais une phrase.
- Interdits : « ^ », « * », « +inf », « R » pour les réels, « <= », « => », « / » pour une fraction. Utilise $+\\infty$, $\\mathbb{R}$, $\\leqslant$, $\\Rightarrow$, $\\dfrac{}{}$.
- Rédige en français, phrases complètes, ponctuation correcte, un espace avant et après chaque $...$. Aucun symbole informatique, aucune abréviation de SMS.
- Numérote les questions d'un exercice (1., 2., 3.) quand il y en a plusieurs.

RÈGLES :
${chapter ? `- ANCRAGE STRICT — CHAPITRE « ${chapter} » : tout le sujet porte sur ce chapitre, et sur lui seul. Le plan ci-dessus ne fixe QUE la forme, le nombre d'exercices, le barème et la durée : aucun de ses libellés ne décrit le contenu. Si un libellé évoque un autre thème (suites, récurrence, intégrales, géométrie, un auteur, une période…), tu l'ignores complètement et tu le remplaces par « ${chapter} ». Chaque énoncé, chaque question et chaque corrigé restent dans ce chapitre ; aucun exercice d'un autre chapitre, même très classique à cet examen, même si l'élève l'a déjà vu ailleurs.
- TITRE : il nomme le chapitre travaillé (« ${chapter} — ${level || "évaluation"} »), jamais le thème de l'épreuve de référence.` : ""}
${courseExcerpt ? `- ANCRAGE SUR LE COURS : le sujet ne porte QUE sur les notions réellement présentes dans le cours fourni plus bas. Aucune notion absente, aucun exercice sur une partie non vue, même si elle est au programme. Reprends ses notations, ses définitions, ses formules et ses exemples.` : ""}
- Tu produis EXACTEMENT ${plan.length} exercices, dans l'ordre du plan, chacun avec le format annoncé et son barème. Aucune question hors programme, aucune donnée manquante, aucun piège.
- Chaque exercice porte son numéro du plan dans "numero" (1 à ${plan.length}) : ce numéro ne change jamais, même si tu rédiges ta réponse dans un autre ordre.
- Le format annoncé est impératif : un schéma est un schéma à compléter et légender, une étude de document s'appuie sur un document reproduit dans l'énoncé, un QCM comporte 4 propositions.
- Un QCM n'apparaît QUE si le plan l'indique. Partout ailleurs l'exercice est rédigé : calculs posés, raisonnement, justification.
- COHÉRENCE — CHAQUE EXERCICE FOURNIT CE QU'IL ANNONCE, sans exception :
  * QCM : "choix" contient EXACTEMENT 4 propositions, une seule juste, et "reponse" recopie MOT POUR MOT cette proposition. Si tu n'as pas 4 propositions à donner, tu ne parles pas de propositions : tu rédiges la question autrement.
  * Document (texte, tableau, graphique, expérience) : tu remplis "document". Un tableau a "entetes" et "lignes" (une ligne par valeur, autant de colonnes que d'entêtes) ; un texte ou un graphique a "contenu" (le texte exact, ou les valeurs et l'allure de la courbe). L'énoncé le présente en UNE phrase (« On étudie le document ci-dessous. ») et ne le recopie pas.
  * Schéma à compléter ou à légender : "document" est de type "schema", "contenu" décrit en une phrase ce que représente le schéma, et "legende" donne les 3 à 6 étiquettes à placer, dans l'ordre attendu.
  * INTERDIT : écrire « Document : », « Parmi les propositions suivantes », « Complétez le schéma », « d'après le tableau » sans fournir l'élément correspondant dans "document" ou "choix".
- Pour chaque exercice, "type" vaut exactement : "qcm" (4 propositions, une seule juste), "calcul", "courte" ou "redaction", selon le type annoncé dans le plan.
- Chaque énoncé est complet et autonome : documents, données, tableaux ou figures décrits en toutes lettres, questions numérotées (1., 2., 3.) quand il y en a plusieurs.
- consignes : reprends celles de l'épreuve — ${bp.consignes.join(" · ") || "2 à 3 consignes courtes adaptées à la matière"}.
- Pour CHAQUE exercice, tu donnes obligatoirement :
  * reponse : la réponse attendue, en une ligne exacte (pour un QCM : recopie MOT POUR MOT la proposition juste) ;
  * corrige : le corrigé rédigé complet (raisonnement, calculs, résultat avec unités) ;
  * methode : la règle ou l'étape clé à retenir, en une phrase ;
  * points : exactement le barème du plan.
- Français, vocabulaire exact du cours, pas de doublon.
SOURCES — OBLIGATOIRE :
- Chaque exercice s'appuie sur une référence réelle et vérifiable : programme officiel de ${subject}${level ? ` (${level})` : ""}, manuel scolaire de référence, annales officielles d'examen.
- Tu n'inventes aucune source : ni ouvrage, ni auteur, ni numéro de page, ni site. Si tu n'es pas certain d'une référence précise, tu cites seulement « Programme officiel — ${subject}${level ? ` ${level}` : ""} ».
- "references" liste 1 à 3 sources réellement utilisées, avec "label" (nom exact de la source) et "type" (programme, manuel ou annales).
${courseExcerpt ? `- Le cours fourni par l'élève est la source principale : tu le cites en premier (« Cours de l'élève — ${chapter || subject} »).` : ""}
${courseExcerpt ? `\nLE COURS DE L'ÉLÈVE — c'est le programme réel de son évaluation, tu t'y tiens strictement (mêmes définitions, mêmes notations, mêmes formules) :\n"""\n${String(courseExcerpt).slice(0, 5000)}\n"""` : ""}

Réponds en JSON :`;

  const res = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: EVAL_SCHEMA });

  // Le plan fait foi : chaque question est rattachée à l'exercice qu'elle
  // déclare (numero), jamais à sa position dans la réponse. Un exercice oublié
  // ou ajouté par le modèle ne décale donc plus les formats et les barèmes des
  // autres — c'était la cause d'un QCM noté comme un calcul, ou l'inverse.
  const brut = Array.isArray(res?.questions) ? res.questions : [];
  const parNumero = new Map();
  brut.forEach((q, i) => {
    const n = Math.round(num(q?.numero, i + 1));
    if (n >= 1 && n <= plan.length && !parNumero.has(n)) parNumero.set(n, q);
  });
  // Numérotation inexploitable (tous les exercices au même numéro) : on revient
  // à l'ordre de la réponse plutôt que de perdre des exercices au passage.
  if (parNumero.size < Math.min(brut.length, plan.length) * 0.6) {
    parNumero.clear();
    brut.forEach((q, i) => {
      if (i < plan.length) parNumero.set(i + 1, q);
    });
  }

  const questions = plan
    .map((expected, idx) => {
      const q = parNumero.get(idx + 1);
      if (!q) return null;
      const enonce = clean(q?.enonce, 900);
      const corrige = clean(q?.corrige, 1800);
      if (!enonce || !corrige) return null;
      const choix = (Array.isArray(q?.choix) ? q.choix : []).map((c) => clean(c, 200)).filter(Boolean).slice(0, 4);
      const declared = String(q?.type || "").toLowerCase();
      const formatTxt = `${expected?.format || ""} ${expected?.forme || ""}`;
      // Des propositions réelles valent mieux que le format prévu : un énoncé
      // qui annonce des propositions doit les avoir, quel que soit le plan.
      const finalType =
        choix.length >= 2 ? "qcm" : expected?.kind || (["courte", "calcul", "redaction"].includes(declared) ? declared : "courte");
      // Le repère du QCM est figé ici : quand la réponse attendue correspond à
      // une proposition, c'est SON texte qui fait foi, jamais la formulation du
      // modèle. Sinon l'indice reste introuvable et la correction passe par
      // l'analyse de la réponse, sans jamais supposer une proposition juste.
      const correctIndex = finalType === "qcm" ? resolveIndex(choix, q?.reponse) : -1;
      return {
        id: `q${idx + 1}`,
        numero: idx + 1,
        type: finalType,
        format: expected?.format || "",
        attendu_document: /document/i.test(formatTxt),
        enonce,
        choix,
        correct_index: correctIndex,
        document: docOf(q?.document),
        reponse: correctIndex >= 0 ? choix[correctIndex] : clean(q?.reponse, 400),
        corrige,
        methode: clean(q?.methode, 320),
        points: expected?.points || Math.max(1, Math.round(num(q?.points, 4))),
      };
    })
    .filter(Boolean);

  if (!questions.length) throw new Error("Aucun exercice généré");

  // Aucun exercice ne part avec une promesse non tenue (propositions, document,
  // schéma) : la pièce manquante est demandée, sinon l'exercice est retiré.
  const coherentes = await repairIncoherences({ questions, subject, level, chapter });
  if (!coherentes.length) throw new Error("Aucun exercice cohérent généré");

  const consignes = list(res?.consignes, 4, 160);
  // Sources réellement citées par le sujet : affichées avec l'épreuve.
  const references = (Array.isArray(res?.references) ? res.references : [])
    .map((r) => ({ label: clean(r?.label, 140), type: clean(r?.type, 40) }))
    .filter((r) => r.label)
    .slice(0, 3);
  return {
    references,
    titre: clean(res?.titre, 140) || `Évaluation — ${chapter || subject || "révision"}`,
    duree_minutes: bp.duree_minutes,
    bareme_total: coherentes.reduce((s, q) => s + q.points, 0) || bp.bareme,
    consignes: consignes.length ? consignes : bp.consignes.slice(0, 4),
    questions: coherentes,
    subject,
    level,
    chapter,
    difficulty,
    eval_type: evalType,
    exercise_types: formats,
    epreuve: bp.label,
  };
}

// Correction d'une réponse libre, question par question (mode interactif).
// Le verdict ne dépend JAMAIS de la formulation du corrigé : une réponse
// équivalente est juste, et une réponse ambiguë n'est pas jugée fausse.
export async function gradeAnswer({ question, answer, subject = "", level = "" }) {
  const propositions = (question?.choix || []).map((c, i) => `${String.fromCharCode(97 + i)}) ${c}`).join("\n");

  const prompt = `Tu corriges la réponse d'un élève${level ? ` de ${level}` : ""}${subject ? ` en ${subject}` : ""}.

ÉNONCÉ : ${question?.enonce}
RÉPONSE ATTENDUE (une formulation parmi d'autres) : ${question?.reponse || question?.corrige}
CORRIGÉ DE RÉFÉRENCE : ${question?.corrige}
${propositions ? `\nPROPOSITIONS DU QCM :\n${propositions}\n` : ""}
RÉPONSE DE L'ÉLÈVE : « ${String(answer || "").slice(0, 1200)} »

CE QUI EST JUSTE — tu acceptes toute réponse équivalente au fond, même écrite autrement :
- une expression non simplifiée, une autre notation, un autre ordre des termes, une unité écrite en toutes lettres : JUSTE ;
- une valeur approchée quand l'énoncé n'impose pas l'exactitude, si l'arrondi demandé est respecté : JUSTE ;
- une réponse rédigée qui dit la même chose que le corrigé avec ses propres mots : JUSTE ;
- deux réponses équivalentes proposées (par exemple deux solutions d'une équation) : JUSTE.
N'exige JAMAIS la formulation exacte du corrigé, ni une rédaction identique.

CE QUI EST FAUX OU INCOMPLET :
- une seule étape manquante, une seule des deux valeurs, un résultat juste sans l'unité demandée : PARTIELLE ;
- une valeur, une notion ou un raisonnement faux sur le fond : ERRONEE ;
- une réponse dont la justesse dépend d'une convention que l'énoncé ne précise pas, une réponse illisible ou trop ambiguë pour trancher : "a_verifier" — tu ne tranches pas, tu dis ce qui manque pour trancher.

${propositions ? `"index_juste" : le numéro de la SEULE proposition juste, 0 pour a), 1 pour b), etc., ou -1 si aucune ne l'est. Tu le déduis du fond, jamais du choix de l'élève.\n` : ""}"indice" : UNE phrase qui met l'élève sur la piste sans donner le résultat (la règle à appliquer, la question à se poser). Jamais la réponse.

"explication" : deux phrases maximum, ce qui est juste ou faux et pourquoi. Ne félicite jamais une réponse fausse, ne dis jamais qu'une réponse juste est fausse.`;

  const res = await base44.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: {
      type: "object",
      properties: {
        verdict: { type: "string", enum: ["juste", "partielle", "erronee", "a_verifier"] },
        explication: { type: "string" },
        indice: { type: "string" },
        index_juste: { type: "number" },
      },
      required: ["verdict", "explication"],
    },
  });

  const verdict = String(res?.verdict || "").trim();
  const statut = ["juste", "partielle", "erronee", "a_verifier"].includes(verdict) ? verdict : "partielle";
  const index = Number.isFinite(Number(res?.index_juste)) ? Math.round(Number(res.index_juste)) : -1;
  return {
    statut,
    explication: clean(res?.explication, 700),
    indice: statut === "juste" ? "" : clean(res?.indice, 260),
    index_juste: propositions && index >= 0 && index < (question?.choix || []).length ? index : -1,
  };
}

// Correction d'une copie photographiée : lecture stricte, correction question
// par question, annotations positionnées sur la photo, puis bilan. Une zone
// illisible n'est jamais devinée : elle est signalée et une photo nette est
// demandée à la place.
export async function gradePaperCopy({ fileUris = [], evaluation = null, subject = "", level = "", ownCopy = false, sujetPages = 0, answersText = "", schoolSystem = "french" }) {
  const sujet = ownCopy
    ? ""
    : (evaluation?.questions || [])
      .map(
        (q) =>
          `Exercice ${q.numero} (${q.points} pts) — ${q.enonce}\n   Réponse attendue : ${q.reponse || "voir corrigé"}\n   Corrigé : ${q.corrige}`,
      )
      .join("\n\n");

  const cadre = `Tu corriges la copie d'un élève${level ? ` (classe : ${level})` : ""}${subject ? ` en ${subject}` : ""}.`;

  const consigneSujet = ownCopy
    ? `${cadre} L'élève a déjà SON évaluation (photo ou PDF joint) : le sujet est imprimé sur la copie, tu ne le réécris pas et tu n'en inventes pas un autre. Tu corriges ce qui est réellement imprimé, avec tes connaissances de professeur.`
    : `${cadre} Voici l'évaluation qu'il devait faire.

SUJET ET CORRIGÉ DE RÉFÉRENCE :
${sujet}`;

  const vide = ownCopy
    ? " Si l'exercice est imprimé mais laissé vide, ce_qui_est_ecrit reste vide et le statut est « incomplet »."
    : "";

  // L'élève peut déposer plusieurs fichiers : le sujet imprimé (PDF) ET sa copie
  // (photos). Les images du sujet servent de référence, seules celles de la copie
  // reçoivent des annotations.
  const parts = [];
  if (sujetPages > 0 && fileUris.length > sujetPages) {
    parts.push(
      `Les images 1 à ${sujetPages} sont le SUJET imprimé de l'évaluation. Les images ${sujetPages + 1} à ${fileUris.length} sont la COPIE de l'élève, avec ce qu'il a réellement écrit.`,
    );
  }
  if (answersText) {
    parts.push(`RÉPONSES ÉCRITES OU DICTÉES PAR L'ÉLÈVE (en plus de la copie, s'il y en a une) :\n"""\n${String(answersText).slice(0, 6000)}\n"""`);
  }
  const entete = parts.length ? `\n\n${parts.join("\n\n")}` : "";
  const zoneAnnotation = " \"page\" est le numéro de la page de la COPIE (1 pour la première photo ou la première page de la copie), jamais celui du sujet.";

  const prompt = `${consigneSujet}${entete}

CE QUE TU CORRIGES — DANS CET ORDRE, SANS EXCEPTION :
A. LE FOND D'ABORD. Une copie bien écrite mais fausse est fausse. Pour chaque exercice tu cherches, dans cet ordre :
   1. erreur de notion : définition fausse, propriété mal énoncée, deux notions confondues ;
   2. erreur de méthode : mauvaise démarche, étape sautée, théorème ou formule inapplicable ici ;
   3. erreur de calcul : opération, signe, exposant, conversion, unité, arrondi ;
   4. justification absente : résultat donné sans preuve, « c'est comme ça » ;
   5. consigne non respectée : question non traitée, format, unité ou arrondi demandés ignorés.
B. L'ORTHOGRAPHE ET LA LANGUE EN DERNIER. Tu ne les signales que si le fond est juste, ou déjà signalé : une faute d'orthographe ne remplace JAMAIS une erreur de contenu, et une copie sans aucune faute d'orthographe peut être entièrement fausse.
INTERDITS : corriger uniquement l'orthographe d'un raisonnement faux ; écrire « attention » ou « bien » sans nommer la règle fausse ; inventer une erreur absente de la copie ; recopier le corrigé à la place de l'explication.

MÉTHODE, DANS CET ORDRE :
1. LIS la copie EN ENTIER avant de corriger. Le sujet ET les réponses peuvent être sur la MÊME photo : tu lis l'imprimé comme le manuscrit, sans supposer qu'il existe une autre page. Pour chaque exercice, repère son numéro tel qu'il apparaît et recopie dans "ce_qui_est_ecrit" CE QUE L'ÉLÈVE A ÉCRIT, sans corriger son orthographe et sans compléter un mot coupé. Si tu ne peux pas recopier la phrase, tu ne l'as pas lue : statut "illisible".
2. COUVRE TOUTE LA COPIE : une entrée par exercice, par question ou par partie visible. Une copie qui contient 4 exercices donne 4 entrées, jamais une entrée unique pour toute la page. Une rédaction, une dissertation ou un commentaire se découpe en autant d'entrées qu'il y a de parties ou de questions posées.
3. Une zone floue, coupée, photographiée de travers, ou un exercice absent du cadre : tu ne devines RIEN. Tu le décris dans "problemes" et tu mets l'exercice en statut "illisible" ou "absent".
4. Si la copie est globalement illisible (moins de la moitié des réponses lisibles), mets "lisible": false, laisse "questions" vide et n'invente aucune correction.
5. Pour chaque exercice lisible :
   - "statut" vaut exactement "juste", "faux" ou "incomplet". Le statut suit LE FOND, jamais la forme : un raisonnement faux est "faux" même parfaitement orthographié ; une réponse juste mal orthographiée reste "juste", avec une remarque de langue.
   - "type_erreur" nomme l'erreur PRINCIPALE de contenu : "notion", "methode", "calcul", "justification", "consigne", ou "orthographe" seulement si le fond est juste, et "aucune" si l'exercice est juste.
   - "correction" donne la réponse attendue.
   - "explication" dit en deux phrases maximum CE QUI est faux dans le raisonnement et POURQUOI c'est faux.
   - "regle" donne le réflexe à retenir, en une phrase, comme un professeur : « quand on divise deux puissances de même base, on soustrait les exposants ».
   - "points" détaille les erreurs une par une (1 à 4) : "ecrit" (le fragment exact de la copie, recopié), "pourquoi" (la règle non appliquée ou la notion confondue, en une phrase), "juste" (ce qu'il fallait écrire). Entoure entre ** ** les mots décisifs.
6. SITUE l'exercice sur SA page, pour que le repère tombe au bon endroit : "page" (1 = première image de la copie), "y_pct" (haut de l'exercice : 0 en haut de la page, 100 en bas) et "h_pct" (hauteur de l'exercice). Ce sont des repères de marge, pas des cadres : reste approximatif, mais respecte l'ordre des exercices dans la page.${zoneAnnotation}
7. "note" : la correction écrite à la main dans la marge, 6 mots maximum, portant sur LE CONTENU (« on soustrait les exposants », « +1 au dénominateur », « accord avec le sujet »). Une note d'orthographe ne prend jamais la place d'une note de contenu.
8. Termine par le bilan : erreurs récurrentes, notions à revoir, exercices conseillés.

Tu ne donnes JAMAIS de note chiffrée : seulement le bilan.`;

  const res = await base44.integrations.Core.InvokeLLM({
    prompt,
    ...(fileUris.length ? { file_urls: fileUris } : {}),
    response_json_schema: PAPER_SCHEMA,
  });

  const questions = (Array.isArray(res?.questions) ? res.questions : [])
    .map((q, i) => {
      const statut = statutOf(q?.statut);
      const declared = String(q?.type_erreur || "").trim();
      const typeErreur = TYPES_OK.includes(declared)
        ? declared
        : statut === "juste"
          ? "aucune"
          : "";
      const numero = Math.round(num(q?.numero, i + 1));
      // Le modèle situe mal un mot précis dans une écriture manuscrite, mais il
      // sait dans quelle partie de la page se trouve un exercice. On pose donc
      // un repère de marge (numéro + hauteur de l'exercice) au lieu d'un cadre
      // censé entourer la réponse — un cadre faux donnait des traits au hasard.
      const zone = box({ x_pct: 0.4, y_pct: num(q?.y_pct, 0), w_pct: 3, h_pct: num(q?.h_pct, 4) });
      const annotations = [
        {
          page: Math.max(1, Math.round(num(q?.page, 1))),
          ...zone,
          type: statut === "juste" ? "juste" : statut === "faux" ? "erreur" : "manquant",
          texte: clean(q?.note, 90),
          margin: true,
          numero,
        },
      ];
      return {
        numero,
        intitule: clean(q?.intitule, 120),
        ce_qui_est_ecrit: clean(q?.ce_qui_est_ecrit, 700),
        statut,
        type_erreur: typeErreur,
        correction: clean(q?.correction, 900),
        explication: clean(q?.explication, 700),
        regle: clean(q?.regle, 280),
        points: (Array.isArray(q?.points) ? q.points : [])
          .map((p) => ({
            ecrit: clean(p?.ecrit, 220),
            pourquoi: clean(p?.pourquoi, 320),
            juste: clean(p?.juste, 320),
          }))
          .filter((p) => p.ecrit || p.juste)
          .slice(0, 4),
        annotations,
      };
    })
    .sort((a, b) => a.numero - b.numero);

  return applyGrid({
    result: {
      lisible: res?.lisible !== false && questions.length > 0,
      problemes: list(res?.problemes, 6, 240),
      questions,
      bilan: {
        erreurs_recurrentes: list(res?.bilan?.erreurs_recurrentes, 5, 180),
        notions_a_revoir: list(res?.bilan?.notions_a_revoir, 5, 120),
        exercices_conseilles: list(res?.bilan?.exercices_conseilles, 5, 200),
      },
    },
    subject,
    level,
    schoolSystem,
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// CORRECTION EN ÉTAPES — un appel par objectif, une seule responsabilité par
// prompt. Le mélange « lis, comprends, corrige, annote et rédige le bilan »
// dans un seul appel produisait des corrections générales : le modèle sautait
// la lecture et inventait des remarques de forme. Ici :
//   1. transcribeCopy       → lire et recopier, sans corriger ;
//   2. (l'élève confirme)   → la transcription devient la référence ;
//   3. analyseExercices     → ce qui était attendu / ce qui a été fait ;
//   4. writeCorrection      → correction rédigée + bilan ;
//   5. assembleCorrection   → couverture et cohérence vérifiées en code.
// ═══════════════════════════════════════════════════════════════════════════

const raw = (v, max = 900) => repairLatex(String(v || "")).trim().slice(0, max);

const TRANSCRIPTION_SCHEMA = {
  type: "object",
  properties: {
    lisible: { type: "boolean" },
    matiere: { type: "string" },
    niveau: { type: "string" },
    sujet: { type: "string" },
    problemes: { type: "array", items: { type: "string" } },
    exercices: {
      type: "array",
      items: {
        type: "object",
        properties: {
          numero: { type: "number" },
          intitule: { type: "string" },
          consigne_lue: { type: "string" },
          reponse_lue: { type: "string" },
          present: { type: "boolean" },
          page: { type: "number" },
          y_pct: { type: "number" },
          h_pct: { type: "number" },
          confiance: { type: "string", enum: ["haute", "moyenne", "faible"] },
          incertain: { type: "array", items: { type: "string" } },
        },
        required: ["numero", "present", "reponse_lue"],
      },
    },
  },
  required: ["exercices"],
};

const ANALYSE_SCHEMA = {
  type: "object",
  properties: {
    analyses: {
      type: "array",
      items: {
        type: "object",
        properties: {
          numero: { type: "number" },
          attendu: { type: "string" },
          criteres: { type: "array", items: { type: "string" } },
          ce_que_l_eleve_fait: { type: "string" },
          erreur: { type: "string" },
          statut_propose: { type: "string", enum: ["juste", "faux", "incomplet", "absent", "illisible"] },
        },
        required: ["numero", "statut_propose"],
      },
    },
  },
  required: ["analyses"],
};

const REDACTION_SCHEMA = {
  type: "object",
  properties: {
    corrections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          numero: { type: "number" },
          statut: { type: "string", enum: ["juste", "faux", "incomplet", "absent", "illisible"] },
          type_erreur: {
            type: "string",
            enum: ["notion", "methode", "calcul", "justification", "consigne", "orthographe", "aucune"],
          },
          correction: { type: "string" },
          explication: { type: "string" },
          regle: { type: "string" },
          note: { type: "string" },
          points: {
            type: "array",
            items: {
              type: "object",
              properties: {
                ecrit: { type: "string" },
                pourquoi: { type: "string" },
                juste: { type: "string" },
              },
              required: ["ecrit", "juste"],
            },
          },
        },
        required: ["numero", "statut", "correction"],
      },
    },
    bilan: {
      type: "object",
      properties: {
        erreurs_recurrentes: { type: "array", items: { type: "string" } },
        notions_a_revoir: { type: "array", items: { type: "string" } },
        exercices_conseilles: { type: "array", items: { type: "string" } },
      },
    },
  },
  required: ["corrections"],
};

// Ce que l'élève a réellement écrit, tel quel, une ligne par exercice. Sert de
// référence unique aux deux appels de correction.
function listeTranscription(exercices = []) {
  return exercices
    .map((e) => {
      const lignes = [
        `Exercice ${e.numero}${e.intitule ? ` — ${e.intitule}` : ""}`,
        e.consigne_lue ? `  Consigne : ${e.consigne_lue}` : "",
        e.present === false
          ? "  Exercice non visible sur la copie."
          : e.reponse_lue
            ? `  Réponse de l'élève : « ${e.reponse_lue} »`
            : "  Réponse de l'élève : rien n'est écrit (exercice laissé vide).",
        e.incertain?.length ? `  Lecture incertaine : ${e.incertain.join(", ")}` : "",
      ];
      return lignes.filter(Boolean).join("\n");
    })
    .join("\n\n");
}

// ── ÉTAPE 1 : LIRE, SANS CORRIGER ──────────────────────────────────────────
export async function transcribeCopy({ fileUris = [], sujetPages = 0, subject = "", level = "" }) {
  const parts = [];
  if (sujetPages > 0 && fileUris.length > sujetPages) {
    parts.push(
      `Les images 1 à ${sujetPages} sont le SUJET imprimé. Les images ${sujetPages + 1} à ${fileUris.length} sont la COPIE de l'élève.`,
    );
  }

  const prompt = `Tu LIS la copie d'un élève${level ? ` (classe : ${level})` : ""}${subject ? ` en ${subject}` : ""}.${parts.length ? `\n\n${parts.join("\n")}` : ""}

TA SEULE TÂCHE ICI : TRANSCRIRE. Tu ne corriges pas, tu ne juges pas, tu ne donnes aucune réponse attendue, tu ne complètes aucun mot, tu ne signales aucune faute.

AVANT TOUT : "matiere" nomme la discipline RÉELLEMENT traitée par le sujet et la copie, telle qu'elle ressort des énoncés lus (par exemple « Mathématiques », « Français », « Histoire-Géographie », « SVT », « Physique-Chimie », « Philosophie », « Anglais », « SES »). Une copie d'analyse littéraire ou d'argumentation est du français, jamais des mathématiques. Si la discipline n'est pas identifiable, laisse "matiere" vide plutôt que de supposer. "niveau" donne la classe si elle est écrite sur la copie, sinon laisse vide. "sujet" : quand des images du sujet précèdent la copie, recopie les énoncés EXACTEMENT tels qu'ils sont imprimés, un par exercice, sans les reformuler, sans y répondre et sans inventer une donnée manquante — ce texte sert de référence à la correction. Sans image du sujet, laisse "sujet" vide.

1. LIS LA COPIE EN ENTIER, image par image. Le sujet imprimé et les réponses manuscrites peuvent être sur la MÊME photo : tu lis l'imprimé comme le manuscrit, sans supposer qu'il existe une autre page.
2. UNE ENTRÉE PAR EXERCICE (ou par question numérotée d'un exercice). Une copie qui contient 4 exercices donne 4 entrées, jamais une entrée unique pour toute la page.
3. "present" : l'exercice est-il visible sur la copie ? true, ou false s'il n'apparaît pas du tout (non détecté).
4. "consigne_lue" : l'énoncé tel qu'il est imprimé, en une phrase, sans le reformuler.
5. "reponse_lue" : recopie EXACTEMENT ce que l'élève a écrit, fautes comprises, sans rien compléter ni corriger. Exercice visible mais laissé vide : chaîne vide "". Un mot que tu ne déchiffres pas s'écrit « [illisible] ».
6. "confiance" : "haute" (écriture nette), "moyenne" (lisible mais hésitante), "faible" (tu as deviné).
7. "incertain" : la liste des mots ou symboles dont tu n'es pas sûr, chacun avec ton hypothèse entre parenthèses, par exemple "3 (ou 8)".
8. "page" : le numéro de la page de la COPIE (1 = première image de la copie, jamais le sujet). "y_pct" : le haut de l'exercice (0 en haut de la page, 100 en bas). "h_pct" : sa hauteur approximative.
9. Si moins de la moitié de la copie est lisible : "lisible": false, décris pourquoi dans "problemes", et transcris quand même ce que tu as pu lire.
10. INTERDIT : inventer une réponse, deviner un résultat, compléter un raisonnement, ou ajouter un exercice qui n'est pas sur la copie.

Réponds en JSON :`;

  const res = await base44.integrations.Core.InvokeLLM({
    prompt,
    ...(fileUris.length ? { file_urls: fileUris } : {}),
    response_json_schema: TRANSCRIPTION_SCHEMA,
  });

  const exercices = (Array.isArray(res?.exercices) ? res.exercices : [])
    .map((e, i) => ({
      numero: Math.max(1, Math.round(num(e?.numero, i + 1))),
      intitule: clean(e?.intitule, 120),
      consigne_lue: clean(e?.consigne_lue, 400),
      reponse_lue: raw(e?.reponse_lue, 900),
      present: e?.present !== false,
      confiance: ["haute", "moyenne", "faible"].includes(String(e?.confiance)) ? String(e.confiance) : "moyenne",
      incertain: list(e?.incertain, 8, 40),
      page: Math.max(1, Math.round(num(e?.page, 1))),
      y_pct: num(e?.y_pct, 0),
      h_pct: num(e?.h_pct, 4),
    }))
    .sort((a, b) => a.numero - b.numero);

  return {
    lisible: res?.lisible !== false && exercices.some((e) => e.present && e.reponse_lue),
    matiere: clean(res?.matiere, 60),
    niveau: clean(res?.niveau, 40),
    sujet: raw(res?.sujet, 4000),
    problemes: list(res?.problemes, 6, 240),
    exercices,
  };
}

// ── ÉTAPE 2 : ANALYSER CE QUI ÉTAIT ATTENDU ET CE QUI A ÉTÉ FAIT ───────────
export async function analyseExercices({ exercices = [], subject = "", level = "", reference = "" }) {
  const prompt = `Tu es professeur${subject ? ` de ${subject}` : ""}${level ? ` en classe de ${level}` : ""}. Tu prépares l'analyse pédagogique d'une copie, exercice par exercice.

La transcription ci-dessous a été RELUE ET CONFIRMÉE par l'élève : c'est ta seule référence. Tu ne la remets pas en cause, tu ne réclames pas la photo, tu ne supposes aucune réponse qui n'y figure pas.

TRANSCRIPTION CONFIRMÉE :
"""
${listeTranscription(exercices)}
"""
${reference ? `\nSUJET ET CORRIGÉ DE RÉFÉRENCE :\n"""\n${String(reference).slice(0, 4000)}\n"""\n` : ""}
Pour CHAQUE exercice, dans l'ordre :
1. "attendu" : ce que la consigne demande exactement, avec la réponse ou le résultat correct.
2. "criteres" : 2 à 3 critères de réussite (méthode, calcul, justification, unité, rédaction).
3. "ce_que_l_eleve_fait" : la démarche réellement suivie, d'après sa réponse transcrite. Réponse vide : « rien n'est écrit ».
4. "erreur" : l'erreur de FOND, nommée précisément — notion, méthode, calcul, justification ou consigne. Réponse juste : « aucune ».
5. "statut_propose" : "juste", "faux", "incomplet", "absent" ou "illisible". Le statut suit le fond, jamais la forme : un raisonnement faux est "faux" même parfaitement orthographié ; une réponse juste mal orthographiée reste "juste".

INTERDITS à cette étape : juger l'orthographe ; écrire « attention » ou « c'est faux » sans nommer l'erreur ; inventer une réponse absente de la transcription ; proposer une note chiffrée.

Réponds en JSON :`;

  const res = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: ANALYSE_SCHEMA });

  return (Array.isArray(res?.analyses) ? res.analyses : []).map((a, i) => ({
    numero: Math.max(1, Math.round(num(a?.numero, i + 1))),
    attendu: clean(a?.attendu, 900),
    criteres: list(a?.criteres, 4, 160),
    ce_que_l_eleve_fait: clean(a?.ce_que_l_eleve_fait, 500),
    erreur: clean(a?.erreur, 320),
    statut_propose: statutOf(a?.statut_propose),
  }));
}

// ── ÉTAPE 3 : RÉDIGER LA CORRECTION ET LE BILAN ────────────────────────────
export async function writeCorrection({ exercices = [], analyses = [], subject = "", level = "", reference = "" }) {
  const analyseTxt = analyses
    .map((a) =>
      [
        `Exercice ${a.numero} — statut proposé : ${a.statut_propose}`,
        a.attendu ? `  Attendu : ${a.attendu}` : "",
        a.criteres?.length ? `  Critères : ${a.criteres.join(" ; ")}` : "",
        a.ce_que_l_eleve_fait ? `  Démarche de l'élève : ${a.ce_que_l_eleve_fait}` : "",
        a.erreur ? `  Erreur identifiée : ${a.erreur}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n\n");

  const prompt = `Tu rédiges la correction définitive d'une copie${subject ? ` de ${subject}` : ""}${level ? ` (${level})` : ""}, à partir de la transcription confirmée par l'élève et de l'analyse déjà faite.

TRANSCRIPTION CONFIRMÉE :
"""
${listeTranscription(exercices)}
"""

ANALYSE DÉJÀ FAITE :
"""
${analyseTxt}
"""
${reference ? `\nSUJET ET CORRIGÉ DE RÉFÉRENCE :\n"""\n${String(reference).slice(0, 4000)}\n"""\n` : ""}
Pour CHAQUE exercice, tu donnes :
- "statut" : "juste", "faux", "incomplet", "absent" ou "illisible". Reprends le statut de l'analyse ; tu ne le changes que si elle se contredit, et tu l'expliques alors dans "explication".
- "type_erreur" : l'erreur PRINCIPALE de contenu — "notion", "methode", "calcul", "justification", "consigne" — ou "aucune" si l'exercice est juste. "orthographe" seulement si le fond est juste.
- "correction" : la réponse attendue, rédigée et complète (calculs, unités, justification attendue).
- "explication" : deux phrases maximum — ce qui est faux dans le raisonnement et POURQUOI c'est faux.
- "regle" : le réflexe à retenir, en une phrase, comme un professeur : « quand on divise deux puissances de même base, on soustrait les exposants ».
- "note" : la correction écrite dans la marge, 6 mots maximum, sur LE CONTENU (« on soustrait les exposants », « +1 au dénominateur »). Jamais une note d'orthographe à la place d'une note de contenu.
- "points" : le détail erreur par erreur, 1 à 4 entrées maximum, uniquement pour ce qui est réellement dans la copie :
  * "ecrit" : le fragment exact de la copie qui pose problème, recopié tel quel, 15 mots maximum ;
  * "pourquoi" : en une phrase, la raison précise (règle non appliquée, notion confondue, lien manquant entre l'exemple et l'idée, phrase inachevée) ;
  * "juste" : ce qu'il fallait écrire, avec la formulation correcte.
  Un exercice juste a "points" vide. Un exercice laissé vide a une seule entrée dont "ecrit" est vide.
  Dans "pourquoi" et "juste", entoure entre ** ** les deux ou trois mots décisifs : ils seront mis en gras à l'écran.

Puis le "bilan" : "erreurs_recurrentes", "notions_a_revoir", "exercices_conseilles".

INTERDITS : donner une note chiffrée ; féliciter une réponse fausse ; recopier le corrigé à la place de l'explication ; corriger uniquement l'orthographe d'un raisonnement faux ; inventer une erreur absente de la transcription.

Réponds en JSON :`;

  const res = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: REDACTION_SCHEMA });

  return {
    corrections: (Array.isArray(res?.corrections) ? res.corrections : []).map((c, i) => ({
      numero: Math.max(1, Math.round(num(c?.numero, i + 1))),
      statut: statutOf(c?.statut),
      type_erreur: TYPES_OK.includes(String(c?.type_erreur || "").trim()) ? String(c.type_erreur).trim() : "",
      correction: clean(c?.correction, 900),
      explication: clean(c?.explication, 700),
      regle: clean(c?.regle, 280),
      note: clean(c?.note, 90),
      points: (Array.isArray(c?.points) ? c.points : [])
        .map((p) => ({
          ecrit: clean(p?.ecrit, 220),
          pourquoi: clean(p?.pourquoi, 320),
          juste: clean(p?.juste, 320),
        }))
        .filter((p) => p.ecrit || p.juste)
        .slice(0, 4),
    })),
    bilan: {
      erreurs_recurrentes: list(res?.bilan?.erreurs_recurrentes, 5, 180),
      notions_a_revoir: list(res?.bilan?.notions_a_revoir, 5, 120),
      exercices_conseilles: list(res?.bilan?.exercices_conseilles, 5, 200),
    },
  };
}

// Les repères de marge se chevauchaient quand deux exercices se suivent, et une
// page annoncée au-delà de la copie plaçait le repère dans le vide : les pages
// sont bornées au nombre réel de pages, et les repères d'une même page espacés.
function stackMargins(questions, pageCount) {
  const byPage = new Map();
  questions.forEach((q) => {
    (q.annotations || []).forEach((a) => {
      const page = Math.max(1, Math.round(num(a.page, 1)));
      a.page = pageCount > 0 ? Math.min(pageCount, page) : page;
      a.y_pct = Math.min(92, Math.max(2, num(a.y_pct, 2)));
      if (!byPage.has(a.page)) byPage.set(a.page, []);
      byPage.get(a.page).push(a);
    });
  });
  byPage.forEach((list) => {
    list.sort((x, y) => x.y_pct - y.y_pct);
    let last = -10;
    list.forEach((a) => {
      if (a.y_pct - last < 6) a.y_pct = Math.min(92, last + 6);
      last = a.y_pct;
    });
  });
}

// ── ÉTAPE 4 : VÉRIFIER LA COUVERTURE ET LA COHÉRENCE (en code, pas par l'IA) ─
// Une correction incomplète ou contradictoire ne doit pas s'afficher comme
// assurée : on la complète par défaut et on liste les limites à l'écran.
export function assembleCorrection({ transcription, redaction, analyses = [], pageCount = 0 }) {
  const limites = [];
  const exercices = transcription?.exercices || [];
  const parNumero = new Map((redaction?.corrections || []).map((c) => [c.numero, c]));
  const analyseParNumero = new Map((analyses || []).map((a) => [a.numero, a]));

  const questions = exercices.map((e) => {
    const c = parNumero.get(e.numero);
    if (!c) limites.push(`Exercice ${e.numero} : correction non produite, à revérifier.`);

    let statut = c?.statut || (e.present === false ? "absent" : e.reponse_lue ? "incomplet" : "absent");
    if (e.present === false) statut = "absent";

    let typeErreur = c?.type_erreur || "";
    if (statut === "juste") {
      typeErreur = "aucune";
    } else if (!typeErreur || typeErreur === "aucune") {
      typeErreur = "";
      if (c) limites.push(`Exercice ${e.numero} : type d'erreur non identifié.`);
    }
    if (c && c.statut && c.statut !== statut) {
      limites.push(`Exercice ${e.numero} : statut incohérent avec la lecture, corrigé en « ${statut} ».`);
    }
    if (c && statut !== "juste" && !c.regle) limites.push(`Exercice ${e.numero} : règle à retenir manquante.`);

    const zone = box({ x_pct: 0.4, y_pct: e.y_pct, w_pct: 3, h_pct: e.h_pct || 4 });
    return {
      numero: e.numero,
      intitule: e.intitule || "",
      enonce: e.consigne_lue || "",
      criteres: analyseParNumero.get(e.numero)?.criteres || [],
      ce_qui_est_ecrit: e.present === false ? "" : e.reponse_lue || "",
      statut,
      type_erreur: typeErreur,
      correction: c?.correction || "",
      explication: c?.explication || "",
      regle: c?.regle || "",
      points: c?.points || [],
      confiance: e.confiance || "moyenne",
      annotations: [
        {
          page: Math.max(1, Math.round(num(e.page, 1))),
          ...zone,
          type: statut === "juste" ? "juste" : statut === "faux" ? "erreur" : "manquant",
          texte: c?.note || "",
          margin: true,
          numero: e.numero,
        },
      ],
    };
  });

  stackMargins(questions, pageCount);

  // Chaque exercice doit sortir avec une correction utilisable : une réponse
  // attendue, et pour une erreur une explication, une règle et un type. Ce qui
  // manque est listé et renvoyé pour une reprise ciblée, jamais présenté comme
  // corrigé.
  const aReprendre = questions
    .filter(
      (q) =>
        q.statut !== "absent" &&
        q.statut !== "illisible" &&
        (!q.correction || (q.statut !== "juste" && (!q.explication || !q.regle || !q.type_erreur))),
    )
    .map((q) => q.numero);
  questions.forEach((q) => {
    q.correction_incomplete = aReprendre.includes(q.numero);
    if (q.correction_incomplete) limites.push(`Exercice ${q.numero} : correction incomplète, à reprendre.`);
  });

  return {
    lisible: exercices.some((e) => e.present && e.reponse_lue),
    problemes: transcription?.problemes || [],
    questions,
    limites,
    aReprendre,
    transcription: exercices,
    bilan: redaction?.bilan || { erreurs_recurrentes: [], notions_a_revoir: [], exercices_conseilles: [] },
  };
}

// Reprise ciblée : on ne redemande QUE les exercices dont la correction est
// incomplète, avec leur transcription et ce qui a déjà été proposé.
async function repairCorrections({ exercices = [], corrections = [], numeros = [], subject = "", level = "", reference = "" }) {
  const cibles = exercices.filter((e) => numeros.includes(e.numero));
  if (!cibles.length) return [];
  const deja = corrections
    .filter((c) => numeros.includes(c.numero))
    .map((c) => `Exercice ${c.numero} — statut : ${c.statut} · correction : ${c.correction || "(vide)"} · explication : ${c.explication || "(vide)"} · règle : ${c.regle || "(vide)"} · type : ${c.type_erreur || "(vide)"}`)
    .join("\n");

  const prompt = `Tu complètes la correction d'une copie${subject ? ` de ${subject}` : ""}${level ? ` (${level})` : ""}. Pour ces exercices, la correction est incomplète : il manque la réponse attendue rédigée, l'explication de l'erreur, la règle à retenir ou le type d'erreur.

TRANSCRIPTION CONFIRMÉE (la seule référence) :
"""
${listeTranscription(cibles)}
"""

CE QUI A DÉJÀ ÉTÉ PROPOSÉ :
"""
${deja || "(rien)"}
"""
${reference ? `\nSUJET ET CORRIGÉ DE RÉFÉRENCE :\n"""\n${String(reference).slice(0, 4000)}\n"""\n` : ""}
Pour chacun de ces exercices, tu reprends et COMPLÈTES : "statut", "type_erreur", "correction" (réponse attendue rédigée), "explication" (ce qui est faux et pourquoi), "regle" (le réflexe à retenir), "note" (6 mots pour la marge), "points" (le détail erreur par erreur).
Tu ne changes le statut que s'il contredit ce que l'élève a réellement écrit, et tu l'expliques dans "explication". Aucun exercice absent de la transcription ne doit apparaître.

INTERDITS : inventer une réponse absente de la transcription ; donner une note chiffrée ; corriger uniquement l'orthographe d'un raisonnement faux.

Réponds en JSON :`;

  const res = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: REDACTION_SCHEMA });

  return (Array.isArray(res?.corrections) ? res.corrections : [])
    .map((c) => ({ ...c, numero: Math.round(num(c?.numero, -1)) }))
    .filter((c) => numeros.includes(c.numero))
    .map((c) => ({
      numero: c.numero,
      statut: statutOf(c?.statut),
      type_erreur: TYPES_OK.includes(String(c?.type_erreur || "").trim()) ? String(c.type_erreur).trim() : "",
      correction: clean(c?.correction, 900),
      explication: clean(c?.explication, 700),
      regle: clean(c?.regle, 280),
      note: clean(c?.note, 90),
      points: (Array.isArray(c?.points) ? c.points : [])
        .map((p) => ({
          ecrit: clean(p?.ecrit, 220),
          pourquoi: clean(p?.pourquoi, 320),
          juste: clean(p?.juste, 320),
        }))
        .filter((p) => p.ecrit || p.juste)
        .slice(0, 4),
    }));
}

// Enchaîne l'analyse, la rédaction, la vérification et la reprise ciblée sur une
// transcription déjà confirmée par l'élève. `pageCount` borne les repères de
// marge aux pages réelles de la copie.
export async function correctConfirmedCopy({
  exercices = [],
  subject = "",
  level = "",
  reference = "",
  schoolSystem = "french",
  pageCount = 0,
  onStep,
}) {
  onStep?.("analyse");
  const analyses = await analyseExercices({ exercices, subject, level, reference });
  onStep?.("redaction");
  let redaction = await writeCorrection({ exercices, analyses, subject, level, reference });
  onStep?.("verification");
  const transcription = { exercices, problemes: [] };
  let assembled = assembleCorrection({ transcription, redaction, analyses, pageCount });

  // Un exercice dont la correction est incomplète n'est pas présenté comme
  // corrigé : on redemande une seule fois les seuls exercices fautifs.
  if (assembled.aReprendre.length) {
    const extra = await repairCorrections({
      exercices,
      corrections: redaction.corrections,
      numeros: assembled.aReprendre,
      subject,
      level,
      reference,
    });
    if (extra.length) {
      const byNum = new Map(redaction.corrections.map((c) => [c.numero, c]));
      extra.forEach((c) => byNum.set(c.numero, { ...(byNum.get(c.numero) || {}), ...c }));
      redaction = { ...redaction, corrections: [...byNum.values()].sort((a, b) => a.numero - b.numero) };
      assembled = assembleCorrection({ transcription, redaction, analyses, pageCount });
    }
  }

  const { aReprendre, ...result } = assembled;
  return applyGrid({ result, subject, level, schoolSystem });
}