import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  DAY_NAMES,
  clean,
  normalizeDate,
  normalizeTime,
  parseTime,
  fmtTime,
  loadPlanner,
  savePlannerConfig,
  pushHistory,
} from '../../shared/plannerCore.ts';

// Outil de l'agent « Assistant Planning » : lecture et modification des
// préférences réelles du planning (horaires de veille, capacité quotidienne,
// loisirs, trajets, créneaux d'indisponibilité). L'état précédent est conservé
// pour permettre l'annulation.

const ACTIONS = [
  'get',
  'set_constraints',
  'add_blocked_slot',
  'remove_blocked_slot',
  'clear_blocked_slots',
  'add_holiday',
  'remove_holiday',
];

const holidayLabel = (h) => `${h.from}${h.to && h.to !== h.from ? ` → ${h.to}` : ''}${h.label ? ` (${h.label})` : ''}`;

function slotLabel(b) {
  return `${b.day || DAY_NAMES[b.dayIdx] || '?'} ${b.from}–${b.to}${b.label ? ` (${b.label})` : ''}`;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = clean(body?.action, 40) || 'get';
    if (!ACTIONS.includes(action)) {
      return Response.json({ error: `action doit valoir : ${ACTIONS.join(', ')}.` }, { status: 400 });
    }

    const { profile, config } = await loadPlanner(base44, user);
    if (!profile) return Response.json({ error: 'Profil élève introuvable.' }, { status: 404 });

    const constraints = { ...(config.constraints || {}) };
    const blocked = Array.isArray(config.blocked_slots) ? [...config.blocked_slots] : [];
    const holidays = Array.isArray(constraints.holidays) ? [...constraints.holidays] : [];

    if (action === 'get') {
      return Response.json({
        success: true,
        action,
        preferences: {
          wake_time: constraints.wakeTime || null,
          sleep_time: constraints.sleepTime || null,
          max_study_per_day: constraints.maxStudyPerDay || null,
          study_end_time: constraints.studyEndTime || null,
          break_minutes: constraints.breakMinutes ?? null,
          hobbies: constraints.hobbies || [],
          transport_mode: constraints.transportMode || null,
          morning_departure: constraints.morningDeparture || null,
        },
        blocked_slots: blocked.map((b, index) => ({
          index,
          day: b.day || DAY_NAMES[b.dayIdx] || null,
          day_idx: b.dayIdx ?? null,
          from: b.from || '',
          to: b.to || '',
          label: b.label || '',
        })),
        holidays: holidays.map((h, index) => ({ index, from: h.from, to: h.to || h.from, label: h.label || '' })),
      });
    }

    const save = async (nextConfig, label, extra = {}) => {
      await pushHistory(base44, {
        kind: 'preferences',
        label,
        payload: { constraints: config.constraints || null, blocked_slots: config.blocked_slots || [] },
      });
      await savePlannerConfig(base44, profile, nextConfig);
      return Response.json({ success: true, action, label, ...extra });
    };

    if (action === 'set_constraints') {
      if (body?.wake_time !== undefined) {
        const t = normalizeTime(body.wake_time);
        if (!t) return Response.json({ error: 'wake_time doit être au format HH:MM.' }, { status: 400 });
        constraints.wakeTime = t;
      }
      if (body?.sleep_time !== undefined) {
        const t = normalizeTime(body.sleep_time);
        if (!t) return Response.json({ error: 'sleep_time doit être au format HH:MM.' }, { status: 400 });
        constraints.sleepTime = t;
      }
      const maxHours = body?.max_study_per_day !== undefined ? body.max_study_per_day : body?.max_study_hours;
      if (maxHours !== undefined) {
        const h = parseFloat(String(maxHours));
        if (!Number.isFinite(h) || h < 0.5 || h > 12) {
          return Response.json({ error: 'max_study_per_day doit être un nombre d\'heures entre 0.5 et 12.' }, { status: 400 });
        }
        constraints.maxStudyPerDay = String(h);
      }
      if (body?.study_end_time !== undefined) {
        const t = normalizeTime(body.study_end_time);
        if (!t) return Response.json({ error: 'study_end_time doit être au format HH:MM.' }, { status: 400 });
        constraints.studyEndTime = t;
      }
      if (body?.break_minutes !== undefined) {
        const b = Number(body.break_minutes);
        if (!Number.isFinite(b) || b < 0 || b > 60) {
          return Response.json({ error: 'break_minutes doit être un nombre de minutes entre 0 et 60.' }, { status: 400 });
        }
        constraints.breakMinutes = Math.round(b);
      }
      if (body?.hobbies !== undefined) {
        constraints.hobbies = Array.isArray(body.hobbies)
          ? body.hobbies.map((h) => clean(h, 60)).filter(Boolean).slice(0, 12)
          : constraints.hobbies;
      }
      if (body?.transport_mode !== undefined) constraints.transportMode = clean(body.transport_mode, 40);
      if (body?.morning_departure !== undefined) {
        const t = normalizeTime(body.morning_departure);
        if (!t) return Response.json({ error: 'morning_departure doit être au format HH:MM.' }, { status: 400 });
        constraints.morningDeparture = t;
      }
      if (body?.evening_returns && typeof body.evening_returns === 'object') {
        constraints.eveningReturns = body.evening_returns;
      }
      if (!Object.keys(constraints).length) {
        return Response.json({ error: 'Aucune préférence à modifier.' }, { status: 400 });
      }
      return save(
        { ...config, constraints },
        'Préférences du planning modifiées',
        {
          preferences: {
            wake_time: constraints.wakeTime || null,
            sleep_time: constraints.sleepTime || null,
            max_study_per_day: constraints.maxStudyPerDay || null,
            study_end_time: constraints.studyEndTime || null,
            break_minutes: constraints.breakMinutes ?? null,
            hobbies: constraints.hobbies || [],
          },
        },
      );
    }

    if (action === 'add_blocked_slot') {
      const from = normalizeTime(body?.from);
      const to = normalizeTime(body?.to);
      if (!from || !to) return Response.json({ error: 'from et to doivent être au format HH:MM.' }, { status: 400 });
      if (parseTime(to) <= parseTime(from)) {
        return Response.json({ error: 'L\'heure de fin doit être après l\'heure de début.' }, { status: 400 });
      }
      let dayIdx = Number.isInteger(body?.day_idx) ? body.day_idx : null;
      const dayName = clean(body?.day, 20);
      if (dayIdx == null && dayName) {
        const found = DAY_NAMES.findIndex((d) => d.toLowerCase().startsWith(dayName.toLowerCase().slice(0, 3)));
        if (found >= 0) dayIdx = (found + 6) % 7;
      }
      if (dayIdx == null && !dayName) return Response.json({ error: 'Indique le jour (day ou day_idx).' }, { status: 400 });
      const slot = {
        day: dayName || (dayIdx != null ? DAY_NAMES[(dayIdx + 1) % 7] : ''),
        dayIdx,
        from,
        to,
        label: clean(body?.label, 60) || 'Indisponible',
      };
      const nextBlocked = [...blocked, slot].slice(0, 40);
      return save({ ...config, blocked_slots: nextBlocked }, `Créneau bloqué ajouté (${slotLabel(slot)})`, {
        slot,
        blocked_slots: nextBlocked.map((b) => ({ day: b.day, from: b.from, to: b.to, label: b.label })),
      });
    }

    if (action === 'remove_blocked_slot') {
      if (!blocked.length) return Response.json({ error: 'Aucun créneau bloqué enregistré.' }, { status: 404 });
      let index = Number.isInteger(body?.index) ? body.index : -1;
      if (index < 0 || index >= blocked.length) {
        const from = normalizeTime(body?.from);
        const to = normalizeTime(body?.to);
        const dayName = clean(body?.day, 20);
        index = blocked.findIndex(
          (b) =>
            (!dayName || String(b.day || '').toLowerCase().startsWith(dayName.toLowerCase().slice(0, 3))) &&
            (!from || b.from === from) &&
            (!to || b.to === to),
        );
      }
      if (index < 0 || index >= blocked.length) {
        return Response.json(
          { error: 'Créneau introuvable.', blocked_slots: blocked.map((b, i) => ({ index: i, ...b })) },
          { status: 404 },
        );
      }
      const removed = blocked[index];
      const nextBlocked = blocked.filter((_, i) => i !== index);
      return save({ ...config, blocked_slots: nextBlocked }, `Créneau bloqué retiré (${slotLabel(removed)})`, {
        removed,
        blocked_slots: nextBlocked.map((b) => ({ day: b.day, from: b.from, to: b.to, label: b.label })),
      });
    }

    if (action === 'add_holiday') {
      const from = normalizeDate(body?.from);
      const to = normalizeDate(body?.to) || from;
      if (!from) return Response.json({ error: 'from doit être au format YYYY-MM-DD.' }, { status: 400 });
      if (to < from) return Response.json({ error: 'La fin des vacances doit suivre leur début.' }, { status: 400 });
      const next = [...holidays, { from, to, label: clean(body?.label, 60) || 'Vacances' }].slice(-20);
      return save({ ...config, constraints: { ...constraints, holidays: next } }, `Vacances enregistrées (${holidayLabel({ from, to })})`, {
        holidays: next,
        message: `Les jours du ${from} au ${to} sont désormais sans cours : l'emploi du temps ne s'y applique plus. Revalide le planning (plannerManagePlan validate) avant de replanifier.`,
      });
    }

    if (action === 'remove_holiday') {
      if (!holidays.length) return Response.json({ error: 'Aucune vacance enregistrée.' }, { status: 404 });
      let index = Number.isInteger(body?.index) ? body.index : -1;
      if (index < 0 || index >= holidays.length) {
        const from = normalizeDate(body?.from);
        index = from ? holidays.findIndex((h) => h.from === from) : -1;
      }
      if (index < 0 || index >= holidays.length) {
        return Response.json({ error: 'Vacances introuvables.', holidays }, { status: 404 });
      }
      const removed = holidays[index];
      const next = holidays.filter((_, i) => i !== index);
      return save({ ...config, constraints: { ...constraints, holidays: next } }, `Vacances retirées (${holidayLabel(removed)})`, {
        removed,
        holidays: next,
      });
    }

    // clear_blocked_slots
    if (body?.confirmed !== true) {
      return Response.json({
        success: false,
        needs_confirmation: true,
        blocked_slots: blocked.map((b) => ({ day: b.day, from: b.from, to: b.to, label: b.label })),
        message: `Effacement non effectué : ${blocked.length} créneau(x) seraient supprimés. Demande l'accord de l'élève, puis rappelle cet outil avec confirmed=true.`,
      });
    }
    return save({ ...config, blocked_slots: [] }, 'Créneaux bloqués effacés', { blocked_slots: [] });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}