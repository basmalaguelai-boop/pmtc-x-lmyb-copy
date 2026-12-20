import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { checkSession, fetchAll, getSettings, requireAdmin } from '../../shared/moderationCore.ts';

const DAY = 86400000;
const isoDay = (v) => new Date(v).toISOString().slice(0, 10);
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const uniq = (arr) => Array.from(new Set(arr.filter(Boolean)));
const avg = (arr) => (arr.length ? arr.reduce((s, v) => s + Number(v || 0), 0) / arr.length : 0);

// Catalogue des fonctionnalités de PMTC : toute nouvelle clé envoyée par
// l'application apparaît automatiquement dans les statistiques.
const FEATURE_CATALOG = [
  ['home', 'Accueil'],
  ['library', 'Bibliothèque de fiches'],
  ['quiz', 'Quiz'],
  ['tutor', 'Tuteur Georgie'],
  ['planner', 'Planning intelligent'],
  ['eval', 'Évaluations et corrections'],
  ['gaming', 'Jeux et parcours'],
  ['matieres', 'Matières et cours'],
  ['oeuvres', 'Œuvres au programme'],
  ['methodo', 'Méthodologie'],
  ['lexique', 'Lexique'],
  ['formulas', 'Formules'],
  ['calculatrice', 'Calculatrice'],
  ['geometrie', 'Géométrie'],
  ['python', 'Python'],
  ['labs', 'Laboratoires'],
  ['bd', 'Bande dessinée'],
  ['boutique', 'Boutique'],
  ['brain', 'Mon cerveau'],
  ['outils', 'Outils'],
  ['histgeo', 'Histoire-Géo'],
  ['revision', 'Révision espacée'],
];

function inHoliday(dateStr, holidays) {
  return (holidays || []).some((h) => h && h.from && h.to && dateStr >= h.from && dateStr <= h.to);
}

