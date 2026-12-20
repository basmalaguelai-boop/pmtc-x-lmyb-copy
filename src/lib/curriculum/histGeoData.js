// Curriculum par niveau — Histoire-Géo & Langues
// module: "hist-geo" | "lexique" | "methodo" | "library"

export const HIST_GEO_CURRICULUM = {
  "6ème": {
    subParts: [
      {
        name: "Histoire", emoji: "🏛️", color: "#F59E0B",
        items: [
          { label: "Les débuts de l'humanité (Préhistoire)", module: "hist-geo", discipline: "histoire" },
          { label: "La Mésopotamie et l'écriture", module: "hist-geo", discipline: "histoire" },
          { label: "L'Égypte antique", module: "hist-geo", discipline: "histoire" },
          { label: "La Grèce antique", module: "hist-geo", discipline: "histoire" },
          { label: "Rome et l'Empire romain", module: "hist-geo", discipline: "histoire" },
        ],
      },
      {
        name: "Géographie", emoji: "🗺️", color: "#0EA5E9",
        items: [
          { label: "Habiter la ville", module: "hist-geo", discipline: "geographie" },
          { label: "Habiter le littoral", module: "hist-geo", discipline: "geographie" },
          { label: "Habiter le monde rural", module: "hist-geo", discipline: "geographie" },
        ],
      },
      {
        name: "EMC", emoji: "⚖️", color: "#14B8A6",
        items: [
          { label: "Les droits et devoirs du citoyen", module: "hist-geo", discipline: "emc" },
          { label: "La liberté et ses limites", module: "hist-geo", discipline: "emc" },
        ],
      },
      {
        name: "Méthodologie", emoji: "📐", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Dissertation / Développement Construit", module: "methodo" },
          { label: "Analyse de Document", module: "methodo" },
        ],
      },
    ],
  },
  "5ème": {
    subParts: [
      {
        name: "Histoire", emoji: "🏛️", color: "#F59E0B",
        items: [
          { label: "L'Islam médiéval", module: "hist-geo", discipline: "histoire" },
          { label: "L'Occident féodal (Moyen Âge)", module: "hist-geo", discipline: "histoire" },
          { label: "La Chrétienté médiévale", module: "hist-geo", discipline: "histoire" },
          { label: "Les grandes découvertes", module: "hist-geo", discipline: "histoire" },
          { label: "La Renaissance", module: "hist-geo", discipline: "histoire" },
        ],
      },
      {
        name: "Géographie", emoji: "🗺️", color: "#0EA5E9",
        items: [
          { label: "La question des ressources", module: "hist-geo", discipline: "geographie" },
          { label: "Les risques (naturels et technologiques)", module: "hist-geo", discipline: "geographie" },
          { label: "Les migrations", module: "hist-geo", discipline: "geographie" },
        ],
      },
      {
        name: "EMC", emoji: "⚖️", color: "#14B8A6",
        items: [
          { label: "L'égalité et la justice", module: "hist-geo", discipline: "emc" },
          { label: "La laïcité", module: "hist-geo", discipline: "emc" },
        ],
      },
      {
        name: "Méthodologie", emoji: "📐", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Dissertation / Développement Construit", module: "methodo" },
          { label: "Étude de Cas en Géographie", module: "methodo" },
        ],
      },
    ],
  },
  "4ème": {
    subParts: [
      {
        name: "Histoire", emoji: "🏛️", color: "#F59E0B",
        items: [
          { label: "Le siècle des Lumières", module: "hist-geo", discipline: "histoire" },
          { label: "La Révolution française", module: "hist-geo", discipline: "histoire" },
          { label: "L'Europe de l'industrie", module: "hist-geo", discipline: "histoire" },
          { label: "L'âge colonial (XIXe siècle)", module: "hist-geo", discipline: "histoire" },
          { label: "La Première Guerre mondiale", module: "hist-geo", discipline: "histoire" },
        ],
      },
      {
        name: "Géographie", emoji: "🗺️", color: "#0EA5E9",
        items: [
          { label: "L'urbanisation du monde", module: "hist-geo", discipline: "geographie" },
          { label: "La mondialisation", module: "hist-geo", discipline: "geographie" },
          { label: "L'Union européenne", module: "hist-geo", discipline: "geographie" },
        ],
      },
      {
        name: "EMC", emoji: "⚖️", color: "#14B8A6",
        items: [
          { label: "La démocratie et les institutions", module: "hist-geo", discipline: "emc" },
          { label: "La sécurité et la défense", module: "hist-geo", discipline: "emc" },
        ],
      },
      {
        name: "Méthodologie", emoji: "📐", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Dissertation / Développement Construit", module: "methodo" },
          { label: "Analyse de Document", module: "methodo" },
        ],
      },
    ],
  },
  "3ème": {
    subParts: [
      {
        name: "Histoire", emoji: "🏛️", color: "#F59E0B",
        items: [
          { label: "Régimes totalitaires (URSS, Italie, Allemagne)", module: "hist-geo", discipline: "histoire" },
          { label: "La Seconde Guerre mondiale", module: "hist-geo", discipline: "histoire" },
          { label: "Vichy et la Résistance", module: "hist-geo", discipline: "histoire" },
          { label: "La guerre froide", module: "hist-geo", discipline: "histoire" },
          { label: "La décolonisation", module: "hist-geo", discipline: "histoire" },
          { label: "Indochine et Algérie", module: "hist-geo", discipline: "histoire" },
          { label: "La Ve République", module: "hist-geo", discipline: "histoire" },
          { label: "La construction européenne", module: "hist-geo", discipline: "histoire" },
        ],
      },
      {
        name: "Géographie", emoji: "🗺️", color: "#0EA5E9",
        items: [
          { label: "La France et ses territoires", module: "hist-geo", discipline: "geographie" },
          { label: "L'Union européenne", module: "hist-geo", discipline: "geographie" },
          { label: "La mondialisation", module: "hist-geo", discipline: "geographie" },
        ],
      },
      {
        name: "EMC", emoji: "⚖️", color: "#14B8A6",
        items: [
          { label: "La Déclaration des Droits de l'Homme et du Citoyen", module: "hist-geo", discipline: "emc" },
          { label: "Lutte contre les discriminations et le racisme", module: "hist-geo", discipline: "emc" },
          { label: "La laïcité", module: "hist-geo", discipline: "emc" },
        ],
      },
      {
        name: "Méthodologie", emoji: "📐", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Dissertation / Développement Construit", module: "methodo" },
          { label: "Étude de Cas en Géographie", module: "methodo" },
          { label: "Croquis et Schémas Géographiques", module: "methodo" },
        ],
      },
    ],
  },
  "2nde": {
    subParts: [
      {
        name: "Histoire", emoji: "🏛️", color: "#F59E0B",
        items: [
          { label: "Cités et États (Antiquité)", module: "hist-geo", discipline: "histoire" },
          { label: "Sociétés et cultures médiévales", module: "hist-geo", discipline: "histoire" },
          { label: "Le monde méditerranéen", module: "hist-geo", discipline: "histoire" },
        ],
      },
      {
        name: "Géographie", emoji: "🗺️", color: "#0EA5E9",
        items: [
          { label: "Sociétés et environnements", module: "hist-geo", discipline: "geographie" },
          { label: "Territoires, populations et développement", module: "hist-geo", discipline: "geographie" },
        ],
      },
      {
        name: "Méthodologie", emoji: "📐", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Dissertation / Développement Construit", module: "methodo" },
          { label: "Analyse de Document", module: "methodo" },
        ],
      },
    ],
  },
  "1ère": {
    subParts: [
      {
        name: "Histoire", emoji: "🏛️", color: "#F59E0B",
        items: [
          { label: "L'Europe et le monde (XIXe)", module: "hist-geo", discipline: "histoire" },
          { label: "La France depuis 1945", module: "hist-geo", discipline: "histoire" },
        ],
      },
      {
        name: "Géographie", emoji: "🗺️", color: "#0EA5E9",
        items: [
          { label: "Enjeux contemporains", module: "hist-geo", discipline: "geographie" },
        ],
      },
      {
        name: "Méthodologie", emoji: "📐", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Dissertation / Développement Construit", module: "methodo" },
          { label: "Analyse de Document", module: "methodo" },
        ],
      },
    ],
  },
  "Terminale": {
    subParts: [
      {
        name: "Histoire", emoji: "🏛️", color: "#F59E0B",
        items: [
          { label: "De 1945 à aujourd'hui", module: "hist-geo", discipline: "histoire" },
        ],
      },
      {
        name: "Géographie", emoji: "🗺️", color: "#0EA5E9",
        items: [
          { label: "Mondialisation et territoires", module: "hist-geo", discipline: "geographie" },
        ],
      },
      {
        name: "Méthodologie", emoji: "📐", color: "#8B5CF6", isMethod: true,
        items: [
          { label: "Dissertation / Développement Construit", module: "methodo" },
          { label: "Analyse de Document", module: "methodo" },
        ],
      },
    ],
  },
};

