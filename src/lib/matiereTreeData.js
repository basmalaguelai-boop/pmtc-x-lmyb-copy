// Arborescence multi-niveaux des matières — structurée par niveau
// Chaque matière (sauf Français) exige la sélection du niveau avant l'affichage des chapitres

import { MATHS_CURRICULUM } from "@/lib/curriculum/mathsData";
import { SPC_CURRICULUM, SVT_CURRICULUM, SCIENCE_CURRICULUM } from "@/lib/curriculum/sciencesData";
import { HIST_GEO_CURRICULUM, LANGUES_CURRICULUM } from "@/lib/curriculum/histGeoData";
import { PHILO_CURRICULUM } from "@/lib/philoNotionsData";

export const LEVELS = ["6ème", "5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"];

export const MATIERE_TREE = {
  "hist-geo": { levels: HIST_GEO_CURRICULUM },
  "spc": { levels: SPC_CURRICULUM },
  "maths": { levels: MATHS_CURRICULUM },
  "svt": { levels: SVT_CURRICULUM },
  "sciences": { levels: SCIENCE_CURRICULUM },
  "langues": { levels: LANGUES_CURRICULUM },
  "philo": { levels: PHILO_CURRICULUM },
};

// Resolve an item's redirect path + state based on its module type.
// `subject` = the parent subject object (from MATIERES) — used to scope
// methodology to the subject being browsed (no global Méthodo hub anymore).
export function getItemRedirect(item, level, subject) {
  switch (item.module) {
    case "geometrie":
      return { path: "/geometrie", state: { chapterId: item.chapterId } };
    case "math-exercice":
      return { path: "/math-exercice", state: { chapter: item.label, level } };
    case "science-module":
      return { path: "/science-module", state: { chapter: item.label, subject: item.subject, level } };
    case "hist-geo":
      return { path: "/hist-geo-emc", state: { discipline: item.discipline, level, chapter: item.label } };
    case "methodo":
      // Méthodologie est désormais un secteur AU SEIN de la matière cliquée :
      // on ouvre la visionneuse méthodo pour CETTE matière uniquement.
      return { path: "/methodo", state: { subject: subject?.id } };
    case "formulas":
      return { path: "/formulas" };
    case "lexique":
      return { path: "/lexique" };
    case "library":
      return { path: "/library", state: { subject: item.subject } };
    case "philo-notion":
      return { path: "/philo-notion", state: { notion: item.label, level } };
    default:
      return null;
  }
}