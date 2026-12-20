// Moteur déterministe du planning : disponibilités réelles de l'élève,
// validation des séances, découpage pédagogique et répartition du travail.
// L'IA décrit une intention ; tout le calcul (créneaux, conflits, durées,
// échéances, charge quotidienne) est fait ici, jamais par le modèle.

import {
  DAY_MS,
  DAY_NAMES,
  addDays,
  durationMinutes,
  flattenSessions,
  fmtTime,
  isoDate,
  parseDate,
  parseTime,
} from './plannerCore.ts';

export const MIN_SESSION_MINUTES = 20;
export const DEFAULT_BREAK_MINUTES = 10;
export const MAX_SESSION_MINUTES = 90;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// ── Contraintes déclarées ────────────────────────────────────────────────
export function wakeMinutes(config) {
  return parseTime(config?.constraints?.wakeTime) ?? 7 * 60;
}

export function sleepMinutes(config) {
  return parseTime(config?.constraints?.sleepTime) ?? 22 * 60;
}

// Heure limite de travail : contrainte explicite, sinon 30 min avant le coucher.
export function cutoffMinutes(config) {
  const explicit = parseTime(config?.constraints?.studyEndTime);
  const sleep = sleepMinutes(config);
  if (explicit != null) return Math.min(explicit, sleep);
  return Math.max(wakeMinutes(config) + 60, sleep - 30);
}

export function maxDailyMinutes(config) {
  const h = parseFloat(String(config?.constraints?.maxStudyPerDay ?? ''));
  return Number.isFinite(h) && h > 0 ? Math.round(h * 60) : 120;
}

export function breakMinutes(config) {
  const b = parseFloat(String(config?.constraints?.breakMinutes ?? ''));
  return Number.isFinite(b) && b >= 0 ? Math.round(b) : DEFAULT_BREAK_MINUTES;
}

// Semaine A / B à partir de l'ancre enregistrée.
export function weekTypeFor(dateStr, config) {
  const d = parseDate(dateStr);
  const ref = config?.week_reference;
  if (!d || !ref?.date) return 'A';
  const refDate = parseDate(ref.date);
  if (!refDate) return 'A';
  const diffWeeks = Math.floor(Math.round((d - refDate) / DAY_MS) / 7);
  const even = ((diffWeeks % 2) + 2) % 2 === 0;
  return ref.type === 'B' ? (even ? 'B' : 'A') : (even ? 'A' : 'B');
}

// Vacances scolaires : l'emploi du temps ne s'applique pas ces jours-là.
export function isHoliday(dateStr, config) {
  const iso = String(dateStr || '').slice(0, 10);
  if (!iso) return false;
  const list = Array.isArray(config?.constraints?.holidays) ? config.constraints.holidays : [];
  return list.some((h) => {
    const from = String(h?.from || '').slice(0, 10);
    if (!from) return false;
    const to = String(h?.to || h?.from || '').slice(0, 10);
    return iso >= from && iso <= to;
  });
}

// Début réel de disponibilité : lever, fin des cours + retour à la maison.
export function dayStartMinutes(dateStr, config) {
  const d = parseDate(dateStr);
  const wake = wakeMinutes(config);
  if (!d) return wake;
  const dayName = DAY_NAMES[d.getDay()];
  const week = isHoliday(dateStr, config)
    ? null
    : weekTypeFor(dateStr, config) === 'B' ? config?.timetable?.weekB : config?.timetable?.weekA;
  const ends = [];
  (week || []).forEach((day) => {
    if (day?.day !== dayName) return;
    (day?.slots || []).forEach((s) => {
      const e = parseTime(s?.end);
      if (e != null) ends.push(e);
    });
  });
  let start = wake;
  if (ends.length) start = Math.max(start, Math.max(...ends) + 30);
  const returns = config?.constraints?.eveningReturns || {};
  const ret = parseTime(returns[dayName]) ?? parseTime(returns[String(d.getDay())]) ?? null;
  if (ret != null) start = Math.max(start, ret + 15);
  return start;
}

