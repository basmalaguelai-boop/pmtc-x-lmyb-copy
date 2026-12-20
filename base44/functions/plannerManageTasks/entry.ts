import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { DAY_MS, clean, normalizeDate, parseDate, pushHistory } from '../../shared/plannerCore.ts';

// Outil de l'agent « Assistant Planning » : gestion des devoirs (StudyTask).
// Créer, modifier, terminer/rouvrir, supprimer, retrouver un devoir à partir
// d'une description naturelle, lister les devoirs en retard ou urgents, et
// associer un devoir à un chapitre ou à une ressource de la bibliothèque.
// Chaque accès est filtré sur l'élève connecté ; les suppressions conservent
// l'état précédent pour permettre l'annulation.

const PRIORITIES = ['haute', 'moyenne', 'basse'];
const DIFFICULTIES = ['facile', 'moyenne', 'difficile'];
const WORK_TYPES = ['revision', 'exercices', 'controle', 'projet', 'lecture', 'devoir'];
const ACTIONS = ['create', 'update', 'complete', 'delete', 'search', 'list', 'link'];

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

function scoreTask(task, tokens) {
  const hay = norm(`${task.title} ${task.subject} ${task.notes || ''} ${task.chapter || ''}`);
  let score = 0;
  for (const token of tokens) {
    if (token.length < 2) continue;
    if (hay.includes(token)) score += token.length;
  }
  return score;
}

