import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Génère le catalogue de quiz d'un niveau : un quiz QCM par matière, écrit
// pour le programme de ce niveau, puis enregistré comme quiz approuvé (le
// catalogue est partagé par tous les élèves, pas recalculé à chaque visite).

const MAX_QUIZZES_PER_CALL = 8; // quiz par appel au modèle
const QUESTIONS_PER_QUIZ = 5;

const QUIZ_SCHEMA = {
  type: "object",
  properties: {
    quizzes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          subject: { type: "string" },
          title: { type: "string" },
          chapter: { type: "string" },
          questions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                question: { type: "string" },
                options: { type: "array", items: { type: "string" } },
                correct_index: { type: "number" },
                explanation: { type: "string" },
              },
              required: ["question", "options", "correct_index"],
            },
          },
        },
        required: ["subject", "title", "questions"],
      },
    },
  },
  required: ["quizzes"],
};

function cleanQuiz(raw, level) {
  const subject = String(raw?.subject || "").trim();
  if (!subject) return null;

  const questions = (Array.isArray(raw?.questions) ? raw.questions : [])
    .map((q) => {
      const text = String(q?.question || "").trim();
      const options = (Array.isArray(q?.options) ? q.options : [])
        .map((o) => String(o || "").trim())
        .filter(Boolean)
        .slice(0, 4);
      const idx = Number(q?.correct_index);
      if (!text || options.length < 4 || !Number.isInteger(idx) || idx < 0 || idx >= options.length) return null;
      return {
        question: text,
        options,
        correct_index: idx,
        explanation: String(q?.explanation || "").trim(),
      };
    })
    .filter(Boolean)
    .slice(0, QUESTIONS_PER_QUIZ + 2);

  if (questions.length < 4) return null;

  return {
    title: String(raw?.title || "").trim() || `${subject} — ${level}`,
    level,
    subject,
    chapter: String(raw?.chapter || "").trim(),
    questions,
    // Toute génération non vérifiée reste en attente de validation :
    // aucune publication automatique (partie 2 du référentiel).
    status: "pending",
    generation_source: "ia",
  };
}

async function generateFor(base44, level, subjects, count, covered) {
  const american = /^Grade\s/i.test(level);
  const deja = subjects
    .map((s) => {
      const labels = covered?.[s] || [];
      return labels.length ? `${s} : ${labels.join(" · ")}` : "";
    })
    .filter(Boolean)
    .join("\n");

  const prompt = `Tu écris le catalogue de quiz de révision d'un élève de ${level} (${american ? "système scolaire américain" : "système scolaire français"}).

Pour CHACUNE de ces matières, exactement ${count} quiz : ${subjects.join(" · ")}.
${count > 1 ? `Les ${count} quiz d'une même matière portent sur des CHAPITRES DIFFÉRENTS du programme de ${level} : on veut couvrir plusieurs parties du programme, pas le même chapitre répété.` : ""}
${deja ? `\nDÉJÀ DANS LE CATALOGUE POUR CE NIVEAU — tu ne les refais pas, tu choisis d'autres chapitres :\n${deja}\n` : ""}
Chaque quiz :
- "subject" : la matière, recopiée MOT POUR MOT depuis la liste ci-dessus ;
- "title" : court et parlant, par exemple « Fonctions affines — 2nde » ;
- "chapter" : le chapitre du programme de ${level} réellement évalué ;
- "questions" : exactement ${QUESTIONS_PER_QUIZ} questions à choix multiples sur ce chapitre, difficulté progressive.

Chaque question :
- "question" : une phrase complète, sans ambiguïté, conforme au programme officiel de ${level} ;
- "options" : EXACTEMENT 4 propositions courtes, une seule juste ; les autres sont des erreurs plausibles d'élève (confusion de notion, signe, unité, formule voisine), jamais des absurdités ;
- "correct_index" : l'index (0 à 3) de la bonne proposition dans "options" ;
- "explanation" : une phrase qui justifie la bonne réponse.

Tout est rédigé en français (sauf les quiz de langues vivantes, dont les questions portent sur la langue étudiée). Aucune question hors programme, aucun doublon, aucune question dont la réponse dépend d'un document absent.`;

  const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: QUIZ_SCHEMA,
  });

  return (Array.isArray(res?.quizzes) ? res.quizzes : []).map((q) => cleanQuiz(q, level)).filter(Boolean);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const level = String(body?.level || "").trim();
    const subjects = (Array.isArray(body?.subjects) ? body.subjects : [])
      .map((s) => String(s || "").trim())
      .filter(Boolean);
    const force = body?.force === true;
    // Nombre de quiz demandés par matière : 1 = première fiche de la matière,
    // au-delà on complète le catalogue sur d'autres chapitres du programme.
    const count = Math.min(6, Math.max(1, Math.round(Number(body?.count) || 1)));

    if (!level) return Response.json({ error: 'level is required' }, { status: 400 });
    if (!subjects.length) return Response.json({ error: 'subjects is required' }, { status: 400 });

    const existing = await base44.asServiceRole.entities.Quiz.filter({ level }, '-created_date', 200);
    const rows = Array.isArray(existing) ? existing : existing?.items || [];
    const covered = new Set(rows.map((q) => q.subject));
    // Ce qui existe déjà sert au modèle pour ne pas refaire le même chapitre.
    const coveredLabels = {};
    for (const q of rows) {
      const label = String(q.chapter || q.title || "").trim();
      if (!label) continue;
      coveredLabels[q.subject] = [...(coveredLabels[q.subject] || []), label];
    }

    const todo = force || count > 1 ? subjects : subjects.filter((s) => !covered.has(s));

    if (!todo.length) {
      return Response.json({ level, created: 0, skipped: subjects.length, quizzes: [] });
    }

    // Un appel au modèle reste sous ~8 quiz pour ne pas tronquer les réponses.
    const chunkSize = Math.max(1, Math.min(subjects.length, Math.floor(MAX_QUIZZES_PER_CALL / count)));
    const created = [];
    for (let i = 0; i < todo.length; i += chunkSize) {
      const chunk = todo.slice(i, i + chunkSize);
      const quizzes = await generateFor(base44, level, chunk, count, coveredLabels);
      if (quizzes.length) {
        const saved = await base44.asServiceRole.entities.Quiz.bulkCreate(quizzes);
        created.push(...(Array.isArray(saved) ? saved : []));
      }
    }

    return Response.json({
      level,
      created: created.length,
      skipped: subjects.length - todo.length,
      quizzes: created.map((q) => ({ subject: q.subject, title: q.title, questions: q.questions?.length || 0 })),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}