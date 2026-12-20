// Moteur de créneaux : calcule les disponibilités réelles d'une journée
// (école, trajets, engagements, vacances) et valide/place chaque session.
// Toute session générée par l'IA passe par ce moteur avant d'être enregistrée :
// aucun chevauchement, aucun cours, aucune nuit, aucune surcharge.

import {
  DAY_NAMES,
  parseHM,
  fmtHM,
  fromDateStr,
  addDaysStr,
  daysBetween,
  holidayFor,
  sessionDuration,
  toDateStr,
} from "./plannerCalendar";

export const BREAK_MIN = 10;

export function getWeekType(weekReference, dateStr) {
  if (!weekReference?.date || !weekReference?.type) return null;
  const diffWeeks = Math.floor((daysBetween(weekReference.date, dateStr) ?? 0) / 7);
  if (weekReference.type === "A") return diffWeeks % 2 === 0 ? "A" : "B";
  return diffWeeks % 2 === 0 ? "B" : "A";
}

export function schoolSlotsForDate(dateStr, timetable, weekReference) {
  if (!timetable) return [];
  const weekType = getWeekType(weekReference, dateStr);
  const week = weekType === "B" ? timetable.weekB : timetable.weekA;
  if (!week) return [];
  const dayName = DAY_NAMES[fromDateStr(dateStr).getDay()];
  const day = week.find((d) => d.day === dayName);
  return (day?.slots || []).filter((s) => parseHM(s.start) != null && parseHM(s.end) != null);
}

export function blockedSlotsForDate(dateStr, blockedSlots = [], commitments = []) {
  const d = fromDateStr(dateStr);
  const dayName = DAY_NAMES[d.getDay()];
  const mondayIdx = (d.getDay() + 6) % 7;
  const out = [];
  (blockedSlots || []).forEach((b) => {
    const sameDay = b.dayIdx != null ? b.dayIdx === mondayIdx : b.day && dayName.startsWith(String(b.day).slice(0, 3));
    if (sameDay) out.push({ from: parseHM(b.from), to: parseHM(b.to), label: b.label || b.type || "Indisponible", kind: "blocked" });
  });
  (commitments || []).forEach((c) => {
    const onDate = c.date
      ? c.date === dateStr
      : c.dayIdx != null
      ? c.dayIdx === mondayIdx
      : c.day
      ? dayName.startsWith(String(c.day).slice(0, 3))
      : false;
    if (onDate) out.push({ from: parseHM(c.from), to: parseHM(c.to), label: c.label || "Engagement", kind: "commitment" });
  });
  return out.filter((b) => b.from != null && b.to != null && b.to > b.from);
}

function subtractWindows(windows, from, to) {
  if (from == null || to == null || to <= from) return windows;
  const out = [];
  windows.forEach(([a, b]) => {
    if (to <= a || from >= b) { out.push([a, b]); return; }
    if (from > a) out.push([a, Math.min(from, b)]);
    if (to < b) out.push([Math.max(to, a), b]);
  });
  return out;
}

function intersectWindows(windows, from, to) {
  return windows
    .map(([a, b]) => [Math.max(a, from), Math.min(b, to)])
    .filter(([a, b]) => b > a);
}

// Fenêtres réellement disponibles pour réviser un jour donné.
export function dayWindows(dateStr, cfg = {}) {
  const {
    constraints = {},
    timetable = null,
    weekReference = null,
    blockedSlots = [],
    commitments = [],
    holidays = [],
    preferredHours = null,
  } = cfg || {};

  const holiday = !!holidayFor(dateStr, holidays);
  const publicHoliday = (cfg?.publicHolidays || []).some((h) => h?.date === dateStr);
  const wake = parseHM(constraints.wakeTime) ?? 7 * 60;
  const sleep = parseHM(constraints.sleepTime) ?? 22 * 60 + 30;
  const studyEnd = parseHM(constraints.studyEndTime) ?? Math.min(sleep, 22 * 60);
  const endLimit = Math.max(wake + 60, Math.min(sleep, studyEnd));

  const d = fromDateStr(dateStr);
  const dow = d.getDay();
  const isWeekend = dow === 0 || dow === 6;
  const isOff = isWeekend || publicHoliday;
  let windows = [];

  if (holiday) {
    // Vacances : matinées et après-midis, emploi du temps suspendu.
    windows = [
      [Math.max(wake, 9 * 60), Math.min(endLimit, 12 * 60 + 30)],
      [Math.max(wake, 14 * 60), Math.min(endLimit, 17 * 60 + 30)],
    ].filter(([a, b]) => b > a);
  } else {
    const school = isOff ? [] : schoolSlotsForDate(dateStr, timetable, weekReference);
    if (school.length) {
      const last = Math.max(...school.map((s) => parseHM(s.end) ?? 0));
      const first = Math.min(...school.map((s) => parseHM(s.start) ?? 24 * 60));
      const ret = parseHM((constraints.eveningReturns || {})[DAY_NAMES[dow]]);
      const start = Math.max(wake, Math.max(last, ret ?? last) + 30);
      if (start < endLimit) windows.push([start, endLimit]);
      // Créneau du matin avant le premier cours (si lever assez tôt).
      if (first - wake >= 60) windows.push([wake, first - 20]);
    } else {
      // Jour sans cours : après-midi/soir en semaine, journée le week-end et les fériés.
      const startDefault = isOff ? 9 * 60 : 17 * 60;
      windows.push([Math.max(wake, startDefault), endLimit]);
    }
    school.forEach((s) => {
      windows = subtractWindows(windows, parseHM(s.start), parseHM(s.end));
    });
  }

  const ps = parseHM(preferredHours?.start);
  const pe = parseHM(preferredHours?.end);
  if (ps != null && pe != null && pe > ps) windows = intersectWindows(windows, ps, pe);

  blockedSlotsForDate(dateStr, blockedSlots, commitments).forEach((b) => {
    windows = subtractWindows(windows, b.from, b.to);
  });

  return windows
    .map(([a, b]) => [Math.round(a / 5) * 5, Math.round(b / 5) * 5])
    .filter(([a, b]) => b - a >= 25)
    .sort((x, y) => x[0] - y[0]);
}