// Intervalles occupés par l'école et les indisponibilités déclarées.
export function busyIntervals(dateStr, config) {
  const d = parseDate(dateStr);
  if (!d) return [];
  const dayName = DAY_NAMES[d.getDay()];
  const out = [];
  const week = isHoliday(dateStr, config)
    ? null
    : weekTypeFor(dateStr, config) === 'B' ? config?.timetable?.weekB : config?.timetable?.weekA;
  (week || []).forEach((day) => {
    if (day?.day !== dayName) return;
    (day?.slots || []).forEach((s) => {
      const from = parseTime(s?.start);
      const to = parseTime(s?.end);
      if (from != null && to != null && to > from) {
        out.push({ start: from, end: to, kind: 'school', label: s?.subject || 'Cours' });
      }
    });
  });
  const mondayIdx = (d.getDay() + 6) % 7;
  (config?.blocked_slots || []).forEach((b) => {
    const sameDay = b?.dayIdx != null
      ? b.dayIdx === mondayIdx
      : b?.day && dayName.toLowerCase().startsWith(String(b.day).toLowerCase().slice(0, 3));
    if (!sameDay) return;
    const from = parseTime(b.from);
    const to = parseTime(b.to);
    if (from != null && to != null && to > from) {
      out.push({ start: from, end: to, kind: 'blocked', label: b.label || b.type || 'Indisponible' });
    }
  });
  return out.sort((a, b) => a.start - b.start);
}

// Créneaux libres d'une journée. `occupied` : [{ start, end }] en minutes
// (la fin inclut déjà la pause qui suit la séance).
export function freeSlots(dateStr, config, occupied = [], minMinutes = MIN_SESSION_MINUTES) {
  if (!parseDate(dateStr)) return [];
  const winStart = dayStartMinutes(dateStr, config);
  const winEnd = cutoffMinutes(config);
  if (winEnd - winStart < minMinutes) return [];
  const busy = [
    ...busyIntervals(dateStr, config),
    ...(occupied || []).map((o) => ({ start: o.start, end: o.end })),
  ]
    .filter((b) => b.end > winStart && b.start < winEnd)
    .sort((a, b) => a.start - b.start);
  const slots = [];
  let cursor = winStart;
  for (const b of busy) {
    if (b.start > cursor) slots.push({ start: cursor, end: Math.min(b.start, winEnd) });
    cursor = Math.max(cursor, b.end);
    if (cursor >= winEnd) break;
  }
  if (cursor < winEnd) slots.push({ start: cursor, end: winEnd });
  return slots
    .map((s) => ({ start: clamp(s.start, winStart, winEnd), end: clamp(s.end, winStart, winEnd) }))
    .filter((s) => s.end - s.start >= minMinutes);
}

function occupiedOfPlan(plan, filter) {
  const map = {};
  flattenSessions(plan).forEach((s) => {
    if (filter && !filter(s)) return;
    const start = parseTime(s.time);
    if (start == null) return;
    (map[s.date] = map[s.date] || []).push({ start, end: start + s.duration_minutes, minutes: s.duration_minutes });
  });
  return map;
}

function loadOfDay(entries) {
  return (entries || []).reduce((acc, e) => acc + (e.minutes || 0), 0);
}

// Prochain créneau libre réel pour une séance à ajouter.
export function suggestSlot({ plan, config, date, minutes = 30 }) {
  const entries = occupiedOfPlan(plan, (s) => s.date === date)[date] || [];
  const slots = freeSlots(date, config, entries, Math.max(MIN_SESSION_MINUTES, minutes));
  const fit = slots.find((s) => s.end - s.start >= minutes);
  return fit ? fmtTime(fit.start) : null;
}

