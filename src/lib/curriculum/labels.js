// Libellés lisibles des codes canoniques du référentiel.
export const SUBJECT_LABEL = {
  FR_MATHS: "Mathématiques",
  FR_MATHS_EXPERTES: "Maths expertes",
  FR_MATHS_COMPL: "Maths complémentaires",
  FR_PC: "Physique-Chimie",
  FR_SVT: "SVT",
  FR_HG: "Histoire-Géo",
  FR_FR: "Français",
  FR_PHILO: "Philosophie",
  FR_ENS_SCI: "Enseignement scientifique",
  FR_EMC: "EMC",
  FR_ANGLAIS: "Anglais",
  FR_ESPAGNOL: "Espagnol",
  FR_ALLEMAND: "Allemand",
  FR_ARABE: "Arabe",
  FR_NSI: "NSI",
  FR_SES: "SES",
  FR_TECHNO: "Technologie",
  FR_LATIN: "Latin",
  FR_GREC: "Grec",
  FR_GRAND_ORAL: "Grand Oral",
  US_MATH: "Mathématiques (US)",
  US_SCIENCE: "Science (US)",
  US_ENGLISH: "English (US)",
  US_SPANISH: "Spanish (US)",
  US_FRENCH: "French (US)",
  US_SOCIAL_STUDIES: "Social Studies (US)",
  US_COMPUTER_SCIENCE: "Computer Science (US)",
};

export const GRADE_LABEL = {
  FR_6: "6e",
  FR_5: "5e",
  FR_4: "4e",
  FR_3: "3e",
  FR_2NDE: "2nde",
  FR_1RE: "1ère",
  FR_TERM: "Terminale",
  US_GRADE_6: "Grade 6",
  US_GRADE_7: "Grade 7",
  US_GRADE_8: "Grade 8",
  US_GRADE_9: "Grade 9",
  US_GRADE_10: "Grade 10",
  US_GRADE_11: "Grade 11",
  US_GRADE_12: "Grade 12",
};

export const PUBLICATION_STATUS = [
  { value: "brouillon", label: "Brouillon pédagogique" },
  { value: "source_identifiee", label: "Source officielle identifiée" },
  { value: "en_verification", label: "Programme en cours de vérification" },
  { value: "verifie", label: "Programme vérifié" },
  { value: "valide_admin", label: "Validé par un administrateur" },
  { value: "publie", label: "Publié" },
  { value: "archive", label: "Archivé" },
];

export const publicationLabel = (value) => PUBLICATION_STATUS.find((s) => s.value === value)?.label || "Brouillon pédagogique";

// Un chapitre n'est « officiel » que s'il a été vérifié puis validé/publié.
export const isOfficiallyValidated = (value) => ["verifie", "valide_admin", "publie"].includes(value);