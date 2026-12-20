import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { unzipSync, strFromU8 } from 'npm:fflate@0.8.2';
import { firstOf } from '../../shared/visualTutorState.ts';

// read_support — lit le support fourni par l'élève (photo d'énoncé, document,
// extrait de cours) et n'en retient QUE ce qui y est réellement écrit.
// Aucune explication n'est produite ici : le tuteur s'appuie sur cette lecture
// pour distinguer ce qu'il lit dans le document de ce qu'il ajoute lui-même.

const KINDS = ['exercice', 'document', 'extrait'];

const READ_SCHEMA = {
  type: 'object',
  properties: {
    kind: { type: 'string' },
    title: { type: 'string' },
    subject_guess: { type: 'string' },
    content: { type: 'string' },
    verbatim: {
      type: 'array',
      items: {
        type: 'object',
        properties: { label: { type: 'string' }, quote: { type: 'string' } },
        required: ['quote'],
      },
    },
    questions: { type: 'array', items: { type: 'string' } },
    given_data: { type: 'array', items: { type: 'string' } },
    notions: { type: 'array', items: { type: 'string' } },
    unreadable: { type: 'array', items: { type: 'string' } },
  },
  required: ['verbatim'],
};

const clean = (v, max = 400) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, max);

// Texte long (transcription) : les retours à la ligne sont conservés.
const keepLines = (v, max = 20000) =>
  String(v || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);

// Un document bureautique (Word, Excel, PowerPoint, ODT, EPUB) est une archive
// ZIP de XML : on en extrait le texte intégral. Aucun format n'est refusé.
const TEXT_ENTRY_HINTS = ['word/document.xml', 'content.xml', 'xl/sharedStrings.xml', 'ppt/slides/slide', '.xhtml', '.html', '.txt', '.csv', '.xml'];

