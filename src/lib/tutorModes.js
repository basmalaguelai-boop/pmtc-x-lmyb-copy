// Les cinq modes de séance du tuteur. Le mode est transmis à l'agent dans la
// ligne technique du message (mode=…) : l'agent adapte sa conduite, sans que
// l'élève ait à réécrire une consigne à chaque fois.

export const PEDAGO_MODES = [
  {
    id: "explique",
    label: "Explique-moi",
    hint: "Une notion expliquée pas à pas, avec un exemple.",
  },
  {
    id: "eli5",
    label: "Comme si j'avais 5 ans",
    hint: "Une explication ultra simple avec une petite animation qui montre l'idée, et les mots-clés gardés.",
  },
  {
    id: "pratiquer",
    label: "Fais-moi pratiquer",
    hint: "Des exercices à faire, corrigés étape par étape.",
  },
  {
    id: "aide",
    label: "Aide-moi sans la réponse",
    hint: "Des indices progressifs, jamais la solution.",
  },
  {
    id: "controle",
    label: "Prépare-moi au contrôle",
    hint: "Les points qui tombent, les pièges, un plan de révision.",
  },
  {
    id: "interroge",
    label: "Interroge-moi",
    hint: "Des questions une par une, comme en classe.",
  },
  {
    id: "ecoute",
    label: "Écoute (sans questions)",
    hint: "J'explique d'un bout à l'autre : tu écoutes et tu comprends, sans être interrogé.",
  },
];

export const DEFAULT_PEDAGO_MODE = "explique";

export function modeLabel(id) {
  return PEDAGO_MODES.find((m) => m.id === id)?.label || PEDAGO_MODES[0].label;
}