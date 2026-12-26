// Choix du questionnaire de profil, adaptés au système scolaire ET au niveau.
// Les listes de matières viennent des programmes déjà présents dans l'application
// (curriculum.js pour le système français, curriculumUS.js pour le système américain).

import { SUBJECTS as FR_SUBJECTS } from "@/lib/curriculum";
import { SUBJECTS as US_SUBJECTS } from "@/lib/curriculumUS";
import { SUBJECTS_BY_SYSTEM } from "@/lib/schoolSystems";

// Libellés courts utilisés dans les listes de matières.
const FR_LABEL = {
  "Mathématiques": "Maths",
  "Histoire-Géographie": "Histoire-Géo",
  "Enseignement Scientifique": "Ens. scientifique",
  "Maths Expertes": "Maths expertes",
  "Maths Complémentaires": "Maths compl.",
};

// Matières du programme qui ne sont pas proposées comme matière à renforcer
// pour un niveau donné (Grand Oral n'est pas une matière ; Python en 2nde
// relève de la spécialité NSI, réservée à la Première et à la Terminale).
const FR_ALWAYS_EXCLUDED = ["Grand Oral"];
const FR_EXCLUDED_BY_LEVEL = { "2nde": ["Python"] };

// Spécialités du baccalauréat : uniquement pour la Première et la Terminale.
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

export function getProfileChoices(system, level) {
  const sys = system || "french";

  if (sys === "american") {
    const subjects = US_SUBJECTS[level] || SUBJECTS_BY_SYSTEM.american;
    const specialties = level === "Grade 11" || level === "Grade 12"
      ? subjects.filter((s) => s.startsWith("AP "))
      : [];
    return { subjects, specialties };
  }

  const raw = FR_SUBJECTS[level];
  if (!raw) return { subjects: SUBJECTS_BY_SYSTEM.french, specialties: [] };

  const excluded = [...FR_ALWAYS_EXCLUDED, ...(FR_EXCLUDED_BY_LEVEL[level] || [])];
  const subjects = raw.filter((s) => !excluded.includes(s)).map((s) => FR_LABEL[s] || s);
  const specialties = level === "1ère" || level === "Terminale" ? FR_SPECIALTIES : [];

  return { subjects, specialties };
}