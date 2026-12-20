// Shared subject color utilities for planner components.
// Used by SmartCalendarView and TaskList to ensure dynamic color syncing
// with the "Couleurs des matières" picker.

export const SUBJECT_EMOJIS = {
  "Mathématiques": "📐", "Mathématiques (spécialité)": "📐", "Maths expertes": "📐", "Maths complémentaires": "📐",
  "Physique-Chimie": "⚗️", "Physique-Chimie (spécialité)": "⚗️", "SI (spécialité)": "⚙️",
  "SVT": "🌿", "SVT (spécialité)": "🌿",
  "Histoire-Géographie": "🌍", "HGGSP (spécialité)": "🌍",
  "Français": "📖", "Philosophie": "🧠", "HLP (spécialité)": "📜",
  "Anglais": "🇬🇧", "LLCER (spécialité)": "🌐",
  "Espagnol": "🇪🇸", "Allemand": "🇩🇪", "Arabe": "🇲🇦",
  "Latin": "🏛️", "Grec": "🏛️", "Langue et culture de l'Antiquité": "🏛️",
  "SES": "📊", "SES (spécialité)": "📊",
  "SNT": "💻", "NSI (spécialité)": "💻", "Technologie": "💻", "Sciences et technologie": "🔬",
  "Enseignement scientifique": "🔭", "Découverte professionnelle": "🔧",
  "EMC": "⚖️", "EPS": "⚽",
  "Arts plastiques": "🎨", "Éducation musicale": "🎵", "Arts": "🎨",
  "default": "📚",
};

export const DEFAULT_HEX = {
  "Mathématiques": "#3B82F6", "Mathématiques (spécialité)": "#2563EB", "Maths expertes": "#1D4ED8", "Maths complémentaires": "#60A5FA",
  "Physique-Chimie": "#8B5CF6", "Physique-Chimie (spécialité)": "#7C3AED", "SI (spécialité)": "#6D28D9",
  "SVT": "#10B981", "SVT (spécialité)": "#059669",
  "Histoire-Géographie": "#F59E0B", "HGGSP (spécialité)": "#D97706",
  "Français": "#EC4899", "Philosophie": "#D946EF", "HLP (spécialité)": "#A21CAF",
  "Anglais": "#0EA5E9", "LLCER (spécialité)": "#0284C7",
  "Espagnol": "#EF4444", "Allemand": "#FBBF24", "Arabe": "#16A34A",
  "Latin": "#A78BFA", "Grec": "#8B5CF6", "Langue et culture de l'Antiquité": "#A78BFA",
  "SES": "#14B8A6", "SES (spécialité)": "#0D9488",
  "SNT": "#6366F1", "NSI (spécialité)": "#4F46E5", "Technologie": "#6366F1", "Sciences et technologie": "#0891B2",
  "Enseignement scientifique": "#0D9488", "Découverte professionnelle": "#CA8A04",
  "EMC": "#F43F5E", "EPS": "#22C55E",
  "Arts plastiques": "#F472B6", "Éducation musicale": "#A855F7", "Arts": "#F472B6",
  "default": "#6366F1",
};

export const SUBJECT_SHORT = {
  "Mathématiques": "Maths",
  "Histoire-Géographie": "Hist-Géo",
  "Physique-Chimie": "Phys-Chim",
  "Sciences Économiques et Sociales": "SES",
  "Philosophie": "Philo",
  "Sciences de la Vie et de la Terre": "SVT",
};

export function shortenSubject(subject) {
  return SUBJECT_SHORT[subject] || subject;
}

export function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function getColorStyles(subject, customColors = {}) {
  const hex = customColors[subject] || DEFAULT_HEX[subject] || DEFAULT_HEX.default;
  return {
    bg: hexToRgba(hex, 0.12),
    border: hex,
    text: hex,
    dot: hex,
    emoji: SUBJECT_EMOJIS[subject] || SUBJECT_EMOJIS.default,
    hex,
  };
}

// Normalise une chaîne matière (supprime accents, ponctuation, passe en minuscules).
function normalizeSubject(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Mots-clés -> matière canonique (pour matcher les libellés OCR abrégés).
const SUBJECT_KEYWORDS = [
  { keys: ["math"], subject: "Mathématiques" },
  { keys: ["phys", "chim"], subject: "Physique-Chimie" },
  { keys: ["svt", "vie et la terre", "sciences de la vie"], subject: "SVT" },
  { keys: ["hist", "geo", "géo", "hggsp"], subject: "Histoire-Géographie" },
  { keys: ["francais", "français", "fr"], subject: "Français" },
  { keys: ["philo", "hlp"], subject: "Philosophie" },
  { keys: ["anglais", "lva", "lv1", "llcer"], subject: "Anglais" },
  { keys: ["espagnol", "esp", "lves"], subject: "Espagnol" },
  { keys: ["allemand", "all", "lval"], subject: "Allemand" },
  { keys: ["arabe"], subject: "Arabe" },
  { keys: ["latin", "grec", "antiquite"], subject: "Latin" },
  { keys: ["ses", "econom", "sciences econom"], subject: "SES" },
  { keys: ["snt", "numerique"], subject: "SNT" },
  { keys: ["nsi"], subject: "NSI (spécialité)" },
  { keys: ["techno"], subject: "Technologie" },
  { keys: ["enseign", "enseigne", "enseignement scient", "enseign scie", "sciences"], subject: "Enseignement scientifique" },
  { keys: ["emc", "moral", "civique"], subject: "EMC" },
  { keys: ["eps", "sport", "educ phys", "education physique"], subject: "EPS" },
  { keys: ["art", "plastique", "musical"], subject: "Arts plastiques" },
  { keys: ["decouverte", "pro"], subject: "Découverte professionnelle" },
  { keys: ["ap", "accompagnement", "term", "terminale"], subject: "Enseignement scientifique" },
];

// Renvoie la matière canonique correspondante pour un libellé OCR quelconque.
export function matchSubject(raw) {
  const norm = normalizeSubject(raw);
  if (!norm) return null;
  // 1. Match direct sur une matière canonique normalisée.
  const canonNorm = {};
  Object.keys(DEFAULT_HEX).forEach(k => { canonNorm[normalizeSubject(k)] = k; });
  if (canonNorm[norm]) return canonNorm[norm];
  // 2. Match par mots-clés.
  for (const rule of SUBJECT_KEYWORDS) {
    if (rule.keys.some(kw => norm.includes(kw))) return rule.subject;
  }
  return null;
}

// Variante de getColorStyles qui matche aussi les libellés OCR abrégés (HISTOIRE-GEO, etc.).
export function getColorStylesFuzzy(subject, customColors = {}) {
  const matched = matchSubject(subject) || subject;
  return getColorStyles(matched, customColors);
}