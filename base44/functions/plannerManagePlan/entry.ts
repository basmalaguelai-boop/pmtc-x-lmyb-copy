import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  DAY_MS,
  clean,
  isoDate,
  parseDate,
  normalizeDate,
  normalizeTime,
  durationMinutes,
  findSession,
  removeSession,
  replaceSessions,
  moveSession,
  retimeDay,
  loadPlanner,
  savePlan,
  pushHistory,
  slimPlan,
  sortDays,
  checkConflicts,
} from '../../shared/plannerCore.ts';
import {
  planWork,
  lightenDay,
  redistributeUncompleted,
  validatePlan,
  validateSession,
  hasBlocking,
  suggestSlot,
  remainingMinutes,
  maxDailyMinutes,
} from '../../shared/plannerEngine.ts';

// Outil de l'agent « Assistant Planning » : construction et réorganisation du
// planning. Toute la mécanique (créneaux réels, cours, semaines A/B, créneaux
// bloqués, heure limite, charge quotidienne, pauses, découpage pédagogique,
// échéances) est calculée par le moteur déterministe — jamais par le modèle.
// Les actions qui touchent plusieurs séances renvoient d'abord une proposition
// chiffrée, avec ce qui ne rentre pas.

const ACTIONS = [
  'generate',
  'urgent',
  'spread_task',
  'lighten_day',
  'redistribute',
  'reorganize_day',
  'regenerate_pending',
  'shift_uncompleted',
  'validate',
  'clear_plan',
  'move_session',
  'set_time',
  'toggle_session',
  'remove_session',
];

const fmtDuration = (mins) => {
  const m = Math.max(0, Math.round(Number(mins) || 0));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (!h) return `${r} min`;
  return r ? `${h} h ${String(r).padStart(2, '0')}` : `${h} h`;
};

