// Choix du questionnaire de profil, adaptés au système scolaire ET au niveau.
// Règles métier :
// - les spécialités sont demandées AVANT les matières, et seulement en Première
//   (3 maximum) et en Terminale (2 maximum) ;
// - les matières proposées découlent du niveau (pas de NSI en 2nde : c'est SNT,
//   pas de Français en Terminale : c'est la Philosophie) ;
// - les matières proposées découlent aussi des spécialités choisies : on ne
//   propose pas la SVT à un élève qui n'a pris que Maths et Physique-Chimie.

import { SUBJECTS as US_SUBJECTS } from "@/lib/curriculumUS";
import { SUBJECTS_BY_SYSTEM } from "@/lib/schoolSystems";

const LV2 = ["Espagnol", "Allemand", "Arabe"];
const LANGUAGES = ["Anglais", ...LV2];

// Tronc commun par niveau (système français), en libellés courts.
const FR_CORE = {
  "6ème": ["Maths", "Français", "Histoire-Géo", "Sciences", "Anglais"],
  "5ème": ["Maths", "Français", "Histoire-Géo", "SVT", "Physique-Chimie", "Technologie", ...LANGUAGES],
  "4ème": ["Maths", "Français", "Histoire-Géo", "SVT", "Physique-Chimie", "Technologie", ...LANGUAGES],
  "3ème": ["Maths", "Français", "Histoire-Géo", "SVT", "Physique-Chimie", "Technologie", "Python", ...LANGUAGES],
  "2nde": ["Maths", "Français", "Histoire-Géo", "SVT", "Physique-Chimie", "SES", "SNT", ...LANGUAGES],
  "1ère": ["Français", "Histoire-Géo", "Enseignement scientifique", ...LANGUAGES],
  "Terminale": ["Philosophie", "Histoire-Géo", "Enseignement scientifique", ...LANGUAGES],
};

const FR_SPECIALTIES = [
  "Maths",
  "Physique-Chimie",
  "SVT",
  "SES",
  "HGGSP",
  "HLP",
  "LLCER",
  "NSI",
  "Sciences de l'ingénieur",
  "Arts",
];

// Spécialité → matière à renforcer / maîtriser correspondante.
const SPECIALTY_SUBJECT = {
  "Maths": "Maths",
  "Physique-Chimie": "Physique-Chimie",
  "SVT": "SVT",
  "SES": "SES",
  "HGGSP": "Histoire-Géo",
  "HLP": "Français",
  "LLCER": "Anglais",
  "NSI": "NSI",
  "Sciences de l'ingénieur": "Sciences de l'ingénieur",
  "Arts": "Arts",
};

// Nombre maximum de spécialités par niveau (0 = niveau sans spécialité).
const MAX_SPECIALTIES = { "1ère": 3, "Terminale": 2 };

// Anciens libellés longs (profil scolaire) → libellés courts du questionnaire.
const SPECIALTY_ALIASES = {
  "Mathématiques": "Maths",
  "Maths expertes": "Maths",
  "Mathématiques expertes": "Maths",
  "Physique Chimie": "Physique-Chimie",
  "Physique chimie": "Physique-Chimie",
  "Sciences de la vie et de la Terre": "SVT",
  "Sciences économiques et sociales": "SES",
  "Histoire-géographie, géopolitique et sciences politiques": "HGGSP",
  "Humanités, littérature et philosophie": "HLP",
  "Langues, littératures et cultures étrangères": "LLCER",
  "Numérique et sciences informatiques": "NSI",
  "Arts plastiques": "Arts",
  "Musique": "Arts",
  "Théâtre": "Arts",
};

export function normalizeSpecialties(list = []) {
  return list.map((s) => SPECIALTY_ALIASES[s] || s);
}

function unique(list) {
  return [...new Set(list)];
}

/**
 * @param {string} system  "french" | "american"
 * @param {string} level   niveau de l'élève
 * @param {string[]} selectedSpecialties spécialités déjà choisies
 * @returns {{subjects: string[], specialties: string[], maxSpecialties: number}}
 */
export function getProfileChoices(system, level, selectedSpecialties = []) {
  const sys = system || "french";

  if (sys === "american") {
    const all = US_SUBJECTS[level] || SUBJECTS_BY_SYSTEM.american;
    const specialties = level === "Grade 11" || level === "Grade 12"
      ? all.filter((s) => s.startsWith("AP "))
      : [];
    const chosen = selectedSpecialties.filter((s) => specialties.includes(s));
    const subjects = chosen.length
      ? all.filter((s) => !s.startsWith("AP ") || chosen.includes(s))
      : all;
    return { subjects, specialties, maxSpecialties: 0 };
  }

  const core = FR_CORE[level];
  if (!core) return { subjects: SUBJECTS_BY_SYSTEM.french, specialties: [], maxSpecialties: 0 };

  const maxSpecialties = MAX_SPECIALTIES[level] || 0;
  const specialties = maxSpecialties ? FR_SPECIALTIES : [];
  const chosen = selectedSpecialties.filter((s) => specialties.includes(s));
  const extra = chosen
    .map((s) => (s === "HLP" && level === "Terminale" ? "Philosophie" : SPECIALTY_SUBJECT[s]))
    .filter(Boolean);

  return { subjects: unique([...core, ...extra]), specialties, maxSpecialties };
}

/** Objectifs proposés, pertinents pour le niveau. */
export function getGoalOptions(system, level) {
  if ((system || "french") === "american") {
    const goals = ["Raise my grades", "Understand the course better", "Ace my tests"];
    if (level === "Grade 11" || level === "Grade 12") goals.push("Prepare for AP exams");
    goals.push("Get organized with revision");
    return goals;
  }

  const goals = ["Remonter ma moyenne", "Mieux comprendre le cours", "Réussir mes contrôles"];
  if (level === "3ème") goals.push("Préparer le brevet");
  if (level === "1ère" || level === "Terminale") goals.push("Préparer le bac");
  goals.push("M'organiser dans mes révisions");
  return goals;
}