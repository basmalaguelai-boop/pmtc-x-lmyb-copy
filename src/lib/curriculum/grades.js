// Référentiel canonique des niveaux scolaires — source de vérité PMTC.
// Un identifiant canonique est indépendant de la langue d'affichage et ne
// dépend pas du libellé saisi par l'élève ou par l'établissement.
// Les anciennes notations sont conservées dans LEGACY_ALIASES (migration).

export const SYSTEMS = {
  FR: { code: "FR", label: "Système français", defaultLanguage: "fr" },
  US: { code: "US", label: "Système américain (référentiel local à valider)", defaultLanguage: "en" },
};

export const GRADES = [
  { code: "FR_6", system: "FR", cycle: "cycle_3", label_fr: "6e", label_alt: "6ème", order: 1 },
  { code: "FR_5", system: "FR", cycle: "cycle_4", label_fr: "5e", label_alt: "5ème", order: 2 },
  { code: "FR_4", system: "FR", cycle: "cycle_4", label_fr: "4e", label_alt: "4ème", order: 3 },
  { code: "FR_3", system: "FR", cycle: "cycle_4", label_fr: "3e", label_alt: "3ème", order: 4 },
  { code: "FR_2NDE", system: "FR", cycle: "lycee", label_fr: "2nde", label_alt: "Seconde", order: 5 },
  { code: "FR_1RE", system: "FR", cycle: "lycee", label_fr: "1re", label_alt: "1ère", order: 6 },
  { code: "FR_TERM", system: "FR", cycle: "lycee", label_fr: "Terminale", label_alt: "Term.", order: 7 },
  { code: "US_GRADE_6", system: "US", cycle: "middle_school", label_fr: "Grade 6", label_alt: "6th grade", order: 1 },
  { code: "US_GRADE_7", system: "US", cycle: "middle_school", label_fr: "Grade 7", label_alt: "7th grade", order: 2 },
  { code: "US_GRADE_8", system: "US", cycle: "middle_school", label_fr: "Grade 8", label_alt: "8th grade", order: 3 },
  { code: "US_GRADE_9", system: "US", cycle: "high_school", label_fr: "Grade 9", label_alt: "9th grade", order: 4 },
  { code: "US_GRADE_10", system: "US", cycle: "high_school", label_fr: "Grade 10", label_alt: "10th grade", order: 5 },
  { code: "US_GRADE_11", system: "US", cycle: "high_school", label_fr: "Grade 11", label_alt: "11th grade", order: 6 },
  { code: "US_GRADE_12", system: "US", cycle: "high_school", label_fr: "Grade 12", label_alt: "12th grade", order: 7 },
];

export const GRADE_BY_CODE = GRADES.reduce((acc, g) => ({ ...acc, [g.code]: g }), {});

export function normalizeKey(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Table de correspondance anciennes notations → identifiant canonique.
// « College » n'est pas un niveau : c'est un cycle (voir resolveGrade).
const ALIASES = {
  "6e": "FR_6", "6eme": "FR_6", sixieme: "FR_6", "6": "FR_6",
  "5e": "FR_5", "5eme": "FR_5", cinquieme: "FR_5", "5": "FR_5",
  "4e": "FR_4", "4eme": "FR_4", quatrieme: "FR_4", "4": "FR_4",
  "3e": "FR_3", "3eme": "FR_3", troisieme: "FR_3", "3": "FR_3",
  "2nde": "FR_2NDE", "2de": "FR_2NDE", seconde: "FR_2NDE", "2nd": "FR_2NDE",
  "1re": "FR_1RE", "1ere": "FR_1RE", premiere: "FR_1RE",
  "1ere spe": "FR_1RE", "1erespe": "FR_1RE", "1ere specialite": "FR_1RE",
  "1re spe": "FR_1RE",
  ter: "FR_TERM", term: "FR_TERM", terminale: "FR_TERM", tle: "FR_TERM",
  "term spe": "FR_TERM", termspe: "FR_TERM", "terminale spe": "FR_TERM",
  "terminale specialite": "FR_TERM",
  "grade 6": "US_GRADE_6", "6th grade": "US_GRADE_6", "grade6": "US_GRADE_6",
  "grade 7": "US_GRADE_7", "7th grade": "US_GRADE_7", "grade7": "US_GRADE_7",
  "grade 8": "US_GRADE_8", "8th grade": "US_GRADE_8", "grade8": "US_GRADE_8",
  "grade 9": "US_GRADE_9", "9th grade": "US_GRADE_9", "grade9": "US_GRADE_9",
  "grade 10": "US_GRADE_10", "10th grade": "US_GRADE_10",
  "grade 11": "US_GRADE_11", "11th grade": "US_GRADE_11",
  "grade 12": "US_GRADE_12", "12th grade": "US_GRADE_12",
};

// Anciennes valeurs de parcours qui étaient confondues avec un niveau.
const TRACK_HINTS = { "1ere spe": "specialite", "1erespe": "specialite", "term spe": "specialite", termspe: "specialite" };

/**
 * Résout n'importe quelle notation historique vers un niveau canonique.
 * Retourne null si la valeur désigne un cycle (« College ») ou est inconnue.
 * @returns {{code:string, system:string, cycle:string, trackHint:string|null, raw:string}|null}
 */
export function resolveGrade(value) {
  const key = normalizeKey(value);
  if (!key) return null;
  const code = ALIASES[key];
  if (!code) return null;
  const grade = GRADE_BY_CODE[code];
  return { ...grade, trackHint: TRACK_HINTS[key] || null, raw: value };
}

/** « College » désigne un cycle, pas un niveau : on ne l'assimile jamais à une classe. */
export function resolveCycle(value) {
  const key = normalizeKey(value);
  if (["college", "college 6 5 4 3", "cycle 3", "cycle 4"].includes(key)) return "college";
  const grade = resolveGrade(value);
  if (!grade) return null;
  if (grade.cycle === "cycle_3" || grade.cycle === "cycle_4") return "college";
  if (grade.cycle === "lycee") return "lycee";
  return grade.cycle;
}

export function gradeLabel(code, lang = "fr") {
  const g = GRADE_BY_CODE[code];
  if (!g) return null;
  return lang === "fr" ? g.label_fr : g.label_alt;
}

export function gradeSystem(code) {
  return GRADE_BY_CODE[code]?.system || null;
}

export function gradeCycle(code) {
  return GRADE_BY_CODE[code]?.cycle || null;
}

export function gradesOf(system) {
  return GRADES.filter((g) => g.system === system).sort((a, b) => a.order - b.order);
}

export function isUsGrade(code) {
  return gradeSystem(code) === "US";
}

/** Deux niveaux ne sont comparables que dans le même système scolaire. */
export function sameGrade(a, b) {
  const ga = resolveGrade(a)?.code;
  const gb = resolveGrade(b)?.code;
  return Boolean(ga && gb && ga === gb);
}