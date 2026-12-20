// Moteur de révision : base de chapitres de l'élève + répétition espacée
// pilotée par le retour d'expérience après chaque session.

import { addDaysStr, todayStr } from "./plannerCalendar";

export const MASTERY_LEVELS = ["non_vu", "fragile", "en_cours", "solide", "maitrise"];

export const MASTERY_META = {
  non_vu: { label: "Non vu", badge: "bg-slate-100 text-slate-600 border-slate-200", dot: "#94a3b8", weight: 0 },
  fragile: { label: "Fragile", badge: "bg-rose-100 text-rose-700 border-rose-200", dot: "#f43f5e", weight: 1 },
  en_cours: { label: "En cours", badge: "bg-amber-100 text-amber-700 border-amber-200", dot: "#f59e0b", weight: 2 },
  solide: { label: "Solide", badge: "bg-sky-100 text-sky-700 border-sky-200", dot: "#0ea5e9", weight: 3 },
  maitrise: { label: "Maîtrisé", badge: "bg-emerald-100 text-emerald-700 border-emerald-200", dot: "#10b981", weight: 4 },
};

export const FEEDBACK_OPTIONS = [
  { id: "maitrise", label: "Maîtrisé", emoji: "✅", className: "bg-emerald-50 border-emerald-300 text-emerald-700" },
  { id: "a_consolider", label: "À consolider", emoji: "🟡", className: "bg-amber-50 border-amber-300 text-amber-700" },
  { id: "difficile", label: "Difficile", emoji: "😕", className: "bg-orange-50 border-orange-300 text-orange-700" },
  { id: "pas_compris", label: "Pas compris", emoji: "❌", className: "bg-rose-50 border-rose-300 text-rose-700" },
];

export function masteryMeta(level) {
  return MASTERY_META[level] || MASTERY_META.non_vu;
}

export function chapterKey(subject, name) {
  return `${String(subject || "").trim().toLowerCase()}::${String(name || "").trim().toLowerCase()}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Intervalle de révision (en jours) selon le niveau atteint.
function intervalFor(level) {
  switch (level) {
    case "maitrise": return 21;
    case "solide": return 14;
    case "en_cours": return 7;
    case "fragile": return 2;
    default: return 1;
  }
}

/**
 * Met à jour un chapitre après le retour de l'élève.
 * Retourne les champs à enregistrer sur l'entité Chapter.
 */
export function feedbackToChapterUpdate(chapter, feedbackId, dateStr = todayStr()) {
  const current = MASTERY_LEVELS.indexOf(chapter?.mastery_level || "non_vu");
  const idx = current < 0 ? 0 : current;
  let nextIdx = idx;
  let nextDate = addDaysStr(dateStr, 7);
  let difficulties = chapter?.difficulties || "";

  if (feedbackId === "maitrise") {
    nextIdx = Math.min(MASTERY_LEVELS.length - 1, idx + 1);
  } else if (feedbackId === "a_consolider") {
    nextIdx = idx;
    nextDate = addDaysStr(dateStr, 4);
  } else if (feedbackId === "difficile") {
    nextIdx = Math.max(1, idx - 1);
    nextDate = addDaysStr(dateStr, 2);
    difficulties = [difficulties, `Session difficile le ${dateStr}`].filter(Boolean).join(" · ");
  } else if (feedbackId === "pas_compris") {
    nextIdx = 1;
    nextDate = addDaysStr(dateStr, 1);
    difficulties = [difficulties, `Non compris le ${dateStr}`].filter(Boolean).join(" · ");
  }

  const level = MASTERY_LEVELS[nextIdx];
  if (feedbackId === "maitrise" || feedbackId === "a_consolider") {
    nextDate = addDaysStr(dateStr, intervalFor(level));
  }

  return {
    mastery_level: level,
    last_revision: dateStr,
    next_revision: nextDate,
    difficulties: difficulties.slice(-500),
  };
}

// Convertit la liste des chapitres en lignes compactes pour le prompt de l'IA.
export function chaptersForPrompt(chapters = []) {
  return (chapters || []).map((c) => ({
    matiere: c.subject,
    chapitre: c.name,
    niveau_maitrise: masteryMeta(c.mastery_level).label,
    derniere_revision: c.last_revision || null,
    revision_recommandee: c.next_revision || null,
    difficulte: c.difficulties || null,
    note_evaluation: c.assessment_result ?? null,
  }));
}