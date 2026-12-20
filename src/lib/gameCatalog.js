// Référentiel commun « Jeu et Quiz » : matières, niveaux, chapitres et
// activités. Extrait de GamingPage pour être partagé par le hub, la recherche
// et les prochaines parties, sans dupliquer la logique pédagogique.
import { getHistGeoChapters } from "@/lib/historyGeoCurriculumData";
import { SPC_LEVELS, SVT_LEVELS, getMathsChapters } from "@/lib/campaignData";
import { getChaptersForCurriculum } from "@/lib/curriculumLabs";
import { getGamingSPCChapters, getGamingSVTChapters } from "@/lib/sciencesChapters";
import { getFrenchChapters } from "@/lib/frenchChapters";
import { LANGUAGES, getLanguageChapters } from "@/lib/languageChapters";
import {
  activitiesForChapter,
  chapterCode,
  deriveCapabilities,
  resolveGrade,
  subjectCodeFromGameKey,
} from "@/lib/curriculum/registry";
import { attachRegistry } from "@/lib/curriculum/liveRegistry";
import { labAvailableForLevel } from "@/lib/labClassification";

export const LEVELS = [
  { value: "6e", label: "6ème" },
  { value: "5e", label: "5ème" },
  { value: "4e", label: "4ème" },
  { value: "3e", label: "3ème" },
  { value: "2nde", label: "2nde" },
  { value: "1re", label: "1ère" },
  { value: "Ter", label: "Terminale" },
];

export const SUBJECT_INFO = {
  maths: { label: "Mathématiques", emoji: "🔢", color: "#A685E2" },
  physique: { label: "Physique-Chimie", emoji: "⚗️", color: "#9575E8" },
  svt: { label: "SVT", emoji: "🧬", color: "#B39DDB" },
  histgeo: { label: "Histoire-Géo", emoji: "📜", color: "#A685E2" },
  francais: { label: "Français", emoji: "📖", color: "#F9A8D4" },
  langues: { label: "Langues", emoji: "🌐", color: "#90CAF9" },
};

export const SUBJECT_ORDER = ["maths", "physique", "svt", "histgeo", "francais", "langues"];

// À quelle section du hub appartient chaque mode de jeu existant.
export const GAME_SECTION = {
  campaign: "aventures",
  lab3d: "laboratoires",
  annales: "examens",
  speed: "arcade",
  vocab: "arcade",
  fillblanks: "arcade",
  match: "arcade",
  history: "arcade",
  geo: "arcade",
  arguments: "arcade",
};

const SUBJECT_ALIASES = {
  mathématiques: "maths",
  mathematiques: "maths",
  maths: "maths",
  "physique-chimie": "physique",
  physique: "physique",
  chimie: "physique",
  svt: "svt",
  "sciences de la vie et de la terre": "svt",
  "histoire-géo": "histgeo",
  "histoire-géographie": "histgeo",
  "histoire-geo": "histgeo",
  histgeo: "histgeo",
  français: "francais",
  francais: "francais",
  "langues vivantes": "langues",
  langues: "langues",
  anglais: "langues",
  espagnol: "langues",
  allemand: "langues",
};

export function subjectKeyFromLabel(label) {
  if (!label) return null;
  return SUBJECT_ALIASES[String(label).trim().toLowerCase()] || null;
}

export function contrastText(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const f = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const l = 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  return l > 0.5 ? "#2A1F45" : "#ffffff";
}