export function maxStudyMinutes(dateStr, cfg = {}) {
  const base = Math.max(45, Math.round((parseFloat(cfg?.constraints?.maxStudyPerDay) || 2.5) * 60));
  const holiday = !!holidayFor(dateStr, cfg?.holidays || []);
  const dow = fromDateStr(dateStr).getDay();
  let value = base;
  if (holiday) value = Math.min(270, base + 90);
  else if (dow === 0) value = Math.min(base, 120);
  else if (dow === 6) value = Math.min(300, base + 60);
  return Math.max(45, Math.round(value / 15) * 15);
}

export function sessionsCap(dateStr, cfg = {}) {
  const holiday = !!holidayFor(dateStr, cfg?.holidays || []);
  const dow = fromDateStr(dateStr).getDay();
  if (holiday) return 4;
  if (dow === 0 || dow === 6) return 4;
  return 3;
}

// Vérifie un placement manuel (glisser-déposer, redimensionnement, édition d'heure).
export function validatePlacement(dateStr, startMin, dur, others = [], cfg = {}) {
  const reasons = [];
  if (startMin == null) return ["Heure invalide."];
  const windows = dayWindows(dateStr, cfg);
  const end = startMin + dur;
  if (!windows.some(([a, b]) => startMin >= a && end <= b)) {
    reasons.push("Ce créneau sort de tes disponibilités (cours, engagements ou horaires de repos).");
  }
  if ((others || []).some((o) => startMin < o.start + o.dur + BREAK_MIN && end + BREAK_MIN > o.start)) {
    reasons.push("Ce créneau chevauche une autre session.");
  }
  const used = (others || []).reduce((acc, o) => acc + o.dur, 0);
  if (used + dur > maxStudyMinutes(dateStr, cfg)) {
    reasons.push("La charge quotidienne maximale serait dépassée.");
  }
  return reasons;
}

