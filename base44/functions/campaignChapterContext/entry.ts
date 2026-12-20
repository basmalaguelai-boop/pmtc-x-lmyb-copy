import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { asArray } from '../../shared/visualTutorState.ts';
import { buildProgramContext } from '../../shared/programmes.ts';

// Contexte réel d'un chapitre de campagne : cours déposé par l'élève, fiche de
// la bibliothèque, œuvre au programme, documents approuvés et cadre officiel du
// programme. Chaque élément devient une source numérotée [S1], [S2]… que l'IA
// doit citer : aucun contenu n'est inventé et aucune source n'est fabriquée.

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const LEVEL_LABEL = {
  '6e': '6ème', '5e': '5ème', '4e': '4ème', '3e': '3ème',
  '2nde': '2nde', '1re': '1ère', 'Ter': 'Terminale', Terminale: 'Terminale',
};

const PROGRAM_SUBJECT = {
  maths: 'Mathématiques',
  physique: 'Physique-Chimie',
  spc: 'Physique-Chimie',
  svt: 'SVT',
  histgeo: 'Histoire-Géographie',
  francais: 'Français',
  langues: 'Anglais',
};

const LANGUAGE_LABEL = {
  english: 'anglais', spanish: 'espagnol', german: 'allemand',
  italian: 'italien', arabic: 'arabe',
};

// Deux libellés désignent-ils la même chose ? (accents, casse, mots entiers)
function sameText(a, b) {
  const x = norm(a);
  const y = norm(b);
  if (!x || !y) return false;
  if (x === y || x.includes(y) || y.includes(x)) return true;
  const wa = x.split(' ').filter((w) => w.length > 3);
  const wb = new Set(y.split(' ').filter((w) => w.length > 3));
  return wa.some((w) => wb.has(w));
}

