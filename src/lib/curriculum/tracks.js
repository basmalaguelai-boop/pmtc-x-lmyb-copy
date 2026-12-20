// Parcours et voies : ce que l'élève étudie réellement.
// Règle centrale : aucune spécialité n'est jamais imposée. Les enseignements
// de spécialité et les options proviennent uniquement de StudentProfile.
// Les listes de tronc commun sont une configuration interne, marquée
// « à vérifier » : elles ne sont pas présentées comme un programme officiel.
import { resolveGrade, gradeSystem } from "./grades";
import { resolveSubject, SUBJECTS, SUBJECT_BY_CODE } from "./subjects";

export const TRACKS = {
  FR_COMMON: { code: "FR_COMMON", label: "Tronc commun", system: "FR" },
  FR_SPE: { code: "FR_SPE", label: "Enseignement de spécialité", system: "FR" },
  FR_OPT: { code: "FR_OPT", label: "Option", system: "FR" },
  US_STANDARD: { code: "US_STANDARD", label: "Cours standard", system: "US" },
  US_ADVANCED: { code: "US_ADVANCED", label: "Cours avancé / AP", system: "US" },
};

// Configuration interne du tronc commun par niveau.
// verification : "a_verifier" → à confronter aux textes officiels.
export const COMMON_BY_GRADE = {
  FR_6: { subjects: ["FR_FR", "FR_MATHS", "FR_HG", "FR_SVT", "FR_PC", "FR_TECHNO", "FR_EMC", "FR_ANGLAIS"], verification: "a_verifier" },
  FR_5: { subjects: ["FR_FR", "FR_MATHS", "FR_HG", "FR_SVT", "FR_PC", "FR_TECHNO", "FR_EMC", "FR_ANGLAIS"], verification: "a_verifier" },
  FR_4: { subjects: ["FR_FR", "FR_MATHS", "FR_HG", "FR_SVT", "FR_PC", "FR_TECHNO", "FR_EMC", "FR_ANGLAIS"], verification: "a_verifier" },
  FR_3: { subjects: ["FR_FR", "FR_MATHS", "FR_HG", "FR_SVT", "FR_PC", "FR_TECHNO", "FR_EMC", "FR_ANGLAIS"], verification: "a_verifier" },
  FR_2NDE: { subjects: ["FR_FR", "FR_MATHS", "FR_HG", "FR_SVT", "FR_PC", "FR_EMC", "FR_ANGLAIS"], verification: "a_verifier" },
  FR_1RE: { subjects: ["FR_FR", "FR_HG", "FR_EMC", "FR_ENS_SCI", "FR_ANGLAIS"], verification: "a_verifier" },
  FR_TERM: { subjects: ["FR_PHILO", "FR_HG", "FR_EMC", "FR_ENS_SCI", "FR_ANGLAIS"], verification: "a_verifier" },
};

function unique(list) {
  return [...new Set(list.filter(Boolean))];
}

/**
 * Matières réellement suivies par un élève, d'après son profil.
 * @param {{school_system?:string, level?:string, track?:string, specialties?:string[], options?:string[]}} profile
 */
export function subjectsForProfile(profile = {}) {
  const grade = resolveGrade(profile.level);
  const system = profile.school_system === "american" || gradeSystem(grade?.code) === "US" ? "US" : "FR";

  const specialties = unique((profile.specialties || []).map(resolveSubject)).filter((c) => SUBJECT_BY_CODE[c]?.system === system);
  const options = unique((profile.options || []).map(resolveSubject)).filter((c) => SUBJECT_BY_CODE[c]?.system === system);

  if (system === "US") {
    // Aucune conformité nationale : on expose les cours suivis et les AP
    // déclarés, sans prétendre à un programme officiel unique.
    const core = SUBJECTS.filter((s) => s.system === "US" && s.category === "matiere_us").map((s) => s.code);
    return {
      system,
      grade_code: grade?.code || null,
      common: core,
      specialties,
      options,
      languages: [],
      subjects: unique([...core, ...specialties, ...options]),
      quizScope: unique([...core, ...specialties, ...options]),
      verification: "a_verifier",
      note: "Référentiel américain local : établissement, État et cours suivis non renseignés.",
    };
  }

  const commonConfig = COMMON_BY_GRADE[grade?.code] || { subjects: [], verification: "a_verifier" };
  const common = commonConfig.subjects;
  // Les langues vivantes ne sont pas déductibles du niveau : on les expose
  // comme périmètre consultable, jamais comme matière imposée.
  const languages = SUBJECTS.filter((s) => s.system === "FR" && s.category === "langue").map((s) => s.code);
  const subjects = unique([...common, ...specialties, ...options]);
  // Une spécialité choisie ne remplace jamais une autre : elle s'ajoute.
  return {
    system,
    grade_code: grade?.code || null,
    common,
    specialties,
    options,
    languages,
    subjects,
    quizScope: unique([...subjects, ...languages]),
    verification: commonConfig.verification,
    note: null,
  };
}

/** Matières hors parcours, pour une exploration volontaire (jamais imposées). */
export function exploreSubjects(profile = {}) {
  const followed = new Set(subjectsForProfile(profile).subjects);
  const system = subjectsForProfile(profile).system;
  return SUBJECTS.filter((s) => s.system === system && !followed.has(s.code) && s.category !== "epreuve");
}

/** Une matière est-elle réellement suivie ? (utilisé pour filtrer les activités) */
export function isSubjectFollowed(profile, subjectCode) {
  return subjectsForProfile(profile).subjects.includes(subjectCode);
}