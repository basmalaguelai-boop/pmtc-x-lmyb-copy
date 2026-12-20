import { useState, useRef, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import {
  loadBookPages,
  buildPageContext,
  buildTutorPrompt,
  enforceCitations,
  TUTOR_SCHEMA,
} from "@/lib/oeuvreTutorRag";
import { resolveExactPage } from "@/lib/pdfPageIndex";

export const QUICK_QUESTIONS = [
  "Plan de dissertation",
  "Thèmes majeurs",
  "Analyse de passage",
  "Citations clés",
];

// Conversation du Tuteur IA : une œuvre verrouillée, un fil par œuvre,
// un extrait source ouvert au clic sur une puce [p. N].
export function useOeuvreTutor() {
  const [book, setBook] = useState(null);
  const [pages, setPages] = useState([]);
  const [indexing, setIndexing] = useState(false);
  const [indexed, setIndexed] = useState(false);
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [excerpt, setExcerpt] = useState(null);

  const threadsRef = useRef({});
  const tokenRef = useRef(0);

  useEffect(() => {
    if (book) threadsRef.current[book.id] = messages;
  }, [messages, book]);

  const selectBook = useCallback(async (next) => {
    if (!next || book?.id === next.id) return;
    if (book) threadsRef.current[book.id] = messages;
    setBook(next);
    setMessages(threadsRef.current[next.id] || []);
    setExcerpt(null);
    setPages([]);
    setIndexed(false);
    const token = ++tokenRef.current;
    setIndexing(true);
    const data = await loadBookPages(next);
    if (token !== tokenRef.current) return;
    setPages(data.pages || []);
    setIndexed(!!data.available);
    setIndexing(false);
  }, [book, messages]);

  const ask = useCallback(async (question) => {
    const q = String(question || "").trim();
    if (!q || !book || sending) return;
    const history = messages;
    setMessages([...history, { role: "user", content: q }]);
    setExcerpt(null);
    setSending(true);
    try {
      const { context, usedPages } = buildPageContext(pages, q);
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: buildTutorPrompt(book, context, usedPages, history, q),
        response_json_schema: TUTOR_SCHEMA,
        model: "gemini_3_flash",
      });
      // La page n'est conservée que si elle existe réellement dans le PDF indexé.
      // Sinon on garde le repère textuel (Acte/Scène/Chapitre) : jamais de « p. 0 ».
      const points = (Array.isArray(res?.points) ? res.points : [])
        .filter((p) => p?.concept && p?.analysis)
        .map((p) => {
          const page = Number(p.page);
          const validPage = Number.isFinite(page) && page > 0 && usedPages.includes(page);
          const location = String(p.location || "").trim();
          return {
            concept: p.concept,
            analysis: p.analysis,
            quote: p.quote || "",
            kind: ["notion", "citation", "methode"].includes(p.kind) ? p.kind : "citation",
            location: location || (validPage ? `p. ${page}` : ""),
            page: validPage ? page : null,
          };
        });

      const sources = points
        .filter((p) => p.page)
        .map((p) => ({ page: p.page, quote: p.quote || p.analysis }))
        .filter((s, i, arr) => arr.findIndex((x) => x.page === s.page) === i);

      const plain = points.length
        ? points
            .map((p) => `➜ ${p.concept} — ${p.analysis}${p.quote ? ` « ${p.quote} »` : ""} [${p.page ? `p. ${p.page}` : p.location || "extrait"}]`)
            .join("\n\n")
        : enforceCitations(res?.reply || "Je n'ai pas trouvé d'élément précis dans le texte.", []);

      setMessages((prev) => [...prev, { role: "assistant", points, content: plain, sources }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Oups, je n'ai pas réussi à répondre 🙏 Reformule ta question.", sources: [] },
      ]);
    }
    setSending(false);
  }, [book, pages, messages, sending]);

  // Ouvre le lecteur de source : numéro de page réel si connu, sinon le repère
  // textuel (Scène 3) — et toujours le passage cité + le texte de la page.
  const openSource = useCallback((target) => {
    if (!book) return;
    const raw = target && typeof target === "object" ? target : { page: Number(target) };
    const declared = Number(raw.page) > 0 ? Number(raw.page) : null;
    const quote = raw.quote || (declared
      ? messages.flatMap((m) => m.sources || []).find((s) => Number(s.page) === declared)?.quote || ""
      : "");
    // Page EXACTE du fichier : la citation est retrouvée dans le texte de l'œuvre
    // (l'écart couverture/sommaire est ainsi neutralisé), sinon le numéro annoncé.
    const page = resolveExactPage({ pages, page: declared, quote });
    // Pages voisines fournies au lecteur : le texte avant/après reste lisible
    // quand le PDF n'est pas exploitable (repli « page de livre »).
    const voisines = page
      ? pages.filter((p) => Math.abs(p.pageNumber - page) <= 1 && p.text)
      : [];
    setExcerpt({
      bookTitle: book.title,
      bookAuthor: book.author,
      pageNumber: page,
      location: raw.location || "",
      quote,
      analysis: raw.analysis || "",
      text: page ? pages.find((p) => p.pageNumber === page)?.text || "" : "",
      neighbors: voisines,
      pdfUrl: book.pdfUrl || "",
    });
  }, [pages, messages, book]);

  return {
    book, pages, indexing, indexed, messages, sending, excerpt,
    selectBook, ask, openSource, closeSource: () => setExcerpt(null),
  };
}