function shape(task) {
  return {
    id: task.id,
    title: task.title || '',
    subject: task.subject || '',
    due_date: task.due_date || null,
    priority: task.priority || 'moyenne',
    duration_minutes: task.duration_minutes || null,
    remaining_minutes: task.remaining_minutes ?? task.duration_minutes ?? null,
    difficulty: task.difficulty || null,
    work_type: task.work_type || null,
    completed: !!task.completed,
    notes: (task.notes || '').slice(0, 300),
    chapter: task.chapter || '',
    resource_id: task.resource_id || '',
    resource_label: task.resource_label || '',
  };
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

    async function ownTask(taskId) {
      if (!taskId) return null;
      const record = await base44.entities.StudyTask.get(taskId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!record) return null;
      if (record.created_by_id && record.created_by_id !== user.id) return null;
      return record;
    }

    if (action === 'search') {
      const query = clean(body?.query, 160);
      const page = await base44.entities.StudyTask.filter({ created_by: user.email }, { sort: '-due_date', limit: 150 });
      const tasks = page?.items || [];
      const tokens = norm(query).split(' ').filter(Boolean);
      const matches = tasks
        .map((t) => ({ task: t, score: tokens.length ? scoreTask(t, tokens) : 1 }))
        .filter((m) => m.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 10)
        .map((m) => shape(m.task));
      return Response.json({ success: true, action, query, count: matches.length, tasks: matches });
    }

    if (action === 'list') {
      const filter = clean(body?.filter, 20) || 'pending';
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const page = await base44.entities.StudyTask.filter({ created_by: user.email }, { sort: '-due_date', limit: 150 });
      const tasks = page?.items || [];
      const daysLeft = (t) => (t.due_date && parseDate(t.due_date) ? Math.round((parseDate(t.due_date) - today) / DAY_MS) : null);
      const selected = tasks.filter((t) => {
        const d = daysLeft(t);
        if (filter === 'completed') return !!t.completed;
        if (t.completed) return false;
        if (filter === 'overdue') return d != null && d < 0;
        if (filter === 'urgent') return t.priority === 'haute' || (d != null && d <= 3);
        if (filter === 'upcoming') return d == null || d > 3;
        return true;
      });
      const sorted = selected.sort((a, b) => {
        const da = a.due_date ? parseDate(a.due_date)?.getTime() || 0 : Number.MAX_SAFE_INTEGER;
        const db = b.due_date ? parseDate(b.due_date)?.getTime() || 0 : Number.MAX_SAFE_INTEGER;
        return da - db;
      });
      return Response.json({
        success: true,
        action,
        filter,
        count: sorted.length,
        tasks: sorted.slice(0, 40).map((t) => ({ ...shape(t), days_left: daysLeft(t) })),
      });
    }

    if (action === 'create') {
      const title = clean(body?.title, 200);
      const subject = clean(body?.subject, 80);
      const due_date = normalizeDate(body?.due_date);
      const missing = [];
      if (!title) missing.push('title');
      if (!subject) missing.push('subject');
      if (!due_date) missing.push('due_date');
      if (missing.length) {
        return Response.json(
          { error: `Informations manquantes : ${missing.join(', ')}. Demande-les à l'élève avant de créer le devoir.`, missing },
          { status: 400 },
        );
      }
      const priority = PRIORITIES.includes(body?.priority) ? body.priority : 'moyenne';
      const duration = Number(body?.duration_minutes);
      const remaining = Number(body?.remaining_minutes);
      // La durée estimée suit la charge annoncée : 6 h de révision ne doivent
      // pas s'afficher comme un devoir de 30 minutes.
      const estimated = Number.isFinite(duration) && duration > 0
        ? Math.min(600, Math.round(duration))
        : Number.isFinite(remaining) && remaining > 0
          ? Math.min(600, Math.round(remaining))
          : 30;
      const record = await base44.entities.StudyTask.create({
        title,
        subject,
        due_date,
        priority,
        duration_minutes: estimated,
        remaining_minutes: Number.isFinite(remaining) && remaining >= 0 ? Math.min(1200, Math.round(remaining)) : estimated,
        difficulty: DIFFICULTIES.includes(body?.difficulty) ? body.difficulty : null,
        work_type: WORK_TYPES.includes(body?.work_type) ? body.work_type : null,
        completed: false,
        notes: clean(body?.notes, 500),
        chapter: clean(body?.chapter, 120),
        resource_id: clean(body?.resource_id, 60),
        resource_label: clean(body?.resource_label, 160),
      });
      return Response.json({ success: true, action, task: shape(record) });
    }

    if (action === 'update') {
      const record = await ownTask(clean(body?.task_id, 60));
      if (!record) return Response.json({ error: 'Devoir introuvable pour cet élève.' }, { status: 404 });
      const patch = {};
      if (body?.title !== undefined) patch.title = clean(body.title, 200);
      if (body?.subject !== undefined) patch.subject = clean(body.subject, 80);
      if (body?.due_date !== undefined) {
        const d = normalizeDate(body.due_date);
        if (!d) return Response.json({ error: 'due_date doit être au format YYYY-MM-DD.' }, { status: 400 });
        patch.due_date = d;
      }
      if (body?.priority !== undefined) patch.priority = PRIORITIES.includes(body.priority) ? body.priority : record.priority;
      if (body?.duration_minutes !== undefined) {
        const duration = Number(body.duration_minutes);
        if (Number.isFinite(duration) && duration > 0) patch.duration_minutes = Math.min(600, Math.round(duration));
      }
      if (body?.remaining_minutes !== undefined) {
        const remaining = Number(body.remaining_minutes);
        if (Number.isFinite(remaining) && remaining >= 0) patch.remaining_minutes = Math.min(1200, Math.round(remaining));
      }
      if (body?.difficulty !== undefined) patch.difficulty = DIFFICULTIES.includes(body.difficulty) ? body.difficulty : null;
      if (body?.work_type !== undefined) patch.work_type = WORK_TYPES.includes(body.work_type) ? body.work_type : null;
      if (patch.duration_minutes && patch.remaining_minutes === undefined && !record.completed) {
        patch.remaining_minutes = patch.duration_minutes;
      }
      if (body?.notes !== undefined) patch.notes = clean(body.notes, 500);
      if (body?.completed !== undefined) patch.completed = !!body.completed;
      if (body?.chapter !== undefined) patch.chapter = clean(body.chapter, 120);
      if (body?.resource_id !== undefined) patch.resource_id = clean(body.resource_id, 60);
      if (body?.resource_label !== undefined) patch.resource_label = clean(body.resource_label, 160);
      if (!Object.keys(patch).length) return Response.json({ error: 'Aucun champ à modifier.' }, { status: 400 });
      const updated = await base44.entities.StudyTask.update(record.id, patch);
      return Response.json({ success: true, action, task: shape(updated) });
    }

    if (action === 'complete') {
      const record = await ownTask(clean(body?.task_id, 60));
      if (!record) return Response.json({ error: 'Devoir introuvable pour cet élève.' }, { status: 404 });
      const completed = body?.completed === undefined ? true : !!body.completed;
      const updated = await base44.entities.StudyTask.update(record.id, {
        completed,
        ...(completed ? { remaining_minutes: 0 } : {}),
      });
      return Response.json({ success: true, action, task: shape(updated) });
    }

    if (action === 'link') {
      const record = await ownTask(clean(body?.task_id, 60));
      if (!record) return Response.json({ error: 'Devoir introuvable pour cet élève.' }, { status: 404 });
      const patch = {};
      if (body?.chapter !== undefined) patch.chapter = clean(body.chapter, 120);
      if (body?.resource_id !== undefined) {
        const docId = clean(body.resource_id, 60);
        if (docId) {
          const doc = await base44.entities.Document.get(docId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
          if (!doc) return Response.json({ error: 'Ressource introuvable dans la bibliothèque.' }, { status: 404 });
          patch.resource_id = doc.id;
          patch.resource_label = clean(doc.title, 160);
          if (patch.chapter === undefined && doc.chapter) patch.chapter = clean(doc.chapter, 120);
        } else {
          patch.resource_id = '';
          patch.resource_label = '';
        }
      }
      if (body?.resource_label !== undefined && patch.resource_label === undefined) {
        patch.resource_label = clean(body.resource_label, 160);
      }
      if (!Object.keys(patch).length) {
        return Response.json({ error: 'Indique un chapitre ou une ressource à associer.' }, { status: 400 });
      }
      const updated = await base44.entities.StudyTask.update(record.id, patch);
      return Response.json({ success: true, action, task: shape(updated) });
    }

    // Suppression : jamais sans confirmation explicite ; état précédent conservé.
    const record = await ownTask(clean(body?.task_id, 60));
    if (!record) return Response.json({ error: 'Devoir introuvable pour cet élève.' }, { status: 404 });
    if (body?.confirmed !== true) {
      return Response.json({
        success: false,
        needs_confirmation: true,
        task: { id: record.id, title: record.title, subject: record.subject, due_date: record.due_date },
        message: "Suppression non effectuée : demande l'accord explicite de l'élève, puis rappelle cet outil avec confirmed=true.",
      });
    }
    await pushHistory(base44, {
      kind: 'task',
      label: `Devoir supprimé : ${record.title || 'sans titre'}`,
      payload: {
        task: {
          title: record.title,
          subject: record.subject,
          due_date: record.due_date,
          priority: record.priority,
          duration_minutes: record.duration_minutes,
          completed: record.completed,
          notes: record.notes,
          chapter: record.chapter,
          resource_id: record.resource_id,
          resource_label: record.resource_label,
        },
      },
    });
    await base44.entities.StudyTask.delete(record.id);
    return Response.json({ success: true, action: 'delete', deleted: { id: record.id, title: record.title } });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}