function rawChapters(subject, language, subSubject, level) {
  switch (subject) {
    case "maths":
      return getMathsChapters(level);
    case "physique":
    case "spc": {
      if (["6e", "5e", "4e", "3e"].includes(level)) {
        const chs = getGamingSPCChapters(level, subSubject);
        if (chs.length > 0)
          return chs.map((l) => ({
            id: l.id,
            title: l.title,
            emoji: l.emoji,
            topics: l.topics,
            labo_component_id: l.labo_component_id,
          }));
      }
      const curChapters = getChaptersForCurriculum("physique", subSubject, level);
      if (curChapters.length > 0)
        return curChapters.map((l) => ({
          id: l.chapitre_numero,
          title: l.chapitre_titre,
          emoji: l.domaine === "CHIMIE" ? "🧪" : "⚡",
          topics: [l.sequence],
          theme: l.theme,
          labo_component_id: l.labo_component_id,
        }));
      return SPC_LEVELS.filter((l) => !subSubject || l.category === subSubject).map((l) => ({
        id: l.id,
        title: l.name,
        emoji: l.emoji,
        topics: l.topics,
      }));
    }
    case "svt": {
      if (["6e", "5e", "4e", "3e"].includes(level)) {
        const chs = getGamingSVTChapters(level);
        if (chs.length > 0)
          return chs.map((l) => ({
            id: l.id,
            title: l.title,
            emoji: l.emoji,
            topics: l.topics,
            labo_component_id: l.labo_component_id,
          }));
      }
      const curChapters = getChaptersForCurriculum("svt", null, level);
      if (curChapters.length > 0)
        return curChapters.map((l) => ({
          id: l.chapitre_numero,
          title: l.chapitre_titre,
          emoji: "🧬",
          topics: [l.sequence],
          theme: l.theme,
          labo_component_id: l.labo_component_id,
        }));
      return SVT_LEVELS.map((l) => ({ id: l.id, title: l.name, emoji: l.emoji, topics: l.topics }));
    }
    case "francais":
      return getFrenchChapters(level);
    case "langues":
      return getLanguageChapters(language, level);
    case "histgeo":
      return getHistGeoChapters(level);
    default:
      return [];
  }
}

// Chapitres enrichis : code stable du référentiel + capacités réelles.
// Le hub ne manipule plus d'identifiants numériques réutilisés entre matières.
export function getChapters(subject, language, subSubject, level) {
  const grade = resolveGrade(level);
  const subjectCode = subjectCodeFromGameKey(subject) || null;
  const list = rawChapters(subject, language, subSubject, level).map((ch) => {
    // Un laboratoire non rattaché à la classe consultée n'est pas proposé.
    const labOk = !ch.labo_component_id || labAvailableForLevel(ch.labo_component_id, level);
    const capabilities = deriveCapabilities(subjectCode, ch);
    return {
      ...ch,
      subject_code: subjectCode,
      grade_code: grade?.code || null,
      code: chapterCode(subjectCode, grade?.code, ch.id ?? ch.title),
      capabilities: labOk ? capabilities : { ...capabilities, lab: false },
      lab_unclassified: !labOk,
    };
  });
  // Le référentiel persisté fait foi : notions, compétences, statut et
  // chapitres sans contenu proviennent de la base, pas du code.
  return attachRegistry(list, subjectCode, grade?.code || null);
}

// Compatibilité explicite : une activité n'apparaît que si le chapitre en
// possède réellement la capacité (définitions, dates vérifiées, labo…).
export function getGamesForChapter(subject, chapter, level) {
  const subjectCode = subjectCodeFromGameKey(subject) || null;
  // Chapitre du référentiel encore sans contenu : aucune activité à lancer.
  if (chapter?.registryOnly) return [];
  return activitiesForChapter({ subjectCode, chapter: chapter || {}, level }).map((a) => ({
    id: a.id,
    title: a.title,
    subtitle: a.subtitle,
    emoji: a.emoji,
    color: a.color,
  }));
}

// Lien vers le moteur d'activité existant (/gaming), qui conserve sa logique.
export function activityHref({ subject, level, chapter, game, subSubject, language }) {
  const sp = new URLSearchParams();
  if (subject) sp.set("subject", subject);
  if (level) sp.set("level", level);
  if (subSubject) sp.set("subSubject", subSubject);
  if (language) sp.set("language", language);
  if (chapter) {
    sp.set("chapter", String(chapter.id));
    if (chapter.title) sp.set("chapterTitle", chapter.title);
  }
  if (game) sp.set("game", game);
  return `/gaming?${sp.toString()}`;
}

const RECENT_KEY = "pmtc_jeuquiz_recent";

export function rememberActivity(entry) {
  try {
    const prev = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    const next = [{ ...entry, at: new Date().toISOString() }, ...prev.filter((p) => p.href !== entry.href)].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* stockage local indisponible : on ignore */
  }
}

export function readRecentActivities() {
  try {
    const rows = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export function languageLabel(id) {
  return LANGUAGES.find((l) => l.id === id)?.label || null;
}