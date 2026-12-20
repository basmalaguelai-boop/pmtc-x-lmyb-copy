import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  DAY_NAMES,
  clean,
  normalizeDate,
  normalizeTime,
  parseDate,
  parseTime,
  isoDate,
  addDays,
  durationMinutes,
  loadPlanner,
  savePlan,
  pushHistory,
  findSession,
  flattenSessions,
  addSession,
  removeSession,
  moveSession,
  replaceSessions,
  retimeDay,
  nextFreeTime,
  rescheduleUncompleted,
  slimPlan,
  sortDays,
  checkConflicts,
} from '../../shared/plannerCore.ts';
import {
  validateSession,
  hasBlocking,
  suggestSlot,
  redistributeUncompleted,
  remainingMinutes,
} from '../../shared/plannerEngine.ts';

// Outil de l'agent « Assistant Planning » : gestion des séances du planning
// (créer, déplacer, changer l'heure ou la durée, terminer/rouvrir, découper,
// reporter, réorganiser, supprimer). Chaque écriture passe par une lecture
// filtrée sur l'élève connecté, un contrôle des conflits, puis une sauvegarde
// de l'état précédent (annulation possible). Les actions qui touchent plusieurs
// séances renvoient d'abord une prévisualisation.

const MAX_DURATION = 240;

