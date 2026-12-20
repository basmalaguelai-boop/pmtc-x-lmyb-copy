// Catalogue officiel des matières par niveau pour le Planning IA.
// Source : programmes officiels de l'Éducation nationale (collège + lycée).
// Utilisé par AddTaskForm (sélecteur de matière) et PronoteImporter (mapping LLM).

// Notes de normalisation :
// - "Anglais / Langue vivante" est stocké comme "Anglais" (valeur courte) pour
//   correspondre à l'existant. Les LV2 (Espagnol, Allemand, Arabe) sont des
//   entrées distinctes.
// - Les matières optionnelles (Latin, Grec, LCA) sont marquées `optional: true`
//   et apparaissent sous une rubrique séparée dans le sélecteur.
// - Les spécialités / options du lycée sont regroupées dans `specialties`.

const COMMON = {
  core: [
    "Français",
    "Mathématiques",
    "Histoire-Géographie",
    "EMC",
    "Anglais",
    "EPS",
    "Arts plastiques",
    "Éducation musicale",
  ],
  lv2: ["Espagnol", "Allemand", "Arabe"],
  optional: ["Latin", "Grec"],
};

export const SUBJECTS_BY_LEVEL = {
  "6ème": {
    core: [
      "Français",
      "Mathématiques",
      "Histoire-Géographie",
      "EMC",
      "Anglais",
      "Sciences et technologie",
      "EPS",
      "Arts plastiques",
      "Éducation musicale",
    ],
    lv2: ["Espagnol", "Allemand", "Arabe"],
    optional: ["Langue et culture de l'Antiquité"],
  },
  "5ème": {
    core: [
      "Français",
      "Mathématiques",
      "Histoire-Géographie",
      "EMC",
      "Anglais",
      "Physique-Chimie",
      "SVT",
      "Technologie",
      "EPS",
      "Arts plastiques",
      "Éducation musicale",
    ],
    lv2: ["Espagnol", "Allemand", "Arabe"],
    optional: ["Latin", "Grec"],
  },
  "4ème": {
    core: [
      "Français",
      "Mathématiques",
      "Histoire-Géographie",
      "EMC",
      "Anglais",
      "Physique-Chimie",
      "SVT",
      "Technologie",
      "EPS",
      "Arts plastiques",
      "Éducation musicale",
    ],
    lv2: ["Espagnol", "Allemand", "Arabe"],
    optional: ["Latin", "Grec"],
  },
  "3ème": {
    core: [
      "Français",
      "Mathématiques",
      "Histoire-Géographie",
      "EMC",
      "Anglais",
      "Physique-Chimie",
      "SVT",
      "Technologie",
      "EPS",
      "Arts plastiques",
      "Éducation musicale",
      "Découverte professionnelle",
    ],
    lv2: ["Espagnol", "Allemand", "Arabe"],
    optional: ["Latin", "Grec"],
  },
  "2nde": {
    core: [
      "Français",
      "Mathématiques",
      "Histoire-Géographie",
      "EMC",
      "Anglais",
      "Physique-Chimie",
      "SVT",
      "SES",
      "SNT",
      "Enseignement scientifique",
      "EPS",
    ],
    lv2: ["Espagnol", "Allemand", "Arabe"],
    optional: ["Latin", "Grec", "Arts"],
  },
  "1ère": {
    core: [
      "Français",
      "Philosophie",
      "Mathématiques",
      "Histoire-Géographie",
      "EMC",
      "Anglais",
      "Enseignement scientifique",
      "EPS",
    ],
    lv2: ["Espagnol", "Allemand", "Arabe"],
    specialties: [
      "Mathématiques (spécialité)",
      "Physique-Chimie (spécialité)",
      "SVT (spécialité)",
      "SES (spécialité)",
      "NSI (spécialité)",
      "HGGSP (spécialité)",
      "LLCER (spécialité)",
      "HLP (spécialité)",
      "SI (spécialité)",
    ],
    optional: ["Latin", "Grec", "Arts"],
  },
  "Terminale": {
    core: [
      "Philosophie",
      "Mathématiques",
      "Histoire-Géographie",
      "EMC",
      "Anglais",
      "Enseignement scientifique",
      "EPS",
    ],
    lv2: ["Espagnol", "Allemand", "Arabe"],
    specialties: [
      "Mathématiques (spécialité)",
      "Physique-Chimie (spécialité)",
      "SVT (spécialité)",
      "SES (spécialité)",
      "NSI (spécialité)",
      "HGGSP (spécialité)",
      "LLCER (spécialité)",
      "HLP (spécialité)",
      "SI (spécialité)",
    ],
    optional: ["Maths expertes", "Maths complémentaires", "Latin", "Grec", "Arts"],
  },
};

// Liste plate de toutes les matières connues (tous niveaux confondus).
// Utilisée pour le mapping LLM Pronote — l'IA choisit la valeur la plus proche.
export const ALL_KNOWN_SUBJECTS = (() => {
  const set = new Set();
  Object.values(SUBJECTS_BY_LEVEL).forEach((group) => {
    ["core", "lv2", "specialties", "optional"].forEach((k) => {
      (group[k] || []).forEach((s) => set.add(s));
    });
  });
  return Array.from(set);
})();

// Renvoie la liste structurée des matières pour un niveau donné.
// Si le niveau est inconnu, renvoie toutes les matières (fallback).
export function getSubjectsForLevel(level) {
  const group = SUBJECTS_BY_LEVEL[level];
  if (!group) {
    // Fallback : union de tous les niveaux
    const all = { core: [], lv2: [], specialties: [], optional: [] };
    Object.values(SUBJECTS_BY_LEVEL).forEach((g) => {
      ["core", "lv2", "specialties", "optional"].forEach((k) => {
        (g[k] || []).forEach((s) => {
          if (!all[k].includes(s)) all[k].push(s);
        });
      });
    });
    return all;
  }
  return group;
}

// Renvoie une liste plate ordonnée pour un niveau (core → lv2 → specialties → optional).
export function getFlatSubjectsForLevel(level) {
  const g = getSubjectsForLevel(level);
  return [
    ...(g.core || []),
    ...(g.lv2 || []),
    ...(g.specialties || []),
    ...(g.optional || []),
  ];
}