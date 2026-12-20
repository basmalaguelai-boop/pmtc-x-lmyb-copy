import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { firstOf } from '../../shared/visualTutorState.ts';

// Exercices générés à la demande : questions adaptées au chapitre et au niveau,
// difficulté réglable. Chaque exercice arrive déjà corrigé (bonne réponse,
// réponses acceptées) avec l'explication du raisonnement.

const DIFFICULTIES = ['facile', 'moyen', 'difficile'];

const EX_SCHEMA = {
  type: 'object',
  properties: {
    exercises: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string' },
          question: { type: 'string' },
          choices: { type: 'array', items: { type: 'string' } },
          answer_index: { type: 'number' },
          answer: { type: 'string' },
          accepted: { type: 'array', items: { type: 'string' } },
          explanation: { type: 'string' },
        },
        required: ['question', 'explanation'],
      },
    },
  },
  required: ['exercises'],
};

const clean = (v, max = 600) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, max);

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const sessionKey = String(body.session_key || '').trim();
    const difficulty = DIFFICULTIES.includes(String(body.difficulty || '')) ? String(body.difficulty) : 'moyen';
    const count = Math.min(8, Math.max(3, Number(body.count) || 5));

    // Le chapitre et le niveau viennent de la séance quand elle existe : les
    // exercices restent ainsi ancrés sur ce que l'élève travaille réellement.
    const session = sessionKey
      ? await firstOf(base44.entities.VisualTutorSession.filter({ session_key: sessionKey }, { limit: 1 })).catch(() => null)
      : null;
    if (session?.created_by_id && session.created_by_id !== user.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const subject = clean(body.subject || session?.subject, 60);
    const level = clean(body.level || session?.level, 40);
    const chapter = clean(body.chapter || session?.chapter, 120);
    if (!subject && !chapter) {
      return Response.json({ error: 'Choisis une matière ou un chapitre pour générer des exercices.' }, { status: 400 });
    }
    // Le cours entier sert de référence : aucune coupure pédagogique. La seule
    // borne (20 000 caractères) correspond à un cours transcrit dans l'app, pour
    // que le prompt reste dans les limites du modèle.
    const excerpt = String(session?.course_excerpt || '').slice(0, 20000);

    const difficultyRule =
      difficulty === 'facile'
        ? "Difficulté FACILE : application directe du cours, une seule étape, données explicites, pas de piège."
        : difficulty === 'difficile'
          ? "Difficulté DIFFICILE : plusieurs étapes, une justification attendue, un cas ou une donnée à interpréter, niveau épreuve du bac."
          : "Difficulté MOYENNE : deux étapes enchaînées, application guidée par la méthode du cours.";

    const prompt = `Tu prépares ${count} exercices de révision pour un élève${level ? ` de ${level}` : ''}${subject ? ` en ${subject}` : ''}${chapter ? `, chapitre « ${chapter} »` : ''}.

${difficultyRule}

RÈGLES :
- Chaque question doit être faisable avec le cours de ce chapitre : aucune notion hors programme, aucune donnée manquante.
- Alterne les formats : environ la moitié en QCM (type "qcm", exactement 4 propositions, une seule juste, answer_index = 0 à 3) et le reste en réponse courte (type "courte", answer = réponse attendue en une ligne, accepted = 2 à 3 formulations acceptées).
- explanation : 2 à 3 phrases qui expliquent le RAISONNEMENT de la bonne réponse (la règle appliquée et l'étape clé), pas seulement le résultat.
- Français, vocabulaire exact du cours, pas de question piège, pas de doublon.
${excerpt ? `\nEXTRAIT DU COURS DE L'ÉLÈVE (respecte ses notations) :\n"""\n${excerpt}\n"""` : ''}`;

    const res = await base44.integrations.Core.InvokeLLM({ prompt, response_json_schema: EX_SCHEMA });

    const exercises = (Array.isArray(res?.exercises) ? res.exercises : [])
      .map((ex, i) => {
        const question = clean(ex?.question, 800);
        const explanation = clean(ex?.explanation, 900);
        if (!question || !explanation) return null;
        const choices = (Array.isArray(ex?.choices) ? ex.choices : []).map((c) => clean(c, 200)).filter(Boolean).slice(0, 4);
        const isQcm = String(ex?.type || '').toLowerCase() === 'qcm' && choices.length >= 2;
        if (isQcm) {
          const idx = Math.max(0, Math.min(choices.length - 1, Number(ex?.answer_index) || 0));
          return { id: `ex_${i}`, type: 'qcm', question, choices, answer_index: idx, answer: choices[idx], accepted: [], explanation, difficulty };
        }
        const answer = clean(ex?.answer, 200);
        if (!answer) return null;
        return {
          id: `ex_${i}`,
          type: 'courte',
          question,
          choices: [],
          answer_index: -1,
          answer,
          accepted: (Array.isArray(ex?.accepted) ? ex.accepted : []).map((a) => clean(a, 200)).filter(Boolean).slice(0, 3),
          explanation,
          difficulty,
        };
      })
      .filter(Boolean);

    if (!exercises.length) {
      return Response.json({ error: "Je n'ai pas pu préparer d'exercices exploitables. Réessaie dans un instant." }, { status: 422 });
    }

    return Response.json({ exercises, difficulty, subject, level, chapter });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}