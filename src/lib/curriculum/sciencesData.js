// Curriculum complet par niveau — Physique-Chimie & SVT
// module: "science-module" (fiche cours + exercices IA) | "formulas" | "methodo"

export const SPC_CURRICULUM = {
  "5ème": {
    subParts: [
      {
        name: "Chimie", emoji: "🧪", color: "#10B981",
        items: [
          { label: "L'eau et ses états", module: "science-module", subject: "Physique-Chimie" },
          { label: "Les mélanges et solutions", module: "science-module", subject: "Physique-Chimie" },
          { label: "Les changements d'état", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Physique", emoji: "⚡", color: "#8B5CF6",
        items: [
          { label: "Les sources d'énergie", module: "science-module", subject: "Physique-Chimie" },
          { label: "L'énergie et ses conversions", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Méthode", emoji: "📐", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Rédiger un Compte-Rendu de TP", module: "methodo" },
          { label: "Le Coffre aux Formules", module: "formulas" },
        ],
      },
    ],
  },
  "4ème": {
    subParts: [
      {
        name: "Chimie", emoji: "🧪", color: "#10B981",
        items: [
          { label: "L'air et sa composition", module: "science-module", subject: "Physique-Chimie" },
          { label: "Les combustions", module: "science-module", subject: "Physique-Chimie" },
          { label: "L'atome et la molécule", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Physique", emoji: "⚡", color: "#8B5CF6",
        items: [
          { label: "Masse et volume", module: "science-module", subject: "Physique-Chimie" },
          { label: "La vitesse et le mouvement", module: "science-module", subject: "Physique-Chimie" },
          { label: "La lumière et sa propagation", module: "science-module", subject: "Physique-Chimie" },
          { label: "Le son et sa propagation", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Méthode", emoji: "📐", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Rédiger un Compte-Rendu de TP", module: "methodo" },
          { label: "Le Coffre aux Formules", module: "formulas" },
        ],
      },
    ],
  },
  "3ème": {
    subParts: [
      {
        name: "Chimie", emoji: "🧪", color: "#10B981",
        items: [
          { label: "Structure de l'atome", module: "science-module", subject: "Physique-Chimie" },
          { label: "Les ions et les solutions", module: "science-module", subject: "Physique-Chimie" },
          { label: "Tests d'identification d'ions", module: "science-module", subject: "Physique-Chimie" },
          { label: "Les transformations chimiques", module: "science-module", subject: "Physique-Chimie" },
          { label: "Solutions acides et basiques (pH)", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Physique", emoji: "⚡", color: "#8B5CF6",
        items: [
          { label: "L'électricité et les circuits", module: "science-module", subject: "Physique-Chimie" },
          { label: "La loi d'Ohm", module: "science-module", subject: "Physique-Chimie" },
          { label: "Sécurité électrique", module: "science-module", subject: "Physique-Chimie" },
          { label: "La gravitation et le poids", module: "science-module", subject: "Physique-Chimie" },
          { label: "L'énergie mécanique", module: "science-module", subject: "Physique-Chimie" },
          { label: "Conservation de l'énergie", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Méthode", emoji: "📐", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Rédiger un Compte-Rendu de TP", module: "methodo" },
          { label: "Le Coffre aux Formules", module: "formulas" },
        ],
      },
    ],
  },
  "2nde": {
    subParts: [
      {
        name: "Chimie", emoji: "🧪", color: "#10B981",
        items: [
          { label: "Constitution de la matière", module: "science-module", subject: "Physique-Chimie" },
          { label: "La mole et la concentration", module: "science-module", subject: "Physique-Chimie" },
          { label: "Les solutions et dilution", module: "science-module", subject: "Physique-Chimie" },
          { label: "Transformations chimiques", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Physique", emoji: "⚡", color: "#8B5CF6",
        items: [
          { label: "Mouvements et interactions", module: "science-module", subject: "Physique-Chimie" },
          { label: "Ondes et signaux", module: "science-module", subject: "Physique-Chimie" },
          { label: "L'énergie et ses formes", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Méthode", emoji: "📐", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Rédiger un Compte-Rendu de TP", module: "methodo" },
          { label: "Le Coffre aux Formules", module: "formulas" },
        ],
      },
    ],
  },
  "1ère": {
    subParts: [
      {
        name: "Chimie", emoji: "🧪", color: "#10B981",
        items: [
          { label: "Suivi temporel d'une réaction", module: "science-module", subject: "Physique-Chimie" },
          { label: "Réactions acido-basiques", module: "science-module", subject: "Physique-Chimie" },
          { label: "Oxydoréduction", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Physique", emoji: "⚡", color: "#8B5CF6",
        items: [
          { label: "Aspects énergétiques", module: "science-module", subject: "Physique-Chimie" },
          { label: "Mouvement et forces", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Méthode", emoji: "📐", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Rédiger un Compte-Rendu de TP", module: "methodo" },
          { label: "Le Coffre aux Formules", module: "formulas" },
        ],
      },
    ],
  },
  "Terminale": {
    subParts: [
      {
        name: "Chimie", emoji: "🧪", color: "#10B981",
        items: [
          { label: "Évolution temporelle des réactions", module: "science-module", subject: "Physique-Chimie" },
          { label: "Acidobasicité", module: "science-module", subject: "Physique-Chimie" },
          { label: "Oxydoréduction avancée", module: "science-module", subject: "Physique-Chimie" },
          { label: "Électrochimie", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Physique", emoji: "⚡", color: "#8B5CF6",
        items: [
          { label: "Énergie et environnement", module: "science-module", subject: "Physique-Chimie" },
          { label: "Ondes et lumière", module: "science-module", subject: "Physique-Chimie" },
        ],
      },
      {
        name: "Méthode", emoji: "📐", color: "#F59E0B", isMethod: true,
        items: [
          { label: "Rédiger un Compte-Rendu de TP", module: "methodo" },
          { label: "Le Coffre aux Formules", module: "formulas" },
        ],
      },
    ],
  },
};

// Curriculum Sciences (6ème) — fusion SVT + Physique-Chimie + Technologie
export const SCIENCE_CURRICULUM = {
  "6ème": {
    subParts: [
      {
        name: "Le Vivant", emoji: "🫀", color: "#10B981",
        items: [
          { label: "Caractéristiques du vivant", module: "science-module", subject: "Sciences" },
          { label: "Classification des êtres vivants", module: "science-module", subject: "Sciences" },
          { label: "La biodiversité", module: "science-module", subject: "Sciences" },
        ],
      },
      {
        name: "Matière & Énergie", emoji: "⚡", color: "#8B5CF6",
        items: [
          { label: "La matière et ses états", module: "science-module", subject: "Sciences" },
          { label: "L'énergie et ses sources", module: "science-module", subject: "Sciences" },
          { label: "Le mouvement et la vitesse", module: "science-module", subject: "Sciences" },
          { label: "Les signaux (son et lumière)", module: "science-module", subject: "Sciences" },
        ],
      },
      {
        name: "Environnement", emoji: "🌍", color: "#F59E0B",
        items: [
          { label: "Les milieux de vie", module: "science-module", subject: "Sciences" },
          { label: "L'environnement naturel", module: "science-module", subject: "Sciences" },
        ],
      },
      {
        name: "Technologie", emoji: "⚙️", color: "#F97316",
        items: [
          { label: "Les objets techniques", module: "science-module", subject: "Sciences" },
          { label: "Les matériaux", module: "science-module", subject: "Sciences" },
          { label: "L'informatique et la programmation", module: "science-module", subject: "Sciences" },
        ],
      },
      {
        name: "Méthode", emoji: "🔬", color: "#0EA5E9", isMethod: true,
        items: [
          { label: "Démarche scientifique", module: "methodo" },
          { label: "Rédiger un Compte-Rendu d'Observation", module: "methodo" },
        ],
      },
    ],
  },
};

export const SVT_CURRICULUM = {
  "6ème": {
    subParts: [
      {
        name: "Le Vivant", emoji: "🫀", color: "#10B981",
        items: [
          { label: "Caractéristiques du vivant", module: "science-module", subject: "SVT" },
          { label: "Classification des êtres vivants", module: "science-module", subject: "SVT" },
          { label: "La biodiversité", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Environnement", emoji: "🌍", color: "#F59E0B",
        items: [
          { label: "Les milieux de vie", module: "science-module", subject: "SVT" },
          { label: "L'environnement naturel", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Méthode", emoji: "🔬", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Démarche scientifique", module: "methodo" },
          { label: "Rédiger un Compte-Rendu d'Observation", module: "methodo" },
        ],
      },
    ],
  },
  "5ème": {
    subParts: [
      {
        name: "Le Corps Humain", emoji: "🫀", color: "#10B981",
        items: [
          { label: "La respiration et les échanges gazeux", module: "science-module", subject: "SVT" },
          { label: "La nutrition et la digestion", module: "science-module", subject: "SVT" },
          { label: "La circulation sanguine", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Géologie", emoji: "🌋", color: "#F59E0B",
        items: [
          { label: "Les séismes et les volcans", module: "science-module", subject: "SVT" },
          { label: "La structure interne de la Terre", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Méthode", emoji: "🔬", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Démarche scientifique", module: "methodo" },
          { label: "Rédiger un Compte-Rendu d'Observation", module: "methodo" },
        ],
      },
    ],
  },
  "4ème": {
    subParts: [
      {
        name: "Le Corps Humain", emoji: "🫀", color: "#10B981",
        items: [
          { label: "La reproduction humaine", module: "science-module", subject: "SVT" },
          { label: "Le système nerveux", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Géologie", emoji: "🌋", color: "#F59E0B",
        items: [
          { label: "Les roches et le cycle des roches", module: "science-module", subject: "SVT" },
          { label: "L'érosion et les reliefs", module: "science-module", subject: "SVT" },
          { label: "Les séismes et volcans", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Méthode", emoji: "🔬", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Démarche scientifique", module: "methodo" },
          { label: "Rédiger un Compte-Rendu d'Observation", module: "methodo" },
        ],
      },
    ],
  },
  "3ème": {
    subParts: [
      {
        name: "Génétique & Évolution", emoji: "🧬", color: "#10B981",
        items: [
          { label: "La génétique et l'hérédité", module: "science-module", subject: "SVT" },
          { label: "L'évolution des espèces", module: "science-module", subject: "SVT" },
          { label: "Le brassage génétique", module: "science-module", subject: "SVT" },
          { label: "Méiose et crossing-over", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Santé & Immunologie", emoji: "🫀", color: "#F59E0B",
        items: [
          { label: "Le système immunitaire et les vaccins", module: "science-module", subject: "SVT" },
          { label: "Immunité innée et adaptive", module: "science-module", subject: "SVT" },
          { label: "Risque infectieux et microbes", module: "science-module", subject: "SVT" },
          { label: "Le corps humain et la santé", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Planète Terre", emoji: "🌍", color: "#0EA5E9",
        items: [
          { label: "La tectonique des plaques", module: "science-module", subject: "SVT" },
          { label: "Le climat et l'atmosphère", module: "science-module", subject: "SVT" },
          { label: "Ressources et développement durable", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Méthode", emoji: "🔬", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Démarche scientifique", module: "methodo" },
          { label: "Analyseur de Graphiques Expérimentaux", module: "methodo" },
        ],
      },
    ],
  },
  "2nde": {
    subParts: [
      {
        name: "Cellule & Génétique", emoji: "🧬", color: "#10B981",
        items: [
          { label: "La cellule, unité du vivant", module: "science-module", subject: "SVT" },
          { label: "L'ADN et l'information génétique", module: "science-module", subject: "SVT" },
          { label: "L'expression du génome", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Corps Humain", emoji: "🫀", color: "#F59E0B",
        items: [
          { label: "Le système nerveux", module: "science-module", subject: "SVT" },
          { label: "La reproduction", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Environnement", emoji: "🌍", color: "#0EA5E9",
        items: [
          { label: "Les écosystèmes et la biodiversité", module: "science-module", subject: "SVT" },
          { label: "La Terre dans l'Univers", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Méthode", emoji: "🔬", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Démarche scientifique", module: "methodo" },
          { label: "Analyseur de Graphiques Expérimentaux", module: "methodo" },
        ],
      },
    ],
  },
  "1ère": {
    subParts: [
      {
        name: "Génétique", emoji: "🧬", color: "#10B981",
        items: [
          { label: "Génétique avancée", module: "science-module", subject: "SVT" },
          { label: "Brassage et diversité", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Physiologie", emoji: "🫀", color: "#F59E0B",
        items: [
          { label: "Immunologie", module: "science-module", subject: "SVT" },
          { label: "Neurosciences", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Méthode", emoji: "🔬", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Démarche scientifique", module: "methodo" },
          { label: "Analyseur de Graphiques Expérimentaux", module: "methodo" },
        ],
      },
    ],
  },
  "Terminale": {
    subParts: [
      {
        name: "Cellule & Métabolisme", emoji: "🧬", color: "#10B981",
        items: [
          { label: "La cellule (organites, division)", module: "science-module", subject: "SVT" },
          { label: "Génie génétique", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Systèmes & Communication", emoji: "🫀", color: "#F59E0B",
        items: [
          { label: "Système immunitaire avancé", module: "science-module", subject: "SVT" },
          { label: "Neurosciences avancées", module: "science-module", subject: "SVT" },
        ],
      },
      {
        name: "Méthode", emoji: "🔬", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Démarche scientifique", module: "methodo" },
          { label: "Analyseur de Graphiques Expérimentaux", module: "methodo" },
        ],
      },
    ],
  },
};