// ── Validation ───────────────────────────────────────────────────────────
export function validateSession({ plan, config, date, session, ignoreIndex = null }) {
  const issues = [];
  const start = parseTime(session?.time);
  if (start == null) {
    return [{ severity: 'blocking', type: 'invalid_time', message: 'Heure manquante ou invalide.' }];
  }
  const minutes = durationMinutes(session, 30);
  const end = start + minutes;
  const cutoff = cutoffMinutes(config);
  const wake = wakeMinutes(config);

  if (end > cutoff) {
    issues.push({
      severity: 'blocking',
      type: 'late',
      message: `La séance finirait à ${fmtTime(end)}, après l'heure limite de travail (${fmtTime(cutoff)}).`,
    });
  }
  if (start < wake) {
    issues.push({ severity: 'blocking', type: 'early', message: `La séance commence avant le lever (${fmtTime(wake)}).` });
  }
  busyIntervals(date, config).forEach((b) => {
    if (start < b.end && end > b.start) {
      issues.push({
        severity: 'blocking',
        type: b.kind,
        message: b.kind === 'school'
          ? `Pendant les cours (${fmtTime(b.start)}–${fmtTime(b.end)} · ${b.label}).`
          : `Pendant un créneau indisponible (${fmtTime(b.start)}–${fmtTime(b.end)} · ${b.label}).`,
      });
    }
  });

  const others = flattenSessions(plan).filter((s) => s.date === date && s.index !== ignoreIndex);
  others.forEach((o) => {
    const os = parseTime(o.time);
    if (os == null) return;
    if (start < os + o.duration_minutes && end > os) {
      issues.push({
        severity: 'blocking',
        type: 'overlap',
        message: `Chevauche la séance « ${o.task || o.subject || 'sans titre'} » de ${o.time}.`,
      });
    }
  });

  const load = others.reduce((acc, o) => acc + o.duration_minutes, 0) + minutes;
  const cap = maxDailyMinutes(config);
  if (load > cap) {
    issues.push({
      severity: 'warning',
      type: 'over_daily',
      message: `${load} min de travail ce jour-là pour une limite de ${cap} min.`,
    });
  }
  if (minutes > MAX_SESSION_MINUTES) {
    issues.push({ severity: 'warning', type: 'too_long', message: `Séance de ${minutes} min : mieux vaut la découper.` });
  }
  return issues;
}

export function hasBlocking(issues) {
  return (issues || []).some((i) => i.severity === 'blocking');
}

export function validatePlan(plan, config) {
  const issues = [];
  const byDate = {};
  flattenSessions(plan).forEach((s) => {
    (byDate[s.date] = byDate[s.date] || []).push(s);
  });
  const cap = maxDailyMinutes(config);
  const cutoff = cutoffMinutes(config);
  Object.keys(byDate).sort().forEach((date) => {
    const list = byDate[date];
    const total = list.reduce((acc, s) => acc + s.duration_minutes, 0);
    if (total > cap) {
      issues.push({ date, severity: 'warning', type: 'over_daily', message: `${total} min planifiées pour une limite de ${cap} min.` });
    }
    const busy = busyIntervals(date, config);
    const placed = [];
    list.forEach((s) => {
      const start = parseTime(s.time);
      if (start == null) {
        issues.push({ date, index: s.index, severity: 'blocking', type: 'invalid_time', message: 'Heure manquante.' });
        return;
      }
      const end = start + s.duration_minutes;
      if (end > cutoff) {
        issues.push({
          date, index: s.index, severity: 'blocking', type: 'late',
          message: `« ${s.task || s.subject} » finit à ${fmtTime(end)}, après ${fmtTime(cutoff)}.`,
        });
      }
      busy.forEach((b) => {
        if (start < b.end && end > b.start) {
          issues.push({
            date, index: s.index, severity: 'blocking', type: b.kind,
            message: `« ${s.task || s.subject} » tombe ${b.kind === 'school' ? 'pendant les cours' : 'sur un créneau indisponible'} (${fmtTime(b.start)}–${fmtTime(b.end)}).`,
          });
        }
      });
      placed.forEach((p) => {
        if (start < p.end && end > p.start) {
          issues.push({
            date, index: s.index, severity: 'blocking', type: 'overlap',
            message: `« ${s.task || s.subject} » chevauche la séance de ${p.time}.`,
          });
        }
      });
      if (s.duration_minutes > MAX_SESSION_MINUTES) {
        issues.push({ date, index: s.index, severity: 'warning', type: 'too_long', message: `Séance de ${s.duration_minutes} min.` });
      }
      placed.push({ start, end, time: s.time });
    });
  });
  return issues;
}

// ── Découpage pédagogique ────────────────────────────────────────────────
const STEPS = {
  controle: [
    'Révision du cours',
    "Exercices d'application",
    'Exercices complexes',
    "Entraînement en conditions d'évaluation",
    'Vérification des erreurs',
  ],
  projet: ['Recherche', 'Plan et préparation', 'Production', "Entraînement à l'oral", 'Relecture'],
  revision: ['Révision du cours', 'Fiche de synthèse', 'Auto-test'],
  exercices: ['Rappel de méthode', 'Exercices', 'Correction des erreurs'],
  lecture: ['Lecture', 'Notes et synthèse'],
  devoir: ['Démarrage', 'Production', 'Relecture'],
};

