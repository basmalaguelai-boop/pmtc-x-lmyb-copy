// Arborescence multi-niveaux des matières — structurée par niveau
// Chaque matière (sauf Français) exige la sélection du niveau avant l'affichage des chapitres.
// Les référentiels sont complétés par programmesComplement (chapitres manquants du lycée).

import { MATHS_CURRICULUM } from "@/lib/curriculum/mathsData";
import { SPC_CURRICULUM, SVT_CURRICULUM, SCIENCE_CURRICULUM } from "@/lib/curriculum/sciencesData";
import { HIST_GEO_CURRICULUM, LANGUES_CURRICULUM } from "@/lib/curriculum/histGeoData";
import { PHILO_CURRICULUM } from "@/lib/philoNotionsData";
import {
  EXTRA_CURRICULUM,
  SES_CURRICULUM,
  NSI_CURRICULUM,
  ENS_SCI_CURRICULUM,
} from "@/lib/curriculum/programmesComplement";
import { getStudentLanguages } from "@/lib/studentLanguages";

export const LEVELS = ["6ème", "5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"];

// Fusionne les chapitres complémentaires dans un référentiel : un sous-dossier
// de même nom est complété, sinon il est ajouté. Un chapitre déjà présent
// (même intitulé) n'est jamais dupliqué.
function mergeCurriculum(base, extra) {
  if (!extra) return base;
  const merged = {};
  const levels = new Set([...Object.keys(base || {}), ...Object.keys(extra || {})]);
  for (const level of levels) {
    const baseLevel = base?.[level];
    const extraLevel = extra?.[level];
    if (!baseLevel) { merged[level] = extraLevel; continue; }
    if (!extraLevel) { merged[level] = baseLevel; continue; }

    const subParts = baseLevel.subParts.map((sp) => ({ ...sp, items: [...sp.items] }));
    const seen = new Set(subParts.flatMap((sp) => sp.items.map((it) => it.label.toLowerCase())));

    for (const sp of extraLevel.subParts) {
      const target = subParts.find((s) => s.name.toLowerCase() === sp.name.toLowerCase());
      const fresh = sp.items.filter((it) => {
        const key = it.label.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (!fresh.length) continue;
      if (target) target.items.push(...fresh);
      else subParts.push({ ...sp, items: fresh });
    }
    merged[level] = { ...baseLevel, subParts };
  }
  return merged;
}

export const MATIERE_TREE = {
  // Histoire-Géo-EMC : les chapitres viennent entièrement du programme officiel
  // (historyGeoCurriculumData) — plus de complément, qui créait des doublons.
  "hist-geo": { levels: HIST_GEO_CURRICULUM },
  "spc": { levels: mergeCurriculum(SPC_CURRICULUM, EXTRA_CURRICULUM.spc) },
  "maths": { levels: mergeCurriculum(MATHS_CURRICULUM, EXTRA_CURRICULUM.maths) },
  "svt": { levels: mergeCurriculum(SVT_CURRICULUM, EXTRA_CURRICULUM.svt) },
  "sciences": { levels: SCIENCE_CURRICULUM },
  "langues": { levels: mergeCurriculum(LANGUES_CURRICULUM, EXTRA_CURRICULUM.langues) },
  "philo": { levels: PHILO_CURRICULUM },
  "ses": { levels: SES_CURRICULUM },
  "nsi": { levels: NSI_CURRICULUM },
  "ens-sci": { levels: ENS_SCI_CURRICULUM },
};

// Arborescence adaptée à l'élève : en langues vivantes, seules les langues
// choisies au profilage sont proposées (un chapitre sans langue explicite
// reste affiché : il est transversal).
export function getSubjectTree(subjectId, profile) {
  const tree = MATIERE_TREE[subjectId];
  if (!tree) return null;
  if (subjectId !== "langues") return tree;

  const languages = getStudentLanguages(profile);
  const levels = {};
  for (const [level, data] of Object.entries(tree.levels || {})) {
    const subParts = data.subParts
      .map((sp) => ({
        ...sp,
        items: sp.items.filter((it) => !it.subject || languages.includes(it.subject)),
      }))
      .filter((sp) => sp.items.length > 0);
    if (subParts.length) levels[level] = { ...data, subParts };
  }
  return { ...tree, levels };
}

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