function uid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `s_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Place toutes les sessions dans les créneaux réels.
 * opts: { today, horizonEnd, taskDueMap, seedDays }
 * Retourne { days, conflicts } — les jours ne contiennent que des sessions valides.
 */
export function scheduleSessions(rawDays, cfg = {}, opts = {}) {
  const today = opts.today || toDateStr(new Date());
  const horizonEnd = opts.horizonEnd || addDaysStr(today, 20);
  const taskDueMap = opts.taskDueMap || {};
  const seedDays = opts.seedDays || [];

  const windowsCache = {};
  const placedByDate = {};
  const usedByDate = {};
  const existingByDate = {};

  const getWindows = (dateStr) => (windowsCache[dateStr] ||= dayWindows(dateStr, cfg));

  seedDays.forEach((d) => {
    existingByDate[d.date] = [...(d.sessions || [])];
    (d.sessions || []).forEach((s) => {
      const start = parseHM(s.time);
      const dur = sessionDuration(s);
      if (start == null) return;
      (placedByDate[d.date] ||= []).push({ start, dur });
      usedByDate[d.date] = (usedByDate[d.date] || 0) + dur;
    });
  });

  function tryPlace(dateStr, dur, desiredStart, dueDate) {
    if (dateStr < today) return null;
    if (dueDate && dateStr > dueDate) return null;
    const windows = getWindows(dateStr);
    if (!windows.length) return null;
    const placed = placedByDate[dateStr] || (placedByDate[dateStr] = []);
    const used = usedByDate[dateStr] || 0;
    if (used + dur > maxStudyMinutes(dateStr, cfg)) return null;
    if (placed.length >= sessionsCap(dateStr, cfg)) return null;

    const anchor = desiredStart ?? windows[0][0];
    const starts = [];
    if (desiredStart != null) starts.push(desiredStart);
    windows.forEach(([a]) => starts.push(a));
    placed.forEach((p) => starts.push(p.start + p.dur + BREAK_MIN));
    starts.sort((a, b) => Math.abs(a - anchor) - Math.abs(b - anchor));

    for (const raw of starts) {
      const start = Math.ceil(raw / 5) * 5;
      const end = start + dur;
      if (!windows.some(([a, b]) => start >= a && end <= b)) continue;
      const clash = placed.some((p) => start < p.start + p.dur + BREAK_MIN && end + BREAK_MIN > p.start);
      if (clash) continue;
      placed.push({ start, dur });
      usedByDate[dateStr] = used + dur;
      return start;
    }
    return null;
  }

  const incoming = [];
  (rawDays || []).forEach((day) => {
    (day.sessions || []).forEach((s) => incoming.push({ ...s, desiredDate: day.date }));
  });
  incoming.sort(
    (a, b) =>
      String(a.desiredDate || "").localeCompare(String(b.desiredDate || "")) ||
      (parseHM(a.time) ?? 0) - (parseHM(b.time) ?? 0)
  );

  const out = [];
  const conflicts = [];

  incoming.forEach((s) => {
    const dur = Math.min(90, Math.max(15, Math.round((Number(s.duration_minutes) || sessionDuration(s)) / 5) * 5));
    const due = s.due_date || taskDueMap[s.task] || null;
    let date = s.desiredDate && s.desiredDate >= today ? s.desiredDate : today;
    let start = tryPlace(date, dur, parseHM(s.time), due);
    let guard = 0;
    while (start == null && guard < 30) {
      guard++;
      date = addDaysStr(date, 1);
      if (date > horizonEnd) break;
      start = tryPlace(date, dur, null, due);
    }
    if (start == null) {
      conflicts.push({
        task: s.task,
        subject: s.subject,
        reason: due
          ? `Aucun créneau libre avant l'échéance du ${due}.`
          : "Aucun créneau libre dans les jours à venir.",
      });
      return;
    }
    out.push({
      ...s,
      id: s.id || uid(),
      date,
      time: fmtHM(start),
      duration_minutes: dur,
      duration: `${dur} min`,
    });
  });

  const byDate = {};
  Object.keys(existingByDate).forEach((k) => (byDate[k] = [...existingByDate[k]]));
  out.forEach((s) => {
    const { date, desiredDate, ...rest } = s;
    (byDate[date] ||= []).push(rest);
  });

  const days = Object.keys(byDate)
    .sort()
    .map((date) => ({
      date,
      day_name: DAY_NAMES[fromDateStr(date).getDay()],
      sessions: byDate[date].sort((a, b) => String(a.time).localeCompare(String(b.time))),
    }))
    .filter((d) => d.sessions.length > 0);

  return { days, conflicts };
}

/**
 * "J'ai du retard" — reprend toutes les sessions non terminées des jours passés
 * et les replace dans les créneaux libres à venir, sans dépasser les échéances.
 */
export function redistributeMissed(plan, cfg = {}, opts = {}) {
  const today = opts.today || toDateStr(new Date());
  const horizonEnd = opts.horizonEnd || addDaysStr(today, 20);
  const days = (plan?.days || []).map((d) => ({ ...d, sessions: [...(d.sessions || [])] }));
  const missed = [];

  days.forEach((d) => {
    if (d.date < today) {
      d.sessions = d.sessions.filter((s) => {
        if (s.completed || s.locked) return true;
        missed.push(s);
        return false;
      });
    }
  });

  if (!missed.length) return { days: plan?.days || [], moved: 0, conflicts: [] };

  const seeded = days.filter((d) => d.sessions.length > 0);
  const res = scheduleSessions([{ date: today, sessions: missed }], cfg, {
    ...opts,
    today,
    horizonEnd,
    seedDays: seeded,
  });
  return { days: res.days, moved: missed.length, conflicts: res.conflicts };
}

/**
 * "Je suis fatigué(e)" — allège une journée : garde une seule session courte,
 * décale le reste sur les jours suivants.
 */
export function lightenDay(plan, dateStr, cfg = {}, opts = {}) {
  const today = opts.today || toDateStr(new Date());
  const horizonEnd = opts.horizonEnd || addDaysStr(today, 20);
  const days = (plan?.days || []).map((d) => ({ ...d, sessions: [...(d.sessions || [])] }));
  const moved = [];
  let kept = 0;

  days.forEach((d) => {
    if (d.date !== dateStr) return;
    const open = d.sessions.filter((s) => !s.completed && !s.locked);
    if (!open.length) return;
    const lightest = [...open].sort((a, b) => sessionDuration(a) - sessionDuration(b))[0];
    d.sessions = d.sessions.map((s) =>
      s.id === lightest.id
        ? { ...s, duration_minutes: 25, duration: "25 min", task: s.task }
        : s
    );
    kept = 1;
    open.forEach((s) => {
      if (s.id === lightest.id) return;
      moved.push(s);
    });
    if (moved.length) {
      d.sessions = d.sessions.filter((s) => !moved.some((m) => m.id === s.id));
    }
  });

  if (!moved.length) return { days: plan?.days || [], moved: 0, kept, conflicts: [] };

  const res = scheduleSessions([{ date: addDaysStr(dateStr, 1), sessions: moved }], cfg, {
    ...opts,
    today,
    horizonEnd,
    seedDays: days.filter((d) => d.sessions.length > 0),
  });
  return { days: res.days, moved: moved.length, kept, conflicts: res.conflicts };
}