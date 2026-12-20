import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { clean, loadPlanner, savePlannerConfig } from '../../shared/plannerCore.ts';

// Outil de l'agent « Assistant Planning » : annulation de la dernière
// modification réversible (planning, préférences, ou devoir supprimé). L'état
// précédent est restauré puis l'entrée d'historique est consommée.

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    await req.json().catch(() => ({}));

    const page = await base44.entities.PlannerHistory.filter({}, { sort: '-created_date', limit: 1 });
    const entry = (page?.items || [])[0];
    if (!entry) {
      return Response.json({ success: false, message: "Aucune modification récente à annuler." }, { status: 404 });
    }

    const { profile, config } = await loadPlanner(base44, user);
    if (!profile) return Response.json({ error: 'Profil élève introuvable.' }, { status: 404 });

    if (entry.kind === 'plan') {
      await savePlannerConfig(base44, profile, { ...config, ai_plan: entry.payload?.plan || null });
    } else if (entry.kind === 'preferences') {
      await savePlannerConfig(base44, profile, {
        ...config,
        constraints: entry.payload?.constraints ?? null,
        blocked_slots: entry.payload?.blocked_slots ?? [],
      });
    } else if (entry.kind === 'task') {
      const t = entry.payload?.task || {};
      if (!t.title || !t.subject || !t.due_date) {
        return Response.json({ success: false, message: "Cette suppression ne peut pas être annulée automatiquement." }, { status: 422 });
      }
      await base44.entities.StudyTask.create({
        title: clean(t.title, 200),
        subject: clean(t.subject, 80),
        due_date: t.due_date,
        priority: ['haute', 'moyenne', 'basse'].includes(t.priority) ? t.priority : 'moyenne',
        duration_minutes: Number(t.duration_minutes) > 0 ? Number(t.duration_minutes) : 30,
        completed: !!t.completed,
        notes: clean(t.notes, 500),
        chapter: clean(t.chapter, 120),
        resource_id: clean(t.resource_id, 60),
        resource_label: clean(t.resource_label, 160),
      });
    } else {
      return Response.json({ success: false, message: 'Type de modification inconnu.' }, { status: 400 });
    }

    await base44.entities.PlannerHistory.delete(entry.id);
    return Response.json({
      success: true,
      restored: entry.kind,
      label: entry.label,
      message: `Annulé : ${entry.label}.`,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}