const WORK_TYPES = ['revision', 'exercices', 'controle', 'projet', 'lecture', 'devoir'];

const flat = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export function remainingMinutes(task) {
  const remaining = Number(task?.remaining_minutes);
  if (Number.isFinite(remaining) && remaining >= 0) return Math.min(1200, Math.round(remaining));
  const duration = Number(task?.duration_minutes);
  if (Number.isFinite(duration) && duration > 0) return Math.min(1200, Math.round(duration));
  return 30;
}

export function detectWorkType(task) {
  const declared = WORK_TYPES.includes(task?.work_type) ? task.work_type : null;
  if (declared) return declared;
  const text = flat(`${task?.title || ''} ${task?.notes || ''}`);
  if (/(expose|oral|presentation|projet|dossier|rapport)/.test(text)) return 'projet';
  if (/(controle|devoir surveille|evaluation|examen|bac|brevet|partiel|interro)/.test(text)) return 'controle';
  if (/(lecture|lire|oeuvre|livre|roman)/.test(text)) return 'lecture';
  if (/(exercice|annale|entrainement|sujet type)/.test(text)) return 'exercices';
  if (/(reviser|revision|apprendre|memoriser|lecon|cours)/.test(text)) return 'revision';
  return 'devoir';
}

function sessionCap(task, type) {
  const difficulty = flat(task?.difficulty);
  let cap = 45;
  if (difficulty.startsWith('diff')) cap = 35;
  else if (difficulty.startsWith('fac')) cap = 55;
  if (type === 'projet') cap = 60;
  if (type === 'controle') cap = 45;
  return clamp(cap, MIN_SESSION_MINUTES, 60);
}

function phaseFor(type, index, count) {
  const steps = STEPS[type] || STEPS.devoir;
  if (count <= 1) return steps[0];
  const pos = Math.floor((index / count) * steps.length);
  return steps[clamp(pos, 0, steps.length - 1)];
}

export function buildUnits(task) {
  const total = remainingMinutes(task);
  if (total <= 0) return [];
  const type = detectWorkType(task);
  const cap = sessionCap(task, type);
  // Un gros volume (6 h de révision) doit se découper en séances courtes, pas
  // en six séances de 60 min : le nombre de séances suit la charge réelle, et
  // aucune séance ne dépasse 60 minutes, même pour une charge énorme.
  const count = clamp(Math.max(Math.ceil(total / cap), Math.ceil(total / MAX_SESSION_MINUTES)), 1, 20);
  const base = Math.floor(total / count / 5) * 5;
  const units = [];
  for (let i = 0; i < count; i += 1) {
    const minutes = i === count - 1 ? total - base * (count - 1) : base;
    units.push({ phase: phaseFor(type, i, count), minutes: Math.max(MIN_SESSION_MINUTES, minutes), type });
  }
  return units;
}

function allowedDates(task, today, startDate, horizonDays, config) {
  const due = task?.due_date ? parseDate(task.due_date) : null;
  const horizonEnd = addDays(today, horizonDays);
  let end = due || addDays(today, 14);
  // Un contrôle se révise AVANT : la veille de l'épreuve au plus tard, jamais
  // le jour de l'épreuve elle-même.
  if (due && detectWorkType(task) === 'controle') end = addDays(due, -1);
  if (end < today) end = today;
  if (end > horizonEnd) end = horizonEnd;
  const first = startDate > today ? startDate : today;
  const out = [];
  for (let d = new Date(first); d <= end; d = addDays(d, 1)) {
    const ds = isoDate(d);
    if (dayStartMinutes(ds, config) + MIN_SESSION_MINUTES <= cutoffMinutes(config)) out.push(ds);
  }
  if (!out.length) {
    const fallback = isoDate(end < today ? today : end);
    out.push(fallback);
  }
  return out;
}

function targetIndices(count, length) {
  if (length <= 1) return Array.from({ length: count }, () => 0);
  if (count <= 1) return [0];
  return Array.from({ length: count }, (_, i) => Math.round((i / (count - 1)) * (length - 1)));
}