async function buildAnalytics(base44, days) {
  const since = Date.now() - days * DAY;
  const [users, profiles, events, docs, feedback, tasks, history, evals, sessions] = await Promise.all([
    base44.asServiceRole.entities.User.list('-created_date', 300),
    base44.asServiceRole.entities.StudentProfile.list('-created_date', 300),
    fetchAll(base44.asServiceRole.entities.ActivityEvent, {}, 3000),
    base44.asServiceRole.entities.Document.list('-created_date', 300),
    base44.asServiceRole.entities.Feedback.list('-created_date', 300),
    base44.asServiceRole.entities.StudyTask.list('-created_date', 300),
    base44.asServiceRole.entities.PlannerHistory.list('-created_date', 300),
    base44.asServiceRole.entities.EvalCorrection.list('-created_date', 300),
    base44.asServiceRole.entities.TutorSession.list('-created_date', 300),
  ]);

  const students = users.filter((u) => u.role !== 'admin');
  const profileByEmail = {};
  profiles.forEach((p) => {
    if (p.created_by_id) profileByEmail[p.created_by_id] = p;
  });

  // ── Activité par élève ──
  const byUser = {};
  events.forEach((e) => {
    if (!e.user_email) return;
    if (!byUser[e.user_email]) byUser[e.user_email] = { days: new Set(), count: 0, first: null, last: null, durations: [], logins: 0 };
    const u = byUser[e.user_email];
    u.days.add(isoDay(e.created_date));
    u.count += 1;
    const t = new Date(e.created_date).getTime();
    if (!u.first || t < u.first) u.first = t;
    if (!u.last || t > u.last) u.last = t;
    if (e.kind === 'session' && Number(e.duration_seconds) > 0) u.durations.push(Number(e.duration_seconds));
    if (e.kind === 'login') u.logins += 1;
  });

  const activeWithin = (ms) => uniq(events.filter((e) => Date.now() - new Date(e.created_date).getTime() <= ms).map((e) => e.user_email)).length;
  const activeNow = uniq(events.filter((e) => Date.now() - new Date(e.created_date).getTime() <= 15 * 60000).map((e) => e.user_email)).length;

  const signups = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = isoDay(new Date(Date.now() - i * DAY));
    signups.push({ date: d, count: students.filter((u) => isoDay(u.created_date) === d).length });
  }

  const byLevelMap = {};
  students.forEach((u) => {
    const p = profileByEmail[u.id];
    const level = (p && p.level) || 'Non renseigné';
    byLevelMap[level] = (byLevelMap[level] || 0) + 1;
  });
  const byLevel = Object.keys(byLevelMap).map((level) => ({ level, count: byLevelMap[level] })).sort((a, b) => b.count - a.count);

  const engagement = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = isoDay(new Date(Date.now() - i * DAY));
    const dayEvents = events.filter((e) => isoDay(e.created_date) === d);
    engagement.push({ date: d, users: uniq(dayEvents.map((e) => e.user_email)).length, events: dayEvents.length });
  }

  const byHour = Array.from({ length: 24 }, (_, h) => ({ hour: h, count: 0 }));
  const byWeekday = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map((d) => ({ day: d, count: 0 }));
  events.forEach((e) => {
    const dt = new Date(e.created_date);
    byHour[dt.getUTCHours()].count += 1;
    byWeekday[dt.getUTCDay()].count += 1;
  });

  // ── Rétention réelle par cohorte d'activité ──
  function retention(offsetDays) {
    let cohort = 0;
    let kept = 0;
    Object.keys(byUser).forEach((email) => {
      const u = byUser[email];
      if (!u.first || Date.now() - u.first < offsetDays * DAY) return;
      cohort += 1;
      const target = u.first + offsetDays * DAY;
      if (Array.from(u.days).some((d) => new Date(d).getTime() >= target)) kept += 1;
    });
    return cohort ? pct(kept, cohort) : null;
  }

  const inactive = students.filter((u) => {
    const activity = byUser[u.email];
    return !activity || Date.now() - activity.last > 30 * DAY;
  }).length;

  // ── Fonctionnalités ──
  const featureMap = {};
  FEATURE_CATALOG.forEach(([key, label]) => {
    featureMap[key] = { key, label, uses: 0, users: new Set(), durations: [], days: new Set(), errors: 0, byDay: {} };
  });
  events.forEach((e) => {
    if (!e.feature) return;
    if (!featureMap[e.feature]) {
      featureMap[e.feature] = { key: e.feature, label: e.label || e.feature, uses: 0, users: new Set(), durations: [], days: new Set(), errors: 0, byDay: {} };
    }
    const f = featureMap[e.feature];
    if (e.kind === 'error') f.errors += 1;
    if (e.kind !== 'session' && e.kind !== 'error') f.uses += 1;
    if (e.user_email) f.users.add(e.user_email);
    if (Number(e.duration_seconds) > 0) f.durations.push(Number(e.duration_seconds));
    const d = isoDay(e.created_date);
    f.days.add(d);
    f.byDay[d] = (f.byDay[d] || 0) + 1;
  });

  const features = Object.values(featureMap)
    .map((f) => {
      const userList = Array.from(f.users);
      const returning = userList.filter((email) => {
        const u = byUser[email];
        return u && u.days.size > 1;
      }).length;
      const reports = feedback.filter((fb) => fb.feature === f.key);
      return {
        key: f.key,
        label: f.label,
        uses: f.uses,
        users: userList.length,
        share: pct(userList.length, students.length),
        avg_minutes: Math.round((avg(f.durations) / 60) * 10) / 10,
        return_rate: pct(returning, userList.length),
        drop_rate: userList.length ? pct(userList.length - returning, userList.length) : 0,
        errors: f.errors,
        reports: reports.length,
        resolved_reports: reports.filter((r) => r.status === 'resolved').length,
        by_day: Object.keys(f.byDay).sort().map((date) => ({ date, count: f.byDay[date] })),
      };
    })
    .sort((a, b) => b.uses - a.uses);

  // ── Planning intelligent ──
  let planUsers = 0;
  let plannedSessions = 0;
  let doneSessions = 0;
  let plannedMinutes = 0;
  let vacationSessions = 0;
  let schoolSessions = 0;
  const plannerSubjects = {};
  profiles.forEach((p) => {
    const pc = p.planner_config || {};
    const plan = pc.ai_plan;
    if (!plan || !Array.isArray(plan.days) || !plan.days.length) return;
    planUsers += 1;
    const holidays = (pc.school_calendar && pc.school_calendar.holidays) || [];
    plan.days.forEach((d) => {
      (d.sessions || []).forEach((s) => {
        plannedSessions += 1;
        if (s.completed) doneSessions += 1;
        plannedMinutes += Number(s.duration_minutes || 45);
        if (inHoliday(d.date, holidays)) vacationSessions += 1;
        else schoolSessions += 1;
        const key = s.subject || 'Autre';
        plannerSubjects[key] = (plannerSubjects[key] || 0) + 1;
      });
    });
  });
  const today = isoDay(new Date());
  const plannerGenerations = history.filter((h) => h.kind === 'plan').length;
  const plannerReorgs = history.filter((h) => /r[ée]organ|retard|fatigu/i.test(h.label || '')).length;

  // ── Fiches de révision ──
  const reviewed = docs.filter((d) => d.last_reviewed_at);
  const validationDelays = reviewed.map((d) => (new Date(d.last_reviewed_at).getTime() - new Date(d.created_date).getTime()) / DAY);
  const missingChapters = {};
  docs.forEach((d) => {
    if (!d.subject || !d.chapter) return;
    missingChapters[d.subject] = missingChapters[d.subject] || {};
    missingChapters[d.subject][d.chapter] = true;
  });

  const ratingValues = sessions.map((s) => Number(s.rating)).filter((r) => r > 0);

  return {
    generated_at: new Date().toISOString(),
    days,
    users: {
      total: users.length,
      students: students.length,
      admins: users.length - students.length,
      new_in_period: students.filter((u) => new Date(u.created_date).getTime() >= since).length,
      active_now: activeNow,
      active_today: activeWithin(DAY),
      active_week: activeWithin(7 * DAY),
      active_month: activeWithin(30 * DAY),
      inactive,
      signups,
      by_level: byLevel,
    },
    retention: { d1: retention(1), d7: retention(7), d30: retention(30) },
    churn: { inactive, rate: pct(inactive, students.length) },
    usage: {
      events: events.length,
      sessions: events.filter((e) => e.kind === 'session').length,
      avg_session_minutes: Math.round((avg(events.filter((e) => e.kind === 'session').map((e) => e.duration_seconds)) / 60) * 10) / 10,
      connections: events.filter((e) => e.kind === 'login').length,
      connections_per_user: students.length
        ? Math.round((events.filter((e) => e.kind === 'login').length / students.length) * 10) / 10
        : 0,
      by_hour: byHour,
      by_weekday: byWeekday,
      engagement,
    },
    features,
    planner: {
      users: planUsers,
      generations: plannerGenerations,
      reorganizations: plannerReorgs,
      tasks_created: tasks.length,
      tasks_done: tasks.filter((t) => t.completed).length,
      tasks_overdue: tasks.filter((t) => !t.completed && t.due_date && d0(t.due_date) < today).length,
      completion_rate: pct(tasks.filter((t) => t.completed).length, tasks.length),
      sessions: plannedSessions,
      sessions_done: doneSessions,
      session_completion_rate: pct(doneSessions, plannedSessions),
      planned_hours: Math.round((plannedMinutes / 60) * 10) / 10,
      vacation_sessions: vacationSessions,
      school_sessions: schoolSessions,
      subjects: Object.keys(plannerSubjects).map((subject) => ({ subject, count: plannerSubjects[subject] })).sort((a, b) => b.count - a.count),
      bac_sessions: evals.filter((e) => e.kind === 'examen').length,
      imports: events.filter((e) => e.feature === 'planner_import').length,
      errors: events.filter((e) => e.kind === 'error' && String(e.feature || '').startsWith('planner')).length,
      satisfaction: null,
      cost: null,
    },
    sheets: {
      total: docs.length,
      pending: docs.filter((d) => (d.moderation_status || 'en_attente') === 'en_attente').length,
      in_review: docs.filter((d) => d.moderation_status === 'en_verification').length,
      changes: docs.filter((d) => d.moderation_status === 'corrections_demandees').length,
      approved: docs.filter((d) => (d.moderation_status === 'validee') || d.status === 'approved').length,
      rejected: docs.filter((d) => (d.moderation_status === 'refusee') || d.status === 'rejected').length,
      flagged: docs.filter((d) => d.moderation_status === 'signalee').length,
      archived: docs.filter((d) => d.moderation_status === 'archivee').length,
      approval_rate: pct(docs.filter((d) => d.status === 'approved').length, docs.length),
      avg_validation_days: validationDelays.length ? Math.round(avg(validationDelays) * 10) / 10 : null,
      top_viewed: docs.slice().sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5).map((d) => ({ title: d.title, value: d.views || 0 })),
      top_downloaded: docs.slice().sort((a, b) => (b.downloads || 0) - (a.downloads || 0)).slice(0, 5).map((d) => ({ title: d.title, value: d.downloads || 0 })),
      top_saved: docs.slice().sort((a, b) => (b.saves || 0) - (a.saves || 0)).slice(0, 5).map((d) => ({ title: d.title, value: d.saves || 0 })),
      subjects: Object.keys(missingChapters).map((subject) => ({ subject, chapters: Object.keys(missingChapters[subject]).length })).sort((a, b) => b.chapters - a.chapters),
      contributors: (() => {
        const map = {};
        docs.forEach((d) => {
          const key = d.submitted_by_email || 'Inconnu';
          if (!map[key]) map[key] = { email: key, name: d.submitted_by_name || key, count: 0, approved: 0 };
          map[key].count += 1;
          if (d.status === 'approved') map[key].approved += 1;
        });
        return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 8);
      })(),
      rating: ratingValues.length ? Math.round(avg(ratingValues) * 10) / 10 : null,
    },
    feedback: {
      total: feedback.length,
      pending: feedback.filter((f) => f.status === 'pending').length,
      resolved: feedback.filter((f) => f.status === 'resolved').length,
      high: feedback.filter((f) => f.priority === 'haute').length,
      by_reason: Object.keys(feedback.reduce((acc, f) => ({ ...acc, [f.reason]: (acc[f.reason] || 0) + 1 }), {})).map((reason) => ({
        reason,
        count: feedback.filter((f) => f.reason === reason).length,
      })),
      satisfaction: ratingValues.length ? Math.round(avg(ratingValues) * 10) / 10 : null,
    },
    technical: {
      errors: events.filter((e) => e.kind === 'error').length,
      ai_calls: events.filter((e) => e.kind === 'ai').length,
      ai_failures: events.filter((e) => e.kind === 'ai' && e.success === false).length,
      ai_cost: null,
      storage_files: docs.filter((d) => d.file_url).length,
      import_issues: events.filter((e) => e.kind === 'error' && String(e.feature || '').includes('import')).length,
      availability: null,
      load_time: null,
    },
  };
}

