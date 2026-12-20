import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, BookOpen, ChevronLeft, ChevronRight, Loader2, AlertTriangle } from "lucide-react";
import PdfPageCanvas from "@/components/oeuvres/source/PdfPageCanvas";
import BookPageText from "@/components/oeuvres/source/BookPageText";
import { getOeuvreDoc } from "@/lib/oeuvrePdf";

// Lecteur & Annotations du Tuteur IA : au clic sur un badge [p. 33], le panneau
// s'ouvre directement sur la PAGE 33 du vrai PDF de l'œuvre, la citation
// surlignée en crème pastel (#FFF3C4). L'élève fait défiler librement autour.
export default function PdfSourceDrawer({ source, onClose }) {
  const start = Number(source?.pageNumber) || 0;
  const [page, setPage] = useState(start);
  const [doc, setDoc] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [numPages, setNumPages] = useState(0);
  // Page UNIQUE : on n'affiche que la page exacte de la citation, les voisines
  // ne s'ajoutent que si l'élève clique sur « Charger les pages… ».
  const [from, setFrom] = useState(start > 0 ? start : 1);
  const [to, setTo] = useState(start > 0 ? start : 1);
  const scrollRef = useRef(null);
  const pageRef = useRef(null);

  // Chargement du document + positionnement sur la page citée.
  useEffect(() => {
    if (!source) return;
    let alive = true;
    setPage(start);
    setFrom(start > 0 ? start : 1);
    setTo(start > 0 ? start : 1);
    setDoc(null);
    setStatus("loading");

    getOeuvreDoc(source.pdfUrl).then((d) => {
      if (!alive) return;
      setDoc(d);
      setStatus(d ? "ready" : "error");
      if (d?.numPages) setNumPages(d.numPages);
    });
    return () => { alive = false; };
  }, [source?.pdfUrl, start]);

  // Amène la page citée en haut du lecteur. pdf.js rend en asynchrone : on attend
  // que la page ciblée ait une hauteur réelle avant de défiler, sinon le saut
  // tombe sur la première page du fichier (couverture).
  useEffect(() => {
    if (status !== "ready" || !start) return;
    let raf = null;
    let tries = 0;
    const jump = () => {
      const box = scrollRef.current;
      const el = pageRef.current;
      if (box && el) {
        // 1. La citation surlignée : le défilement se cale dessus.
        const mark = el.querySelector('[data-quote-mark="1"]');
        if (mark) {
          const delta = mark.getBoundingClientRect().top - box.getBoundingClientRect().top;
          box.scrollTop += delta - Math.min(160, box.clientHeight * 0.3);
          return;
        }
        // 2. Sinon la page citée elle-même, dès que son rendu a une hauteur.
        if (el.getBoundingClientRect().height > 60 && tries > 30) {
          box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - 8;
          return;
        }
      }
      tries += 1;
      if (tries > 150) return;
      raf = requestAnimationFrame(jump);
    };
    jump();
    return () => { if (raf) cancelAnimationFrame(raf); };
  }, [status, page, from, to, doc, start]);

  const goTo = useCallback((n) => {
    if (!n || Number.isNaN(n)) return;
    const target = Math.min(Math.max(1, n), numPages || n);
    setPage(target);
    setFrom(target);
    setTo(target);
  }, [numPages]);

  useEffect(() => {
    if (!source) return;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [source, onClose]);

  const pages = [];
  for (let n = from; n <= to; n += 1) pages.push(n);

  return (
    <AnimatePresence>
      {source && (
        <motion.aside
          initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 34 }}
          className="fixed top-0 right-0 z-[86] h-full w-full sm:w-[min(760px,74vw)] flex flex-col shadow-2xl"
          style={{ background: "#F7F2EA", borderLeft: "1px solid #EADFF9" }}
        >
          {/* ── En-tête : œuvre, page, citation ── */}
          <div className="px-4 pt-4 pb-3 flex-shrink-0" style={{ background: "linear-gradient(135deg,#F1E7FF 0%,#FFF7EC 100%)", borderBottom: "1px solid #EADFF9" }}>
            <div className="flex items-start gap-2">
              <span className="w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg,#A483E2,#8B6FD1)" }}>
                <BookOpen className="w-4 h-4 text-white" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-heading font-bold text-[14px] leading-tight truncate" style={{ color: "#3B2E52" }}>
                  {source.bookTitle}
                </p>
                <p className="font-body text-[11px] mt-0.5 truncate" style={{ color: "#7A6A93" }}>
                  {source.bookAuthor}{numPages ? ` · ${numPages} pages` : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => goTo(page - 1)} disabled={page <= 1} className="p-1.5 rounded-lg transition hover:bg-white/80 disabled:opacity-30" style={{ color: "#8E7BAE" }}>
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <input
                  value={page || ""}
                  onChange={(e) => { const n = parseInt(e.target.value, 10); if (!Number.isNaN(n)) goTo(n); }}
                  className="w-11 text-center text-[12px] font-bold py-1 rounded-lg outline-none"
                  style={{ background: "#FFFFFF", border: "1px solid #E8DEF7", color: "#3B2E52" }}
                  title="Aller à la page"
                />
                <button onClick={() => goTo(page + 1)} disabled={numPages > 0 && page >= numPages} className="p-1.5 rounded-lg transition hover:bg-white/80 disabled:opacity-30" style={{ color: "#8E7BAE" }}>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button onClick={onClose} className="p-1.5 rounded-full transition hover:bg-white/80 ml-1" style={{ color: "#8E7BAE" }}>
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>

          {/* ── Le livre : vraies pages du PDF, défilement libre ── */}
          <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto merci-scroll px-4 py-4 space-y-3">
            {status === "loading" && (
              <div className="flex flex-col items-center justify-center py-24 gap-3">
                <Loader2 className="w-6 h-6 animate-spin" style={{ color: "#A483E2" }} />
                <p className="font-body text-[12px]" style={{ color: "#8E7BAE" }}>Ouverture du livre — page {start}…</p>
              </div>
            )}

            {status === "error" && (
              <>
                <div className="flex items-start gap-2 rounded-2xl px-3 py-2" style={{ background: "#FFF4E5", border: "1px solid #F3DDBB" }}>
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: "#B4802A" }} />
                  <p className="font-body text-[11px]" style={{ color: "#8A6420" }}>
                    Le fichier PDF n'a pas pu être ouvert. Voici la page en aperçu papier.
                  </p>
                </div>
                <BookPageText
                  title={source.bookTitle}
                  author={source.bookAuthor}
                  pageNumber={start || null}
                  location={source.location}
                  label={source.location}
                  quote={source.quote}
                />
              </>
            )}

            {/* Aucune page fiable : on affiche la page de livre plutôt que la couverture. */}
            {status === "ready" && !start && (
              <BookPageText
                title={source.bookTitle}
                author={source.bookAuthor}
                pageNumber={null}
                location={source.location}
                label={source.location}
                text={source.text}
                quote={source.quote}
              />
            )}

            {status === "ready" && start > 0 && (
              <>
                {from > 1 && (
                  <button onClick={() => setFrom(Math.max(1, from - 4))} className="w-full py-2 rounded-xl font-body text-[11px] font-bold" style={{ background: "#F1E7FF", color: "#6B5590" }}>
                    Charger les pages précédentes
                  </button>
                )}

                {pages.map((n) => (
                  <PdfPageCanvas
                    key={n}
                    pdfDoc={doc}
                    pageNumber={n}
                    quote={n === page ? source.quote : ""}
                    targetRef={n === page ? pageRef : undefined}
                  />
                ))}

                {(!numPages || to < numPages) && (
                  <button onClick={() => setTo(to + 4)} className="w-full py-2 rounded-xl font-body text-[11px] font-bold" style={{ background: "#F1E7FF", color: "#6B5590" }}>
                    Charger les pages suivantes
                  </button>
                )}
              </>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}