export const LANGUES_CURRICULUM = {
  "6ème": {
    subParts: [
      {
        name: "Grammaire", emoji: "📝", color: "#0EA5E9",
        items: [
          { label: "Le présent simple (be, have)", module: "library", subject: "Anglais" },
          { label: "Les pronoms personnels", module: "library", subject: "Anglais" },
        ],
      },
      {
        name: "Lexique", emoji: "💬", color: "#14B8A6",
        items: [
          { label: "La famille et les relations", module: "lexique" },
          { label: "L'école et l'éducation", module: "lexique" },
        ],
      },
    ],
  },
  "5ème": {
    subParts: [
      {
        name: "Grammaire", emoji: "📝", color: "#0EA5E9",
        items: [
          { label: "Le prétérit simple", module: "library", subject: "Anglais" },
          { label: "Le présent continu", module: "library", subject: "Anglais" },
          { label: "Les modaux (can, must)", module: "library", subject: "Anglais" },
        ],
      },
      {
        name: "Lexique", emoji: "💬", color: "#14B8A6",
        items: [
          { label: "Les loisirs et le sport", module: "lexique" },
          { label: "La santé et le corps", module: "lexique" },
        ],
      },
    ],
  },
  "4ème": {
    subParts: [
      {
        name: "Grammaire", emoji: "📝", color: "#0EA5E9",
        items: [
          { label: "Le present perfect", module: "library", subject: "Anglais" },
          { label: "La voix passive", module: "library", subject: "Anglais" },
          { label: "Le comparatif et le superlatif", module: "library", subject: "Anglais" },
        ],
      },
      {
        name: "Lexique", emoji: "💬", color: "#14B8A6",
        items: [
          { label: "Les voyages et transports", module: "lexique" },
          { label: "L'environnement et la nature", module: "lexique" },
        ],
      },
    ],
  },
  "3ème": {
    subParts: [
      {
        name: "Grammaire", emoji: "📝", color: "#0EA5E9",
        items: [
          { label: "Les pronoms relatifs", module: "library", subject: "Anglais" },
          { label: "Le conditionnel et le futur", module: "library", subject: "Anglais" },
          { label: "Les questions indirectes", module: "library", subject: "Anglais" },
        ],
      },
      {
        name: "Lexique", emoji: "💬", color: "#14B8A6",
        items: [
          { label: "La technologie et les médias", module: "lexique" },
          { label: "Les métiers et l'orientation", module: "lexique" },
          { label: "L'avenir et les projets", module: "lexique" },
        ],
      },
      {
        name: "Espagnol", emoji: "🇪🇸", color: "#F97316",
        items: [
          { label: "Ser vs Estar", module: "library", subject: "Espagnol" },
          { label: "Présent et verbes irréguliers", module: "library", subject: "Espagnol" },
          { label: "Lexique de base", module: "lexique" },
        ],
      },
      {
        name: "Allemand", emoji: "🇩🇪", color: "#1D4ED8",
        items: [
          { label: "Déclinaisons et cas", module: "library", subject: "Allemand" },
          { label: "Présent et verbes forts", module: "library", subject: "Allemand" },
          { label: "Lexique de base", module: "lexique" },
        ],
      },
      {
        name: "Méthode", emoji: "🎯", color: "#D946EF", isMethod: true,
        items: [
          { label: "Méthodologie DNB Anglais", module: "methodo" },
        ],
      },
    ],
  },
  "2nde": {
    subParts: [
      {
        name: "Grammaire", emoji: "📝", color: "#0EA5E9",
        items: [
          { label: "Temps et aspects verbaux", module: "library", subject: "Anglais" },
          { label: "Modaux et expression", module: "library", subject: "Anglais" },
        ],
      },
      {
        name: "Lexique", emoji: "💬", color: "#14B8A6",
        items: [
          { label: "L'environnement", module: "lexique" },
          { label: "La société", module: "lexique" },
        ],
      },
    ],
  },
  "1ère": {
    subParts: [
      {
        name: "Grammaire", emoji: "📝", color: "#0EA5E9",
        items: [
          { label: "Voix passive avancée", module: "library", subject: "Anglais" },
          { label: "Discours indirect", module: "library", subject: "Anglais" },
        ],
      },
      {
        name: "Méthode", emoji: "🌍", color: "#D946EF", isMethod: true,
        items: [
          { label: "Méthodologie de l'Essai (Essay)", module: "methodo" },
          { label: "Préparation à l'Oral du Bac", module: "methodo" },
        ],
      },
    ],
  },
  "Terminale": {
    subParts: [
      {
        name: "Grammaire", emoji: "📝", color: "#0EA5E9",
        items: [
          { label: "Révision et perfectionnement", module: "library", subject: "Anglais" },
        ],
      },
      {
        name: "Méthode", emoji: "🌍", color: "#D946EF", isMethod: true,
        items: [
          { label: "Méthodologie de l'Essai (Essay)", module: "methodo" },
          { label: "Préparation à l'Oral du Bac", module: "methodo" },
        ],
      },
    ],
  },
};