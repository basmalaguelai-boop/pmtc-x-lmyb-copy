import { createClientFromRequest } from 'npm:@base44/sdk@0.8.78';

// Défis de jeu : questions courtes à trois propositions, ancrées soit sur le
// chapitre du référentiel, soit sur le cours déposé par l'élève. La bonne
// réponse est calculée ici ; le jeu ne fait que l'afficher.

const SCHEMA = {
  type: 'object',
  properties: {
    challenges: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          choices: { type: 'array', items: { type: 'string' } },
          answer_index: { type: 'number' },
          keyword: { type: 'string' },
          explanation: { type: 'string' },
        },
        required: ['question', 'choices', 'answer_index'],
      },
    },
  },
  required: ['challenges'],
};

const clean = (v, max = 300) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, max);

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const subject = clean(body.subject, 60);
    const level = clean(body.level, 40);
    const chapter = clean(body.chapter, 140);
    const text = String(body.text || '').slice(0, 20000).trim();
    const fileUri = String(body.file_uri || '').trim();
    const count = Math.min(14, Math.max(5, Number(body.count) || 10));

    if (!chapter && !text && !fileUri) {
      return Response.json({ error: 'Choisis un chapitre ou dépose ton cours.' }, { status: 400 });
    }

    // Un fichier privé n'est pas lisible par le modèle : on le signe d'abord.
    let fileUrl = '';
    if (fileUri && !text) {
      const signed = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
        file_uri: fileUri,
        expires_in: 900,
      }).catch(() => null);
      fileUrl = signed?.signed_url || signed?.data?.signed_url || '';
      if (!fileUrl) {
        return Response.json({ error: "Je n'arrive pas à ouvrir ce fichier. Dépose-le à nouveau." }, { status: 422 });
      }
    }

    const fromDocument = Boolean(text || fileUrl);
    const target = fromDocument
      ? `le cours déposé par l'élève${subject ? ` (matière : ${subject})` : ''}`
      : `le chapitre « ${chapter} »${subject ? ` en ${subject}` : ''}${level ? ` (classe de ${level})` : ''}`;

    const prompt = `Tu prépares ${count} défis pour un jeu éducatif destiné à un élève. Les défis portent sur ${target}.

Le jeu affiche UNE question et TROIS réponses possibles : l'élève doit choisir la bonne.

RÈGLES ABSOLUES :
- ${fromDocument
      ? "Chaque question doit pouvoir être tranchée UNIQUEMENT avec le support fourni. N'ajoute aucune connaissance extérieure au document."
      : `Reste STRICTEMENT dans la matière ${subject || 'concernée'} et dans ce chapitre. Aucune question d'une autre matière (pas de français dans un jeu de maths, pas d'histoire dans un jeu de SVT).`}
- Une seule notion par question, pas de piège, aucune donnée manquante.
- question : 90 caractères maximum, sans numérotation, sans préfixe « Question 1 ».
- choices : exactement 3 propositions de 26 caractères maximum, une seule correcte, les deux autres plausibles mais clairement fausses.
- answer_index : 0, 1 ou 2 — position de la bonne proposition dans choices.
- keyword : la notion visée, 1 à 3 mots.
- explanation : une phrase de 140 caractères maximum qui justifie la bonne réponse.
- Français, vocabulaire exact du cours, aucun doublon, aucune question identique reformulée.
${text ? `\nSUPPORT DE L'ÉLÈVE (texte) :\n"""\n${text}\n"""` : ''}`;

    const res = await base44.integrations.Core.InvokeLLM({
      prompt,
      ...(fileUrl ? { file_urls: [fileUrl] } : {}),
      response_json_schema: SCHEMA,
    });

    const challenges = (Array.isArray(res?.challenges) ? res.challenges : [])
      .map((c, i) => {
        const question = clean(c?.question, 160);
        const choices = (Array.isArray(c?.choices) ? c.choices : [])
          .map((x) => clean(x, 60))
          .filter(Boolean)
          .slice(0, 3);
        const idx = Number(c?.answer_index);
        if (!question || choices.length !== 3) return null;
        if (!Number.isInteger(idx) || idx < 0 || idx > 2) return null;
        return {
          id: `ch_${i}`,
          question,
          choices,
          answer_index: idx,
          keyword: clean(c?.keyword, 60),
          explanation: clean(c?.explanation, 220),
        };
      })
      .filter(Boolean);

    if (!challenges.length) {
      return Response.json(
        { error: "Je n'ai pas réussi à préparer de défis exploitables. Réessaie dans un instant." },
        { status: 422 },
      );
    }

    return Response.json({ challenges, subject, level, chapter, from_document: fromDocument });
  } catch (error) {
    if (error.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json(
        { error: error.message },
        { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } },
      );
    }
    return Response.json({ error: error.message }, { status: 500 });
  }
}