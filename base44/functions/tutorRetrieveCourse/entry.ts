import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { firstOf, asArray } from '../../shared/visualTutorState.ts';

// retrieve_course — extraits réellement présents dans le cours de la séance,
// avec leur section source, plus les documents de la bibliothèque qui
// correspondent. Aucun contenu n'est inventé : si le corpus est vide, la
// réponse le dit explicitement.

const STOPWORDS = new Set([
  'dans', 'avec', 'pour', 'cette', 'quel', 'quelle', 'comment', 'pourquoi', 'entre',
  'plus', 'sans', 'leurs', 'nous', 'vous', 'tout', 'tous', 'toute', 'mais', 'donc',
  'alors', 'etre', 'avoir', 'fait', 'faire', 'aussi', 'comme', 'celle', 'celui',
  'dont', 'vers', 'chez', 'leur', 'sont', 'peut', 'quoi', 'page', 'cours',
]);

const normalize = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

function tokens(text) {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3 && !STOPWORDS.has(w));
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const query = String(body.query || '').trim();
    const sessionId = String(body.session_id || '').trim();
    const sessionKey = String(body.session_key || '').trim();
    if (!sessionId && !sessionKey) {
      return Response.json({ error: 'session_id or session_key is required' }, { status: 400 });
    }

    const session = sessionId
      ? await base44.entities.VisualTutorSession.get(sessionId).catch((e) => (e.status === 404 ? null : Promise.reject(e)))
      : await firstOf(base44.entities.VisualTutorSession.filter({ session_key: sessionKey }, { limit: 1 }));

    if (!session) return Response.json({ error: 'Not found' }, { status: 404 });
    if (session.created_by_id && session.created_by_id !== user.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Cours disponible : extrait rattaché à la séance, sinon texte déjà extrait
    // dans la session de tutorat liée (propriétaire vérifié).
    let courseText = String(session.course_excerpt || '');
    if (!courseText && session.tutor_session_id) {
      const tutorSession = await base44.entities.TutorSession
        .get(session.tutor_session_id)
        .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (tutorSession?.created_by_id && tutorSession.created_by_id === user.id) {
        courseText = String(tutorSession.course_text || '');
      }
    }

    const sections = courseText
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter((s) => s.length > 40);

    const words = tokens(query);
    const ranked = sections
      .map((text, index) => {
        const t = normalize(text);
        const score = words.reduce((acc, w) => (t.includes(w) ? acc + 1 : acc), 0);
        return { text: text.slice(0, 1200), section: `section ${index + 1}`, score, source: 'cours déposé' };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .filter((e) => e.score > 0 || words.length === 0);

    // Références de la bibliothèque (métadonnées, pas de texte inventé).
    let references = [];
    if (session.subject) {
      const docs = asArray(await base44.entities.Document.filter({ subject: session.subject, status: 'approved' }, { limit: 40 }));
      references = docs
        .filter((d) => !session.level || !d.level || d.level === session.level)
        .slice(0, 8)
        .map((d) => ({
          title: d.title || '',
          chapter: d.chapter || '',
          level: d.level || '',
          subject: d.subject || '',
          file_url: d.file_url || '',
        }));
    }

    // Sources réellement consultées : mémorisées avec la séance pour que
    // l'interface les affiche à côté de l'explication (jamais une affirmation
    // sans contexte). Aucune source n'est inventée : seuls les extraits trouvés
    // et les fiches existantes sont enregistrés.
    const found = [];
    ranked.slice(0, 3).forEach((e, i) => {
      found.push({
        id: `src_cours_${i + 1}`,
        kind: 'cours',
        label: `Cours déposé — ${e.section}`,
        detail: String(e.text || '').slice(0, 220),
      });
    });
    references.slice(0, 3).forEach((r, i) => {
      found.push({
        id: `src_bib_${i + 1}`,
        kind: 'bibliotheque',
        label: r.title || r.chapter || `Fiche ${i + 1}`,
        detail: [r.subject, r.chapter, r.level].filter(Boolean).join(' · '),
      });
    });
    if (found.length) {
      const existing = Array.isArray(session.sources) ? session.sources : [];
      const merged = [...existing];
      for (const s of found) {
        if (!merged.some((x) => x && x.label === s.label)) merged.push(s);
      }
      await base44.entities.VisualTutorSession.update(session.id, { sources: merged.slice(-8) });
    }

    const corpusAvailable = sections.length > 0;

    return Response.json({
      corpus_available: corpusAvailable,
      excerpts: ranked,
      references,
      note: corpusAvailable
        ? "Extraits issus du cours déposé par l'élève. Ils adaptent l'ordre et les notations ; ils ne justifient jamais une erreur scientifique."
        : "Aucun cours texte n'est rattaché à cette séance : ne pas inventer d'extrait. Répondre à partir des connaissances générales en le signalant, ou demander le cours ou le chapitre exact.",
      chapter_id: body.chapter_id || null,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}