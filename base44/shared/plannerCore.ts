// Règles communes du planning, partagées par les outils de l'agent et par la
// génération du planning. Un seul moteur : les mêmes règles de rétro-planning,
// de lissage de charge et de contrôle des conflits servent partout.

export const DAY_MS = 86400000;
export const DAY_NAMES = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export const clean = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export const isoDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const parseDate = (s) => {
  const [y, m, d] = String(s || '').split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
};

export const parseTime = (t) => {
  if (!t) return null;
  const [h, m] = String(t).split(':').map(Number);
  if (!Number.isFinite(h)) return null;
  return (h || 0) * 60 + (m || 0);
};

export const fmtTime = (mins) =>
  `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

export const normalizeDate = (v) => {
  const s = clean(v, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
};

export const normalizeTime = (v) => {
  const s = clean(v, 5);
  if (!/^\d{1,2}:\d{2}$/.test(s)) return null;
  const [h, m] = s.split(':').map(Number);
  if (h > 23 || m > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const durationMinutes = (session, fallback = 30) => {
  const m = String(session?.duration || '').match(/(\d+)/);
  return m ? parseInt(m[1], 10) : fallback;
};

export const addDays = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};

export function slimPlan(plan) {
  return (plan?.days || []).map((day) => ({
    date: day.date,
    day_name: day.day_name,
    sessions: (day.sessions || []).map((s, index) => ({
      index,
      time: s.time || '',
      duration: s.duration || '',
      subject: s.subject || '',
      task: s.task || '',
      objective: s.objective || '',
      method: s.method || '',
      completed: !!s.completed,
      shifted: !!s.shifted,
      phase: s.phase || null,
    })),
  }));
}

export function sortDays(days) {
  return [...(days || [])].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

// ── Fenêtre de travail d'une journée : réveil, coucher, créneaux bloqués ──
export function dayWindow(dateStr, config) {
  const d = parseDate(dateStr);
  const dow = d ? d.getDay() : 1;
  const dayName = DAY_NAMES[dow];
  const wake = parseTime(config?.constraints?.wakeTime) ?? 7 * 60;
  const sleep = parseTime(config?.constraints?.sleepTime) ?? 22 * 60;
  let schoolEnd = 0;
  ['weekA', 'weekB'].forEach((k) =>
    (config?.timetable?.[k] || []).forEach((day) => {
      if (day?.day !== dayName) return;
      (day?.slots || []).forEach((s) => {
        const end = parseTime(s.end);
        if (end != null) schoolEnd = Math.max(schoolEnd, end);
      });
    }),
  );
  const isWeekend = dow === 0 || dow === 6;
  const start = isWeekend ? wake : Math.max(wake, (schoolEnd || 17 * 60) + 30);
  const blocks = (config?.blocked_slots || [])
    .filter((b) =>
      b.dayIdx != null ? b.dayIdx === (dow + 6) % 7 : b.day && dayName.startsWith(String(b.day).slice(0, 3)),
    )
    .map((b) => ({ from: parseTime(b.from), to: parseTime(b.to) }))
    .filter((b) => b.from != null && b.to != null);
  return { start, sleep, blocks };
}

export function nextFreeTime(dateStr, config, occupied = [], duration = 30) {
  const { start, sleep, blocks } = dayWindow(dateStr, config);
  let cursor = start;
  let guard = 0;
  while (cursor + duration <= sleep && guard < 96) {
    guard += 1;
    const clashBlock = blocks.some((b) => cursor < b.to && cursor + duration > b.from);
    const clashSession = occupied.some((o) => cursor < o.end && cursor + duration > o.start);
    if (!clashBlock && !clashSession) return fmtTime(cursor);
    cursor += 30;
  }
  return fmtTime(Math.max(start, sleep - duration));
}

// ── Conflits d'une séance (créneaux bloqués, cours, horaires de veille) ──
export function checkConflicts(session, dateStr, config) {
  const warnings = [];
  const start = parseTime(session.time);
  if (start == null) return warnings;
  const dur = durationMinutes(session, 30);
  const end = start + dur;
  const d = parseDate(dateStr);
  if (!d) return warnings;
  const dayName = DAY_NAMES[d.getDay()];

  const sleep = parseTime(config?.constraints?.sleepTime) ?? 22 * 60;
  const wake = parseTime(config?.constraints?.wakeTime) ?? 6 * 60;
  if (end > sleep || start < wake) {
    warnings.push({
      type: 'late',
      message: `Séance à ${session.time} : elle dépasse tes horaires de veille (${fmtTime(wake)}–${fmtTime(sleep)}).`,
    });
  }

  (config?.blocked_slots || []).forEach((b) => {
    const mondayIdx = (d.getDay() + 6) % 7;
    const sameDay = b.dayIdx != null ? b.dayIdx === mondayIdx : b.day && dayName.startsWith(String(b.day).slice(0, 3));
    if (!sameDay) return;
    const from = parseTime(b.from);
    const to = parseTime(b.to);
    if (from == null || to == null) return;
    if (start < to && end > from) {
      warnings.push({
        type: 'blocked',
        message: `Conflit avec « ${b.label || b.type || 'un créneau bloqué'} » (${b.from}–${b.to}) le ${dayName}.`,
      });
    }
  });

  const timetable = config?.timetable;
  if (timetable) {
    const ref = config?.week_reference;
    let weekType = 'A';
    if (ref?.date) {
      const refDate = parseDate(ref.date);
      const diffWeeks = Math.floor(Math.round((d - refDate) / DAY_MS) / 7);
      weekType = ref.type === 'A' ? (diffWeeks % 2 === 0 ? 'A' : 'B') : (diffWeeks % 2 === 0 ? 'B' : 'A');
    }
    const week = weekType === 'B' ? timetable.weekB : timetable.weekA;
    const schoolDay = (week || []).find((x) => x.day === dayName);
    (schoolDay?.slots || []).forEach((s) => {
      const from = parseTime(s.start);
      const to = parseTime(s.end);
      if (from == null || to == null) return;
      if (start < to && end > from) {
        warnings.push({ type: 'school', message: `Tu as cours de ${s.subject || 'école'} (${s.start}–${s.end}) sur ce créneau.` });
      }
    });
  }
  return warnings;
}

// ── Moteur de répartition (miroir de src/lib/plannerScheduler.js) ──
function classifyDuration(days) {
  if (days <= 7) return 'court';
  if (days <= 28) return 'moyen';
  return 'long';
}

function recommendedSessions(task, days) {
  const cat = classifyDuration(days);
  const boost = task.priority === 'haute' ? 1 : task.priority === 'basse' ? -1 : 0;
  let base;
  if (cat === 'court') base = Math.min(4, Math.max(2, Math.ceil(days / 2) + 1));
  else if (cat === 'moyen') base = Math.min(8, Math.max(4, Math.ceil(days / 3)));
  else base = Math.min(12, Math.max(6, Math.ceil(days / 5)));
  return Math.max(2, base + boost);
}

function retroOffsets(n, days, category) {
  if (n <= 0 || days <= 0) return [];
  const buffer = category === 'court' ? 0 : category === 'moyen' ? 1 : 2;
  const effective = Math.max(1, days - buffer);
  const offsets = [];
  if (category === 'long') {
    const phases = [
      { name: 'Recherche/Cadrage', pct: 0.25 },
      { name: 'Production/Rédaction', pct: 0.35 },
      { name: 'Relecture/Ajustements', pct: 0.25 },
      { name: 'Révision finale', pct: 0.15 },
    ];
    let cursor = 0;
    for (const phase of phases) {
      const phaseDays = Math.round(effective * phase.pct);
      const sessions = Math.max(1, Math.round(n * phase.pct));
      const step = sessions > 1 ? phaseDays / (sessions - 1) : 0;
      for (let i = 0; i < sessions; i++) {
        const day = Math.min(cursor + Math.round(step * i), effective - 1);
        offsets.push({ day: Math.max(0, day), phase: phase.name });
      }
      cursor += phaseDays;
    }
  } else if (category === 'moyen') {
    const intervals = [];
    let acc = 0;
    for (let i = 0; i < n; i++) {
      if (i > 0) acc += Math.max(2, Math.min(5, 2 + Math.floor(i / 2)));
      intervals.push(acc);
    }
    const maxInt = intervals[intervals.length - 1] || 1;
    for (let i = 0; i < n; i++) {
      offsets.push({ day: Math.min(Math.round((intervals[i] / maxInt) * effective), effective - 1), phase: null });
    }
  } else {
    for (let i = 0; i < n; i++) {
      const f = n === 1 ? 0 : i / (n - 1);
      offsets.push({ day: Math.min(Math.round(effective * f), effective - 1), phase: null });
    }
  }
  const seen = new Map();
  for (const o of offsets) if (!seen.has(o.day)) seen.set(o.day, o);
  return [...seen.values()].sort((a, b) => a.day - b.day);
}

function placeWithSmoothing(offset, today, dueDate, dayLoad, dayCount, cap, perDayCap, duration) {
  const tryOff = (off) => {
    if (off < 0) return null;
    const target = addDays(today, off);
    if (target > dueDate) return null;
    const k = isoDate(target);
    const load = dayLoad[k] || 0;
    const count = dayCount[k] || 0;
    if (duration > cap) {
      if (load === 0 && count < perDayCap) {
        dayLoad[k] = duration;
        dayCount[k] = count + 1;
        return k;
      }
      return null;
    }
    if (load + duration <= cap && count < perDayCap) {
      dayLoad[k] = load + duration;
      dayCount[k] = count + 1;
      return k;
    }
    return null;
  };
  const direct = tryOff(offset);
  if (direct) return direct;
  for (let delta = 1; delta <= 30; delta++) {
    const before = tryOff(offset - delta);
    if (before) return before;
    const after = tryOff(offset + delta);
    if (after) return after;
  }
  return null;
}

export function computeDistribution(tasks, today, maxHours) {
  const cap = (maxHours ? parseFloat(String(maxHours)) : 2) * 60;
  const perDayCap = 4;
  const dayLoad = {};
  const dayCount = {};
  const sorted = [...tasks].sort((a, b) => {
    const da = a.due_date ? parseDate(a.due_date) : addDays(today, 14);
    const db = b.due_date ? parseDate(b.due_date) : addDays(today, 14);
    return (da?.getTime() || 0) - (db?.getTime() || 0);
  });

  const out = [];
  for (const task of sorted) {
    const due = task.due_date ? parseDate(task.due_date) : addDays(today, 14);
    if (!due) continue;
    due.setHours(0, 0, 0, 0);
    const days = Math.max(1, Math.ceil((due - today) / DAY_MS));
    const category = classifyDuration(days);
    const n = recommendedSessions(task, days);
    const total = task.duration_minutes || 30;
    const duration = Math.min(60, Math.max(15, Math.ceil(total / Math.max(1, n))));
    const dates = [];
    const phases = [];
    for (const off of retroOffsets(n, days, category)) {
      const placed = placeWithSmoothing(off.day, today, due, dayLoad, dayCount, cap, perDayCap, duration);
      if (placed) {
        dates.push(placed);
        phases.push(off.phase);
      }
    }
    out.push({
      title: task.title,
      subject: task.subject,
      due_date: task.due_date,
      daysRemaining: days,
      sessions: n,
      category,
      dates,
      phases,
      perSessionDuration: duration,
    });
  }
  return out;
}

export function buildDays(distribution, config) {
  const wake = parseTime(config?.constraints?.wakeTime) ?? 7 * 60;
  const sleep = parseTime(config?.constraints?.sleepTime) ?? 22 * 60;
  const schoolEnd = {};
  ['weekA', 'weekB'].forEach((k) =>
    (config?.timetable?.[k] || []).forEach((d) => {
      const ends = (d?.slots || []).map((s) => parseTime(s.end)).filter((v) => v != null);
      if (ends.length) schoolEnd[d.day] = Math.max(schoolEnd[d.day] || 0, Math.max(...ends));
    }),
  );

  const byDate = {};
  for (const task of distribution) {
    task.dates.forEach((dateStr) => {
      (byDate[dateStr] = byDate[dateStr] || []).push(task);
    });
  }

  const timeFor = (dateStr, idx) => {
    const d = parseDate(dateStr);
    if (!d) return '18:00';
    const dow = d.getDay();
    const dayName = DAY_NAMES[dow];
    const isWeekend = dow === 0 || dow === 6;
    const start = isWeekend ? wake : Math.max(wake, (schoolEnd[dayName] ?? 17 * 60) + 30);
    const blocks = (config?.blocked_slots || [])
      .filter((b) => (b.dayIdx != null ? b.dayIdx === (dow + 6) % 7 : b.day && dayName.startsWith(String(b.day).slice(0, 3))))
      .map((b) => ({ from: parseTime(b.from), to: parseTime(b.to) }))
      .filter((b) => b.from != null && b.to != null);

    let cursor = start;
    let found = 0;
    let guard = 0;
    while (cursor + 30 <= sleep && guard < 96) {
      guard++;
      const overlap = blocks.some((b) => cursor < b.to && cursor + 30 > b.from);
      if (!overlap) {
        if (found === idx) return fmtTime(cursor);
        found++;
      }
      cursor += 60;
    }
    return fmtTime(Math.min(sleep - 30, start + idx * 120));
  };

  return Object.keys(byDate)
    .sort()
    .map((dateStr) => {
      const d = parseDate(dateStr);
      return {
        date: dateStr,
        day_name: DAY_NAMES[d ? d.getDay() : 0],
        sessions: byDate[dateStr].map((task, index) => ({
          time: timeFor(dateStr, index),
          subject: task.subject || '',
          task: task.title || '',
          duration: `${task.perSessionDuration || 30} min`,
          objective: '',
          method: '',
          phase: task.phases?.[task.dates.indexOf(dateStr)] || null,
          completed: false,
        })),
      };
    });
}

// Les séances déjà terminées ne sont jamais perdues par une régénération.
export function keepCompleted(previousPlan, days) {
  const lockedByDate = {};
  (previousPlan?.days || []).forEach((d) =>
    (d.sessions || []).forEach((s) => {
      if (s.completed) (lockedByDate[d.date] = lockedByDate[d.date] || []).push(s);
    }),
  );
  const existing = new Set(days.map((d) => d.date));
  const merged = days.map((day) => {
    const locked = lockedByDate[day.date] || [];
    return locked.length ? { ...day, sessions: [...locked, ...day.sessions] } : day;
  });
  Object.entries(lockedByDate).forEach(([date, sessions]) => {
    if (existing.has(date)) return;
    const d = parseDate(date);
    merged.push({ date, day_name: DAY_NAMES[d ? d.getDay() : 0], sessions });
  });
  return sortDays(merged);
}

// ── Manipulation des séances ──
export function flattenSessions(plan) {
  const out = [];
  (plan?.days || []).forEach((day) => {
    (day.sessions || []).forEach((s, index) => {
      out.push({
        date: day.date,
        day_name: day.day_name,
        index,
        time: s.time || '',
        duration: s.duration || '',
        duration_minutes: durationMinutes(s, 30),
        subject: s.subject || '',
        task: s.task || '',
        // task_id doit survivre : sans lui, une régénération ne reconnaît pas
        // les séances déjà créées pour un devoir et les duplique.
        task_id: s.task_id || '',
        objective: s.objective || '',
        completed: !!s.completed,
        phase: s.phase || null,
      });
    });
  });
  return out;
}

export function findSession(plan, date, index) {
  const day = (plan?.days || []).find((d) => d.date === date);
  if (!day) return null;
  const session = (day.sessions || [])[index];
  return session ? { day, session } : null;
}

export function replaceSessions(plan, date, updater) {
  const days = (plan?.days || []).map((d) => (d.date === date ? { ...d, sessions: updater(d.sessions || []) } : d));
  return { ...(plan || {}), days: sortDays(days) };
}

export function addSession(plan, date, session) {
  const days = [...(plan?.days || [])];
  const idx = days.findIndex((d) => d.date === date);
  if (idx === -1) {
    const d = parseDate(date);
    days.push({ date, day_name: DAY_NAMES[d ? d.getDay() : 0], sessions: [session] });
  } else {
    days[idx] = { ...days[idx], sessions: [...(days[idx].sessions || []), session] };
  }
  return { ...(plan || {}), days: sortDays(days) };
}

export function removeSession(plan, date, index) {
  const days = (plan?.days || [])
    .map((d) => (d.date === date ? { ...d, sessions: (d.sessions || []).filter((_, j) => j !== index) } : d))
    .filter((d) => (d.sessions || []).length > 0);
  return { ...(plan || {}), days: sortDays(days) };
}

export function moveSession(plan, fromDate, index, toDate, sessionOverride) {
  const found = findSession(plan, fromDate, index);
  if (!found) return plan;
  const moved = sessionOverride || { ...found.session, shifted: true };
  return addSession(removeSession(plan, fromDate, index), toDate, moved);
}

// Réétale les horaires d'une journée : séances bout à bout, hors créneaux
// bloqués et hors cours, sans dépasser l'heure de coucher.
export function retimeDay(day, config) {
  const { start, sleep, blocks } = dayWindow(day.date, config);
  const placed = [];
  let cursor = start;
  const sessions = (day.sessions || []).map((s) => {
    const dur = durationMinutes(s, 30);
    let guard = 0;
    while (cursor + dur <= sleep && guard < 96) {
      guard += 1;
      const clashBlock = blocks.some((b) => cursor < b.to && cursor + dur > b.from);
      const clashPrev = placed.some((p) => cursor < p.end && cursor + dur > p.start);
      if (!clashBlock && !clashPrev) break;
      cursor += 30;
    }
    placed.push({ start: cursor, end: cursor + dur });
    const time = fmtTime(cursor);
    cursor += dur + 15;
    return { ...s, time };
  });
  return { ...day, sessions };
}

// ── Accès aux données de l'élève connecté ──
export async function loadPlanner(base44, user) {
  const profiles = await base44.entities.StudentProfile.filter({ created_by: user.email });
  const profile = Array.isArray(profiles) ? profiles[0] : null;
  const config = profile?.planner_config || {};
  return { profile, config, plan: config.ai_plan || null };
}

export async function savePlannerConfig(base44, profile, config) {
  await base44.entities.StudentProfile.update(profile.id, { planner_config: config });
}

export async function savePlan(base44, profile, config, plan) {
  await savePlannerConfig(base44, profile, { ...config, ai_plan: plan });
}

// Reporte les séances passées non terminées vers les jours suivants.
export function rescheduleUncompleted(plan, today) {
  const maxPerDay = (name) => (name === 'Samedi' || name === 'Dimanche' ? 5 : 3);
  const changes = [];
  const toMove = [];
  const days = (plan?.days || []).map((d) => {
    const dDate = parseDate(d.date);
    if (dDate && dDate < today) {
      const remaining = [];
      (d.sessions || []).forEach((s) => {
        if (s.completed) remaining.push(s);
        else toMove.push({ session: s, from: d.date });
      });
      return { ...d, sessions: remaining };
    }
    return d;
  });
  for (const item of toMove) {
    let placed = false;
    for (let i = 0; i < days.length && !placed; i++) {
      const dDate = parseDate(days[i].date);
      if (!dDate || dDate < today) continue;
      if ((days[i].sessions || []).length >= maxPerDay(DAY_NAMES[dDate.getDay()])) continue;
      const time = item.session.time || '18:00';
      days[i] = {
        ...days[i],
        sessions: [...(days[i].sessions || []), { ...item.session, completed: false, shifted: true, time }],
      };
      changes.push({ from: item.from, to: days[i].date, time, subject: item.session.subject, task: item.session.task, action: 'move' });
      placed = true;
    }
    if (!placed) {
      changes.push({ from: item.from, to: null, subject: item.session.subject, task: item.session.task, action: 'unplaced' });
    }
  }
  return { plan: { ...(plan || {}), days: sortDays(days) }, changes };
}

// ── Annulation : l'état précédent est conservé avant chaque écriture ──
export async function pushHistory(base44, { kind, label, payload }) {
  await base44.entities.PlannerHistory.create({ kind, label: clean(label, 160), payload });
}