function urgencyScore(task, today) {
  const due = task?.due_date ? parseDate(task.due_date) : null;
  const base = (due || addDays(today, 14)).getTime();
  const prio = task?.priority === 'haute' ? -2 : task?.priority === 'basse' ? 2 : 0;
  return base + prio * DAY_MS;
}

function buildDays(preserved, created) {
  const byDate = {};
  const push = (date, session) => {
    const d = parseDate(date);
    const day = (byDate[date] = byDate[date] || { date, day_name: DAY_NAMES[d ? d.getDay() : 0], sessions: [] });
    day.sessions.push(session);
  };
  preserved.forEach((s) => push(s.date, {
    time: s.time || '',
    duration: s.duration || `${s.duration_minutes} min`,
    subject: s.subject || '',
    task: s.task || '',
    objective: s.objective || '',
    method: s.method || '',
    phase: s.phase || null,
    completed: !!s.completed,
    shifted: !!s.shifted,
    ...(s.task_id ? { task_id: s.task_id } : {}),
  }));
  created.forEach((s) => push(s.date, {
    time: s.time,
    duration: `${s.minutes} min`,
    subject: s.subject || '',
    task: s.task || '',
    objective: s.objective || '',
    method: '',
    phase: s.phase || null,
    completed: false,
    task_id: s.task_id || '',
  }));
  return Object.keys(byDate).sort().map((date) => {
    const day = byDate[date];
    day.sessions.sort((a, b) => (parseTime(a.time) ?? 0) - (parseTime(b.time) ?? 0));
    return day;
  });
}

