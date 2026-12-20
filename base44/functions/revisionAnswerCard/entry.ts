import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Réponse à une carte de révision : correction immédiate côté serveur, puis
// replanification. Réussie → la carte monte d'une boîte (1, 3, 7, 16, 35 jours).
// Ratée → retour en boîte 1, revue demain. L'espacement ne dépend jamais du hasard.

const INTERVALS = [1, 3, 7, 16, 35];

const normalize = (v) =>
  String(v ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9,.;:\-+/ ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const toNumber = (v) => {
  const s = String(v ?? '').replace(/\s/g, '').replace(',', '.').replace(/[^0-9.\-+]/g, '');
  if (!s || !/[0-9]/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

function grade(card, answer) {
  const expected = String(card.answer || '');
  const given = normalize(answer);
  if (!given) return false;
  const accepted = [expected, ...(Array.isArray(card.accepted) ? card.accepted : [])]
    .map(normalize)
    .filter(Boolean);
  if (accepted.includes(given)) return true;
  const givenNum = toNumber(answer);
  const expectedNum = toNumber(expected);
  if (givenNum !== null && expectedNum !== null) {
    const tolerance = Math.max(0.01, Math.abs(expectedNum) * 0.01);
    return Math.abs(givenNum - expectedNum) <= tolerance;
  }
  return accepted.some((a) => a.length >= 4 && (given.includes(a) || a.includes(given)));
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const cardId = String(body.card_id || '').trim();
    if (!cardId) return Response.json({ error: 'card_id is required' }, { status: 400 });
    const answer = String(body.answer || '').slice(0, 1000);

    const card = await base44.entities.RevisionCard.get(cardId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!card) return Response.json({ error: 'Not found' }, { status: 404 });
    if (card.created_by_id && card.created_by_id !== user.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const correct = grade(card, answer);
    const box = correct ? Math.min(5, (Number(card.box) || 1) + 1) : 1;
    const days = INTERVALS[box - 1];
    const dueDate = new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

    const updated = await base44.entities.RevisionCard.update(card.id, {
      box,
      due_date: dueDate,
      last_result: correct ? 'correct' : 'incorrect',
      attempts: (Number(card.attempts) || 0) + 1,
      last_seen: new Date().toISOString(),
    });

    return Response.json({
      correct,
      expected: card.answer || '',
      explanation: card.explanation || '',
      box,
      due_date: dueDate,
      card: updated,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}