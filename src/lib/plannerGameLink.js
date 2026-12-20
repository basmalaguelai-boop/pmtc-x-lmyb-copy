// Builds a deep link from a planner study session (subject + task + level) straight
// into the Gaming module — pre-selecting the subject, level, chapter and a sensible
// default game so the student lands on the exact quiz for that topic instead of the
// general Games home page.
//
// Gaming subjects: maths | physique | svt | francais | langues | histgeo
// Gaming level keys: 6e | 5e | 4e | 3e | 2nde | 1re | Ter
import { getMathsChapters, SPC_LEVELS, SVT_LEVELS } from "@/lib/campaignData";
import { getGamingSPCChapters, getGamingSVTChapters } from "@/lib/sciencesChapters";
import { getFrenchChapters } from "@/lib/frenchChapters";
import { getLanguageChapters, LANGUAGES } from "@/lib/languageChapters";
import { getHistGeoChapters } from "@/lib/historyGeoCurriculumData";
import { getChaptersForCurriculum } from "@/lib/curriculumLabs";

const COLLEGE = ["6e", "5e", "4e", "3e"];

const LEVEL_MAP = {
  "6ème": "6e", "5ème": "5e", "4ème": "4e", "3ème": "3e",
  "2nde": "2nde", "1ère": "1re", "Terminale": "Ter",
};

// Ordered: first match wins (specialties like "Mathématiques (spécialité)" still hit maths).
const SUBJECT_RULES = [
  { re: /math/i, subject: "maths", game: "speed" },
  { re: /physique|chimie|\bspc\b/i, subject: "physique", game: "campaign" },
  { re: /\bsvt\b|sciences de la vie|biolog/i, subject: "svt", game: "campaign" },
  { re: /fran/i, subject: "francais", game: "vocab" },
  { re: /histoire|géo|geo|\bemc\b|citoyen/i, subject: "histgeo", game: "match" },
  { re: /anglais|espagnol|allemand|arabe|langue|lv[12]/i, subject: "langues", game: "vocab" },
];

function norm(s) {
  return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

// Best-effort chapter match by task title against the chapter list for that subject.
function matchChapter(chapters, task) {
  if (!chapters.length || !task) return null;
  const t = norm(task);
  let best = null, bestScore = 0;
  for (const ch of chapters) {
    const title = norm(ch.title);
    let score = 0;
    if (!title) continue;
    if (title === t) score = 10;
    else if (title.includes(t) || t.includes(title)) score = 6;
    else {
      const tw = t.split(/\s+/).filter(w => w.length > 3);
      const cw = title.split(/\s+/).filter(w => w.length > 3);
      score = tw.filter(w => cw.some(c => c.includes(w) || w.includes(c))).length;
    }
    if (score > bestScore) { bestScore = score; best = ch; }
  }
  return bestScore > 0 ? best : null;
}

// Mirrors GamingPage.getChapters so the chapter ids in the deep link match exactly
// what GamingPage resolves on mount (collège gaming chapters vs lycée curriculum).
function chaptersFor(entry, level, subjectLabel, subSubject) {
  const toIdTitle = (arr) => arr.map(c => ({ id: c.id, title: c.title }));
  switch (entry.subject) {
    case "maths": return getMathsChapters(level).map(c => ({ id: c.id, title: c.title }));
    case "physique": {
      const sub = subSubject || "physique";
      if (COLLEGE.includes(level)) {
        const chs = getGamingSPCChapters(level, sub);
        if (chs.length) return toIdTitle(chs);
      }
      const cur = getChaptersForCurriculum("physique", sub, level);
      if (cur.length) return cur.map(l => ({ id: l.chapitre_numero, title: l.chapitre_titre }));
      return SPC_LEVELS.filter(l => !sub || l.category === sub).map(l => ({ id: l.id, title: l.name }));
    }
    case "svt": {
      if (COLLEGE.includes(level)) {
        const chs = getGamingSVTChapters(level);
        if (chs.length) return toIdTitle(chs);
      }
      const cur = getChaptersForCurriculum("svt", null, level);
      if (cur.length) return cur.map(l => ({ id: l.chapitre_numero, title: l.chapitre_titre }));
      return SVT_LEVELS.map(l => ({ id: l.id, title: l.name }));
    }
    case "francais": return getFrenchChapters(level).map(c => ({ id: c.id, title: c.title }));
    case "histgeo": return getHistGeoChapters(level).map(c => ({ id: c.id, title: c.title }));
    case "langues": {
      const lang = LANGUAGES.find(l => new RegExp(norm(l.label), "i").test(norm(subjectLabel)) || l.id === norm(subjectLabel));
      return getLanguageChapters(lang?.id || "english", level).map(c => ({ id: c.id, title: c.title }));
    }
    default: return [];
  }
}

// Returns a `/gaming?...` URL pre-selecting subject + level (+ chapter + game).
// Falls back to `/gaming` if the subject isn't recognized.
export function buildGameLink(sessionSubject, sessionTask, plannerLevel) {
  const entry = SUBJECT_RULES.find(r => r.re.test(sessionSubject || ""));
  if (!entry) return "/gaming";
  const level = LEVEL_MAP[plannerLevel] || "3e";
  const params = new URLSearchParams();
  params.set("subject", entry.subject);
  params.set("level", level);
  params.set("game", entry.game);
  if (entry.subject === "physique") params.set("subSubject", "physique");
  if (entry.subject === "langues") {
    const lang = LANGUAGES.find(l => new RegExp(norm(l.label), "i").test(norm(sessionSubject)) || l.id === norm(sessionSubject));
    params.set("language", lang?.id || "english");
  }
  const subSubject = entry.subject === "physique" ? "physique" : null;
  const chapters = chaptersFor(entry, level, sessionSubject || "", subSubject);
  const match = matchChapter(chapters, sessionTask);
  if (match) params.set("chapter", match.id);
  return `/gaming?${params.toString()}`;
}