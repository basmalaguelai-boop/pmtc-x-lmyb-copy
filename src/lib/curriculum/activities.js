// Compatibilité explicite entre activités et chapitres.
// Principe : une activité n'est proposée que si le chapitre possède
// réellement la capacité dont elle a besoin. L'appartenance à une matière
// ne suffit jamais.
import { MATHS_FAMILY } from "./subjects";

export const ACTIVITY_CATALOG = {
  campaign: { section: "aventures", title: "Campagne IA", subtitle: "Parcours long pas-à-pas", emoji: "🗺️", color: "#A685E2", requires: ["chapter_context"] },
  lab3d: { section: "laboratoires", title: "Labo Interactif", subtitle: "Tutoriel IA pas-à-pas", emoji: "🔬", color: "#9575E8", requires: ["lab"] },
  annales: { section: "examens", title: "Annales", subtitle: "Sujets d'examen", emoji: "📄", color: "#90CAF9", requires: ["exam_subject"] },
  speed: { section: "arcade", title: "Speed Math", subtitle: "Calcul chronométré", emoji: "⚡", color: "#90CAF9", requires: ["mental_calc"], subjects: MATHS_FAMILY },
  vocab: { section: "arcade", title: "Duel du Vocabulaire", subtitle: "Traductions interactives", emoji: "🌐", color: "#90CAF9", requires: ["vocabulary"] },
  fillblanks: { section: "arcade", title: "Texte à trous", subtitle: "Vocabulaire & grammaire", emoji: "✏️", color: "#C4B5FD", requires: ["vocabulary"] },
  match: { section: "arcade", title: "Match Définitions", subtitle: "Relie les mots", emoji: "🔗", color: "#A685E2", requires: ["definitions"] },
  history: { section: "arcade", title: "Frise Chronologique", subtitle: "Repères vérifiés", emoji: "📜", color: "#FFE169", requires: ["verified_dates"] },
  geo: { section: "arcade", title: "Cartographie", subtitle: "Carte muette à compléter", emoji: "🗺️", color: "#9575E8", requires: ["geo_scope"] },
  arguments: { section: "arcade", title: "Arguments & Citations", subtitle: "Clés de débat", emoji: "💬", color: "#FFE169", requires: ["arguments"] },
};

// Un chapitre de niveau « analyse » ou « algèbre » n'a pas de calcul mental.
const NO_MENTAL_CALC = [
  "integr", "primitive", "suite", "limite", "derive", "derivation", "exponentielle",
  "logarithme", "complexe", "matrice", "matriciel", "probabilit", "recurrence",
  "differentielle", "convexite", "trigonometr", "combinatoire", "denombrement",
  "espace", "vecteur", "graphe", "arithmetique", "congruence", "pgcd",
];

function titleHasNoMentalCalc(chapter) {
  const t = String(chapter?.title || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return NO_MENTAL_CALC.some((k) => t.includes(k));
}

/**
 * Capacités réelles d'un chapitre. Aucune n'est supposée par défaut :
 * tout ce qui n'est pas prouvé par la donnée reste faux.
 */
export function deriveCapabilities(subjectCode, chapter = {}) {
  const caps = chapter.capabilities || {};
  const isMaths = MATHS_FAMILY.includes(subjectCode);
  return {
    chapter_context: caps.chapter_context !== false,
    lab: Boolean(caps.lab || chapter.labo_component_id),
    exam_subject: Boolean(caps.exam_subject || chapter.exam_subject),
    mental_calc: caps.mental_calc !== undefined ? Boolean(caps.mental_calc) : isMaths && !titleHasNoMentalCalc(chapter),
    vocabulary: caps.vocabulary !== undefined ? Boolean(caps.vocabulary) : Array.isArray(chapter.topics) && chapter.topics.length > 0,
    definitions: Boolean(caps.definitions || (Array.isArray(chapter.definitions) && chapter.definitions.length > 0)),
    verified_dates: Boolean(caps.verified_dates || (Array.isArray(chapter.events) && chapter.events.length > 0)),
    geo_scope: Boolean(caps.geo_scope || chapter.scope === "geo" || chapter.type === "geo"),
    arguments: Boolean(caps.arguments || (Array.isArray(chapter.arguments) && chapter.arguments.length > 0)),
  };
}

/**
 * Activités réellement compatibles avec un chapitre.
 * @param {{subjectCode:string, chapter:object, level?:string, language?:string}} ctx
 * @returns {Array<{id:string,title:string,subtitle:string,emoji:string,color:string,section:string}>}
 */
export function activitiesForChapter({ subjectCode, chapter, language } = {}) {
  // Les capacités déclarées par le référentiel (base) priment sur la déduction.
  const declared = chapter?.registry?.capabilities;
  const caps = declared && Object.keys(declared).length ? declared : deriveCapabilities(subjectCode, chapter);
  const explicit = Array.isArray(chapter?.activity_keys) ? chapter.activity_keys : null;

  return Object.entries(ACTIVITY_CATALOG)
    .filter(([id, def]) => {
      if (def.subjects && !def.subjects.includes(subjectCode)) return false;
      if (explicit && explicit.length && !explicit.includes(id)) return false;
      // Une langue ne propose des exercices que dans sa propre langue.
      if ((id === "vocab" || id === "fillblanks") && language) {
        const chapLang = chapter?.language || null;
        if (chapLang && chapLang !== language) return false;
      }
      return def.requires.every((cap) => caps[cap] === true);
    })
    .map(([id, def]) => ({ id, ...def }));
}

export function activitySection(id) {
  return ACTIVITY_CATALOG[id]?.section || null;
}