function summaryText(report) {
  if (!report?.needed_minutes) return 'Aucun travail restant à placer.';
  const parts = [
    `${fmtDuration(report.needed_minutes)} de travail à placer`,
    `${fmtDuration(report.planned_minutes)} placées`,
  ];
  if (report.missing_minutes > 0) {
    parts.push(`${fmtDuration(report.missing_minutes)} qui ne rentrent pas avant les échéances`);
  }
  return `${parts.join(' · ')}.`;
}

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

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const save = async (nextPlan, label, extra = {}) => {
      await pushHistory(base44, { kind: 'plan', label, payload: { plan } });
      await savePlan(base44, profile, config, nextPlan);
      return Response.json({ success: true, action, label, plan: slimPlan(nextPlan), ...extra });
    };

    const loadTasks = async () => {
      const page = await base44.entities.StudyTask.filter({ created_by: user.email }, { sort: '-due_date', limit: 150 });
      return page?.items || [];
    };

    const preview = (built, label, extra = {}) =>
      Response.json({
        success: false,
        needs_confirmation: true,
        preview: true,
        action,
        label,
        proposal: slimPlan({ days: built.days }),
        report: built.report,
        summary: summaryText(built.report),
        changes: (built.created || []).map((s) => ({
          date: s.date,
          time: s.time,
          duration: `${s.minutes} min`,
          subject: s.subject,
          task: s.task,
          phase: s.phase,
          action: 'create',
        })),
        message: `${label}. ${summaryText(built.report)} Annonce le planning jour par jour (date, heure, matière, étape), dis clairement ce qui ne rentre pas s'il y a un manque, demande l'accord de l'élève, puis rappelle cet outil avec confirmed=true.`,
        ...extra,
      });

    // ── Génération / régénération ──
    if (action === 'generate' || action === 'urgent' || action === 'regenerate_pending') {
      const tasks = await loadTasks();
      const pending = tasks.filter((t) => !t.completed && remainingMinutes(t) > 0);
      const isUrgent = (t) => {
        if (t.priority === 'haute') return true;
        if (!t.due_date) return false;
        const due = parseDate(t.due_date);
        if (!due) return false;
        return Math.round((due - today) / DAY_MS) <= 3;
      };
      const pool = action === 'urgent' ? pending.filter(isUrgent) : pending;
      if (!pool.length) {
        return Response.json({
          success: false,
          action,
          message:
            action === 'urgent'
              ? "Aucun devoir urgent à planifier (aucun retard, aucune échéance sous 3 jours, aucune priorité haute)."
              : "Aucun devoir en attente : ajoute d'abord un devoir avec une échéance et une durée.",
        });
      }
      const built = planWork({
        tasks: pool,
        config,
        plan,
        today,
        horizonDays: 21,
        onlyTaskIds: pool.map((t) => t.id),
      });
      const label = action === 'urgent' ? 'Planning des devoirs urgents' : 'Planning de la période';
      if (body?.confirmed !== true) return preview(built, label);

      const nextPlan = {
        days: sortDays(built.days),
        tips: 'Séances réparties selon les créneaux réels, les échéances et la progression pédagogique.',
        generated_at: isoDate(today),
      };
      const count = (built.created || []).length;
      return save(nextPlan, label, {
        report: built.report,
        summary: summaryText(built.report),
        sessions_count: count,
        tasks_count: pool.length,
        days_count: built.days.length,
      });
    }

    // ── Répartir un devoir précis ──
    if (action === 'spread_task') {
      const taskId = clean(body?.task_id, 60);
      if (!taskId) return Response.json({ error: "task_id est requis : retrouve le devoir avec l'action search." }, { status: 400 });
      const task = await base44.entities.StudyTask.get(taskId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!task || (task.created_by_id && task.created_by_id !== user.id)) {
        return Response.json({ error: 'Devoir introuvable pour cet élève.' }, { status: 404 });
      }
      const spread = Math.max(2, Math.min(10, Math.round(Number(body?.days) || 3)));
      const built = planWork({
        tasks: [task],
        config,
        plan,
        today,
        fromDate: normalizeDate(body?.start_date) || isoDate(today),
        horizonDays: 21,
        onlyTaskIds: [task.id],
        spread,
      });
      const label = `Répartition de « ${task.title} » sur ${spread} jours`;
      if (body?.confirmed !== true) return preview(built, label);
      return save({ days: sortDays(built.days), tips: 'Devoir réparti en séances courtes et régulières.' }, label, {
        report: built.report,
        summary: summaryText(built.report),
      });
    }

    // ── Alléger une journée ──
    if (action === 'lighten_day') {
      const date = normalizeDate(body?.date);
      if (!date) return Response.json({ error: 'date doit être au format YYYY-MM-DD.' }, { status: 400 });
      const tasks = await loadTasks();
      const result = lightenDay({ plan, config, tasks, date });
      if (!result.changes.length && !result.unplaced.length) {
        return Response.json({
          success: true,
          action,
          changes: [],
          message: result.kept.length
            ? "Cette journée ne contient que des séances urgentes : rien à reporter."
            : 'Aucune séance à alléger ce jour-là.',
        });
      }
      const keptText = result.kept.length
        ? `Conservé : ${result.kept.map((s) => `${s.time} ${s.subject || s.task}`).join(', ')}.`
        : 'Rien conservé.';
      const payload = {
        changes: result.changes,
        kept: result.kept,
        unplaced: result.unplaced,
        moved: result.moved,
        message: `${result.moved} séance(s) reportée(s). ${keptText}${
          result.unplaced.length ? ` ${result.unplaced.length} séance(s) sans créneau disponible : à arbitrer avec l'élève.` : ''
        }`,
      };
      if (body?.confirmed !== true) {
        return Response.json({
          success: false,
          needs_confirmation: true,
          preview: true,
          action,
          proposal: slimPlan({ days: result.days }),
          ...payload,
          message: `${payload.message} Demande l'accord de l'élève, puis rappelle cet outil avec confirmed=true.`,
        });
      }
      return save({ ...(plan || {}), days: sortDays(result.days) }, `Journée du ${date} allégée`, payload);
    }

    // ── Redistribuer le travail non terminé ──
    if (action === 'redistribute' || action === 'shift_uncompleted') {
      const result = redistributeUncompleted({ plan, config, today });
      if (!result.changes.length && !result.unplaced.length) {
        return Response.json({ success: true, action, moved: 0, message: 'Aucune séance passée non terminée.' });
      }
      const payload = {
        changes: result.changes,
        unplaced: result.unplaced,
        moved: result.moved,
        message: `${result.moved} séance(s) non réalisée(s) replacée(s) dans un créneau réel.${
          result.unplaced.length ? ` ${result.unplaced.length} séance(s) ne rentrent pas : à arbitrer avec l'élève.` : ''
        }`,
      };
      if (body?.confirmed !== true) {
        return Response.json({
          success: false,
          needs_confirmation: true,
          preview: true,
          action,
          proposal: slimPlan({ days: result.days }),
          ...payload,
          message: `${payload.message} Demande l'accord de l'élève, puis rappelle cet outil avec confirmed=true.`,
        });
      }
      return save({ ...(plan || {}), days: sortDays(result.days) }, 'Redistribution du travail non terminé', payload);
    }

    // ── Validation du planning actuel ──
    if (action === 'validate') {
      const issues = validatePlan(plan, config);
      return Response.json({
        success: true,
        action,
        issues,
        blocking: issues.filter((i) => i.severity === 'blocking').length,
        warnings: issues.filter((i) => i.severity === 'warning').length,
        max_daily_minutes: maxDailyMinutes(config),
      });
    }

    if (action === 'reorganize_day') {
      const date = normalizeDate(body?.date);
      if (!date) return Response.json({ error: 'date doit être au format YYYY-MM-DD.' }, { status: 400 });
      const day = (plan?.days || []).find((d) => d.date === date);
      if (!day) return Response.json({ error: `Aucune journée ${date} dans le planning.` }, { status: 404 });
      const retimed = retimeDay(day, config);
      const changes = [];
      (retimed.sessions || []).forEach((s, index) => {
        const before = (day.sessions || [])[index];
        if (before && before.time !== s.time) {
          changes.push({ date, index, from: before.time, to: s.time, subject: s.subject, task: s.task, action: 'retime' });
        }
      });
      if (!changes.length) {
        return Response.json({ success: true, action, changes: [], message: 'Les horaires de cette journée étaient déjà cohérents.' });
      }
      if (body?.confirmed !== true) {
        return Response.json({
          success: false,
          needs_confirmation: true,
          preview: true,
          action,
          changes,
          message: `${changes.length} séance(s) seraient décalées le ${date}. Annonce le détail, demande l'accord, puis rappelle cet outil avec confirmed=true.`,
        });
      }
      const days = (plan?.days || []).map((d) => (d.date === date ? retimed : d));
      return save({ ...plan, days }, `Journée du ${date} réorganisée`, { changes });
    }

    if (action === 'clear_plan') {
      if (body?.confirmed !== true) {
        return Response.json({
          success: false,
          needs_confirmation: true,
          message: "Effacement non effectué : demande l'accord de l'élève, puis rappelle cet outil avec confirmed=true.",
        });
      }
      await pushHistory(base44, { kind: 'plan', label: 'Planning effacé', payload: { plan } });
      const nextConfig = { ...config };
      delete nextConfig.ai_plan;
      await base44.entities.StudentProfile.update(profile.id, { planner_config: nextConfig });
      return Response.json({ success: true, action, message: 'Planning effacé.' });
    }

    // ── Actions sur une séance existante (validation avant enregistrement) ──
    const date = normalizeDate(body?.date);
    const index = Number(body?.index);
    const found = findSession(plan, date, index);
    if (!found) return Response.json({ error: `Aucune séance à l'index ${index} le ${date || '?'}.` }, { status: 404 });

    if (action === 'toggle_session') {
      const completed = body?.completed === undefined ? !found.session.completed : !!body.completed;
      const updated = { ...found.session, completed };
      const nextPlan = replaceSessions(plan, date, (sessions) => sessions.map((s, j) => (j === index ? updated : s)));
      const saved = await save(nextPlan, completed ? `Séance terminée le ${date}` : `Séance rouverte le ${date}`, {
        completed,
        session: { date, index, ...updated },
      });
      if (completed && found.session.task_id) {
        const task = await base44.entities.StudyTask.get(found.session.task_id).catch(() => null);
        if (task && (!task.created_by_id || task.created_by_id === user.id)) {
          const left = Math.max(0, remainingMinutes(task) - durationMinutes(found.session, 30));
          await base44.entities.StudyTask.update(task.id, { remaining_minutes: left }).catch(() => null);
        }
      }
      return saved;
    }

    if (action === 'set_time' || action === 'move_session') {
      const time = normalizeTime(body?.time);
      const toDate = action === 'move_session' ? normalizeDate(body?.to_date) : date;
      const targetDate = toDate || date;
      const candidate = { ...found.session, time: time || found.session.time };
      if (action === 'move_session') {
        if (!toDate) return Response.json({ error: 'to_date doit être au format YYYY-MM-DD.' }, { status: 400 });
        candidate.shifted = true;
        if (!time) candidate.time = suggestSlot({ plan, config, date: targetDate, minutes: durationMinutes(found.session, 30) }) || found.session.time;
      } else if (!time) {
        return Response.json({ error: 'time doit être au format HH:MM.' }, { status: 400 });
      }

      const issues = validateSession({
        plan,
        config,
        date: targetDate,
        session: candidate,
        ignoreIndex: targetDate === date ? index : null,
      });
      if (hasBlocking(issues) && body?.allow_conflict !== true) {
        const suggestion = suggestSlot({ plan, config, date: targetDate, minutes: durationMinutes(found.session, 30) });
        return Response.json({
          success: false,
          blocked: true,
          action,
          issues,
          suggested_time: suggestion,
          message: `Déplacement refusé : ${issues.filter((i) => i.severity === 'blocking').map((i) => i.message).join(' ')} Propose ${suggestion ? `le créneau libre de ${suggestion}` : 'un autre jour'} à l'élève.`,
        });
      }

      const nextPlan = targetDate === date
        ? replaceSessions(plan, date, (sessions) => sessions.map((s, j) => (j === index ? candidate : s)))
        : moveSession(plan, date, index, targetDate, candidate);
      return save(nextPlan, `Séance déplacée au ${targetDate}`, {
        session: { date: targetDate, index, ...candidate },
        conflicts: checkConflicts(candidate, targetDate, config),
        issues,
      });
    }

    if (action === 'remove_session') {
      if (body?.confirmed !== true) {
        return Response.json({
          success: false,
          needs_confirmation: true,
          session: { date, index, subject: found.session.subject, task: found.session.task, time: found.session.time },
          message: "Suppression non effectuée : demande l'accord de l'élève, puis rappelle cet outil avec confirmed=true.",
        });
      }
      const nextPlan = removeSession(plan, date, index);
      return save(nextPlan, `Séance supprimée le ${date}`, {
        removed: { date, subject: found.session.subject, task: found.session.task },
      });
    }

    return Response.json({ error: `Action non prise en charge : ${action}.` }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}