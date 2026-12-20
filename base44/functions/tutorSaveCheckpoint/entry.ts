import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const STEPS = ['diagnostic', 'explication', 'question_attente', 'retour', 'nouvelle_etape', 'exercice_autonome', 'bilan'];

// save_session_checkpoint — état sauvegardé permettant une reprise exacte :
// étape courante, question en attente, objectif, points clés, prochaine étape.
// Verrou de révision : deux onglets ne s'écrasent pas silencieusement.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const sessionId = String(body.session_id || '').trim();
    const requestId = String(body.request_id || '').trim();
    if (!sessionId) return Response.json({ error: 'session_id is required' }, { status: 400 });

    const session = await base44.entities.VisualTutorSession
      .get(sessionId)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!session) return Response.json({ error: 'Not found' }, { status: 404 });
    if (session.created_by_id && session.created_by_id !== user.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const processed = Array.isArray(session.processed_requests) ? session.processed_requests : [];
    if (requestId && processed.includes(requestId)) {
      return Response.json({ duplicate: true, revision: session.revision || 0 });
    }

    // Métadonnée technique : le lien vers la conversation de l'agent se pose
    // une seule fois, sans toucher à l'état pédagogique ni à la révision.
    const onlyConversationLink =
      body.agent_conversation_id &&
      !body.current_step &&
      !body.next_step &&
      !body.pending_question &&
      body.objective === undefined &&
      body.key_points === undefined;

    if (onlyConversationLink && !session.agent_conversation_id) {
      const linked = await base44.entities.VisualTutorSession.update(session.id, {
        agent_conversation_id: String(body.agent_conversation_id),
      });
      return Response.json({ linked: true, revision: linked.revision || 0 });
    }

    const currentRevision = Number(session.revision || 0);
    const expected = body.expected_revision;
    if (expected !== undefined && expected !== null && Number(expected) !== currentRevision) {
      return Response.json(
        { error: 'revision_conflict', revision: currentRevision, message: 'Rechargez l’état de la séance avant d’enregistrer.' },
        { status: 409 }
      );
    }

    const patch = { revision: currentRevision + 1 };

    if (body.current_step !== undefined) {
      const step = String(body.current_step || '').trim();
      if (!STEPS.includes(step)) {
        return Response.json({ error: `current_step invalide : ${step}` }, { status: 400 });
      }
      patch.step = step;
    }
    if (body.next_step !== undefined) patch.next_step = String(body.next_step || '').slice(0, 400);
    if (body.objective !== undefined) patch.objective = String(body.objective || '').slice(0, 400);
    if (body.summary !== undefined) patch.summary = String(body.summary || '').slice(0, 2000);
    if (Array.isArray(body.key_points)) patch.key_points = body.key_points.map(String).slice(0, 8);

    if (body.pending_question !== undefined) {
      const q = body.pending_question;
      if (!q || typeof q !== 'object' || !String(q.text || '').trim()) {
        patch.pending_question = {};
      } else {
        patch.pending_question = {
          id: String(q.id || `q_${Date.now()}`).slice(0, 80),
          text: String(q.text).slice(0, 600),
          skill: String(q.skill || '').slice(0, 160),
          expected: String(q.expected || '').slice(0, 600),
          help_level: Number.isFinite(Number(q.help_level)) ? Number(q.help_level) : 0,
          asked_at: String(q.asked_at || new Date().toISOString()),
        };
      }
    }

    if (body.agent_conversation_id && !session.agent_conversation_id) {
      patch.agent_conversation_id = String(body.agent_conversation_id);
    }
    if (requestId) patch.processed_requests = [...processed, requestId].slice(-100);

    const updated = await base44.entities.VisualTutorSession.update(session.id, patch);

    return Response.json({
      revision: updated.revision,
      step: updated.step,
      pending_question: updated.pending_question || {},
      next_step: updated.next_step || '',
      resumable: Boolean(updated.objective || updated.next_step || updated.pending_question?.text),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}