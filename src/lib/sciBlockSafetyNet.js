// Filet de sécurité des blocs du Tableau.
// Quand la question de l'élève appelle clairement un tableau, une courbe, un
// arbre, un cycle ou une résolution pas à pas « de manuel » et que l'IA n'a
// renvoyé AUCUN bloc, on tente : extraction locale des paramètres (sans IA),
// puis UNE seule relance courte de l'IA. Si tout échoue : on ne crée rien.
import { base44 } from "@/api/base44Client";
import { BLOCK_REGISTRY, BLOCK_SCHEMA, validateBlock } from "@/components/tutor/blocks/registry";

// Mot-clé (question de l'élève) → type de bloc. Le premier motif qui matche gagne :
// les types dédiés/précis sont testés avant les génériques.
// Tous les types pointent vers des types EXISTANTS du registre.
const KEYWORD_TYPES = [
  { re: /tableau de variations?|variations? de (la )?fonction/i, type: "variation_table" },
  { re: /tableau de signes?|signe de (la )?fonction/i, type: "sign_table" },
  { re: /circuit|sch[ée]ma [ée]lectrique|montage [ée]lectrique|condensateur|r[ée]sistance [ée]lectrique/i, type: "circuit" },
  { re: /bilan des forces|forces? appliqu|vecteur poids|r[ée]action du support|frottements?/i, type: "forces" },
  { re: /lentille|optique|rayons? lumineux|r[ée]fraction|diffraction|foyers? image/i, type: "optics" },
  { re: /titrage|dosage|distillation|filtration|montage|burette|b[ée]cher|erlenmeyer|entonnoir|chauffe[- ]ballon|conductim|sonde/i, type: "experiment" },
  { re: /mol[ée]cule|formule (semi[- ])?d[ée]velopp[ée]e|formule topologique|liaisons? covalente/i, type: "molecule" },
  { re: /coupe (de|du|d'une)|anatomie|sch[ée]ma l[ée]gend/i, type: "anatomy" },
  { re: /discriminant|\bdelta\b|Δ/i, type: "delta" },
  { re: /arbre de proba|arbre pond[ée]r[ée]|probabilit[ée]s? (avec|sous) (un )?arbre/i, type: "probability_tree" },
  { re: /tableau d'avancement|avancement/i, type: "reaction_progress" },
  { re: /cycle\b|cha[îi]ne alimentaire|r[ée]seau trophique|frise|chronologie|arbre g[ée]n[ée]alogique|processus/i, type: "flow_diagram" },
  { re: /[ée]chiquier|croisement|punnett|proportions? g[ée]n[ée]tiques?/i, type: "generic_table" },
  { re: /courbe|graphique|histogramme|diagramme|tracer|en fonction de/i, type: "generic_graph" },
  { re: /tableau de valeurs|tableau|comparatif|comparer/i, type: "generic_table" },
  { re: /moyenne|m[ée]diane|quartiles?|effectifs?|s[ée]rie statistique/i, type: "generic_table" },
  { re: /conversion|convertir|pas [àa] pas|d[ée]riv[ée]e|n\s*=\s*m\s*\/\s*M|mole|dilution/i, type: "calc_steps" },
];

// Type de bloc attendu pour cette question, ou null si aucun mot-clé ne matche.
export function detectBlockType(question) {
  const t = String(question || "");
  if (!t.trim()) return null;
  const hit = KEYWORD_TYPES.find((k) => k.re.test(t));
  return hit ? hit.type : null;
}

// Extraction locale (sans IA) des coefficients d'un polynôme du second degré
// écrit dans la question : « x² − 4x + 3 », « 2x^2+3x-1 == 0 ». null si illisible.
export function extractPolyCoeffs(text) {
  const t = String(text || "")
    .replace(/[−–—]/g, "-")
    .replace(/²/g, "^2")
    .replace(/\s+/g, "")
    .replace(/,/g, ".");
  const m = t.match(/([+-]?\d*\.?\d*)x\^2([+-]\d*\.?\d*)x([+-]\d*\.?\d+)?/);
  if (!m) return null;
  const coeff = (raw, def) => {
    if (raw === undefined) return def;
    if (raw === "" || raw === "+") return def === null ? null : 1;
    if (raw === "-") return -1;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };
  const a = coeff(m[1], 1);
  const b = coeff(m[2], null);
  const c = m[3] === undefined ? 0 : coeff(m[3], 0);
  if (a === null || b === null || c === null) return null;
  return { a, b, c };
}

// Bloc de secours : { block, source: "local" | "ia" } ou null. Ne devine jamais.
export async function salvageBlock({ question, type }) {
  const entry = BLOCK_REGISTRY[type];
  if (!entry) return null;

  // 1. Paramètres lisibles dans la question (polynôme) → aucun appel IA.
  if (type === "delta" || type === "sign_table" || type === "variation_table") {
    const poly = extractPolyCoeffs(question);
    if (poly) {
      const block = validateBlock({ type, params: poly });
      if (block) return { block, source: "local" };
    }
  }

  // 2. Une seule relance courte de l'IA, paramètres seuls.
  try {
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Renvoie UNIQUEMENT le bloc de type ${type} pour la question d'élève ci-dessous, en JSON, sans aucun texte autour.
${entry.doc}
Tu ne calcules RIEN (aucun résultat, aucun tableau de valeurs) : les paramètres bruts suffisent, l'application calcule tout.
Question de l'élève : ${String(question || "").slice(0, 600)}`,
      response_json_schema: {
        type: "object",
        properties: { block: BLOCK_SCHEMA },
        required: ["block"],
      },
    });
    const data = typeof res === "string" ? JSON.parse(res) : res;
    const block = validateBlock(data?.block || data);
    if (block) return { block, source: "ia" };
  } catch (e) {
    console.error("[Bloc secours] relance IA échouée", e);
  }

  return null;
}