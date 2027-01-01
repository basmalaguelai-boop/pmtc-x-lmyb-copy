// Catalogue des jeux « Jeux et Quiz ». Un jeu n'est proposé que lorsqu'il est
// réellement jouable : les autres sont annoncés, jamais cliquables.

export const GAMES = [
  {
    id: "runner",
    title: "Runner du cerveau",
    subtitle: "Cours et choisis la bonne voie",
    emoji: "🏃",
    color: "#A685E2",
    ready: true,
    route: "/jeu-runner",
  },
  {
    id: "tour",
    title: "La Tour",
    subtitle: "Un étage par bonne réponse",
    emoji: "🏗️",
    color: "#F9A8D4",
    ready: false,
  },
  {
    id: "labyrinthe",
    title: "Labyrinthe du cerveau",
    subtitle: "Ouvre les portes en répondant",
    emoji: "🌀",
    color: "#90CAF9",
    ready: false,
  },
  {
    id: "tri",
    title: "Tri rapide",
    subtitle: "Swipe à gauche ou à droite",
    emoji: "⚡",
    color: "#FFE169",
    ready: false,
  },
  {
    id: "arene",
    title: "Arène multijoueur",
    subtitle: "Défie tes amis avec un code",
    emoji: "⚔️",
    color: "#C4B5FD",
    ready: false,
  },
];

export function gameById(id) {
  return GAMES.find((g) => g.id === id) || null;
}