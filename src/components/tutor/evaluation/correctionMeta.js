// Styles partagés de la correction sur copie : rouge barré pour une erreur,
// vert pour une réponse juste, orange pointillé pour ce qu'il faut compléter.
// `wash` est volontairement très clair : le repère ne doit jamais masquer la copie.

export const MARK_STYLES = {
  erreur: { border: "#DC2626", wash: "rgba(220,38,38,0.08)", label: "#B91C1C", dashed: false, mark: "✗" },
  juste: { border: "#16A34A", wash: "rgba(22,163,74,0.10)", label: "#15803D", dashed: false, mark: "✓" },
  manquant: { border: "#D97706", wash: "rgba(217,119,6,0.08)", label: "#B45309", dashed: true, mark: "+" },
};

// Nature de l'erreur : le fond d'abord (notion, méthode, calcul, justification,
// consigne), l'orthographe en dernier — jamais à la place d'une erreur de contenu.
export const TYPES_ERREUR = {
  notion: { label: "Notion", color: "#6D28D9", bg: "#F5F3FF" },
  methode: { label: "Méthode", color: "#B45309", bg: "#FFFBEB" },
  calcul: { label: "Calcul", color: "#B91C1C", bg: "#FEF2F2" },
  justification: { label: "Justification", color: "#0369A1", bg: "#F0F9FF" },
  consigne: { label: "Consigne", color: "#9D174D", bg: "#FDF2F8" },
  orthographe: { label: "Orthographe", color: "#6B7280", bg: "#F3F4F6" },
};

export const STATUTS = {
  juste: { label: "Juste", color: "#15803D", bg: "#ECFDF5", border: "#A7F3D0" },
  faux: { label: "Faux", color: "#B91C1C", bg: "#FEF2F2", border: "#FECACA" },
  incomplet: { label: "À compléter", color: "#B45309", bg: "#FFFBEB", border: "#FDE68A" },
  absent: { label: "Non fait", color: "#6B7280", bg: "#F9FAFB", border: "#E5E7EB" },
  illisible: { label: "Illisible", color: "#6B7280", bg: "#F9FAFB", border: "#E5E7EB" },
};