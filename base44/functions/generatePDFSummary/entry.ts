import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { messages, sessionTitle, nodes } = await req.json();

    if (!messages || messages.length === 0) {
      return Response.json({ error: 'No messages provided' }, { status: 400 });
    }

    // Build conversation history text for LLM
    const history = messages
      .map(m => `${m.role === 'user' ? 'Élève' : 'Léa'}: ${m.content}`)
      .join('\n\n');

    const nodesList = (nodes || [])
      .map(n => `- ${n.data?.label} (${n.data?.type || 'concept'})`)
      .join('\n');

    // Ask LLM to produce a structured PDF summary
    const summary = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Tu es Léa, tutrice IA du Lycée Français International Georges Pompidou de Dubaï.
Voici la transcription d'une session pédagogique intitulée "${sessionTitle || 'Session tuteur IA'}".

CONVERSATION :
${history.slice(0, 6000)}

CONCEPTS DU MIND MAP :
${nodesList || 'Aucun concept listé'}

Génère un récapitulatif PDF complet, structuré et professionnel en JSON. Il doit être en français.
Réponds UNIQUEMENT avec ce JSON :
{
  "title": "Titre du récapitulatif",
  "subtitle": "Sous-titre descriptif de la session",
  "date": "Date du récapitulatif",
  "overview": "Paragraphe d'introduction (2-3 phrases résumant la session)",
  "key_concepts": [
    { "concept": "Nom du concept", "explanation": "Explication claire et concise (2-3 phrases)", "type": "topic|concept|formula|example|definition" }
  ],
  "discussion_summary": [
    { "topic": "Sujet abordé", "content": "Résumé de ce qui a été discuté sur ce sujet" }
  ],
  "key_takeaways": ["Point clé 1", "Point clé 2", "Point clé 3"],
  "action_points": ["Action 1 à réaliser", "Action 2", "Action 3"],
  "diagrams": [
    {
      "title": "Titre du schéma",
      "description": "Description du schéma",
      "ascii": "Schéma ASCII représentant la relation ou le concept (utilise des caractères ASCII simples : ->, |, +, -, [], etc.)"
    }
  ],
  "conclusion": "Paragraphe de conclusion encourageant l'élève"
}`,
      response_json_schema: {
        type: 'object',
        required: ['title', 'subtitle', 'date', 'overview', 'key_concepts', 'discussion_summary', 'key_takeaways', 'action_points', 'diagrams', 'conclusion'],
        properties: {
          title: { type: 'string' },
          subtitle: { type: 'string' },
          date: { type: 'string' },
          overview: { type: 'string' },
          key_concepts: { type: 'array', items: { type: 'object', required: ['concept', 'explanation', 'type'], properties: { concept: { type: 'string' }, explanation: { type: 'string' }, type: { type: 'string' } } } },
          discussion_summary: { type: 'array', items: { type: 'object', required: ['topic', 'content'], properties: { topic: { type: 'string' }, content: { type: 'string' } } } },
          key_takeaways: { type: 'array', items: { type: 'string' } },
          action_points: { type: 'array', items: { type: 'string' } },
          diagrams: { type: 'array', items: { type: 'object', required: ['title', 'description', 'ascii'], properties: { title: { type: 'string' }, description: { type: 'string' }, ascii: { type: 'string' } } } },
          conclusion: { type: 'string' }
        }
      }
    });

    return Response.json({ summary });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});