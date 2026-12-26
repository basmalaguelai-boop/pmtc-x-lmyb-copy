// Curriculum par niveau — Histoire-Géo & Langues
// module: "hist-geo" | "lexique" | "methodo" | "library"
//
// Les chapitres d'Histoire-Géo-EMC ne sont plus recopiés ici : ils viennent des
// programmes officiels (historyGeoCurriculumData + emcCurriculumData), pour que
// l'arborescence des matières et l'espace Histoire-Géo-EMC affichent exactement
// les mêmes chapitres, sans en oublier.

import { HISTORY_CURRICULUM, GEO_CURRICULUM, ALL_LEVELS } from "@/lib/historyGeoCurriculumData";
import { EMC_CURRICULUM } from "@/lib/emcCurriculumData";

const METHOD_ITEMS = {
  "6ème": ["Dissertation / Développement Construit", "Analyse de Document"],
  "5ème": ["Dissertation / Développement Construit", "Étude de Cas en Géographie"],
  "4ème": ["Dissertation / Développement Construit", "Analyse de Document"],
  "3ème": ["Dissertation / Développement Construit", "Étude de Cas en Géographie", "Croquis et Schémas Géographiques"],
  "2nde": ["Dissertation / Développement Construit", "Analyse de Document"],
  "1ère": ["Dissertation / Développement Construit", "Analyse de Document"],
  "Terminale": ["Dissertation / Développement Construit", "Analyse de Document"],
};

function hgItems(list = [], discipline) {
  return list.map((c) => ({ label: c.title, module: "hist-geo", discipline }));
}

function levelTree(level) {
  return {
    subParts: [
      {
        name: "Histoire", emoji: "🏛️", color: "#F59E0B",
        items: hgItems(HISTORY_CURRICULUM[level], "histoire"),
      },
      {
        name: "Géographie", emoji: "🗺️", color: "#0EA5E9",
        items: hgItems(GEO_CURRICULUM[level], "geographie"),
      },
      {
        name: "EMC", emoji: "⚖️", color: "#14B8A6",
        items: hgItems(EMC_CURRICULUM[level], "emc"),
      },
      {
        name: "Méthodologie", emoji: "📐", color: "#8B5CF6", isMethod: true,
        items: (METHOD_ITEMS[level] || METHOD_ITEMS["3ème"]).map((label) => ({ label, module: "methodo" })),
      },
    ],
  };
}

export const HIST_GEO_CURRICULUM = Object.fromEntries(
  ALL_LEVELS.map((level) => [level, levelTree(level)])
);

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