// ── Répartition du travail ───────────────────────────────────────────────
export function planWork({
  tasks,
  config,
  plan,
  today,
  fromDate = null,
  horizonDays = 21,
  onlyTaskIds = null,
  spread = null,
}) {
  const breakMin = breakMinutes(config);
  const cap = maxDailyMinutes(config);
  const startDate = parseDate(fromDate) || new Date(today);
  const pool = (tasks || []).filter((t) => !t.completed && remainingMinutes(t) > 0);
  const replaceIds = new Set(
    (onlyTaskIds && onlyTaskIds.length ? onlyTaskIds : pool.map((t) => t.id)).filter(Boolean),
  );

  const preserved = [];
  flattenSessions(plan).forEach((s) => {
    const isFuture = (parseDate(s.date)?.getTime() || 0) >= today.getTime();
    const keep = s.completed || (s.task_id ? !replaceIds.has(s.task_id) : isFuture);
    if (keep) preserved.push(s);
  });

  const occupied = {};
  preserved.forEach((s) => {
    const start = parseTime(s.time);
    if (start == null) return;
    (occupied[s.date] = occupied[s.date] || []).push({
      start,
      end: start + s.duration_minutes + breakMin,
      minutes: s.duration_minutes,
    });
  });

  // Disponibilité totale avant allocation : sert à dire honnêtement si c'est possible.
  let available = 0;
  for (let i = 0; i < horizonDays; i += 1) {
    const date = isoDate(addDays(today, i));
    const entries = occupied[date] || [];
    const free = freeSlots(date, config, entries).reduce((acc, s) => acc + (s.end - s.start), 0);
    available += Math.min(cap, Math.max(0, free));
  }

  const created = [];
  const unplaced = [];
  const perTask = {};

  const sorted = [...pool].sort((a, b) => urgencyScore(a, today) - urgencyScore(b, today));

  sorted.forEach((task) => {
    const units = buildUnits(task);
    const needed = units.reduce((acc, u) => acc + u.minutes, 0);
    let dates = allowedDates(task, today, startDate, horizonDays, config);
    if (spread) dates = dates.slice(0, clamp(Math.round(spread), 1, dates.length));
    let planned = 0;
    let nextUnit = 0;
    const perDay = {};

    // Place une unité dans un vrai créneau libre de la journée (deux séances
    // maximum pour un même devoir dans une journée).
    const placeUnit = (date, unit) => {
      if ((perDay[date] || 0) >= 2) return false;
      const entries = occupied[date] || [];
      if (loadOfDay(entries) + unit.minutes > cap) return false;
      const slots = freeSlots(date, config, entries, unit.minutes);
      const slot = slots.find((s) => s.end - s.start >= unit.minutes);
      if (!slot) return false;
      (occupied[date] = occupied[date] || []).push({
        start: slot.start,
        end: slot.start + unit.minutes + breakMin,
        minutes: unit.minutes,
      });
      perDay[date] = (perDay[date] || 0) + 1;
      created.push({
        date,
        time: fmtTime(slot.start),
        minutes: unit.minutes,
        subject: task.subject || '',
        task: task.title || '',
        task_id: task.id || '',
        phase: unit.phase,
        objective: `Étape ${nextUnit + 1}/${units.length} · ${unit.phase}`,
      });
      planned += unit.minutes;
      nextUnit += 1;
      return true;
    };

    // Répartition équilibrée et chronologique : chaque jour reçoit un bloc
    // consécutif d'unités, donc la progression pédagogique suit les dates.
    const base = Math.floor(units.length / Math.max(1, dates.length));
    const extra = units.length % Math.max(1, dates.length);
    dates.forEach((date, index) => {
      const want = base + (index < extra ? 1 : 0);
      for (let n = 0; n < want && nextUnit < units.length; n += 1) {
        if (!placeUnit(date, units[nextUnit])) break;
      }
    });
    // Ce qui n'a pas tenu sur sa journée glisse vers les jours suivants.
    while (nextUnit < units.length) {
      if (!dates.some((date) => placeUnit(date, units[nextUnit]))) break;
    }

    units.slice(nextUnit).forEach((unit) => {
      unplaced.push({
        task_id: task.id || '',
        task: task.title || '',
        subject: task.subject || '',
        due_date: task.due_date || null,
        phase: unit.phase,
        minutes: unit.minutes,
      });
    });

    perTask[task.id || task.title] = {
      id: task.id || '',
      title: task.title || '',
      subject: task.subject || '',
      due_date: task.due_date || null,
      work_type: detectWorkType(task),
      needed_minutes: needed,
      planned_minutes: planned,
      status: planned >= needed ? 'complet' : planned > 0 ? 'partiel' : 'impossible',
    };
  });

  const days = buildDays(preserved, created);
  const needed = Object.values(perTask).reduce((acc, t) => acc + t.needed_minutes, 0);
  const planned = Object.values(perTask).reduce((acc, t) => acc + t.planned_minutes, 0);
  const missing = Math.max(0, needed - planned);
  const verdict = missing === 0 ? 'realisable' : planned > 0 ? 'partiel' : 'impossible';

  return {
    days,
    created,
    unplaced,
    report: {
      verdict,
      needed_minutes: needed,
      planned_minutes: planned,
      missing_minutes: missing,
      available_minutes: available,
      tasks: Object.values(perTask),
      unplaced,
      days_load: days.map((d) => ({
        date: d.date,
        day_name: d.day_name,
        minutes: (d.sessions || []).reduce((acc, s) => acc + durationMinutes(s, 0), 0),
        sessions: (d.sessions || []).length,
      })),
    },
  };
}

