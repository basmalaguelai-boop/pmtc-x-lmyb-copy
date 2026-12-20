// Jeu de données de test des blocs scientifiques — accessible via ?debug=1
// sur le tableau du tuteur (/tutor-session?debug=1), pour vérifier le rendu
// sans passer par l'IA.
//   - une fonction du second degré (discriminant, signes, variations)
//   - un arbre de probabilités à 2 niveaux
//   - une réaction type 2H2 + O2 → 2H2O
//   - un bloc volontairement invalide (vérifie l'état « bloc non calculable »)

export const DEBUG_BLOCK_CARDS = [
  {
    id: "dbg_delta",
    title: "Test — discriminant de 2x² − 3x + 1",
    block: { type: "delta", params: { a: 2, b: -3, c: 1 } },
  },
  {
    id: "dbg_sign",
    title: "Test — signes de x² − 1",
    block: { type: "sign_table", params: { a: 1, b: 0, c: -1 } },
  },
  {
    id: "dbg_var",
    title: "Test — variations de x² − 2x − 3",
    block: { type: "variation_table", params: { a: 1, b: -2, c: -3 } },
  },
  {
    id: "dbg_tree",
    title: "Test — arbre de probabilités à 2 niveaux",
    block: {
      type: "probability_tree",
      params: {
        branches: [
          [{ label: "A", p: 0.4 }, { label: "B", p: 0.6 }],
          [{ label: "C", p: 0.5 }, { label: "D", p: 0.5 }],
        ],
      },
    },
  },
  {
    id: "dbg_reaction",
    title: "Test — tableau d'avancement de 2H2 + O2 → 2H2O",
    block: {
      type: "reaction_progress",
      params: {
        reactifs: ["H2", "O2"],
        produits: ["H2O"],
        n0: [2, 1, 0],
        coefficients: [2, 1, 2],
      },
    },
  },
  {
    id: "dbg_invalid",
    title: "Test — paramètres invalides",
    block: { type: "variation_table", params: { a: 0, b: 1, c: 2 } },
  },
];