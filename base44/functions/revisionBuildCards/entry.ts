import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Transforme les notions fragiles d'une séance en petites questions de révision
// espacée. Une carte par notion, avec sa réponse courte et une explication.
// La première révision est proposée tout de suite, puis l'espacement s'allonge
// (voir revisionAnswerCard).

const SCHEMA = {
  type: 'object',
  properties: {
    cards: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          skill: { type: 'string' },
          question: { type: 'string' },
          answer: { type: 'string' },
          accepte: { type: 'array', items: { type: 'string' } },
          explication: { type: 'string' },
        },
        required: ['skill', 'question', 'answer'],
      },
    },
  },
  required: ['cards'],
};

const norm = (v) =>
  String(v || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const notions = (Array.isArray(body.notions) ? body.notions : [])
      .map((n) => ({
        notion: String(n?.notion || '').trim().slice(0, 120),
        raison: String(n?.raison || '').trim().slice(0, 240),
      }))
      .filter((n) => n.notion)
      .slice(0, 5);
    if (!notions.length) return Response.json({ error: 'notions is required' }, { status: 400 });

    const subject = String(body.subject || '').slice(0, 60);
    const level = String(body.level || '').slice(0, 40);
    const chapter = String(body.chapter || '').slice(0, 120);
    const source = ['erreur', 'notion_fragile', 'verification'].includes(body.source) ? body.source : 'notion_fragile';

    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Tu prépares des questions de révision espacée pour un élève${subject ? ` en ${subject}` : ''}${level ? ` (${level})` : ''}${chapter ? `, chapitre « ${chapter} »` : ''}.

Notions fragiles relevées :
${notions.map((n, i) => `${i + 1}. ${n.notion}${n.raison ? ` — ${n.raison}` : ''}`).join('\n')}

Pour CHAQUE notion, écris UNE seule petite question de révision :
- "skill" : la notion, en 2 à 5 mots, reprise telle quelle ;
- "question" : une question courte, faisable en une ligne, qui oblige à réutiliser la notion (pas une question de cours à réciter) ;
- "answer" : la réponse attendue, courte et exacte ;
- "accepte" : 2 à 3 formulations équivalentes acceptées ;
- "explication" : une phrase qui rappelle la règle.
Utilise du LaTeX entre $...$ pour les formules. Réponds uniquement en JSON.`,
      response_json_schema: SCHEMA,
    });

    const generated = Array.isArray(res?.cards) ? res.cards : [];
    const page = await base44.entities.RevisionCard.filter({}, { limit: 200 });
    const existing = Array.isArray(page) ? page : page?.items || [];
    const taken = new Set(existing.map((c) => norm(c.skill)));

    const today = new Date().toISOString().slice(0, 10);
    const payload = [];
    for (const card of generated) {
      const skill = String(card?.skill || '').trim().slice(0, 120);
      const question = String(card?.question || '').trim().slice(0, 400);
      const answer = String(card?.answer || '').trim().slice(0, 240);
      if (!skill || !question || !answer) continue;
      if (taken.has(norm(skill))) continue;
      taken.add(norm(skill));
      payload.push({
        skill,
        subject,
        level,
        chapter,
        question,
        answer,
        accepted: (Array.isArray(card.accepte) ? card.accepte : []).map((a) => String(a).slice(0, 160)).slice(0, 3),
        explanation: String(card.explication || '').slice(0, 400),
        source,
        box: 1,
        due_date: today,
        attempts: 0,
      });
    }

    if (!payload.length) return Response.json({ created: 0, skipped: generated.length, cards: [] });

    const cards = await base44.entities.RevisionCard.bulkCreate(payload);
    return Response.json({ created: cards.length, skipped: generated.length - payload.length, cards });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}