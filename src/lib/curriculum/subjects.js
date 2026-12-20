// Référentiel canonique des matières. Chaque matière possède un code stable,
// indépendant du libellé affiché et du libellé historique stocké en base.
// Les libellés historiques sont conservés dans legacy_keys (migration).
import { normalizeKey } from "./grades";

const S = (code, system, label, category, extra = {}) => ({
  code,
  system,
  label,
  category,
  roles: [category],
  grades: [],
  legacy_keys: [],
  game_key: null,
  verification_status: "a_verifier",
  ...extra,
});

const COLLEGE = ["FR_6", "FR_5", "FR_4", "FR_3"];
const LYCEE = ["FR_2NDE", "FR_1RE", "FR_TERM"];

export const SUBJECTS = [
  // ── Système français ───────────────────────────────────────────────────
  S("FR_MATHS", "FR", "Mathématiques", "tronc_commun", {
    roles: ["tronc_commun", "specialite"],
    grades: [...COLLEGE, ...LYCEE],
    game_key: "maths",
    legacy_keys: ["Mathématiques", "Mathematiques", "Maths", "Math"],
  }),
  S("FR_MATHS_EXPERTES", "FR", "Maths expertes", "option", {
    grades: ["FR_TERM"],
    game_key: "maths",
    legacy_keys: ["Maths Expertes", "Maths expertes"],
    notes: "Matière indépendante : ne doit jamais apparaître dans un quiz de spécialité maths standard.",
  }),
  S("FR_MATHS_COMPL", "FR", "Maths complémentaires", "option", {
    grades: ["FR_TERM"],
    game_key: "maths",
    legacy_keys: ["Maths Complémentaires", "Maths complementaires"],
    notes: "Matière indépendante de la spécialité maths.",
  }),
  S("FR_PC", "FR", "Physique-Chimie", "tronc_commun", {
    roles: ["tronc_commun", "specialite"],
    grades: [...COLLEGE, ...LYCEE],
    game_key: "physique",
    legacy_keys: ["Physique-Chimie", "Physique Chimie", "Physique", "Chimie", "SPC"],
  }),
  S("FR_SVT", "FR", "SVT", "tronc_commun", {
    roles: ["tronc_commun", "specialite"],
    grades: [...COLLEGE, ...LYCEE],
    game_key: "svt",
    legacy_keys: ["SVT", "Sciences de la vie et de la Terre"],
  }),
  S("FR_ENS_SCI", "FR", "Enseignement scientifique", "tronc_commun", {
    grades: ["FR_1RE", "FR_TERM"],
    legacy_keys: ["Enseignement Scientifique", "Enseignement scientifique"],
    notes: "Référentiel distinct de la spécialité SVT et de la spécialité Physique-Chimie.",
  }),
  S("FR_FR", "FR", "Français", "tronc_commun", {
    grades: ["FR_6", "FR_5", "FR_4", "FR_3", "FR_2NDE", "FR_1RE"],
    game_key: "francais",
    legacy_keys: ["Français", "Francais", "French"],
    notes: "Non enseigné comme discipline obligatoire en Terminale générale.",
  }),
  S("FR_PHILO", "FR", "Philosophie", "tronc_commun", {
    grades: ["FR_TERM"],
    legacy_keys: ["Philosophie", "Philo"],
  }),
  S("FR_HG", "FR", "Histoire-Géographie", "tronc_commun", {
    roles: ["tronc_commun", "specialite"],
    grades: [...COLLEGE, ...LYCEE],
    game_key: "histgeo",
    legacy_keys: ["Histoire-Géographie", "Histoire-Geographie", "Histoire-Géo", "Histoire", "Géographie", "Geographie", "Histoire Géo"],
  }),
  S("FR_EMC", "FR", "EMC", "tronc_commun", {
    grades: [...COLLEGE, ...LYCEE],
    legacy_keys: ["EMC", "Enseignement moral et civique"],
  }),
  S("FR_SES", "FR", "SES", "specialite", {
    grades: ["FR_1RE", "FR_TERM"],
    legacy_keys: ["SES", "Sciences économiques et sociales"],
  }),
  S("FR_NSI", "FR", "NSI", "specialite", {
    grades: ["FR_1RE", "FR_TERM"],
    legacy_keys: ["NSI", "Python", "Informatique", "Computer Science"],
    notes: "Les quiz « Python » de collège relèvent de la technologie : reclassement à faire.",
  }),
  S("FR_TECHNO", "FR", "Technologie", "tronc_commun", {
    grades: COLLEGE,
    legacy_keys: ["Technologie", "Techno"],
  }),
  S("FR_LATIN", "FR", "Latin", "option", {
    grades: ["FR_5", "FR_4", "FR_3", "FR_2NDE", "FR_1RE", "FR_TERM"],
    legacy_keys: ["Latin"],
  }),
  S("FR_GREC", "FR", "Grec", "option", {
    grades: ["FR_3", "FR_2NDE", "FR_1RE", "FR_TERM"],
    legacy_keys: ["Grec"],
  }),
  S("FR_ANGLAIS", "FR", "Anglais", "langue", {
    grades: [...COLLEGE, ...LYCEE],
    language: "en",
    game_key: "langues",
    legacy_keys: ["Anglais", "English", "LVA Anglais", "LVB Anglais"],
  }),
  S("FR_ESPAGNOL", "FR", "Espagnol", "langue", {
    grades: [...COLLEGE, ...LYCEE],
    language: "es",
    game_key: "langues",
    legacy_keys: ["Espagnol", "Spanish"],
  }),
  S("FR_ALLEMAND", "FR", "Allemand", "langue", {
    grades: [...COLLEGE, ...LYCEE],
    language: "de",
    game_key: "langues",
    legacy_keys: ["Allemand"],
  }),
  S("FR_ARABE", "FR", "Arabe", "langue", {
    grades: [...COLLEGE, ...LYCEE],
    language: "ar",
    rtl: true,
    game_key: "langues",
    legacy_keys: ["Arabe"],
  }),
  S("FR_GRAND_ORAL", "FR", "Grand Oral", "epreuve", {
    grades: ["FR_TERM"],
    legacy_keys: ["Grand Oral"],
    notes: "Épreuve de préparation : espace dédié, sans programme de connaissances autonome.",
  }),

  // ── Système américain (référentiel local : aucune conformité nationale) ──
  S("US_MATH", "US", "Math", "matiere_us", { legacy_keys: ["Math", "Mathematics"] }),
  S("US_ENGLISH", "US", "English", "matiere_us", { legacy_keys: ["English", "ELA"] }),
  S("US_SCIENCE", "US", "Science", "matiere_us", { legacy_keys: ["Science", "Sciences"] }),
  S("US_SOCIAL_STUDIES", "US", "Social Studies", "matiere_us", { legacy_keys: ["Social Studies"] }),
  S("US_COMPUTER_SCIENCE", "US", "Computer Science", "matiere_us", { legacy_keys: ["Computer Science"] }),
  S("US_SPANISH", "US", "Spanish", "matiere_us", { language: "es", legacy_keys: ["Spanish"] }),
  S("US_FRENCH", "US", "French", "matiere_us", { language: "fr", legacy_keys: ["French"] }),
  S("AP_CALCULUS", "US", "AP Calculus", "option", { legacy_keys: ["AP Calculus", "AP Calculus AB", "AP Calculus BC"] }),
  S("AP_STATISTICS", "US", "AP Statistics", "option", { legacy_keys: ["AP Statistics"] }),
  S("AP_BIOLOGY", "US", "AP Biology", "option", { legacy_keys: ["AP Biology"] }),
  S("AP_CHEMISTRY", "US", "AP Chemistry", "option", { legacy_keys: ["AP Chemistry"] }),
  S("AP_PHYSICS_1", "US", "AP Physics 1", "option", { legacy_keys: ["AP Physics 1", "AP Physics"] }),
  S("AP_ENV_SCIENCE", "US", "AP Environmental Science", "option", { legacy_keys: ["AP Environmental Science"] }),
  S("AP_ENGLISH_LANG", "US", "AP English Language", "option", { legacy_keys: ["AP English Language"] }),
  S("AP_ENGLISH_LIT", "US", "AP English Literature", "option", { legacy_keys: ["AP English Literature"] }),
  S("AP_US_HISTORY", "US", "AP US History", "option", { legacy_keys: ["AP US History"] }),
  S("AP_WORLD_HISTORY", "US", "AP World History", "option", { legacy_keys: ["AP World History"] }),
  S("AP_HUMAN_GEOGRAPHY", "US", "AP Human Geography", "option", { legacy_keys: ["AP Human Geography"] }),
  S("AP_US_GOV", "US", "AP US Government", "option", { legacy_keys: ["AP US Government"] }),
  S("AP_MICRO", "US", "AP Microeconomics", "option", { legacy_keys: ["AP Microeconomics"] }),
  S("AP_MACRO", "US", "AP Macroeconomics", "option", { legacy_keys: ["AP Macroeconomics"] }),
  S("AP_PSYCHOLOGY", "US", "AP Psychology", "option", { legacy_keys: ["AP Psychology"] }),
  S("AP_CSP", "US", "AP Computer Science Principles", "option", { legacy_keys: ["AP Computer Science Principles", "AP CSP"] }),
  S("AP_CSA", "US", "AP Computer Science A", "option", { legacy_keys: ["AP Computer Science A", "AP CSA"] }),
];

