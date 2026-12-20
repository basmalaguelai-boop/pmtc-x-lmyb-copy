// États pédagogiques d'une notion de la carte mentale.
// Quatre états seulement, chacun avec sa couleur et son mot : l'élève doit
// pouvoir dire d'un coup d'œil ce qui a été annoncé, expliqué, compris ou ce
// qu'il doit retravailler — sans connaître le vocabulaire interne du tuteur.

export const NODE_STATES = {
  announced: {
    label: "Annoncée",
    color: "#8A83A0",
    bg: "#F3F1F7",
    border: "#DED8E9",
    hint: "annoncée dans le plan, pas encore expliquée",
  },
  explained: {
    label: "Expliquée",
    color: "#2C4B85",
    bg: "#EEF3FD",
    border: "#C9D8F2",
    hint: "expliquée par le tuteur",
  },
  mastered: {
    label: "Comprise",
    color: "#235E52",
    bg: "#ECF8F4",
    border: "#BEE6DA",
    hint: "tu l'as comprise",
  },
  to_review: {
    label: "À retravailler",
    color: "#9A3412",
    bg: "#FEF1E8",
    border: "#F5CDB4",
    hint: "à reprendre",
  },
};

// Le choix explicite de l'élève prime sur l'état posé par le tuteur : c'est lui
// qui sait s'il a compris.
export function nodeStateOf(node, mark = null) {
  if (mark && NODE_STATES[mark]) return mark;
  const raw = String(node?.data?.status || "").toLowerCase();
  if (["mastered", "understood", "comprise"].includes(raw)) return "mastered";
  if (["to_review", "review", "fragile", "a_retravailler"].includes(raw)) return "to_review";
  if (raw === "explained") return "explained";
  return "announced";
}