// Aplatit une fiche structurée en lignes lisibles.
function toLines(value, depth = 0) {
  if (value === null || value === undefined || depth > 3) return [];
  if (typeof value === 'string') return value.trim().length > 1 ? [value.trim()] : [];
  if (typeof value === 'number' || typeof value === 'boolean') return [String(value)];
  if (Array.isArray(value)) return value.flatMap((v) => toLines(v, depth + 1)).slice(0, 30);
  if (typeof value === 'object') {
    return Object.entries(value)
      .flatMap(([k, v]) => {
        const inner = toLines(v, depth + 1);
        if (!inner.length) return [];
        return [`${k.replace(/_/g, ' ')} : ${inner.join(' ; ')}`];
      })
      .slice(0, 20);
  }
  return [];
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const subject = String(body.subject || '').trim();
    const level = String(body.level || '').trim();
    const language = String(body.language || '').trim();
    const chapterTitle = String(body.chapter_title || '').trim();
    const chapterData = body.chapter_data && typeof body.chapter_data === 'object' ? body.chapter_data : null;
    const topics = Array.isArray(body.topics) ? body.topics.map(String).filter(Boolean) : [];
    if (!chapterTitle) return Response.json({ error: 'chapter_title is required' }, { status: 400 });

    const profile = asArray(await base44.entities.StudentProfile.filter({ created_by_id: user.id }, { limit: 1 }))[0];

    const sources = [];
    const blocks = [];
    const addSource = (kind, label, detail, text) => {
      const id = `S${sources.length + 1}`;
      sources.push({ id, kind, label: String(label || '').slice(0, 120), detail: String(detail || '').slice(0, 240) });
      if (text) blocks.push(`[${id}] ${label}\n${String(text).slice(0, 2200)}`);
      return id;
    };

    // ── 0. Contenu officiel du chapitre déjà présent dans l'application
    // (repères, définitions, vocabulaire, arguments…) : socle minimal fiable.
    try {
      if (chapterData) {
        const dataText = toLines(chapterData).join('\n');
        if (dataText.trim().length > 20) {
          addSource('programme', `Programme — ${chapterTitle}`, 'Contenu du chapitre dans l\'application', dataText);
        }
      }
    } catch {
      // données de chapitre illisibles : on continue
    }

    // ── 1. Cours déposé par l'élève (texte réel, jamais reformulé) ──
    let courseText = '';
    try {
      const sessions = asArray(await base44.entities.TutorSession.list('-updated_date', 25));
      const scored = sessions
        .map((s) => {
          const text = String(s?.course_text || '');
          if (text.trim().length < 60) return null;
          const hay = norm(`${s?.title || ''} ${text.slice(0, 4000)}`);
          const words = norm(chapterTitle).split(' ').filter((w) => w.length > 3);
          const score = words.reduce((acc, w) => (hay.includes(w) ? acc + 1 : acc), 0);
          const sameSubject = !subject || !s?.title || sameText(s.title, subject) || true;
          return score > 0 && sameSubject ? { score, text, title: s?.title || '' } : null;
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score);
      if (scored.length) {
        courseText = scored[0].text;
        addSource('cours', `Cours déposé — ${scored[0].title || chapterTitle}`, 'Cours que tu as ajouté au tuteur (extrait)', courseText);
      }
    } catch {
      courseText = '';
    }

    // ── 2. Fiche de la bibliothèque pour ce chapitre ──
    let sheetText = '';
    try {
      const sheets = asArray(await base44.entities.SharedContent.filter({ kind: 'sheet' }, { limit: 120 }));
      const match =
        sheets.find((s) => sameText(s.topic, chapterTitle) && (!level || !s.level || sameText(s.level, LEVEL_LABEL[level] || level))) ||
        sheets.find((s) => sameText(s.topic, chapterTitle));
      if (match?.data) {
        sheetText = toLines(match.data).join('\n');
        if (sheetText.trim()) {
          addSource('bibliotheque', `Fiche — ${match.topic || chapterTitle}`, [match.subject, match.level].filter(Boolean).join(' · '), sheetText);
        }
      }
    } catch {
      sheetText = '';
    }

    // ── 3. Œuvre au programme (français / philosophie) ──
    try {
      if (['francais', 'philo'].includes(subject)) {
        const books = asArray(await base44.entities.BookReference.filter({}, { limit: 60 }));
        const book = books.find(
          (b) => sameText(b.title, chapterTitle) || topics.some((t) => sameText(b.title, t)) || (b.notions_covered || []).some((n) => sameText(n, chapterTitle)),
        );
        if (book) {
          const chapters = (book.chapters || []).slice(0, 4).map((c) => `${c.title} : ${c.summary || ''}`).join('\n');
          const text = [
            `Auteur : ${book.author || ''}`,
            book.author_context ? `Contexte : ${book.author_context}` : '',
            book.bac_enjeux ? `Enjeux : ${book.bac_enjeux}` : '',
            chapters,
          ].filter(Boolean).join('\n');
          addSource('bibliotheque', `Œuvre — ${book.title} (${book.author || ''})`, [book.subject, book.level].filter(Boolean).join(' · '), text);
        }
      }
    } catch {
      // œuvre non disponible : on continue avec les autres sources
    }

    // ── 4. Documents approuvés de la bibliothèque (références réelles) ──
    try {
      const docs = asArray(await base44.entities.Document.filter({ status: 'approved' }, { limit: 80 }));
      const matching = docs
        .filter((d) => sameText(d.chapter, chapterTitle) || topics.some((t) => sameText(d.chapter, t) || sameText(d.title, t)))
        .slice(0, 3);
      if (matching.length) {
        addSource(
          'bibliotheque',
          matching.map((d) => d.title).filter(Boolean).join(' · ') || `Documents — ${chapterTitle}`,
          'Documents de la bibliothèque sur ce chapitre',
          matching.map((d) => `- ${d.title} (${[d.subject, d.chapter, d.level].filter(Boolean).join(' · ')})`).join('\n'),
        );
      }
    } catch {
      // bibliothèque indisponible
    }

    // ── 5. Cadre officiel du programme (référentiel chargé) ──
    try {
      const program = buildProgramContext({
        level: LEVEL_LABEL[level] || level,
        subject: PROGRAM_SUBJECT[subject] || subject,
        specialties: asArray(profile?.specialties),
        options: asArray(profile?.options),
      });
      const frames = (program?.frames || []).filter((f) => (f.themes || []).length);
      if (frames.length) {
        addSource(
          'programme',
          `Programme officiel — ${frames.map((f) => f.label).join(' · ')}`,
          frames
            .map((f) => {
              const src = f.source as any;
              if (typeof src === 'string') return src;
              if (src && typeof src === 'object') return String(src.label || src.name || src.url || '');
              return '';
            })
            .filter(Boolean)
            .join(' · ') || 'Référentiel de la classe',
          frames.map((f) => `${f.label} : ${f.themes.join(' · ')}`).join('\n'),
        );
      }
    } catch {
      // référentiel non chargé pour ce niveau
    }

    const languageLabel = LANGUAGE_LABEL[language] || '';

    return Response.json({
      chapter: chapterTitle,
      subject,
      level,
      language: languageLabel,
      sources,
      context_text: blocks.join('\n\n'),
      has_course: Boolean(courseText),
      has_sheet: Boolean(sheetText),
      note: sources.length
        ? "Ces documents viennent de l'élève ou de son programme : ils priment sur les connaissances générales."
        : "Aucun document disponible pour ce chapitre : la campagne s'appuie sur le programme officiel et doit le dire.",
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}