export const SUBJECT_BY_CODE = SUBJECTS.reduce((acc, s) => ({ ...acc, [s.code]: s }), {});

const SUBJECT_ALIASES = SUBJECTS.reduce((acc, s) => {
  acc[normalizeKey(s.label)] = s.code;
  acc[normalizeKey(s.code)] = s.code;
  s.legacy_keys.forEach((k) => {
    const key = normalizeKey(k);
    if (!acc[key]) acc[key] = s.code;
  });
  return acc;
}, {});

/** Résout un libellé historique vers un code canonique de matière. */
export function resolveSubject(value) {
  const key = normalizeKey(value);
  if (!key) return null;
  return SUBJECT_ALIASES[key] || null;
}

export function subjectLabel(code) {
  return SUBJECT_BY_CODE[code]?.label || null;
}

export function subjectByGameKey(gameKey) {
  return SUBJECTS.filter((s) => s.game_key === gameKey);
}

export function subjectCodeFromGameKey(gameKey) {
  return subjectByGameKey(gameKey)[0]?.code || null;
}

export function subjectsOf(system) {
  return SUBJECTS.filter((s) => s.system === system);
}

export function isLanguageSubject(code) {
  return SUBJECT_BY_CODE[code]?.category === "langue";
}

export function isRtl(code) {
  return Boolean(SUBJECT_BY_CODE[code]?.rtl);
}

/** Matières réellement distinctes : Maths expertes et Maths complémentaires
 *  ne sont jamais fusionnées avec la spécialité mathématiques. */
export const MATHS_FAMILY = ["FR_MATHS", "FR_MATHS_EXPERTES", "FR_MATHS_COMPL", "US_MATH"];