// ── Alléger une journée (fatigue, imprévu) ───────────────────────────────
export function lightenDay({ plan, config, tasks, date }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const breakMin = breakMinutes(config);
  const cap = maxDailyMinutes(config);
  const taskById = {};
  (tasks || []).forEach((t) => {
    taskById[t.id] = t;
  });

  const day = (plan?.days || []).find((d) => d.date === date);
  if (!day) return { days: plan?.days || [], changes: [], kept: [], unplaced: [], moved: 0 };

  const sessions = day.sessions || [];
  const isUrgent = (s) => {
    const task = s.task_id ? taskById[s.task_id] : null;
    if (!task) return false;
    const due = task.due_date ? parseDate(task.due_date) : null;
    const daysLeft = due ? Math.round((due - today) / DAY_MS) : 99;
    return task.priority === 'haute' || daysLeft <= 2;
  };

  const kept = sessions.filter(isUrgent);
  const movable = sessions.filter((s) => !isUrgent(s));
  if (!kept.length && movable.length) kept.push(movable.shift());

  const days = (plan?.days || []).map((d) => (d.date === date ? { ...d, sessions: [...kept] } : { ...d }));
  const occupied = occupiedOfPlan({ days });
  const changes = [];
  const unplaced = [];

  movable.forEach((session) => {
    const minutes = durationMinutes(session, 30);
    let placed = null;
    for (let offset = 1; offset <= 10 && !placed; offset += 1) {
      const target = isoDate(addDays(parseDate(date), offset));
      const entries = occupied[target] || [];
      if (loadOfDay(entries) + minutes > cap) continue;
      const slots = freeSlots(target, config, entries, minutes);
      const slot = slots.find((s) => s.end - s.start >= minutes);
      if (!slot) continue;
      (occupied[target] = occupied[target] || []).push({
        start: slot.start,
        end: slot.start + minutes + breakMin,
        minutes,
      });
      const targetDay = days.find((d) => d.date === target);
      const movedSession = { ...session, time: fmtTime(slot.start), shifted: true, completed: false };
      if (targetDay) targetDay.sessions.push(movedSession);
      else {
        const d = parseDate(target);
        days.push({ date: target, day_name: DAY_NAMES[d ? d.getDay() : 0], sessions: [movedSession] });
      }
      placed = { date: target, time: movedSession.time };
      changes.push({
        action: 'move',
        from: date,
        to: target,
        from_time: session.time,
        to_time: movedSession.time,
        subject: session.subject || '',
        task: session.task || '',
        duration: `${minutes} min`,
      });
    }
    if (!placed) {
      unplaced.push({ date, time: session.time, subject: session.subject || '', task: session.task || '', minutes });
    }
  });

  const cleaned = days
    .map((d) => {
      d.sessions.sort((a, b) => (parseTime(a.time) ?? 0) - (parseTime(b.time) ?? 0));
      return d;
    })
    .filter((d) => (d.sessions || []).length > 0);

  return {
    days: cleaned,
    changes,
    moved: changes.length,
    kept: kept.map((s) => ({ time: s.time, subject: s.subject || '', task: s.task || '' })),
    unplaced,
  };
}

// ── Redistribuer le travail non terminé (jours manqués) ──────────────────
export function redistributeUncompleted({ plan, config, today }) {
  const breakMin = breakMinutes(config);
  const cap = maxDailyMinutes(config);
  const missed = [];
  const days = (plan?.days || []).map((d) => {
    const dDate = parseDate(d.date);
    if (dDate && dDate < today) {
      const remaining = [];
      (d.sessions || []).forEach((s) => {
        if (s.completed) remaining.push(s);
        else missed.push({ session: s, from: d.date });
      });
      return { ...d, sessions: remaining };
    }
    return { ...d };
  });

  const occupied = occupiedOfPlan({ days });
  const changes = [];
  const unplaced = [];

  missed.forEach(({ session, from }) => {
    const minutes = durationMinutes(session, 30);
    let placed = null;
    for (let offset = 0; offset <= 10 && !placed; offset += 1) {
      const target = isoDate(addDays(today, offset));
      const entries = occupied[target] || [];
      if (loadOfDay(entries) + minutes > cap) continue;
      const slots = freeSlots(target, config, entries, minutes);
      const slot = slots.find((s) => s.end - s.start >= minutes);
      if (!slot) continue;
      (occupied[target] = occupied[target] || []).push({
        start: slot.start,
        end: slot.start + minutes + breakMin,
        minutes,
      });
      const moved = { ...session, time: fmtTime(slot.start), shifted: true, completed: false };
      const targetDay = days.find((d) => d.date === target);
      if (targetDay) targetDay.sessions.push(moved);
      else {
        const d = parseDate(target);
        days.push({ date: target, day_name: DAY_NAMES[d ? d.getDay() : 0], sessions: [moved] });
      }
      placed = { date: target, time: moved.time };
      changes.push({
        action: 'move',
        from,
        to: target,
        from_time: session.time,
        to_time: moved.time,
        subject: session.subject || '',
        task: session.task || '',
        duration: `${minutes} min`,
      });
    }
    if (!placed) {
      unplaced.push({ from, time: session.time, subject: session.subject || '', task: session.task || '', minutes });
    }
  });

  const cleaned = days
    .map((d) => {
      d.sessions.sort((a, b) => (parseTime(a.time) ?? 0) - (parseTime(b.time) ?? 0));
      return d;
    })
    .filter((d) => (d.sessions || []).length > 0);

  return { days: cleaned, changes, moved: changes.length, unplaced };
}