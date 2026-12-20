import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  DAY_NAMES,
  addDays,
  flattenSessions,
  fmtTime,
  isoDate,
  parseTime,
} from '../../shared/plannerCore.ts';
import {
  cutoffMinutes,
  dayStartMinutes,
  freeSlots,
  maxDailyMinutes,
  remainingMinutes,
  validatePlan,
} from '../../shared/plannerEngine.ts';

// Outil de l'agent « Assistant Planning » : photographie complète et lisible
// du planning de l'utilisateur connecté (tâches, préférences, emploi du temps,
// créneaux bloqués, séances planifiées, ressources de la bibliothèque).
// Toutes les lectures sont faites avec le jeton de l'utilisateur : il ne peut
// jamais voir les données d'un autre élève.

const MAX_TASKS = 150;

function localNow(timezone) {
  const now = new Date();
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', weekday: 'long',
    }).formatToParts(now);
    const get = (t) => parts.find((p) => p.type === t)?.value || '';
    return {
      date: `${get('year')}-${get('month')}-${get('day')}`,
      time: `${get('hour')}:${get('minute')}`,
      weekday: get('weekday'),
      timezone,
    };
  } catch {
    return { date: now.toISOString().slice(0, 10), time: now.toISOString().slice(11, 16), weekday: '', timezone: 'UTC' };
  }
}

function slimTimetable(timetable) {
  if (!timetable) return null;
  const week = (list) => (Array.isArray(list) ? list.map((d) => ({
    day: d?.day || '',
    slots: (d?.slots || []).map((s) => ({ start: s?.start || '', end: s?.end || '', subject: s?.subject || '' })),
  })) : []);
  return {
    weekA: week(timetable.weekA),
    weekB: week(timetable.weekB),
    lunchBreak: timetable.lunchBreak || null,
  };
}

function slimPlan(plan) {
  if (!plan?.days) return null;
  return plan.days.map((day) => ({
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

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const timezone = typeof body?.timezone === 'string' && body.timezone ? body.timezone : 'UTC';

    const [taskPage, profiles, docPage] = await Promise.all([
      base44.entities.StudyTask.filter({ created_by: user.email }, { sort: '-due_date', limit: MAX_TASKS }),
      base44.entities.StudentProfile.filter({ created_by: user.email }),
      base44.entities.Document.filter({ status: 'approved' }, { sort: '-created_date', limit: 30 }).catch(() => ({ items: [] })),
    ]);

    const tasks = (taskPage?.items || []).map((t) => ({
      id: t.id,
      title: t.title || '',
      subject: t.subject || '',
      due_date: t.due_date || null,
      priority: t.priority || 'moyenne',
      duration_minutes: t.duration_minutes || null,
      remaining_minutes: remainingMinutes(t),
      difficulty: t.difficulty || null,
      work_type: t.work_type || null,
      completed: !!t.completed,
      notes: (t.notes || '').slice(0, 300),
    }));

    const profile = Array.isArray(profiles) ? profiles[0] : null;
    const config = profile?.planner_config || {};

    // ── Disponibilités réelles des 7 prochains jours (cours, semaines A/B,
    // créneaux bloqués, séances déjà placées, heure limite de travail) ──
    const occupiedByDate = {};
    flattenSessions(config?.ai_plan).forEach((s) => {
      const start = parseTime(s.time);
      if (start == null) return;
      (occupiedByDate[s.date] = occupiedByDate[s.date] || []).push({ start, end: start + s.duration_minutes });
    });
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    const availability = [];
    for (let i = 0; i < 7; i += 1) {
      const dayDate = addDays(base, i);
      const date = isoDate(dayDate);
      const entries = occupiedByDate[date] || [];
      const slots = freeSlots(date, config, entries);
      const free = slots.reduce((acc, s) => acc + (s.end - s.start), 0);
      availability.push({
        date,
        day_name: DAY_NAMES[dayDate.getDay()],
        available_from: fmtTime(dayStartMinutes(date, config)),
        study_limit: fmtTime(cutoffMinutes(config)),
        free_minutes: Math.min(free, maxDailyMinutes(config)),
        free_slots: slots.map((s) => ({ from: fmtTime(s.start), to: fmtTime(s.end) })),
        planned_minutes: entries.reduce((acc, e) => acc + (e.end - e.start), 0),
      });
    }

    const pending = tasks.filter((t) => !t.completed && t.remaining_minutes > 0);
    const workload = {
      tasks_pending: pending.length,
      remaining_minutes: pending.reduce((acc, t) => acc + t.remaining_minutes, 0),
      max_daily_minutes: maxDailyMinutes(config),
      study_limit: fmtTime(cutoffMinutes(config)),
      by_task: pending.map((t) => ({
        id: t.id,
        title: t.title,
        subject: t.subject,
        due_date: t.due_date,
        priority: t.priority,
        remaining_minutes: t.remaining_minutes,
        difficulty: t.difficulty,
        work_type: t.work_type,
      })),
    };

    const planIssues = validatePlan(config?.ai_plan, config);

    const library = (docPage?.items || []).map((d) => ({
      id: d.id,
      title: d.title || '',
      subject: d.subject || '',
      chapter: d.chapter || '',
      level: d.level || '',
    }));

    return Response.json({
      success: true,
      now: localNow(timezone),
      student: {
        first_name: profile?.first_name || user.full_name || '',
        level: profile?.level || '',
        school_system: profile?.school_system || 'french',
      },
      tasks,
      preferences: {
        wake_time: config?.constraints?.wakeTime || null,
        sleep_time: config?.constraints?.sleepTime || null,
        max_study_per_day: config?.constraints?.maxStudyPerDay || null,
        study_end_time: config?.constraints?.studyEndTime || fmtTime(cutoffMinutes(config)),
        break_minutes: config?.constraints?.breakMinutes || null,
        hobbies: config?.constraints?.hobbies || [],
        transport_mode: config?.constraints?.transportMode || null,
        morning_departure: config?.constraints?.morningDeparture || null,
        evening_returns: config?.constraints?.eveningReturns || {},
      },
      holidays: (config?.constraints?.holidays || []).map((h) => ({
        from: h?.from || null,
        to: h?.to || h?.from || null,
        label: h?.label || 'Vacances',
      })),
      blocked_slots: (config?.blocked_slots || []).map((b) => ({
        day: b.day || null,
        day_idx: b.dayIdx ?? null,
        from: b.from || '',
        to: b.to || '',
        label: b.label || b.type || '',
      })),
      timetable: slimTimetable(config?.timetable),
      week_reference: config?.week_reference || null,
      plan: slimPlan(config?.ai_plan),
      plan_tips: config?.ai_plan?.tips || null,
      plan_issues: planIssues.slice(0, 15),
      plan_issues_blocking: planIssues.filter((i) => i.severity === 'blocking').length,
      availability,
      workload,
      library,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}