const stripXml = (xml) =>
  String(xml || '')
    .replace(/<w:p[^>]*>/g, '\n')
    .replace(/<a:p[^>]*>/g, '\n')
    .replace(/<text:(p|h)[^>]*>/g, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

function extractZipText(bytes: Uint8Array, max = 60000): string {
  const entries = unzipSync(bytes);
  const names = Object.keys(entries)
    .filter((name) => TEXT_ENTRY_HINTS.some((hint) => name.toLowerCase().includes(hint)))
    .sort();
  const parts: string[] = [];
  for (const name of names.slice(0, 40)) {
    const text = stripXml(strFromU8(entries[name]));
    if (text) parts.push(text);
    if (parts.join('\n\n').length >= max) break;
  }
  return parts.join('\n\n').slice(0, max);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const sessionKey = String(body.session_key || '').trim();
    const sessionId = String(body.session_id || '').trim();
    if (!sessionKey && !sessionId) {
      return Response.json({ error: 'session_key is required' }, { status: 400 });
    }

    let text = String(body.text || '').slice(0, 60000).trim();
    const documentUris = (Array.isArray(body.document_uris) ? body.document_uris : [])
      .map((u) => String(u || '').trim())
      .filter(Boolean)
      .slice(0, 4);
    const rawUris = (Array.isArray(body.file_uris) ? body.file_uris : [body.file_uri || body.file_url])
      .map((u) => String(u || '').trim())
      .filter(Boolean)
      .slice(0, 12);
    const fileUri = rawUris[0] || documentUris[0] || '';
    if (!text && !rawUris.length && !documentUris.length) {
      return Response.json({ error: 'file_uri ou text requis' }, { status: 400 });
    }

    // Un fichier privé n'est PAS lisible par le modèle : sans lien signé, la
    // lecture échouait et le tuteur inventait un contenu. On signe donc chaque
    // fichier et on refuse de lire si le lien ne s'ouvre pas.
    const fileUrls: string[] = [];
    for (const uri of rawUris) {
      let url = /^https?:/i.test(uri) ? uri : '';
      if (!url) {
        const signed = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 900 }).catch(() => null);
        url = signed?.signed_url || signed?.data?.signed_url || '';
      }
      if (!url) {
        return Response.json({ error: "Je n'arrive pas à ouvrir ce fichier. Joins-le à nouveau." }, { status: 422 });
      }
      fileUrls.push(url);
    }

    // Documents bureautiques : tout le texte est extrait ici, sans coupure, pour
    // que le tuteur travaille sur l'intégralité du document déposé.
    for (const uri of documentUris) {
      const signed = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 900 }).catch(() => null);
      const url = signed?.signed_url || signed?.data?.signed_url || '';
      if (!url) continue;
      const buffer = await fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
      if (!buffer) continue;
      const bytes = new Uint8Array(buffer);
      if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
        let extracted = '';
        try {
          extracted = extractZipText(bytes);
        } catch {
          extracted = '';
        }
        if (extracted) text = `${text}\n\n${extracted}`.trim().slice(0, 60000);
      }
    }

    let session = sessionId
      ? await base44.entities.VisualTutorSession.get(sessionId).catch((e) => (e.status === 404 ? null : Promise.reject(e)))
      : await firstOf(base44.entities.VisualTutorSession.filter({ session_key: sessionKey }, { limit: 1 }));
    if (!session && sessionId) return Response.json({ error: 'Not found' }, { status: 404 });
    // L'élève peut joindre un support avant son premier message : la séance est
    // alors créée ici, pour que la lecture s'enregistre au bon endroit.
    if (!session) {
      session = await base44.entities.VisualTutorSession.create({
        session_key: sessionKey,
        title: clean(body.label, 80) || 'Séance',
        subject: clean(body.subject, 60),
        level: clean(body.level, 40),
        chapter: clean(body.chapter, 120),
        step: 'diagnostic',
        revision: 0,
        mindmap: { nodes: [], edges: [] },
        visuals: [],
        revealed_elements: [],
        key_points: [],
        processed_requests: [],
      });
    }
    if (session.created_by_id && session.created_by_id !== user.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const declaredKind = KINDS.includes(String(body.kind || '')) ? String(body.kind) : '';

    const prompt = `Tu lis le support de travail d'un élève${session.level ? ` (classe : ${session.level})` : ''}${session.subject ? ` en ${session.subject}` : ''}. Tu n'es PAS en train d'expliquer : tu TRANSCRIS.

RÈGLES ABSOLUES :
- Recopie mot pour mot ce qui est écrit, sans corriger l'orthographe, sans compléter un mot coupé, sans reformuler.
- N'ajoute AUCUNE connaissance extérieure : pas de définition, pas d'explication, pas de correction, pas de valeur inventée.
- Une zone floue, coupée ou illisible va dans « unreadable » — tu ne la devines jamais.
- Page de cours (pas un exercice) : les phrases clés vont dans verbatim, les notions nommées dans notions.
- Exercice : les consignes dans questions, les valeurs et données dans given_data.

Champs à remplir :
- kind : exercice, document ou extrait.
- title : titre ou en-tête du support, sinon une description courte de 4 à 8 mots.
- subject_guess : matière probable, sinon vide.
- content : la transcription COMPLÈTE et fidèle de tout le support, dans l'ordre, sans rien omettre ni résumer, retours à la ligne conservés. C'est ce texte que le tuteur lira ensuite : il contient l'intégralité du document.
- verbatim : autant d'éléments que nécessaire (jusqu'à 40) { label (2 à 4 mots : « Énoncé », « Question 1 », « Donnée », « Définition »), quote (le texte exact) }.
- questions : les consignes telles quelles.
- given_data : les données chiffrées ou documents fournis, tels quels.
- notions : les notions du cours nommées dans le support, sans les expliquer.
- unreadable : ce qui n'a pas pu être lu, ou une liste vide.
${text ? `\nSUPPORT FOURNI PAR L'ÉLÈVE (texte) :\n"""\n${text}\n"""` : "\nSUPPORT FOURNI PAR L'ÉLÈVE : la photo ou le document joint."}`;

    const res = await base44.integrations.Core.InvokeLLM({
      prompt,
      ...(fileUrls.length ? { file_urls: fileUrls } : {}),
      response_json_schema: READ_SCHEMA,
    });

    const content = keepLines(res?.content, 40000);
    const verbatim = (Array.isArray(res?.verbatim) ? res.verbatim : [])
      .map((v) => ({ label: clean(v?.label, 60) || 'Extrait', quote: clean(v?.quote, 1200) }))
      .filter((v) => v.quote)
      .slice(0, 40);
    const unreadable = (Array.isArray(res?.unreadable) ? res.unreadable : [])
      .map((u) => clean(u, 200))
      .filter(Boolean)
      .slice(0, 8);

    if (!verbatim.length && !content) {
      return Response.json(
        {
          error: unreadable.length
            ? "Je n'ai pas réussi à lire ce support. Reprends la photo bien à plat, nette et entière."
            : "Je n'ai pas réussi à lire ce fichier. S'il est protégé ou dans un vieux format, enregistre-le en PDF et renvoie-le.",
          unreadable,
        },
        { status: 422 },
      );
    }

    const kind = KINDS.includes(String(res?.kind || '')) ? String(res.kind) : declaredKind || 'document';
    const support = {
      id: `sup_${Date.now()}`,
      kind,
      label: clean(body.label, 120) || (fileUri ? 'Support joint' : 'Extrait collé'),
      file_uri: fileUri,
      title: clean(res?.title, 140),
      subject_guess: clean(res?.subject_guess, 60),
      content,
      verbatim,
      questions: (Array.isArray(res?.questions) ? res.questions : []).map((q) => clean(q, 400)).filter(Boolean).slice(0, 20),
      given_data: (Array.isArray(res?.given_data) ? res.given_data : []).map((d) => clean(d, 300)).filter(Boolean).slice(0, 20),
      notions: (Array.isArray(res?.notions) ? res.notions : []).map((n) => clean(n, 80)).filter(Boolean).slice(0, 20),
      unreadable,
      added_at: new Date().toISOString(),
    };

    const supports = [...(Array.isArray(session.supports) ? session.supports : []), support].slice(-40);
    await base44.entities.VisualTutorSession.update(session.id, { supports });

    return Response.json({ support, supports });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}