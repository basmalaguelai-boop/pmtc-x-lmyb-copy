import { base44 } from "@/api/base44Client";
import { buildSharedKey, sharedOrGenerate } from "@/lib/sharedContent";

// ── GRILLE D'ÉVALUATION ────────────────────────────────────────────────────
// Une copie ne se note pas « au feeling » : elle se lit contre la grille de la
// matière et du niveau. La grille est préparée une seule fois par matière et
// par niveau (contenu commun, réutilisé pour tous les élèves), puis la copie est
// positionnée sur chaque compétence. Les niveaux viennent de l'IA, la note est
// calculée ici, en code : elle est donc identique pour deux copies identiques.

const clean = (v, max = 220) => String(v || "").replace(/\s+/g, " ").trim().slice(0, max);
const list = (v, max = 5, len = 180) =>
  (Array.isArray(v) ? v : []).map((x) => clean(x, len)).filter(Boolean).slice(0, max);
const slug = (v) =>
  String(v || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const NIVEAUX = ["acquis", "en_cours", "a_retravailler", "non_evalue"];
// Part de la compétence acquise selon le niveau observé.
const PART = { acquis: 1, en_cours: 0.5, a_retravailler: 0 };

const GRID_SCHEMA = {
  type: "object",
  properties: {
    intitule: { type: "string" },
    bareme: { type: "number" },
    competences: {
      type: "array",
      items: {
        type: "object",
        properties: {
          nom: { type: "string" },
          poids: { type: "number" },
          attendu: { type: "string" },
        },
        required: ["nom", "poids", "attendu"],
      },
    },
  },
  required: ["competences"],
};

const RATING_SCHEMA = {
  type: "object",
  properties: {
    competences: {
      type: "array",
      items: {
        type: "object",
        properties: {
          nom: { type: "string" },
          niveau: { type: "string", enum: NIVEAUX },
          preuve: { type: "string" },
        },
        required: ["nom", "niveau"],
      },
    },
    points_forts: { type: "array", items: { type: "string" } },
    points_a_travailler: { type: "array", items: { type: "string" } },
    conseils: { type: "array", items: { type: "string" } },
  },
  required: ["competences"],
};

function normalizeGrid(raw, schoolSystem) {
  const bareme = schoolSystem === "american" || Number(raw?.bareme) === 100 ? 100 : 20;
  const competences = (Array.isArray(raw?.competences) ? raw.competences : [])
    .map((c) => ({
      nom: clean(c?.nom, 90),
      poids: Number(c?.poids) > 0 ? Number(c.poids) : 0,
      attendu: clean(c?.attendu, 220),
    }))
    .filter((c) => c.nom)
    .slice(0, 8);
  if (!competences.length) return { intitule: "", bareme, competences: [] };

  // Les poids sont ramenés au barème : la note reste comparable d'une copie à l'autre.
  const total = competences.reduce((s, c) => s + c.poids, 0);
  const fallback = bareme / competences.length;
  const scaled = competences.map((c) => ({
    ...c,
    poids: total > 0 ? Math.round(((c.poids / total) * bareme) * 10) / 10 : Math.round(fallback * 10) / 10,
  }));
  return { intitule: clean(raw?.intitule, 120) || "Grille d'évaluation", bareme, competences: scaled };
}

async function generateGrid({ subject, level, schoolSystem }) {
  const us = schoolSystem === "american";
  const prompt = `Tu construis la GRILLE D'ÉVALUATION d'une copie${subject ? ` de ${subject}` : ""}${level ? `, niveau ${level}` : ""} (${us ? "système scolaire américain" : "système scolaire français"}).

Appuie-toi sur ce qui est réellement exigé à ce niveau dans cette matière : les compétences du programme, ce qu'un professeur attend dans une copie, et la hiérarchie entre elles. Une grille de mathématiques n'a rien à voir avec une grille de français ou d'histoire.

RÈGLES :
- 4 à 6 compétences MAXIMUM, formulées du point de vue de l'élève et observables sur une copie : « Calculer juste », « Justifier une démarche », « Utiliser le vocabulaire de la notion », « Lire et exploiter un document ». Jamais de compétence fourre-tout du type « Comprendre le cours » ou « Travailler sérieusement ».
- "poids" : l'importance de la compétence, en points, sur un barème de ${us ? 100 : 20} (le total doit faire ${us ? 100 : 20}).
- "attendu" : en une phrase, ce qui distingue une copie qui maîtrise cette compétence d'une copie qui ne la maîtrise pas, à ce niveau précis. Sois concret, pas générique.
- L'exigence est celle de la CLASSE ${level || "indiquée"}, pas celle d'un examen final : un élève de 3ème n'est pas jugé comme un élève de Terminale. Écris chaque "attendu" avec le niveau de exigence de cette classe.
- "intitule" : le nom de la grille, avec la matière et le niveau.
- La grille porte sur la matière donnée, et elle seule. Si aucune matière n'est indiquée, construis une grille transversale (compréhension de la consigne, exactitude du contenu, méthode, justification, qualité de la rédaction) : n'introduis alors AUCUNE compétence propre à une discipline — aucun calcul, aucune équation, aucune démonstration.
${us ? "- Ce sont les standards américains qui s'appliquent (raisonnement, usage des preuves, communication), pas les attendus français." : "- Ce sont les attendus du programme français qui s'appliquent."}

Réponds en JSON :`;

  const res = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: GRID_SCHEMA });
  return normalizeGrid(res, schoolSystem);
}

