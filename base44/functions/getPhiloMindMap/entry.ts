import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// ── getPhiloMindMap — returns cached Mind Map data for a Philosophy notion.
// Checks the PhiloMindMap entity first; generates via InvokeLLM only on cache miss,
// then stores the result so subsequent visits are instant for ALL users.
// ──
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const notion = body?.notion;
    const level = body?.level || 'Terminale';
    if (!notion) return Response.json({ error: 'Notion required' }, { status: 400 });

    // ── 1. Check cache ──
    const cached = await base44.asServiceRole.entities.PhiloMindMap.filter(
      { notion_label: notion, level },
      { limit: 1 }
    );
    if (cached.items?.length > 0 && cached.items[0].data) {
      return Response.json({ data: cached.items[0].data, cached: true });
    }

    // ── 1b. RAG: query BookReference for relevant excerpts (œuvres au programme) ──
    let ragContext = '';
    try {
      const bookRefs = await base44.asServiceRole.entities.BookReference.filter(
        { subject: 'Philosophie' },
        { limit: 20 }
      );
      const notionLower = notion.toLowerCase().trim();
      const excerpts = [];
      for (const book of bookRefs.items || []) {
        for (const ch of book.chapters || []) {
          const notions = (ch.related_notions || []).map(n => n.toLowerCase().trim());
          if (notions.some(n => n.includes(notionLower) || notionLower.includes(n))) {
            excerpts.push({
              book: book.title, author: book.author, chapter: ch.title,
              summary: ch.summary, citations: ch.key_citations || [], theses: ch.main_theses || [],
            });
          }
        }
      }
      if (excerpts.length > 0) {
        ragContext = '\n\n═══ RÉFÉRENCES ISSUES DES ŒUVRES AU PROGRAMME (À INTÉGRER OBLIGATOIREMENT) ═══\n' +
          'Tu DOIS utiliser ces références pour enrichir la carte mentale. ' +
          'Ajoute les auteurs de ces œuvres dans le champ "auteurs" avec leurs thèses et citations exactes.\n\n' +
          excerpts.map(e => `📖 ${e.book} (${e.author}) — « ${e.chapter} »\n` +
            `Résumé: ${e.summary}\nThèses: ${(e.theses || []).join(' | ')}\n` +
            `Citations: ${(e.citations || []).map(c => `« ${c} »`).join(' ; ')}`).join('\n\n') +
          '\n═══════════════════════════════\n';
      }
    } catch (ragErr) {
      console.error('RAG query failed:', ragErr?.message);
    }

    // ── 2. Build lean prompt for fast generation ──
    const prompt = `Tu es un professeur de philosophie expert pour les élèves de Terminale française.
Génère une carte mentale philosophique COMPLÈTE sur la notion « ${notion} ».

RÈGLES :
- Contenu rigoureux, ancré dans le programme officiel de Terminale.
- Réponds en JSON avec les champs exacts ci-dessous.
- Toutes les citations doivent être exactes et attribuées correctement.
- Si des références d'œuvres au programme sont fournies ci-dessous, intègre-les OBLIGATOIREMENT dans le champ "auteurs".${ragContext}

JSON schema :
{
  "etymologie": [{"terme": "terme clé", "origine": "origine latine ou grecque + sens original"}],
  "definitions_cles": [{"notion": "terme", "sens_commun": "définition basique", "sens_philosophique": "définition rigoureuse"}],
  "exemples_couples": [{"nom": "ex: Plaisir vs Désir", "partie1": "définition concept 1", "partie2": "définition concept 2"}],
  "concepts_cles": [{"concept": "mot-clé", "explication": "explication concise en 1-2 phrases"}],
  "problematique": "question philosophique centrale",
  "enjeu": "enjeu majeur et paradoxe associé",
  "auteurs": [{"nom": "nom", "oeuvre": "titre", "these": "thèse en 1 phrase", "argument": "explication concrète", "citation": "citation exacte"}],
  "relatedNotions": [{"notion": "nom de la notion liée", "bridgeExplanation": "2-3 phrases expliquant le pont logique et la tension philosophique entre cette notion et ${notion}, utile pour une dissertation"}]
}`;

    const schema = {
      type: 'object',
      properties: {
        etymologie: { type: 'array', items: { type: 'object', properties: { terme: { type: 'string' }, origine: { type: 'string' } } } },
        definitions_cles: { type: 'array', items: { type: 'object', properties: { notion: { type: 'string' }, sens_commun: { type: 'string' }, sens_philosophique: { type: 'string' } } } },
        exemples_couples: { type: 'array', items: { type: 'object', properties: { nom: { type: 'string' }, partie1: { type: 'string' }, partie2: { type: 'string' } } } },
        concepts_cles: { type: 'array', items: { type: 'object', properties: { concept: { type: 'string' }, explication: { type: 'string' } } } },
        problematique: { type: 'string' },
        enjeu: { type: 'string' },
        auteurs: { type: 'array', items: { type: 'object', properties: { nom: { type: 'string' }, oeuvre: { type: 'string' }, these: { type: 'string' }, argument: { type: 'string' }, citation: { type: 'string' } } } },
        relatedNotions: { type: 'array', items: { type: 'object', properties: { notion: { type: 'string' }, bridgeExplanation: { type: 'string' } } } },
      },
    };

    // ── 3. Generate via LLM ──
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: schema,
    });

    // ── 4. Save to cache (fire-and-forget via waitUntil pattern) ──
    try {
      await base44.asServiceRole.entities.PhiloMindMap.create({
        notion_label: notion,
        level,
        data: result,
      });
    } catch (cacheErr) {
      // Cache write failure is non-fatal — return the data anyway
      console.error('Cache write failed:', cacheErr?.message);
    }

    return Response.json({ data: result, cached: false });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}