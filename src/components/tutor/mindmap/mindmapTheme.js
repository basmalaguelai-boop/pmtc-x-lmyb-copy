// Palette et typographie de la carte mentale.
// Rose et orange dominants, pastels harmonieux : le centre est rose poudré,
// chaque branche principale reçoit une teinte distincte héritée par ses enfants.

export const BRANCH_COLORS = [
  { accent: "#EE8A63", soft: "#FFF2EB", ink: "#8A4A2B" }, // orange corail
  { accent: "#DE7FA8", soft: "#FDEEF4", ink: "#83304F" }, // rose
  { accent: "#C08FE0", soft: "#F7EFFC", ink: "#5B3276" }, // violet doux
  { accent: "#6FBFAA", soft: "#ECF8F4", ink: "#235E52" }, // menthe
  { accent: "#E2A344", soft: "#FEF5E5", ink: "#7A5216" }, // miel
  { accent: "#86A9E4", soft: "#EEF3FD", ink: "#2C4B85" }, // bleu doux
  { accent: "#D58298", soft: "#FBEEF1", ink: "#7C3044" }, // framboise
  { accent: "#93C46A", soft: "#F2F8EA", ink: "#456324" }, // vert tendre
];

export const TOPIC_THEME = { accent: "#D67FB4", soft: "#FCEFF7", ink: "#5A2A48" };

export const DEEP_THEME = { accent: "#A98FD0", soft: "#FFFFFF", ink: "#3B3350" };

export function branchTheme(index) {
  return BRANCH_COLORS[((index % BRANCH_COLORS.length) + BRANCH_COLORS.length) % BRANCH_COLORS.length];
}

// Libellés courts de nature pédagogique — une idée, une définition, une méthode…
const TYPE_LABELS = {
  topic: "SUJET",
  concept: "IDÉE",
  definition: "DÉFINITION",
  formula: "FORMULE",
  method: "MÉTHODE",
  example: "EXEMPLE",
  application: "APPLICATION",
  question: "QUESTION",
  schema: "SCHÉMA",
  exercise: "EXERCICE",
  objection: "OBJECTION",
  argument: "ARGUMENT",
  conclusion: "CONCLUSION",
};

export function typeLabel(node) {
  return TYPE_LABELS[node?.data?.type] || "";
}

// Formule d'un nœud, qu'elle soit texte ou objet { expression }.
export function formulaOf(node) {
  const f = node?.data?.formula;
  if (typeof f === "string") return f.trim();
  return typeof f?.expression === "string" ? f.expression.trim() : "";
}