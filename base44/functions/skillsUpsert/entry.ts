import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Identité d'une compétence, calculée ICI et non par l'agent : casse, accents
// et ordre des mots ne peuvent plus produire deux fiches pour la même
// compétence. Toute écriture d'une fiche passe par cette fonction.
// Mots vides ignorés : « dériver un quotient » et « quotient, dériver » sont
// la même compétence, comme l'entend un professeur.
const STOP = new Set([
  'le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'de', 'd', 'et', 'ou', 'en', 'a', 'au', 'aux',
  'pour', 'sur', 'dans', 'avec', 'par', 'son', 'sa', 'ses', 'ce', 'cet', 'cette',
]);

const norm = (v) => {
  const words = String(v || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
  const kept = words.filter((w) => !STOP.has(w));
  return (kept.length ? kept : words).sort().join(' ');
};

const keyOf = (skill, subject, level) => [norm(subject), norm(level), norm(skill)].join('|');

const STATES = ['non_evalue', 'a_travailler', 'en_cours', 'reussi_seul', 'confirme'];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const skill = String(body?.skill || '').trim();
    if (!skill) return Response.json({ error: 'skill is required' }, { status: 400 });

    const subject = String(body?.subject || '').trim();
    const level = String(body?.level || '').trim();
    const skillKey = keyOf(skill, subject, level);
    const state = STATES.includes(String(body?.state)) ? String(body.state) : '';
    const evidence = body?.evidence && typeof body.evidence === 'object' ? body.evidence : null;
    const autonomous = body?.autonomous_success === true;
    const reviewPlan = Array.isArray(body?.review_plan) ? body.review_plan.map(String).slice(0, 8) : null;

    const page = await base44.entities.VisualTutorSkill.list({ limit: 200 });
    const rows = Array.isArray(page) ? page : page?.items || [];
    // La clé est recalculée depuis les champs : une fiche enregistrée avant une
    // évolution de la normalisation est quand même reconnue, et se répare.
    const existing = rows.find((r) => keyOf(r.skill, r.subject, r.level) === skillKey || r.skill_key === skillKey);

    if (existing) {
      const patch = {
        skill_key: skillKey,
        ...(state ? { state } : {}),
        ...(evidence
          ? { evidence: [evidence, ...(Array.isArray(existing.evidence) ? existing.evidence : [])].slice(0, 5) }
          : {}),
        ...(autonomous ? { autonomous_success_count: (Number(existing.autonomous_success_count) || 0) + 1 } : {}),
        ...(body?.last_success_at ? { last_success_at: String(body.last_success_at) } : {}),
        ...(body?.recurring_error !== undefined ? { recurring_error: String(body.recurring_error || '') } : {}),
        ...(body?.next_review ? { next_review: String(body.next_review) } : {}),
        ...(reviewPlan ? { review_plan: reviewPlan } : {}),
      };
      const updated = await base44.entities.VisualTutorSkill.update(existing.id, patch);
      return Response.json({ id: updated.id, created: false, skill_key: skillKey, state: updated.state });
    }

    const created = await base44.entities.VisualTutorSkill.create({
      skill,
      subject,
      level,
      skill_key: skillKey,
      state: state || 'non_evalue',
      evidence: evidence ? [evidence] : [],
      autonomous_success_count: autonomous ? 1 : 0,
      ...(body?.last_success_at ? { last_success_at: String(body.last_success_at) } : {}),
      ...(body?.recurring_error ? { recurring_error: String(body.recurring_error) } : {}),
      ...(body?.next_review ? { next_review: String(body.next_review) } : {}),
      ...(reviewPlan ? { review_plan: reviewPlan } : {}),
    });
    return Response.json({ id: created.id, created: true, skill_key: skillKey, state: created.state });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}