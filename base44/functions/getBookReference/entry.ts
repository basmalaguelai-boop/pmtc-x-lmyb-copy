import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// ── getBookReference — RAG query over indexed book references.
// Two modes:
//   1. { book_id } → returns the full BookReference record (all chapters).
//   2. { notion }  → returns matching chapters across ALL book references
//      where related_notions includes the notion. Used to inject context
//      into PhiloMindMap / fiche generation prompts without overloading tokens.
// ──
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const bookId = body?.book_id;
    const notion = body?.notion;

    if (!bookId && !notion) {
      return Response.json({ error: 'book_id or notion required' }, { status: 400 });
    }

    // ── Mode 1: full book by id ──
    if (bookId) {
      const result = await base44.asServiceRole.entities.BookReference.filter(
        { book_id: bookId },
        { limit: 1 }
      );
      if (!result.items?.length) {
        return Response.json({ error: 'Book not found' }, { status: 404 });
      }
      return Response.json({ book: result.items[0] });
    }

    // ── Mode 2: RAG by notion — return matching excerpts ──
    // Fetch all book references, then filter chapters server-side.
    const allBooks = await base44.asServiceRole.entities.BookReference.filter(
      { subject: 'Philosophie' },
      { limit: 50 }
    );

    const notionLower = notion.toLowerCase().trim();
    const excerpts = [];

    for (const book of allBooks.items || []) {
      const matchingChapters = (book.chapters || []).filter((ch) => {
        const notions = (ch.related_notions || []).map((n) => n.toLowerCase().trim());
        return notions.some((n) => n.includes(notionLower) || notionLower.includes(n));
      });

      if (matchingChapters.length > 0) {
        excerpts.push({
          book_id: book.book_id,
          title: book.title,
          author: book.author,
          author_context: book.author_context,
          chapters: matchingChapters.map((ch) => ({
            title: ch.title,
            summary: ch.summary,
            key_citations: ch.key_citations || [],
            main_theses: ch.main_theses || [],
            related_notions: ch.related_notions || [],
          })),
        });
      }
    }

    return Response.json({ notion, excerpts, count: excerpts.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}