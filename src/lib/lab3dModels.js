// Labo 3D — model data and chapter-to-model mapping.
// Used by Lab3DViewer to pick the right 3D model for each science chapter.

// Atom information — CPK-inspired colors
export const ATOM_INFO = {
  H:  { color: 0xF0F0F0, radius: 0.28, name: "Hydrogène",  symbol: "H"  },
  O:  { color: 0xFF4444, radius: 0.55, name: "Oxygène",    symbol: "O"  },
  C:  { color: 0x333333, radius: 0.50, name: "Carbone",    symbol: "C"  },
  N:  { color: 0x4488FF, radius: 0.52, name: "Azote",      symbol: "N"  },
  Na: { color: 0xAA44FF, radius: 0.60, name: "Sodium",     symbol: "Na" },
  Cl: { color: 0x44DD44, radius: 0.60, name: "Chlore",     symbol: "Cl" },
};

// Molecule definitions — atoms with positions + bonds (pairs of indices)
export const MOLECULES = {
  h2o: {
    name: "Molécule d'eau",
    formula: "H₂O",
    description: "2 atomes d'hydrogène liés à 1 atome d'oxygène. La molécule essentielle à la vie !",
    atoms: [
      { el: "O", pos: [0, 0, 0] },
      { el: "H", pos: [0.8, 0.6, 0] },
      { el: "H", pos: [-0.8, 0.6, 0] },
    ],
    bonds: [[0, 1], [0, 2]],
  },
  co2: {
    name: "Dioxyde de carbone",
    formula: "CO₂",
    description: "1 atome de carbone + 2 atomes d'oxygène. Le gaz que nous expirons.",
    atoms: [
      { el: "C", pos: [0, 0, 0] },
      { el: "O", pos: [1.4, 0, 0] },
      { el: "O", pos: [-1.4, 0, 0] },
    ],
    bonds: [[0, 1], [0, 2]],
  },
  o2: {
    name: "Dioxygène",
    formula: "O₂",
    description: "2 atomes d'oxygène liés. Le gaz que nous respirons pour vivre !",
    atoms: [
      { el: "O", pos: [-0.6, 0, 0] },
      { el: "O", pos: [0.6, 0, 0] },
    ],
    bonds: [[0, 1]],
  },
  ch4: {
    name: "Méthane",
    formula: "CH₄",
    description: "1 atome de carbone + 4 atomes d'hydrogène en tétraèdre. C'est le gaz naturel !",
    atoms: [
      { el: "C", pos: [0, 0, 0] },
      { el: "H", pos: [0.7, 0.7, 0.7] },
      { el: "H", pos: [-0.7, 0.7, -0.7] },
      { el: "H", pos: [0.7, -0.7, -0.7] },
      { el: "H", pos: [-0.7, -0.7, 0.7] },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  nacl: {
    name: "Sel de table",
    formula: "NaCl",
    description: "Sodium (Na) + Chlore (Cl) = Sel de table ! Un cristal cubique.",
    atoms: [
      { el: "Na", pos: [0, 0, 0] },
      { el: "Cl", pos: [1.2, 0, 0] },
      { el: "Na", pos: [2.4, 0, 0] },
      { el: "Cl", pos: [0, 1.2, 0] },
      { el: "Na", pos: [1.2, 1.2, 0] },
      { el: "Cl", pos: [2.4, 1.2, 0] },
    ],
    bonds: [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]],
  },
};

// Anatomy keywords — SVT chapters that should show BodyPuzzleGame instead of Labo 3D
export const ANATOMY_KEYWORDS = [
  "respiration", "échange", "gazeux",
  "digestion", "nutrition",
  "circulation", "sanguine",
  "nerveux", "neurone", "synapse", "cerveau",
  "reproduction",
  "immunitaire",
  "corps humain",
  "santé",
];

export function isAnatomyChapter(chapterTitle) {
  const c = (chapterTitle || "").toLowerCase();
  return ANATOMY_KEYWORDS.some(k => c.includes(k));
}

// Model metadata for non-molecule model types
const MODEL_META = {
  atom: {
    type: "atom",
    label: "Atome",
    description: "Le noyau (protons + neutrons) au centre, les électrons en orbite autour. La brique de base de toute la matière !",
    legend: [
      { color: "#FF6644", label: "Protons (+)" },
      { color: "#3366FF", label: "Neutrons (neutre)" },
      { color: "#FFDD22", label: "Électrons (−)" },
    ],
  },
  circuit: {
    type: "circuit",
    label: "Circuit électrique",
    description: "La pile fournit l'énergie, les fils conduisent le courant, et l'ampoule brille ! Les électrons (bleu) circulent dans le circuit.",
    legend: [
      { color: "#FFAA22", label: "Pile (générateur)" },
      { color: "#CCCCCC", label: "Fils conducteurs" },
      { color: "#FFEE44", label: "Ampoule" },
      { color: "#44AAFF", label: "Électrons en mouvement" },
    ],
  },
  cell: {
    type: "cell",
    label: "Cellule animale",
    description: "L'unité de base du vivant ! La membrane enveloppe la cellule, le noyau contient l'ADN, les mitochondria produisent l'énergie.",
    legend: [
      { color: "#88CCAA", label: "Membrane plasmique" },
      { color: "#9944FF", label: "Noyau (ADN)" },
      { color: "#FF6644", label: "Mitochondrie (énergie)" },
      { color: "#44BBFF", label: "Réticulum (transport)" },
    ],
  },
  dna: {
    type: "dna",
    label: "Double hélice d'ADN",
    description: "L'ADN stocke l'information génétique ! Deux brins en spirale reliés par des paires de bases (A-T, G-C).",
    legend: [
      { color: "#FF4488", label: "Base A" },
      { color: "#4488FF", label: "Base T" },
      { color: "#44DD44", label: "Base G" },
      { color: "#FFDD22", label: "Base C" },
    ],
  },
  gravity: {
    type: "gravity",
    label: "Simulation de Gravité",
    description: "Un vélo sur une colline ! Ajuste l'angle de la pente avec le curseur et observe comment la gravité le fait descendre. Plus c'est pentu, plus il va vite !",
    legend: [
      { color: "#FF4444", label: "Poids (P = m·g)" },
      { color: "#44AAFF", label: "Force normale (N)" },
      { color: "#6B9B5A", label: "Pente (colline)" },
    ],
  },
};

// Map a chapter title + subject + subSubject to a 3D model.
// subSubject ("physique" | "chimie") splits Physique-Chimie into two disciplines.
export function getModelForChapter(chapterTitle, subject, subSubject) {
  const c = (chapterTitle || "").toLowerCase();

  // ── Chimie : molécules, atomes, ions ──
  if (subSubject === "chimie") {
    if (c.includes("atome") || c.includes("molécule") || c.includes("matière") || c.includes("constitution") || c.includes("ion") || c.includes("ph") || c.includes("acide"))
      return { ...MODEL_META.atom, data: null, canDisassemble: true };
    if (c.includes("combustion") || c.includes("transformation") || c.includes("réaction") || c.includes("chimie") || c.includes("oxydor"))
      return { type: "molecule", data: MOLECULES.co2, label: MOLECULES.co2.name, description: MOLECULES.co2.description, canDisassemble: true };
    if (c.includes("air"))
      return { type: "molecule", data: MOLECULES.o2, label: MOLECULES.o2.name, description: MOLECULES.o2.description, canDisassemble: true };
    if (c.includes("eau") || c.includes("mélange") || c.includes("solution") || c.includes("changement") || c.includes("état"))
      return { type: "molecule", data: MOLECULES.h2o, label: MOLECULES.h2o.name, description: MOLECULES.h2o.description, canDisassemble: true };
    // Default chimie → water molecule
    return { type: "molecule", data: MOLECULES.h2o, label: MOLECULES.h2o.name, description: MOLECULES.h2o.description, canDisassemble: true };
  }

  // ── Physique : circuits, gravité, forces, énergie ──
  if (subSubject === "physique") {
    if (c.includes("électri") || c.includes("circuit") || c.includes("ohm") || c.includes("tension") || c.includes("intensité"))
      return { ...MODEL_META.circuit, data: null, canDisassemble: false };
    if (c.includes("gravité") || c.includes("mécanique") || c.includes("mouvement") || c.includes("force") || c.includes("énergie") || c.includes("vitesse"))
      return { ...MODEL_META.gravity, data: null, canDisassemble: false };
    // Default physique → gravity simulation
    return { ...MODEL_META.gravity, data: null, canDisassemble: false };
  }

  // ── SVT (no sub-subject) ──
  if (c.includes("cellule") || c.includes("vivant") || c.includes("écosystème") || c.includes("biodiversité") || c.includes("organite"))
    return { ...MODEL_META.cell, data: null, canDisassemble: true };
  if (c.includes("adn") || c.includes("génétique") || c.includes("génome") || c.includes("hérédit") || c.includes("brassage") || c.includes("gène"))
    return { ...MODEL_META.dna, data: null, canDisassemble: false };

  // Default SVT → cell
  return { ...MODEL_META.cell, data: null, canDisassemble: true };
}