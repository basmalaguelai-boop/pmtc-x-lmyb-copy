import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Journalisation réelle des usages : une ligne par session et par fonctionnalité.
// Aucun contenu privé n'est enregistré (pas de message, pas de note personnelle).
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ ok: false }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = body.action || 'create';

    if (action === 'update') {
      if (!body.id) return Response.json({ ok: false }, { status: 400 });
      const record = await base44.entities.ActivityEvent.get(body.id).catch((e) =>
        e.status === 404 ? null : Promise.reject(e)
      );
      if (!record || record.created_by_id !== user.id) return Response.json({ ok: false }, { status: 403 });
      await base44.entities.ActivityEvent.update(body.id, {
        duration_seconds: Math.max(0, Math.round(Number(body.duration_seconds) || 0)),
      });
      return Response.json({ ok: true });
    }

    const kind = ['session', 'feature', 'ai', 'error', 'login', 'sheet', 'planner'].includes(body.kind)
      ? body.kind
      : 'feature';

    const record = await base44.entities.ActivityEvent.create({
      kind,
      feature: body.feature ? String(body.feature).slice(0, 80) : '',
      label: body.label ? String(body.label).slice(0, 120) : '',
      user_email: user.email,
      user_name: user.full_name || '',
      level: body.level ? String(body.level).slice(0, 40) : '',
      subject: body.subject ? String(body.subject).slice(0, 80) : '',
      duration_seconds: Math.max(0, Math.round(Number(body.duration_seconds) || 0)),
      success: body.success !== false,
      meta: body.meta && typeof body.meta === 'object' ? body.meta : {},
    });
    return Response.json({ ok: true, id: record.id });
  } catch (error) {
    return Response.json({ ok: false, message: error.message }, { status: 500 });
  }
}