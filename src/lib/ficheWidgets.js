// ── Configuration des layouts de fiches dynamiques par template de matière ──
// Chaque template définit une liste de widgets (type + span) affichés dans une grille 6 colonnes.
// span: "full" (6 col), "wide" (4 col), "half" (3 col), "third" (2 col).

export const FICHE_LAYOUTS = {
  philo: {
    accent: "#7C3AED",
    bg: "#F9F5FF",
    title: "Fiche de Philosophie",
    widgets: [
      { type: "intertwine", span: "full" },
      { type: "problematique", span: "full" },
      { type: "definitions", span: "half" },
      { type: "etymologie", span: "half" },
      { type: "synant", span: "full" },
      { type: "auteurs", span: "full" },
      { type: "concepts_exemples", span: "full" },
      { type: "arguments_matrix", span: "full" },
      { type: "erreurs", span: "full" },
    ],
  },
  fr: {
    accent: "#EC4899",
    bg: "#FDF2F8",
    title: "Fiche de Français",
    widgets: [
      { type: "competences", span: "full" },
      { type: "definitions", span: "half" },
      { type: "arguments", span: "half" },
      { type: "methode", span: "half" },
      { type: "exemples_oeuvres", span: "half" },
      { type: "schema", span: "full" },
      { type: "erreurs", span: "full" },
    ],
  },
  hg: {
    accent: "#F59E0B",
    bg: "#FFFBEB",
    title: "Fiche d'Histoire-Géo",
    widgets: [
      { type: "competences", span: "full" },
      { type: "problematique", span: "full" },
      { type: "definitions", span: "half" },
      { type: "timeline", span: "full" },
      { type: "acteurs", span: "half" },
      { type: "reperes", span: "half" },
      { type: "arguments", span: "full" },
      { type: "erreurs", span: "full" },
    ],
  },
  math: {
    accent: "#3B82F6",
    bg: "#EFF6FF",
    title: "Fiche de Mathématiques",
    widgets: [
      { type: "competences", span: "full" },
      { type: "theoremes", span: "half" },
      { type: "formules", span: "half" },
      { type: "questions_types", span: "full" },
      { type: "schema", span: "full" },
      { type: "erreurs", span: "full" },
    ],
  },
  svt: {
    accent: "#10B981",
    bg: "#ECFDF5",
    title: "Fiche de SVT",
    widgets: [
      { type: "competences", span: "full" },
      { type: "proprietes", span: "half" },
      { type: "definitions", span: "half" },
      { type: "questions_types", span: "full" },
      { type: "formules", span: "half" },
      { type: "schema", span: "half" },
      { type: "erreurs", span: "full" },
    ],
  },
  langues: {
    accent: "#0EA5E9",
    bg: "#F0F9FF",
    title: "Fiche de Langues",
    widgets: [
      { type: "competences", span: "full" },
      { type: "lexique", span: "half" },
      { type: "etude_documents", span: "half" },
      { type: "grammaire", span: "full" },
      { type: "questions_types", span: "full" },
      { type: "schema", span: "full" },
      { type: "erreurs", span: "full" },
    ],
  },
  python: {
    accent: "#0EA5E9",
    bg: "#F0F9FF",
    title: "Fiche Python",
    widgets: [
      { type: "competences", span: "full" },
      { type: "definitions", span: "half" },
      { type: "syntaxe", span: "half" },
      { type: "pieges_python", span: "full" },
      { type: "exercices", span: "full" },
      { type: "erreurs", span: "full" },
    ],
  },
  techno: {
    accent: "#6B7280",
    bg: "#F9FAFB",
    title: "Fiche de Technologie",
    widgets: [
      { type: "competences", span: "full" },
      { type: "besoin_fonction", span: "full" },
      { type: "chaines", span: "full" },
      { type: "vocab_technique", span: "full" },
      { type: "erreurs", span: "full" },
    ],
  },
};

export function getFicheLayout(templateKey) {
  return FICHE_LAYOUTS[templateKey] || FICHE_LAYOUTS.fr;
}

// Gabarit vierge — structure vide pour que l'élève remplisse sa propre fiche.
export function getBlankTemplate(templateKey) {
  const blanks = {
    philo: {
      problematique: "",
      enjeu: "",
      relatedNotions: [],
      definitions_cles: [{ notion: "", sens_commun: "", sens_philosophique: "" }],
      etymologie: [{ terme: "", origine: "" }],
      synonymes_antonymes: { synonymes: [""], antonymes: [""] },
      auteurs: [{ nom: "", oeuvre: "", these: "", citation: "" }],
      erreurs_a_eviter: [""],
    },
    math: {
      competences: ["", "", ""],
      priorites_theoremes: [""],
      formules: [{ nom: "", expression: "", exemple: "" }],
      questions_types: [{ question: "", etapes: [""] }],
      erreurs_a_eviter: [""],
    },
    hg: {
      competences: [""],
      problematique: "",
      concepts: [{ terme: "", definition: "" }],
      reperes_temporels: [""],
      reperes_spatiaux: [""],
      acteurs: [""],
      axes_arguments: [{ axe: "", arguments: [""] }],
      erreurs_a_eviter: [""],
    },
  };
  return blanks[templateKey] || {};
}