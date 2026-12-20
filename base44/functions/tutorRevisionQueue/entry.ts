import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { asArray } from '../../shared/visualTutorState.ts';

const REASONS = {
  a_travailler: "Erreur ou réponse inexploitable : à retravailler avec un indice, puis un exemple analogue.",
  en_cours: "Compréhension partielle : refaire une tâche proche pour vérifier.",
  reussi_seul: "Réussi seul une première fois : vérification de confirmation à prévoir.",
  confirme: "Confirmé par plusieurs réussites autonomes : entretien régulier.",
  non_evalue: "Pas encore évalué.",
};

// get_revision_queue — compétences à revoir et raison pédagogique.
// Aucun pourcentage de maîtrise artificiel : on renvoie des preuves et des dates.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const subject = String(body.subject_id || '').trim();
    const today = String(body.date || new Date().toISOString().slice(0, 10)).slice(0, 10);

    const query = {};
    if (subject) query.subject = subject;

    const skills = asArray(await base44.entities.VisualTutorSkill.filter(query, { limit: 100 }));

    const due = skills
      .filter((s) => s.next_review && s.next_review <= today)
      .map((s) => ({
        skill: s.skill,
        subject: s.subject || '',
        level: s.level || '',
        state: s.state,
        next_review: s.next_review,
        last_success_at: s.last_success_at || null,
        recurring_error: s.recurring_error || '',
        evidence_count: Array.isArray(s.evidence) ? s.evidence.length : 0,
        reason: REASONS[s.state] || REASONS.non_evalue,
      }))
      .sort((a, b) => (a.next_review < b.next_review ? -1 : 1));

    const upcoming = skills
      .filter((s) => s.next_review && s.next_review > today)
      .map((s) => ({ skill: s.skill, state: s.state, next_review: s.next_review }))
      .sort((a, b) => (a.next_review < b.next_review ? -1 : 1))
      .slice(0, 20);

    return Response.json({
      date: today,
      due_count: due.length,
      due,
      upcoming,
      tracked_skills: skills.length,
      note:
        skills.length === 0
          ? "Aucune compétence enregistrée pour cet élève : le suivi démarre à la première évaluation."
          : null,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}