// Comparaison sans accents ni ponctuation : « mathematiques » retrouve
// bien « Mathématiques ».
const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const ACTIONS = [
  'find',
  'create',
  'move',
  'set_time',
  'set_duration',
  'toggle',
  'split',
  'remove',
  'reschedule_uncompleted',
  'reorganize',
];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = clean(body?.action, 40);
    if (!ACTIONS.includes(action)) {
      return Response.json({ error: `action doit valoir : ${ACTIONS.join(', ')}.` }, { status: 400 });
    }

    const { profile, config, plan } = await loadPlanner(base44, user);
    if (!profile) return Response.json({ error: 'Profil élève introuvable.' }, { status: 404 });

    const save = async (nextPlan, label, extra = {}) => {
      await pushHistory(base44, { kind: 'plan', label, payload: { plan } });
      await savePlan(base44, profile, config, nextPlan);
      return Response.json({ success: true, action, label, plan: slimPlan(nextPlan), ...extra });
    };

    const preview = (changes, label, extra = {}) =>
      Response.json({
        success: false,
        needs_confirmation: true,
        preview: true,
        action,
        label,
        changes,
        message: `${changes.length} séance(s) seraient modifiées. Annonce le détail à l'élève, demande son accord, puis rappelle cet outil avec confirmed=true.`,
        ...extra,
      });

    if (action === 'find') {
      const query = clean(body?.query, 120);
      const date = normalizeDate(body?.date);
      const subject = norm(clean(body?.subject, 80));
      const tokens = norm(query).split(' ').filter(Boolean);
      const completed = typeof body?.completed === 'boolean' ? body.completed : null;
      const matches = flattenSessions(plan).filter((s) => {
        if (date && s.date !== date) return false;
        if (subject && !norm(s.subject).includes(subject)) return false;
        if (completed !== null && !!s.completed !== completed) return false;
        if (tokens.length) {
          const hay = norm(`${s.task} ${s.subject} ${s.objective || ''}`);
          if (!tokens.every((w) => hay.includes(w))) return false;
        }
        return true;
      });
      return Response.json({ success: true, action, count: matches.length, sessions: matches.slice(0, 40) });
    }

    if (action === 'create') {
      const date = normalizeDate(body?.date);
      if (!date) return Response.json({ error: 'date doit être au format YYYY-MM-DD.' }, { status: 400 });
      const duration = Math.min(MAX_DURATION, Math.max(15, Math.round(Number(body?.duration_minutes) || 45)));
      const time =
        normalizeTime(body?.time) ||
        suggestSlot({ plan, config, date, minutes: duration }) ||
        nextFreeTime(date, config, [], duration);
      const session = {
        time,
        duration: `${duration} min`,
        subject: clean(body?.subject, 80),
        task: clean(body?.task || body?.title, 200),
        objective: clean(body?.objective, 300),
        method: '',
        completed: false,
        ...(clean(body?.task_id, 60) ? { task_id: clean(body?.task_id, 60) } : {}),
      };
      // Validation automatique : jamais deux séances en même temps, jamais
      // pendant les cours ou un créneau indisponible, jamais après l'heure limite.
      const issues = validateSession({ plan, config, date, session });
      if (hasBlocking(issues) && body?.allow_conflict !== true) {
        const suggestion = suggestSlot({ plan, config, date, minutes: duration });
        return Response.json(
          {
            success: false,
            blocked: true,
            action,
            issues,
            suggested_time: suggestion,
            message: `Séance non enregistrée : ${issues.filter((i) => i.severity === 'blocking').map((i) => i.message).join(' ')} Propose ${suggestion ? `le créneau libre de ${suggestion}` : 'un autre jour'} à l'élève.`,
          },
          { status: 409 },
        );
      }
      const nextPlan = addSession(plan, date, session);
      return save(nextPlan, `Séance créée le ${date} à ${time}`, {
        session: { date, ...session },
        conflicts: checkConflicts(session, date, config),
        issues,
      });
    }

    if (action === 'move') {
      const date = normalizeDate(body?.date);
      const toDate = normalizeDate(body?.to_date);
      const index = Number(body?.index);
      if (!date || !toDate) return Response.json({ error: 'date et to_date doivent être au format YYYY-MM-DD.' }, { status: 400 });
      const found = findSession(plan, date, index);
      if (!found) return Response.json({ error: `Aucune séance à l'index ${index} le ${date}.` }, { status: 404 });
      const minutes = durationMinutes(found.session, 30);
      const toTime = normalizeTime(body?.to_time) || (date !== toDate ? suggestSlot({ plan, config, date: toDate, minutes }) : null);
      const moved = { ...found.session, shifted: true, ...(toTime ? { time: toTime } : {}) };
      const issues = validateSession({
        plan,
        config,
        date: toDate,
        session: moved,
        ignoreIndex: date === toDate ? index : null,
      });
      if (hasBlocking(issues) && body?.allow_conflict !== true) {
        const suggestion = suggestSlot({ plan, config, date: toDate, minutes });
        return Response.json(
          {
            success: false,
            blocked: true,
            action,
            issues,
            suggested_time: suggestion,
            message: `Déplacement refusé : ${issues.filter((i) => i.severity === 'blocking').map((i) => i.message).join(' ')} Propose ${suggestion ? `le créneau libre de ${suggestion}` : 'un autre jour'} à l'élève.`,
          },
          { status: 409 },
        );
      }
      if (date === toDate) {
        const nextPlan = replaceSessions(plan, date, (sessions) => sessions.map((s, j) => (j === index ? moved : s)));
        return save(nextPlan, `Séance modifiée le ${date}`, {
          session: { date, index, ...moved },
          conflicts: checkConflicts(moved, date, config),
          issues,
        });
      }
      const nextPlan = moveSession(plan, date, index, toDate, moved);
      return save(nextPlan, `Séance déplacée du ${date} au ${toDate}`, {
        moved_to: toDate,
        session: { date: toDate, ...moved },
        conflicts: checkConflicts(moved, toDate, config),
        issues,
      });
    }

    if (action === 'set_time' || action === 'set_duration') {
      const date = normalizeDate(body?.date);
      const index = Number(body?.index);
      const found = findSession(plan, date, index);
      if (!found) return Response.json({ error: `Aucune séance à l'index ${index} le ${date || '?'}.` }, { status: 404 });
      let updated;
      if (action === 'set_time') {
        const time = normalizeTime(body?.time);
        if (!time) return Response.json({ error: 'time doit être au format HH:MM.' }, { status: 400 });
        updated = { ...found.session, time };
      } else {
        const duration = Math.round(Number(body?.duration_minutes));
        if (!Number.isFinite(duration) || duration < 15) {
          return Response.json({ error: 'duration_minutes doit être un nombre de minutes supérieur ou égal à 15.' }, { status: 400 });
        }
        updated = { ...found.session, duration: `${Math.min(MAX_DURATION, duration)} min` };
      }
      const issues = validateSession({ plan, config, date, session: updated, ignoreIndex: index });
      if (hasBlocking(issues) && body?.allow_conflict !== true) {
        const suggestion = suggestSlot({ plan, config, date, minutes: durationMinutes(updated, 30) });
        return Response.json(
          {
            success: false,
            blocked: true,
            action,
            issues,
            suggested_time: suggestion,
            message: `Modification refusée : ${issues.filter((i) => i.severity === 'blocking').map((i) => i.message).join(' ')} Propose ${suggestion ? `le créneau libre de ${suggestion}` : 'un autre jour'} à l'élève.`,
          },
          { status: 409 },
        );
      }
      const nextPlan = replaceSessions(plan, date, (sessions) => sessions.map((s, j) => (j === index ? updated : s)));
      return save(nextPlan, `Séance modifiée le ${date}`, {
        session: { date, index, ...updated },
        conflicts: checkConflicts(updated, date, config),
        issues,
      });
    }

    if (action === 'toggle') {
      const date = normalizeDate(body?.date);
      const index = Number(body?.index);
      const found = findSession(plan, date, index);
      if (!found) return Response.json({ error: `Aucune séance à l'index ${index} le ${date || '?'}.` }, { status: 404 });
      const completed = body?.completed === undefined ? !found.session.completed : !!body.completed;
      const updated = { ...found.session, completed };
      const nextPlan = replaceSessions(plan, date, (sessions) => sessions.map((s, j) => (j === index ? updated : s)));
      // Le travail restant du devoir lié diminue à chaque séance terminée.
      if (completed && found.session.task_id) {
        const task = await base44.entities.StudyTask.get(found.session.task_id).catch(() => null);
        if (task && (!task.created_by_id || task.created_by_id === user.id)) {
          const left = Math.max(0, remainingMinutes(task) - durationMinutes(found.session, 30));
          await base44.entities.StudyTask.update(task.id, { remaining_minutes: left }).catch(() => null);
        }
      }
      return save(nextPlan, completed ? `Séance terminée le ${date}` : `Séance rouverte le ${date}`, {
        session: { date, index, ...updated },
      });
    }

    if (action === 'split') {
      const date = normalizeDate(body?.date);
      const index = Number(body?.index);
      const found = findSession(plan, date, index);
      if (!found) return Response.json({ error: `Aucune séance à l'index ${index} le ${date || '?'}.` }, { status: 404 });
      const total = durationMinutes(found.session, 45);
      const requested = Math.round(Number(body?.parts) || 2);
      const parts = Math.max(2, Math.min(5, requested, Math.floor(total / 15)));
      if (parts < 2) {
        return Response.json({ error: 'Cette séance est trop courte pour être découpée (30 minutes minimum).' }, { status: 400 });
      }
      const per = Math.max(15, Math.floor(total / parts / 5) * 5);
      const changes = [];
      let nextPlan = removeSession(plan, date, index);
      for (let i = 0; i < parts; i += 1) {
        const targetDate = i === 0 ? date : isoDate(addDays(parseDate(date), i));
        const occupied = flattenSessions(nextPlan)
          .filter((s) => s.date === targetDate)
          .map((s) => {
            const start = parseTime(s.time) ?? 0;
            return { start, end: start + s.duration_minutes };
          });
        const time = i === 0 ? found.session.time || nextFreeTime(targetDate, config, occupied, per) : nextFreeTime(targetDate, config, occupied, per);
        const piece = { ...found.session, time, duration: `${per} min`, completed: false, split: true };
        nextPlan = addSession(nextPlan, targetDate, piece);
        changes.push({ date: targetDate, time, duration: piece.duration, subject: piece.subject, task: piece.task, action: 'create' });
      }
      if (body?.confirmed !== true) return preview(changes, `Découpage en ${parts} séances`);
      return save(nextPlan, `Séance découpée en ${parts} séances`, { changes });
    }

    if (action === 'remove') {
      const date = normalizeDate(body?.date);
      const index = Number(body?.index);
      const found = findSession(plan, date, index);
      if (!found) return Response.json({ error: `Aucune séance à l'index ${index} le ${date || '?'}.` }, { status: 404 });
      if (body?.confirmed !== true) {
        return Response.json({
          success: false,
          needs_confirmation: true,
          session: { date, index, time: found.session.time, subject: found.session.subject, task: found.session.task },
          message: "Suppression non effectuée : demande l'accord de l'élève, puis rappelle cet outil avec confirmed=true.",
        });
      }
      const nextPlan = removeSession(plan, date, index);
      return save(nextPlan, `Séance supprimée le ${date}`, {
        removed: { date, subject: found.session.subject, task: found.session.task },
      });
    }

    if (action === 'reschedule_uncompleted') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const { days, changes, unplaced } = redistributeUncompleted({ plan, config, today });
      if (!changes.length && !unplaced.length) {
        return Response.json({ success: true, action, moved: 0, message: 'Aucune séance passée non terminée.' });
      }
      const extra = {
        changes,
        unplaced,
        message: `${changes.length} séance(s) non réalisée(s) replacée(s) dans un créneau réel.${unplaced.length ? ` ${unplaced.length} ne rentrent pas : à arbitrer avec l'élève.` : ''}`,
      };
      if (body?.confirmed !== true) {
        return Response.json({
          success: false,
          needs_confirmation: true,
          preview: true,
          action,
          proposal: slimPlan({ days }),
          ...extra,
          message: `${extra.message} Demande l'accord de l'élève, puis rappelle cet outil avec confirmed=true.`,
        });
      }
      return save({ ...(plan || {}), days: sortDays(days) }, 'Report des séances non réalisées', extra);
    }

    // reorganize : réétale les horaires d'une journée ou d'une semaine.
    const anchor = normalizeDate(body?.date);
    if (!anchor) return Response.json({ error: 'date doit être au format YYYY-MM-DD.' }, { status: 400 });
    const scope = body?.scope === 'week' ? 'week' : 'day';
    const startDate = parseDate(anchor);
    const dates = new Set();
    for (let i = 0; i < (scope === 'week' ? 7 : 1); i += 1) dates.add(isoDate(addDays(startDate, i)));
    const changes = [];
    const days = (plan?.days || []).map((d) => {
      if (!dates.has(d.date)) return d;
      const retimed = retimeDay(d, config);
      (retimed.sessions || []).forEach((s, index) => {
        const before = (d.sessions || [])[index];
        if (before && before.time !== s.time) {
          changes.push({ date: d.date, index, from: before.time, to: s.time, subject: s.subject, task: s.task, action: 'retime' });
        }
      });
      return retimed;
    });
    if (!changes.length) {
      return Response.json({ success: true, action, changes: [], message: 'Les horaires de cette période étaient déjà cohérents.' });
    }
    if (body?.confirmed !== true) return preview(changes, `Réorganisation de ${changes.length} séance(s)`);
    return save({ ...(plan || {}), days: sortDays(days) }, 'Réorganisation des horaires', { changes });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}