function d0(v) {
  return String(v).slice(0, 10);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const admin = await requireAdmin(base44);
    if (!admin) {
      return Response.json(
        { ok: false, code: 'forbidden', message: 'Accès réservé aux administrateurs.' },
        { status: 403 }
      );
    }
    const body = await req.json().catch(() => ({}));
    const settings = await getSettings(base44);
    if (!(await checkSession(settings, body.token))) {
      return Response.json(
        { ok: false, code: 'no_session', message: 'Session de modération expirée.' },
        { status: 401 }
      );
    }

    const action = body.action;

    if (action === 'analytics') {
      const days = [7, 30, 90].includes(Number(body.days)) ? Number(body.days) : 30;
      return Response.json({ ok: true, data: await buildAnalytics(base44, days) });
    }

    if (action === 'students') {
      const [users, profiles, actions, docs] = await Promise.all([
        base44.asServiceRole.entities.User.list('-created_date', 300),
        base44.asServiceRole.entities.StudentProfile.list('-created_date', 300),
        base44.asServiceRole.entities.StudentAction.list('-created_date', 300),
        base44.asServiceRole.entities.Document.list('-created_date', 300),
      ]);
      const events = await fetchAll(base44.asServiceRole.entities.ActivityEvent, {}, 3000);
      const profileById = {};
      profiles.forEach((p) => {
        profileById[p.created_by_id] = p;
      });
      const stats = {};
      events.forEach((e) => {
        if (!e.user_email) return;
        if (!stats[e.user_email]) stats[e.user_email] = { count: 0, logins: 0, features: new Set(), last: null, days: new Set() };
        const s = stats[e.user_email];
        s.count += 1;
        if (e.kind === 'login') s.logins += 1;
        if (e.feature) s.features.add(e.feature);
        const t = new Date(e.created_date).getTime();
        if (!s.last || t > s.last) s.last = t;
        s.days.add(isoDay(e.created_date));
      });
      const list = users
        .filter((u) => u.role !== 'admin')
        .map((u) => {
          const p = profileById[u.id] || {};
          const s = stats[u.email] || { count: 0, logins: 0, features: new Set(), last: null, days: new Set() };
          const mine = actions.filter((a) => a.target_user_id === u.id);
          const lastAction = mine[0];
          const docsOfUser = docs.filter((d) => d.submitted_by_email === u.email);
          const daysSince = Math.max(1, Math.round((Date.now() - new Date(u.created_date).getTime()) / DAY));
          return {
            id: u.id,
            name: u.full_name || u.email,
            email: u.email,
            level: p.level || 'Non renseigné',
            school_system: p.school_system || null,
            created_date: u.created_date,
            last_activity: s.last ? new Date(s.last).toISOString() : null,
            account_status: u.account_status || 'active',
            logins: s.logins,
            features_used: s.features.size,
            frequency: Math.round((s.count / daysSince) * 10) / 10,
            contributions: docsOfUser.length,
            sheets_submitted: docsOfUser.length,
            sheets_approved: docsOfUser.filter((d) => d.status === 'approved').length,
            actions_count: mine.length,
            last_action: lastAction ? { action: lastAction.action, justification: lastAction.justification, date: lastAction.created_date } : null,
          };
        })
        .sort((a, b) => (b.last_activity || '').localeCompare(a.last_activity || ''));
      return Response.json({ ok: true, students: list, actions });
    }

    if (action === 'student_action') {
      const targetId = body.target_id;
      const kind = body.kind;
      const justification = String(body.justification || '').trim();
      if (!targetId || !['warning', 'suspension', 'reactivation'].includes(kind) || justification.length < 5) {
        return Response.json({ ok: false, message: 'Justification requise (5 caractères minimum).' }, { status: 400 });
      }
      const target = await base44.asServiceRole.entities.User.get(targetId).catch((e) =>
        e.status === 404 ? null : Promise.reject(e)
      );
      if (!target) return Response.json({ ok: false, message: 'Compte introuvable.' }, { status: 404 });

      const status = kind === 'suspension' ? 'suspended' : kind === 'reactivation' ? 'active' : target.account_status || 'active';
      await base44.asServiceRole.entities.User.update(targetId, {
        account_status: status,
        status_reason: justification,
      });
      const record = await base44.asServiceRole.entities.StudentAction.create({
        target_user_id: targetId,
        target_email: target.email,
        target_name: target.full_name || target.email,
        action: kind,
        justification,
        admin_email: admin.email,
      });
      const titles = {
        warning: 'Avertissement',
        suspension: 'Compte suspendu',
        reactivation: 'Compte réactivé',
      };
      await base44.asServiceRole.entities.StudentNotification.create({
        title: titles[kind],
        body: justification,
        kind: kind === 'suspension' ? 'suspension' : kind === 'warning' ? 'warning' : 'system',
        audience: 'user',
        recipient_id: targetId,
        recipient_email: target.email,
        status: 'sent',
      });
      return Response.json({ ok: true, action: record, account_status: status });
    }

    if (action === 'sheets') {
      const [docs, quizzes] = await Promise.all([
        base44.asServiceRole.entities.Document.list('-created_date', 300),
        base44.asServiceRole.entities.Quiz.filter({ status: 'pending' }, '-created_date', 100),
      ]);
      return Response.json({ ok: true, sheets: docs, quizzes });
    }

    if (action === 'sheet_action') {
      const doc = await base44.asServiceRole.entities.Document.get(body.id).catch((e) =>
        e.status === 404 ? null : Promise.reject(e)
      );
      if (!doc) return Response.json({ ok: false, message: 'Fiche introuvable.' }, { status: 404 });
      const note = String(body.note || '').trim();
      const patch = { last_reviewed_at: new Date().toISOString(), last_reviewed_by: admin.email };
      let notification = null;

      if (body.kind === 'verify') patch.moderation_status = 'en_verification';
      else if (body.kind === 'approve') {
        Object.assign(patch, { moderation_status: 'validee', status: 'approved', reviewer_note: note });
        notification = { title: 'Fiche validée', body: `« ${doc.title} » est publiée dans la bibliothèque.${note ? ` ${note}` : ''}`, kind: 'sheet_decision' };
      } else if (body.kind === 'reject') {
        if (note.length < 5) return Response.json({ ok: false, message: 'Justification requise.' }, { status: 400 });
        Object.assign(patch, { moderation_status: 'refusee', status: 'rejected', reviewer_note: note });
        notification = { title: 'Fiche refusée', body: `« ${doc.title} » n'a pas été publiée. Motif : ${note}`, kind: 'sheet_decision' };
      } else if (body.kind === 'request_changes') {
        if (note.length < 5) return Response.json({ ok: false, message: 'Précise les corrections attendues.' }, { status: 400 });
        Object.assign(patch, { moderation_status: 'corrections_demandees', status: 'pending', reviewer_note: note });
        notification = { title: 'Corrections demandées', body: `« ${doc.title} » : ${note}`, kind: 'sheet_decision' };
      } else if (body.kind === 'flag') {
        Object.assign(patch, { moderation_status: 'signalee' });
      } else if (body.kind === 'unpublish') {
        Object.assign(patch, { moderation_status: 'archivee', status: 'rejected' });
        notification = { title: 'Fiche retirée', body: `« ${doc.title} » a été retirée de la bibliothèque.${note ? ` ${note}` : ''}`, kind: 'sheet_decision' };
      } else if (body.kind === 'archive') {
        Object.assign(patch, { moderation_status: 'archivee' });
      } else if (body.kind === 'classify') {
        if (body.level) patch.level = body.level;
        if (body.subject) patch.subject = body.subject;
        if (body.chapter) patch.chapter = body.chapter;
      } else if (body.kind === 'comment') {
        if (note.length < 2) return Response.json({ ok: false, message: 'Commentaire vide.' }, { status: 400 });
        patch.internal_notes = [
          ...(doc.internal_notes || []),
          { text: note, author: admin.email, date: new Date().toISOString() },
        ];
      } else {
        return Response.json({ ok: false, message: 'Action inconnue.' }, { status: 400 });
      }

      if (body.kind === 'approve' || body.kind === 'request_changes') {
        patch.versions = [
          ...(doc.versions || []),
          { date: new Date().toISOString(), action: body.kind, by: admin.email, note },
        ];
      }

      const updated = await base44.asServiceRole.entities.Document.update(doc.id, patch);
      if (notification && doc.submitted_by_email) {
        const author = await base44.asServiceRole.entities.User.filter({ email: doc.submitted_by_email }, '-created_date', 1);
        const authorId = author && author[0] ? author[0].id : null;
        if (authorId) {
          await base44.asServiceRole.entities.StudentNotification.create({
            title: notification.title,
            body: notification.body,
            kind: notification.kind,
            audience: 'user',
            recipient_id: authorId,
            recipient_email: doc.submitted_by_email,
            status: 'sent',
          });
        }
      }
      return Response.json({ ok: true, sheet: updated });
    }

    if (action === 'sheet_assist') {
      const doc = await base44.asServiceRole.entities.Document.get(body.id).catch((e) =>
        e.status === 404 ? null : Promise.reject(e)
      );
      if (!doc) return Response.json({ ok: false, message: 'Fiche introuvable.' }, { status: 404 });
      const excerpt = [doc.title, doc.description, doc.content, doc.chapter].filter(Boolean).join('\n').slice(0, 6000);
      const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `Tu assistes un modérateur humain de la plateforme éducative PMTC. Analyse cette fiche de révision soumise par un élève (niveau ${doc.level}, matière ${doc.subject}, chapitre ${doc.chapter}). Signale uniquement des problèmes vérifiables : erreurs pédagogiques probables, doublons possibles avec des notions classiques, contenus inappropriés, présence d'informations personnelles (nom, email, téléphone, adresse). Ne prends aucune décision de publication. Sois bref et factuel.\n\nFICHE :\n${excerpt || '(aucun contenu texte fourni, seule une pièce jointe PDF existe)'}`,
        response_json_schema: {
          type: 'object',
          properties: {
            flags: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string' },
                  severity: { type: 'string' },
                  message: { type: 'string' },
                },
                required: ['type', 'message'],
              },
            },
            summary: { type: 'string' },
          },
          required: ['flags', 'summary'],
        },
      });
      const flags = Array.isArray(res && res.flags) ? res.flags : [];
      const updated = await base44.asServiceRole.entities.Document.update(doc.id, {
        ai_flags: flags.map((f) => ({ ...f, checked_at: new Date().toISOString() })),
      });
      return Response.json({ ok: true, flags, summary: (res && res.summary) || '', sheet: updated });
    }

    if (action === 'feedback') {
      const items = await base44.asServiceRole.entities.Feedback.list('-created_date', 300);
      return Response.json({ ok: true, items });
    }

    if (action === 'feedback_action') {
      const patch = { resolved_by: admin.email };
      if (body.priority) patch.priority = body.priority;
      if (body.category) patch.category = body.category;
      if (body.status) patch.status = body.status;
      if (body.note !== undefined) patch.decision_note = String(body.note || '');
      const updated = await base44.asServiceRole.entities.Feedback.update(body.id, patch);
      return Response.json({ ok: true, item: updated });
    }

    if (action === 'notifications') {
      const items = await base44.asServiceRole.entities.StudentNotification.list('-created_date', 200);
      return Response.json({ ok: true, items });
    }

    if (action === 'broadcast') {
      const title = String(body.title || '').trim();
      const message = String(body.body || '').trim();
      const audience = ['all', 'level', 'user'].includes(body.audience) ? body.audience : 'all';
      if (title.length < 3 || message.length < 5) {
        return Response.json({ ok: false, message: 'Titre et message requis.' }, { status: 400 });
      }
      const users = await base44.asServiceRole.entities.User.list('-created_date', 300);
      let recipients = users.filter((u) => u.role !== 'admin');
      if (audience === 'level') {
        const profiles = await base44.asServiceRole.entities.StudentProfile.list('-created_date', 300);
        const ids = new Set(profiles.filter((p) => p.level === body.level).map((p) => p.created_by_id));
        recipients = recipients.filter((u) => ids.has(u.id));
      }
      if (audience === 'user') recipients = recipients.filter((u) => u.id === body.recipient_id);
      if (!recipients.length) {
        return Response.json({ ok: false, message: 'Aucun destinataire pour cette sélection.' }, { status: 400 });
      }
      const scheduled = body.scheduled_for ? new Date(body.scheduled_for) : null;
      const batchId = crypto.randomUUID();
      const rows = recipients.map((u) => ({
        title,
        body: message,
        kind: 'announcement',
        audience,
        level: audience === 'level' ? body.level : '',
        recipient_id: u.id,
        recipient_email: u.email,
        scheduled_for: scheduled ? scheduled.toISOString() : new Date().toISOString(),
        status: scheduled && scheduled.getTime() > Date.now() ? 'scheduled' : 'sent',
        batch_id: batchId,
      }));
      for (let i = 0; i < rows.length; i += 100) {
        await base44.asServiceRole.entities.StudentNotification.bulkCreate(rows.slice(i, i + 100));
      }
      return Response.json({ ok: true, sent: rows.length, batch_id: batchId, scheduled: Boolean(scheduled) });
    }

    if (action === 'security') {
      const [actions, events] = await Promise.all([
        base44.asServiceRole.entities.StudentAction.list('-created_date', 100),
        base44.asServiceRole.entities.ActivityEvent.list('-created_date', 200),
      ]);
      return Response.json({
        ok: true,
        actions,
        errors: events.filter((e) => e.kind === 'error').slice(0, 20),
        logins: events.filter((e) => e.kind === 'login').slice(0, 20),
        pin_updated_at: settings.pin_updated_at || null,
      });
    }

    return Response.json({ ok: false, message: 'Action inconnue.' }, { status: 400 });
  } catch (error) {
    return Response.json({ ok: false, message: error.message }, { status: 500 });
  }
}