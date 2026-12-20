// Répertoire "Boîte à fiches" — prépare les cartes à partir des données existantes.
// Aucune donnée pédagogique n'est modifiée : on ajoute seulement thème, matière
// et un badge d'importance déduit du niveau ou explicitement repéré.

import { FORMULAS } from "./formulasData";
import { CATEGORY_DEFS, DUPLICATE_IDS } from "./formulaBookCategories";

// Palette pastel par thème (fond papier, trait du quadrillage, encre du badge)
export const THEME_PASTELS = {
  "calcul-arithmetique": { paper: "#FFF8EC", line: "#F6E2C4", ink: "#B07A22" },
  algebre: { paper: "#F6F2FF", line: "#E3D8FA", ink: "#6B4FBF" },
  "fonctions-analyse": { paper: "#EFF6FF", line: "#D3E6FA", ink: "#2F6FB5" },
  suites: { paper: "#EFFBF5", line: "#CDEFDE", ink: "#1F8A63" },
  geometrie: { paper: "#FFF4ED", line: "#FADCC8", ink: "#B65C2A" },
  theoremes: { paper: "#FFF0F6", line: "#F8D4E3", ink: "#B93A6C" },
  trigonometrie: { paper: "#EDFAFB", line: "#C6EBEE", ink: "#177F8B" },
  probabilites: { paper: "#FFF1F1", line: "#F8D5D5", ink: "#B63A3A" },
  "mecanique-mouvement": { paper: "#F0F3FF", line: "#D5DDFA", ink: "#4053B0" },
  "energie-thermodynamique": { paper: "#FFF2EF", line: "#F9D8CE", ink: "#B4503A" },
  electricite: { paper: "#FFFAE8", line: "#F7E9BC", ink: "#9C7A17" },
  "ondes-optique": { paper: "#F4FBEA", line: "#DEF0C6", ink: "#5B8420" },
  chimie: { paper: "#FDF0FB", line: "#F5D6F1", ink: "#A03D93" },
  "atomes-nucleaire": { paper: "#EFF9FE", line: "#CFEAF8", ink: "#1F7FA8" },
};

// Thèmes qui relèvent de la chimie (le reste de SPC = physique)
const CHEMISTRY_THEMES = ["chimie"];

export const SUBJECTS = [
  { id: "all", label: "Toutes", emoji: "✨" },
  { id: "maths", label: "Maths", emoji: "📐" },
  { id: "physique", label: "Physique", emoji: "⚛️" },
  { id: "chimie", label: "Chimie", emoji: "⚗️" },
];

// Pièges classiques repérés dans le programme
const TRAP_IDS = new Set([
  "identite-a-b2",
  "aire-cercle",
  "volume-sphere",
  "derivee-produit",
  "discriminant-1ere",
  "ohm-4eme",
  "puissance-electrique",
  "ph-solution",
  "pourcentage",
  "masse-volumique",
]);

const THEME_BY_FORMULA = {};
for (const def of CATEGORY_DEFS) {
  for (const id of def.formulaIds) THEME_BY_FORMULA[id] = def;
}
// Alias pour les fiches dont l'id diffère de la table de thèmes
const THEME_ALIASES = { "trig-identite-2nde": "trigonometrie" };

function subjectBucket(theme) {
  if (!theme) return "maths";
  if (theme.subject === "Mathématiques") return "maths";
  return CHEMISTRY_THEMES.includes(theme.id) ? "chimie" : "physique";
}

export const FORMULA_CARDS = FORMULAS.filter((f) => !DUPLICATE_IDS.has(f.id)).map((f) => {
  const def = THEME_BY_FORMULA[f.id] || CATEGORY_DEFS.find((d) => d.id === THEME_ALIASES[f.id]);
  const themeId = def?.id || "geometrie";
  return {
    ...f,
    theme: {
      id: themeId,
      title: def?.title || f.chapter,
      subject: subjectBucket(def),
      pastel: THEME_PASTELS[themeId] || THEME_PASTELS.geometrie,
    },
    // "bac" = programme d'examen (Terminale / 1ère), "trap" = piège fréquent
    importance: TRAP_IDS.has(f.id) ? "trap" : ["Terminale", "1ère"].includes(f.level) ? "bac" : null,
    mainUnit: f.variables?.[0]?.unit || null,
  };
});

// Thèmes disponibles pour la matière choisie (avec le nombre de fiches)
export function themesForSubject(cards, subjectId) {
  const source = subjectId === "all" ? cards : cards.filter((c) => c.theme.subject === subjectId);
  const counts = {};
  for (const c of source) counts[c.theme.id] = (counts[c.theme.id] || 0) + 1;
  return CATEGORY_DEFS.filter((d) => counts[d.id]).map((d) => ({
    id: d.id,
    title: d.title,
    pastel: THEME_PASTELS[d.id] || THEME_PASTELS.geometrie,
    count: counts[d.id],
  }));
}

export function matchesSearch(card, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    card.name,
    card.chapter,
    card.theme.title,
    card.level,
    ...(card.keywords || []),
    ...(card.variables || []).map((v) => `${v.desc} ${v.symbol}`),
  ]
    .join(" ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const needle = q.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return haystack.includes(needle);
}