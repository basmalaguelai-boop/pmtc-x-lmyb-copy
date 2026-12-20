import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { computeMastery, firstOf, asArray } from '../../shared/visualTutorState.ts';
import { buildPedagogy, ERROR_TYPE_KEYS } from '../../shared/pedagogy.ts';
import { buildLearnerHistory } from '../../shared/learnerProfile.ts';

const EVALUATIONS = ['exacte', 'partielle', 'erronee', 'inexploitable'];

// submit_assessment — enregistre la tentative et fait évoluer l'acquis.
// Le modèle propose une évaluation ; le serveur décide de l'état de maîtrise.
// Une correction affichée, un clic « compris » ou du temps passé ne valent
// jamais réussite autonome.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const sessionId = String(body.session_id || '').trim();
    const requestId = String(body.request_id || '').trim();
    const evaluation = String(body.evaluation || '').trim();
    if (!sessionId) return Response.json({ error: 'session_id is required' }, { status: 400 });
    if (!EVALUATIONS.includes(evaluation)) {
      return Response.json({ error: `evaluation doit être : ${EVALUATIONS.join(', ')}` }, { status: 400 });
    }

    // Type d'erreur déclaré par l'agent (facultatif) : il oriente le diagnostic
    // renvoyé. Absent ou inconnu, il est déduit de la justification.
    const rawErrorType = String(body.error_type || '').trim().toLowerCase();
    const errorType = ERROR_TYPE_KEYS.includes(rawErrorType) ? rawErrorType : '';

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

    const skillName = String(body.skill || session.pending_question?.skill || session.chapter || session.subject || 'notion')
      .slice(0, 160)
      .trim();
    const helpUsed = Number.isFinite(Number(body.help_used)) ? Math.max(0, Math.min(3, Number(body.help_used))) : 0;

    // Historique de la séance : il porte le niveau d'aide déjà utilisé, pour que
    // l'échelle d'aide continue au lieu de repartir de zéro à chaque tour.
    const previousAttempts = asArray(
      await base44.entities.VisualTutorAttempt.filter(
        { session_id: session.id },
        { sort: '-created_date', limit: 5 }
      )
    );

    // Décision pédagogique serveur : comprend / hésite / bloque → niveau suivant.
    // L'historique LONG (acquis, erreurs récurrentes, aide déjà reçue) entre dans
    // la décision : la même question ne reçoit pas la même aide selon le parcours.
    const [skillsPage, attemptsPage, observationsPage] = await Promise.all([
      base44.entities.VisualTutorSkill.filter({ created_by_id: user.id }, { limit: 60 }),
      base44.entities.VisualTutorAttempt.filter({ created_by_id: user.id }, { sort: '-created_date', limit: 40 }),
      base44.entities.LearnerObservation.filter({ created_by_id: user.id }, { limit: 40 }),
    ]);
    const learnerHistory = buildLearnerHistory({
      skills: asArray(skillsPage),
      attempts: asArray(attemptsPage),
      observations: asArray(observationsPage),
    });

    const pedagogy = buildPedagogy({
      evaluation,
      answer: body.answer,
      previous: previousAttempts,
      currentLevel: Number(session.pending_question?.help_level) || 0,
      error_type: errorType,
      justification: body.justification,
      history: learnerHistory,
      skill: skillName,
    });

    const existing = await firstOf(base44.entities.VisualTutorSkill.filter({ skill: skillName }, { limit: 1 }));
    const previousState = existing?.state || 'non_evalue';

    const mastery = computeMastery({ previousState, evaluation, helpUsed });

    const attempt = await base44.entities.VisualTutorAttempt.create({
      session_id: session.id,
      question_id: String(body.question_id || session.pending_question?.id || ''),
      question_text: String(body.question_text || session.pending_question?.text || '').slice(0, 1200),
      answer: String(body.answer || '').slice(0, 2000),
      expected: String(body.expected || session.pending_question?.expected || '').slice(0, 1200),
      evaluation,
      error_type: pedagogy.error_diagnosis?.error_type || '',
      justification: String(body.justification || '').slice(0, 800),
      skill: skillName,
      help_used: helpUsed,
      autonomous: mastery.autonomous,
      request_id: requestId,
    });

    const evidence = [
      ...(Array.isArray(existing?.evidence) ? existing.evidence : []),
      {
        attempt_id: attempt.id,
        evaluation,
        help_used: helpUsed,
        autonomous: mastery.autonomous,
        date: new Date().toISOString().slice(0, 10),
      },
    ].slice(-10);

    const recurringError =
      evaluation === 'erronee' || evaluation === 'inexploitable'
        ? String(body.justification || body.expected || '').slice(0, 300) || existing?.recurring_error || ''
        : existing?.recurring_error || '';

    const skillPayload = {
      skill: skillName,
      subject: session.subject || existing?.subject || '',
      level: session.level || existing?.level || '',
      state: mastery.state,
      evidence,
      autonomous_success_count:
        (existing?.autonomous_success_count || 0) + (mastery.autonomous ? 1 : 0),
      last_success_at: mastery.autonomous ? new Date().toISOString() : existing?.last_success_at || '',
      recurring_error: recurringError,
      next_review: mastery.next_review,
      review_plan: mastery.review_plan,
    };

    const skillRecord = existing
      ? await base44.entities.VisualTutorSkill.update(existing.id, skillPayload)
      : await base44.entities.VisualTutorSkill.create(skillPayload);

    const nextRevision = Number(session.revision || 0) + 1;
    const clearedQuestion = evaluation === 'exacte' || evaluation === 'partielle' || evaluation === 'erronee';
    await base44.entities.VisualTutorSession.update(session.id, {
      revision: nextRevision,
      step: 'retour',
      pending_question: clearedQuestion ? {} : session.pending_question || {},
      processed_requests: requestId ? [...processed, requestId].slice(-100) : processed,
    });

    const skillCount = asArray(await base44.entities.VisualTutorSkill.filter({ created_by_id: user.id }, { limit: 60 })).length;

    return Response.json({
      attempt,
      skill: skillRecord,
      mastery: { state: mastery.state, autonomous: mastery.autonomous, next_review: mastery.next_review, review_plan: mastery.review_plan },
      pedagogy,
      revision: nextRevision,
      tracked_skills: skillCount,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}