// Source unique pour tout ce qui dépend du système scolaire (français ou américain).
// Importé par l'onboarding et toute logique qui dépend du système de l'élève.

export const SCHOOL_SYSTEMS = ["french", "american"];

export const APP_NAME_BY_SYSTEM = {
  french: "Prête-moi ton cerveau",
  american: "Lend Me Your Brain",
};

export const LEVELS_BY_SYSTEM = {
  french: ["6ème", "5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"],
  american: ["Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"],
};

// Correspondance 6ème↔Grade 6, 5ème↔Grade 7, etc.
export const LEVEL_EQUIVALENCE = {
  "6ème": "Grade 6",
  "5ème": "Grade 7",
  "4ème": "Grade 8",
  "3ème": "Grade 9",
  "2nde": "Grade 10",
  "1ère": "Grade 11",
  "Terminale": "Grade 12",
  "Grade 6": "6ème",
  "Grade 7": "5ème",
  "Grade 8": "4ème",
  "Grade 9": "3ème",
  "Grade 10": "2nde",
  "Grade 11": "1ère",
  "Grade 12": "Terminale",
};

export function toFrenchLevel(level) {
  if (!level) return level;
  if (LEVELS_BY_SYSTEM.french.includes(level)) return level;
  return LEVEL_EQUIVALENCE[level] || level;
}

export function toAmericanLevel(level) {
  if (!level) return level;
  if (LEVELS_BY_SYSTEM.american.includes(level)) return level;
  return LEVEL_EQUIVALENCE[level] || level;
}

// Niveaux des jeux (clés courtes utilisées par les cartes de campagne).
export const GAME_LEVEL_BY_FRENCH = {
  "6ème": "6e",
  "5ème": "5e",
  "4ème": "4e",
  "3ème": "3e",
  "2nde": "2nde",
  "1ère": "1re",
  "Terminale": "Ter",
};

export function toGameLevel(level) {
  return GAME_LEVEL_BY_FRENCH[toFrenchLevel(level)] || null;
}

export const SUBJECTS_BY_SYSTEM = {
  french: ["Maths", "Physique-Chimie", "SVT", "Histoire-Géo", "Français", "Anglais", "Philosophie", "SES", "NSI", "Espagnol"],
  american: ["Math", "Physics", "Chemistry", "Biology", "US History", "World History", "English Literature", "Spanish", "French", "Computer Science", "Economics", "Psychology", "Government"],
};

export const EXAMS_BY_SYSTEM = {
  french: ["Brevet (DNB)", "Baccalauréat", "Bac Français (1ère)", "Épreuves anticipées", "Concours grandes écoles", "TOEFL/IELTS"],
  american: ["SAT", "ACT", "PSAT", "AP Exams", "Final Exams", "State Tests", "TOEFL/IELTS"],
};

export const GRADING_BY_SYSTEM = {
  french: {
    currentPlaceholder: "ex : 13/20",
    targetPlaceholder: "ex : 16/20",
  },
  american: {
    currentPlaceholder: "e.g. 3.2 GPA",
    targetPlaceholder: "e.g. 3.8 GPA",
  },
};