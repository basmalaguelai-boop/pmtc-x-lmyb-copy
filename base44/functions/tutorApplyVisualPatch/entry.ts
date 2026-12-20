import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { applyOperations, normalizeState } from '../../shared/visualTutorState.ts';

// apply_visual_patch — seule voie d'écriture de la carte et des visuels.
// Liste fermée d'opérations, références vérifiées, verrou de révision et
// idempotence par request_id. Le modèle propose ; le serveur valide.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const sessionId = String(body.session_id || '').trim();
    const requestId = String(body.request_id || '').trim();
    if (!sessionId) return Response.json({ error: 'session_id is required' }, { status: 400 });
    if (!requestId) return Response.json({ error: 'request_id is required' }, { status: 400 });

    const session = await base44.entities.VisualTutorSession
      .get(sessionId)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!session) return Response.json({ error: 'Not found' }, { status: 404 });
    if (session.created_by_id && session.created_by_id !== user.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const processed = Array.isArray(session.processed_requests) ? session.processed_requests : [];
    if (processed.includes(requestId)) {
      return Response.json({
        duplicate: true,
        revision: session.revision || 0,
        state: normalizeState({
          mindmap: session.mindmap,
          visuals: session.visuals,
          revealed_elements: session.revealed_elements,
          current_visual_id: session.current_visual_id,
        }),
      });
    }

    const currentRevision = Number(session.revision || 0);
    const expected = body.expected_revision;
    if (expected !== undefined && expected !== null && Number(expected) !== currentRevision) {
      return Response.json(
        { error: 'revision_conflict', revision: currentRevision, message: 'Rechargez l’état de la séance avant de réappliquer.' },
        { status: 409 }
      );
    }

    const result = applyOperations(
      {
        mindmap: session.mindmap,
        visuals: session.visuals,
        revealed_elements: session.revealed_elements,
        current_visual_id: session.current_visual_id,
      },
      body.operations
    );

    if (!result.ok) return Response.json({ error: result.error }, { status: 400 });

    // Une opération refusée n'annule pas les autres : on persiste ce qui a été
    // appliqué et on renvoie les refus pour que le tuteur corrige seulement ceux-là.
    const applied = result.applied || [];
    const rejected = result.rejected || [];
    if (!applied.length) {
      return Response.json({
        revision: currentRevision,
        state: result.state,
        applied: [],
        rejected,
        computed: result.computed || [],
        session_updated: null,
      });
    }

    const nextRevision = currentRevision + 1;
    const updated = await base44.entities.VisualTutorSession.update(session.id, {
      mindmap: result.state.mindmap,
      visuals: result.state.visuals,
      revealed_elements: result.state.revealed_elements,
      current_visual_id: result.state.current_visual_id,
      revision: nextRevision,
      processed_requests: [...processed, requestId].slice(-100),
    });

    return Response.json({
      revision: nextRevision,
      state: result.state,
      applied,
      rejected,
      computed: result.computed || [],
      session_updated: updated.updated_date || null,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}