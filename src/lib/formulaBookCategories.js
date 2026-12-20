// Catégories du livre vivant "Formules" — reclassement d'affichage (les données
// de formulasData.js ne sont JAMAIS modifiées ni supprimées).
// Chaque catégorie : id, titre, matière (section du sommaire), couleur, accent,
// forme 3D, et la liste explicite des ids de formules à y afficher.

export const BOOK_TILT = 8; // inclinaison douce du livre (lisibilité + clics 3D)

export const CATEGORY_DEFS = [
  // ── MATHÉMATIQUES ──────────────────────────────────────────────────────
  {
    id: "calcul-arithmetique", title: "Calcul & Arithmétique", subject: "Mathématiques",
    color: "#F59E0B", accent: "#B45309", shape: "nested-cubes",
    formulaIds: ["proportionnalite-6", "pourcentage", "fraction-operations", "vitesse-distance-temps", "conversion-longueur"],
  },
  {
    id: "algebre", title: "Algèbre", subject: "Mathématiques",
    color: "#8B5CF6", accent: "#5B21B6", shape: "torus-knot",
    formulaIds: ["identite-a2b2", "identite-a-b2", "identite-produit", "equation-1er-degre", "equation-second-degre", "discriminant-1ere", "complexes", "complexes-euler"],
  },
  {
    id: "fonctions-analyse", title: "Fonctions & Analyse", subject: "Mathématiques",
    color: "#3B82F6", accent: "#1E3A8A", shape: "undulating-surface",
    formulaIds: ["fonction-affine", "fonction-carre", "derivee-puissance", "derivee-produit", "limite-infini", "derivee-exp", "derivee-ln", "integrale-primitive"],
  },
  {
    id: "suites", title: "Suites", subject: "Mathématiques",
    color: "#10B981", accent: "#047857", shape: "fibonacci-spiral",
    formulaIds: ["suite-arithmetique", "suite-geometrique"],
  },
  {
    id: "geometrie", title: "Géométrie", subject: "Mathématiques",
    color: "#F97316", accent: "#9A3412", shape: "dodecahedron",
    formulaIds: ["perimetre-rectangle", "perimetre-cercle", "aire-rectangle", "aire-triangle", "aire-cercle", "volume-pave-6", "aire-parallelogramme", "vecteurs-norme", "volume-pave", "volume-sphere"],
  },
  {
    id: "theoremes", title: "Théorèmes", subject: "Mathématiques",
    color: "#EC4899", accent: "#9D174D", shape: "triangular-prism",
    formulaIds: ["pythagore", "thales-4", "theoreme-thales"],
  },
  {
    id: "trigonometrie", title: "Trigonométrie", subject: "Mathématiques",
    color: "#06B6D4", accent: "#0E7490", shape: "unit-circle",
    formulaIds: ["trigonometrie", "trigo-identite-2nde"],
  },
  {
    id: "probabilites", title: "Probabilités", subject: "Mathématiques",
    color: "#EF4444", accent: "#991B1B", shape: "icosahedron",
    formulaIds: ["probabilite-simple", "probabilite-conditionnelle"],
  },
  // ── PHYSIQUE-CHIMIE ───────────────────────────────────────────────────
  {
    id: "mecanique-mouvement", title: "Mécanique & Mouvement", subject: "SPC",
    color: "#6366F1", accent: "#3730A3", shape: "gyroscope-rings",
    formulaIds: ["vitesse-spc-5", "poids-5eme", "masse-volumique", "loi-newton"],
  },
  {
    id: "energie-thermodynamique", title: "Énergie & Thermodynamique", subject: "SPC",
    color: "#DC2626", accent: "#7F1D1D", shape: "particle-sphere",
    formulaIds: ["ec-4eme", "ep-4eme", "puissance-4eme", "chaleur-4eme", "loi-gaz-parfait"],
  },
  {
    id: "electricite", title: "Électricité", subject: "SPC",
    color: "#EAB308", accent: "#854D0E", shape: "plasma-sphere",
    formulaIds: ["ohm-4eme", "puissance-electrique", "loi-coulomb"],
  },
  {
    id: "ondes-optique", title: "Ondes & Optique", subject: "SPC",
    color: "#84CC16", accent: "#3F6212", shape: "wave-grid",
    formulaIds: ["ondes-lumiere", "indice-refraction"],
  },
  {
    id: "chimie", title: "Chimie", subject: "SPC",
    color: "#D946EF", accent: "#86198F", shape: "molecule",
    formulaIds: ["concentration-molaire", "ph-solution"],
  },
  {
    id: "atomes-nucleaire", title: "Atomes & Nucléaire", subject: "SPC",
    color: "#38BDF8", accent: "#075985", shape: "atom",
    formulaIds: ["radioactivite"],
  },
];

// Formules en doublon (même nom) — gardées dans la base, masquées à l'affichage.
export const DUPLICATE_IDS = new Set([
  "loi-ohm",            // doublon de "Loi d'Ohm" (ohm-4eme)
  "energie-cinetique",  // doublon de "Énergie cinétique" (ec-4eme)
  "energie-potentielle",// doublon de "Énergie potentielle de pesanteur" (ep-4eme)
  "loi-gravitation",    // doublon de "Poids d'un objet" (poids-5eme) — formule identique P=mg
]);

export function groupFormulasByCategory(formulas) {
  const byId = Object.fromEntries(formulas.map((f) => [f.id, f]));
  return CATEGORY_DEFS.map((def) => ({
    ...def,
    formulas: def.formulaIds.map((id) => byId[id]).filter(Boolean),
  })).filter((c) => c.formulas.length > 0);
}

// Silhouettes papier (legacy, conservées pour compat) — inutilisées par le stage 3D.
export const SHAPE_CLIP = {
  rectangle: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
};
export const SAFE_INSET = {
  rectangle: { t: 0.07, b: 0.07, l: 0.07, r: 0.07 },
};