// La grille d'une matière et d'un niveau est préparée une seule fois puis
// relue depuis le contenu commun : tous les élèves sont jugés avec la même.
export async function getGrid({ subject = "", level = "", schoolSystem = "french" }) {
  const key = buildSharedKey(["grille-evaluation", schoolSystem, level, subject || "toutes-matieres"]);
  const data = await sharedOrGenerate({
    key,
    kind: "content",
    meta: { subject, level, topic: "grille d'évaluation" },
    generate: () => generateGrid({ subject, level, schoolSystem }),
  });
  return normalizeGrid(data, schoolSystem);
}

// Positionne la copie sur la grille. L'IA ne donne que des niveaux et des
// preuves ; aucun chiffre.
async function rateAgainstGrid({ grid, result, subject, level }) {
  const grilleTxt = grid.competences
    .map((c) => `- ${c.nom} (${c.poids} pts) : ${c.attendu || "—"}`)
    .join("\n");

  const copieTxt = (result?.questions || [])
    .map((q) =>
      [
        `Exercice ${q.numero} : ${q.statut}${q.type_erreur && q.type_erreur !== "aucune" ? ` (${q.type_erreur})` : ""}`,
        q.ce_qui_est_ecrit ? `  L'élève a écrit : « ${q.ce_qui_est_ecrit} »` : "",
        q.correction ? `  Attendu : ${q.correction}` : "",
        q.explication ? `  Analyse : ${q.explication}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n\n");

  const prompt = `Tu positionnes une copie${subject ? ` de ${subject}` : ""}${level ? ` (${level})` : ""} sur la grille d'évaluation de sa matière et de son niveau.

NIVEAU DE CLASSE — C'EST LUI QUI FIXE L'EXIGENCE :
Tu corriges comme un professeur de ${level || "cette classe"}, pas comme un correcteur d'examen final. Tu ne compares pas la copie à une copie parfaite, mais à ce qu'un élève de ${level || "ce niveau"} peut produire.
- Collège (6e à 3e) : on juge la présence des idées, une structure simple mais réelle, des exemples explicites, la correction de la langue. On ne reproche pas l'absence d'une problématique de dissertation, d'une nuance d'analyse ou d'un plan en trois parties.
- 2nde : méthode guidée — consignes suivies, paragraphes, exemples reliés à l'idée.
- 1ère : autonomie — argumentation construite, références précises, nuances.
- Terminale : exigences de l'examen — problématique, plan, rigueur, maîtrise de la langue.
CALIBRAGE (à respecter) :
- "acquis" = ce que produit un BON élève de ${level || "ce niveau"} ;
- "en_cours" = ce que produit un élève MOYEN de ${level || "ce niveau"} : la réponse existe, elle est imparfaite. C'est le niveau NORMAL d'une copie ordinaire et il vaut la moitié des points ;
- "a_retravailler" = ce qui est faux, absent, hors sujet ou incompréhensible POUR CE NIVEAU — jamais une simple maladresse de forme, une idée peu développée ou une langue perfectible.
Une copie qui répond réellement aux questions, même maladroitement, ne peut pas être entièrement "a_retravailler".

GRILLE :
${grilleTxt}

COPIE DÉJÀ CORRIGÉE, exercice par exercice :
"""
${copieTxt || "Aucun exercice exploitable."}
"""
${result?.problemes?.length ? `\nRÉSERVES DE LECTURE : ${result.problemes.join(" ; ")}\n` : ""}
Pour CHAQUE compétence de la grille, donne un niveau :
- "acquis" : la copie en apporte la preuve sur au moins un exercice, sans erreur de fond ;
- "en_cours" : la compétence est là mais fragile (méthode juste et calcul faux, résultat juste sans justification, application partielle) ;
- "a_retravailler" : erreur de fond, absence, ou confusion de notion ;
- "non_evalue" : aucun exercice de la copie ne permet de la juger.
Et "preuve" : l'exercice et le fait précis qui justifient ce niveau (« exercice 3 : résultat juste, aucune justification »). Jamais de preuve inventée.

Puis "points_forts", "points_a_travailler" (3 maximum chacun, concrets, tirés de la copie) et "conseils" (2 maximum, actions faisables cette semaine).

INTERDITS : donner une note chiffrée ; un niveau sans preuve dans la copie ; juger l'orthographe autrement qu'en dernier recours ; dire qu'une erreur est récurrente sans preuve explicite.

Réponds en JSON :`;

  return base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: RATING_SCHEMA });
}

// Le calcul de la note : moyenne pondérée des compétences évaluées, ramenée au
// barème. Une compétence non évaluée ne pénalise pas l'élève, elle est exclue.
export function scoreWithGrid(grid, rating) {
  const byName = new Map((rating?.competences || []).map((c) => [slug(c?.nom), c]));
  const competences = (grid?.competences || []).map((c) => {
    const r = byName.get(slug(c.nom));
    const niveau = NIVEAUX.includes(String(r?.niveau)) ? String(r.niveau) : "non_evalue";
    return { ...c, niveau, preuve: clean(r?.preuve, 200) };
  });

  const evaluated = competences.filter((c) => c.niveau !== "non_evalue");
  const weight = evaluated.reduce((s, c) => s + c.poids, 0);
  const earned = evaluated.reduce((s, c) => s + c.poids * PART[c.niveau], 0);
  const raw = weight > 0 ? (earned / weight) * grid.bareme : null;
  const note = raw === null ? null : grid.bareme === 100 ? Math.round(raw) : Math.round(raw * 2) / 2;

  return {
    intitule: grid.intitule,
    bareme: grid.bareme,
    note,
    evaluated: evaluated.length,
    total: competences.length,
    competences,
    points_forts: list(rating?.points_forts, 3),
    points_a_travailler: list(rating?.points_a_travailler, 3),
    conseils: list(rating?.conseils, 2),
  };
}

// Ajoute la lecture par la grille à une correction déjà produite.
export async function applyGrid({ result, subject = "", level = "", schoolSystem = "french" }) {
  if (!result?.questions?.length) return result;
  const grid = await getGrid({ subject, level, schoolSystem });
  if (!grid.competences.length) return result;
  const rating = await rateAgainstGrid({ grid, result, subject, level });
  return { ...result, grille: scoreWithGrid(grid, rating) };
}