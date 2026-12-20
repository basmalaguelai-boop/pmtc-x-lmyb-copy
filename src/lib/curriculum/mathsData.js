// Curriculum complet par niveau — Maths
// module: "geometrie" (atelier interactif) | "math-exercice" (QCM IA) | "formulas" | "methodo"

export const MATHS_CURRICULUM = {
  "6ème": {
    subParts: [
      {
        name: "Nombres & Calculs", emoji: "🔢", color: "#3B82F6",
        items: [
          { label: "Nombres décimaux et opérations", module: "math-exercice" },
          { label: "Fractions et partage", module: "math-exercice" },
          { label: "Proportionnalité", module: "math-exercice" },
          { label: "Pourcentages", module: "math-exercice" },
          { label: "Priorités opératoires", module: "math-exercice" },
        ],
      },
      {
        name: "Géométrie", emoji: "📐", color: "#0EA5E9",
        items: [
          { label: "Symétrie axiale", module: "geometrie", chapterId: "symetrie-axiale" },
          { label: "Triangles et quadrilatères", module: "math-exercice" },
          { label: "Périmètres et aires", module: "math-exercice" },
          { label: "Angles et parallélisme", module: "math-exercice" },
        ],
      },
      {
        name: "Données & Graphiques", emoji: "📊", color: "#14B8A6",
        items: [
          { label: "Lecture de graphiques", module: "math-exercice" },
          { label: "Moyenne et fréquence", module: "math-exercice" },
        ],
      },
      {
        name: "Méthode & Outils", emoji: "🧮", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Fiches Réflexes de Calcul", module: "formulas" },
          { label: "Atelier de Géométrie Interactive", module: "geometrie" },
        ],
      },
    ],
  },
  "5ème": {
    subParts: [
      {
        name: "Nombres & Calculs", emoji: "🔢", color: "#3B82F6",
        items: [
          { label: "Nombres relatifs", module: "math-exercice" },
          { label: "Expressions littérales", module: "math-exercice" },
          { label: "Équations simples", module: "math-exercice" },
          { label: "Priorités et parenthèses", module: "math-exercice" },
        ],
      },
      {
        name: "Géométrie", emoji: "📐", color: "#0EA5E9",
        items: [
          { label: "Symétrie centrale", module: "geometrie", chapterId: "symetrie-centrale" },
          { label: "Translation", module: "geometrie", chapterId: "translation" },
          { label: "Parallélogramme", module: "math-exercice" },
          { label: "Prismes et cylindres", module: "math-exercice" },
          { label: "Triangle et cercle circonscrit", module: "math-exercice" },
        ],
      },
      {
        name: "Données & Probabilités", emoji: "📊", color: "#14B8A6",
        items: [
          { label: "Fréquences et statistiques", module: "math-exercice" },
          { label: "Diagrammes et représentations", module: "math-exercice" },
        ],
      },
      {
        name: "Méthode & Outils", emoji: "🧮", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Fiches Réflexes de Calcul", module: "formulas" },
          { label: "Atelier de Géométrie Interactive", module: "geometrie" },
        ],
      },
    ],
  },
  "4ème": {
    subParts: [
      {
        name: "Nombres & Calculs", emoji: "🔢", color: "#3B82F6",
        items: [
          { label: "Puissances et notation scientifique", module: "math-exercice" },
          { label: "Calcul littéral (développement)", module: "math-exercice" },
          { label: "Factorisation", module: "math-exercice" },
          { label: "Équations et inéquations", module: "math-exercice" },
          { label: "Théorème de Pythagore", module: "math-exercice" },
        ],
      },
      {
        name: "Géométrie", emoji: "📐", color: "#0EA5E9",
        items: [
          { label: "Théorème de Thalès", module: "geometrie", chapterId: "thales" },
          { label: "Réciproque de Thalès", module: "geometrie", chapterId: "thales-reciproque" },
          { label: "Translation et vecteurs", module: "geometrie", chapterId: "translation" },
          { label: "Trigonométrie (cosinus)", module: "geometrie", chapterId: "trigonometrie" },
          { label: "Pyramide et cône", module: "math-exercice" },
          { label: "Triangle rectangle", module: "math-exercice" },
        ],
      },
      {
        name: "Données & Probabilités", emoji: "📊", color: "#14B8A6",
        items: [
          { label: "Probabilités (événements)", module: "math-exercice" },
          { label: "Moyenne pondérée", module: "math-exercice" },
        ],
      },
      {
        name: "Méthode & Outils", emoji: "🧮", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Fiches Réflexes de Calcul", module: "formulas" },
          { label: "Atelier de Géométrie Interactive", module: "geometrie" },
        ],
      },
    ],
  },
  "3ème": {
    subParts: [
      {
        name: "Nombres & Calculs", emoji: "🔢", color: "#3B82F6",
        items: [
          { label: "Arithmétique (PGCD, nombres premiers)", module: "math-exercice" },
          { label: "Racines carrées", module: "math-exercice" },
          { label: "Équations et inéquations", module: "math-exercice" },
          { label: "Systèmes d'équations", module: "math-exercice" },
          { label: "Calcul littéral avancé", module: "math-exercice" },
        ],
      },
      {
        name: "Géométrie", emoji: "📐", color: "#0EA5E9",
        items: [
          { label: "Trigonométrie (sin, cos, tan)", module: "geometrie", chapterId: "trigonometrie" },
          { label: "Rotation", module: "geometrie", chapterId: "rotation" },
          { label: "Théorème de Thalès", module: "geometrie", chapterId: "thales" },
          { label: "Réciproque de Thalès", module: "geometrie", chapterId: "thales-reciproque" },
          { label: "Sphère et boule", module: "math-exercice" },
          { label: "Homothétie", module: "math-exercice" },
        ],
      },
      {
        name: "Fonctions", emoji: "📈", color: "#8B5CF6",
        items: [
          { label: "Fonctions affines et linéaires", module: "math-exercice" },
          { label: "Notion de fonction", module: "math-exercice" },
        ],
      },
      {
        name: "Données & Probabilités", emoji: "📊", color: "#14B8A6",
        items: [
          { label: "Statistiques (médiane, étendue)", module: "math-exercice" },
          { label: "Probabilités conditionnelles", module: "math-exercice" },
          { label: "Probabilités avec arbres", module: "math-exercice" },
        ],
      },
      {
        name: "Algorithmique & Programmation", emoji: "💻", color: "#10B981",
        items: [
          { label: "Algorithmique et Scratch", module: "math-exercice" },
          { label: "Programmation et boucles", module: "math-exercice" },
        ],
      },
      {
        name: "Méthode & Outils", emoji: "🧮", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Fiches Réflexes de Calcul", module: "formulas" },
          { label: "Atelier de Géométrie Interactive", module: "geometrie" },
        ],
      },
    ],
  },
  "2nde": {
    subParts: [
      {
        name: "Nombres & Calculs", emoji: "🔢", color: "#3B82F6",
        items: [
          { label: "Ensembles de nombres", module: "math-exercice" },
          { label: "Calcul littéral avancé", module: "math-exercice" },
          { label: "Équations et inéquations", module: "math-exercice" },
          { label: "Vecteurs et coordonnées", module: "math-exercice" },
        ],
      },
      {
        name: "Géométrie", emoji: "📐", color: "#0EA5E9",
        items: [
          { label: "Configurations du plan", module: "math-exercice" },
          { label: "Droites et cercles", module: "math-exercice" },
          { label: "Géométrie dans l'espace", module: "math-exercice" },
        ],
      },
      {
        name: "Fonctions", emoji: "📈", color: "#8B5CF6",
        items: [
          { label: "Généralités sur les fonctions", module: "math-exercice" },
          { label: "Fonctions affines", module: "math-exercice" },
          { label: "Fonctions de référence", module: "math-exercice" },
          { label: "Variations de fonctions", module: "math-exercice" },
        ],
      },
      {
        name: "Données & Probabilités", emoji: "📊", color: "#14B8A6",
        items: [
          { label: "Statistiques avancées", module: "math-exercice" },
          { label: "Échantillonnage", module: "math-exercice" },
          { label: "Probabilités", module: "math-exercice" },
        ],
      },
      {
        name: "Méthode & Outils", emoji: "🧮", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Fiches Réflexes de Calcul", module: "formulas" },
          { label: "Atelier de Géométrie Interactive", module: "geometrie" },
        ],
      },
    ],
  },
  "1ère": {
    subParts: [
      {
        name: "Analyse", emoji: "📈", color: "#3B82F6",
        items: [
          { label: "Dérivation et étude de fonctions", module: "math-exercice" },
          { label: "Suites numériques", module: "math-exercice" },
          { label: "Fonctions exponentielles", module: "math-exercice" },
          { label: "Variations et extremums", module: "math-exercice" },
        ],
      },
      {
        name: "Géométrie", emoji: "📐", color: "#0EA5E9",
        items: [
          { label: "Produit scalaire", module: "math-exercice" },
          { label: "Géométrie dans l'espace", module: "math-exercice" },
          { label: "Trigonométrie avancée", module: "math-exercice" },
        ],
      },
      {
        name: "Probabilités & Stats", emoji: "📊", color: "#14B8A6",
        items: [
          { label: "Variables aléatoires", module: "math-exercice" },
          { label: "Loi binomiale", module: "math-exercice" },
        ],
      },
      {
        name: "Méthode & Outils", emoji: "🧮", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Fiches Réflexes de Calcul", module: "formulas" },
          { label: "Atelier de Géométrie Interactive", module: "geometrie" },
        ],
      },
    ],
  },
  "Terminale": {
    subParts: [
      {
        name: "Analyse", emoji: "📈", color: "#3B82F6",
        items: [
          { label: "Limites et continuité", module: "math-exercice" },
          { label: "Intégrales", module: "math-exercice" },
          { label: "Suites et récurrence", module: "math-exercice" },
          { label: "Logarithme et exponentielle", module: "math-exercice" },
        ],
      },
      {
        name: "Géométrie", emoji: "📐", color: "#0EA5E9",
        items: [
          { label: "Nombres complexes", module: "math-exercice" },
          { label: "Géométrie dans l'espace", module: "math-exercice" },
        ],
      },
      {
        name: "Probabilités & Stats", emoji: "📊", color: "#14B8A6",
        items: [
          { label: "Lois de probabilité", module: "math-exercice" },
          { label: "Intervalle de confiance", module: "math-exercice" },
        ],
      },
      {
        name: "Méthode & Outils", emoji: "🧮", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Fiches Réflexes de Calcul", module: "formulas" },
          { label: "Atelier de Géométrie Interactive", module: "geometrie" },
        ],
      },
    ],
  },
};