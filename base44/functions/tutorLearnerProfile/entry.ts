import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { asArray } from '../../shared/visualTutorState.ts';
import {
  buildLearnerHistory,
  deriveAssumptions,
  mergeAssumptions,
  activePreferences,
} from '../../shared/learnerProfile.ts';

// Profil d'apprentissage : ce que le tuteur a observé, ce qu'il suppose, et les
// préférences déclarées par l'élève. Toute supposition peut être confirmée ou
// corrigée : la correction de l'élève n'est jamais réécrite par le calcul.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || 'read').trim();

    if (action === 'read') {
      const [skillsRes, attemptsRes, observationsRes] = await Promise.all([
        base44.entities.VisualTutorSkill.filter({ created_by_id: user.id }, { limit: 60 }),
        base44.entities.VisualTutorAttempt.filter({ created_by_id: user.id }, { sort: '-created_date', limit: 40 }),
        base44.entities.LearnerObservation.filter({ created_by_id: user.id }, { limit: 60 }),
      ]);
      const observations = asArray(observationsRes);
      const history = buildLearnerHistory({
        skills: asArray(skillsRes),
        attempts: asArray(attemptsRes),
        observations,
      });
      return Response.json({
        history,
        assumptions: mergeAssumptions(deriveAssumptions(history), observations),
        preferences: activePreferences(observations),
      });
    }

    if (action === 'confirm' || action === 'correct') {
      const key = String(body.key || '').trim();
      if (!key) return Response.json({ error: 'key is required' }, { status: 400 });
      const existing =
        asArray(await base44.entities.LearnerObservation.filter({ created_by_id: user.id, key }, { limit: 1 }))[0] || null;
      const payload = {
        key,
        kind: 'assumption',
        statement: String(body.statement || existing?.statement || '').slice(0, 400),
        basis: String(body.basis || existing?.basis || '').slice(0, 300),
        status: action === 'confirm' ? 'confirmed' : 'corrected',
        student_note: String(body.note || '').slice(0, 400),
      };
      const saved = existing
        ? await base44.entities.LearnerObservation.update(existing.id, payload)
        : await base44.entities.LearnerObservation.create(payload);
      return Response.json({ assumption: saved });
    }

    if (action === 'add_preference') {
      const statement = String(body.statement || '').trim();
      if (!statement) return Response.json({ error: 'statement is required' }, { status: 400 });
      const saved = await base44.entities.LearnerObservation.create({
        key: `pref_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        kind: 'preference',
        statement: statement.slice(0, 400),
        status: 'active',
      });
      return Response.json({ preference: saved });
    }

    if (action === 'remove_preference') {
      const id = String(body.id || '').trim();
      if (!id) return Response.json({ error: 'id is required' }, { status: 400 });
      await base44.entities.LearnerObservation.delete(id);
      return Response.json({ ok: true });
    }

    return Response.json({ error: `action inconnue : ${action}` }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}