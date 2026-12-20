import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Highlighter, StickyNote, Trash2, Loader2, Bookmark, ChevronLeft, ChevronRight, AlertCircle, ZoomIn, ZoomOut, Maximize2, X, MousePointerClick, BookOpen, BookMarked } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CitationModal from "./CitationModal";

const HIGHLIGHT_COLORS = [
  { id: "yellow", label: "Jaune", color: "#FBBF24", fill: "rgba(251,191,36,0.45)" },
  { id: "green", label: "Vert", color: "#34D399", fill: "rgba(52,211,153,0.45)" },
  { id: "pink", label: "Rose", color: "#F472B6", fill: "rgba(244,114,182,0.45)" },
  { id: "blue", label: "Bleu", color: "#60A5FA", fill: "rgba(96,165,250,0.45)" },
];

export default function BookPdfReader({ book, accent, style }) {
  const pdfUrl = book?.pdfUrl || null;
  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.2);
  const [pdfError, setPdfError] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [noteColor, setNoteColor] = useState("yellow");
  const [noteMode, setNoteMode] = useState(null);
  const [pendingPos, setPendingPos] = useState(null);
  const [pendingDrag, setPendingDrag] = useState(null);
  const [saving, setSaving] = useState(false);
  const [progressRecord, setProgressRecord] = useState(null);
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [started, setStarted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const [dragCurrent, setDragCurrent] = useState(null);
  const [showCitationModal, setShowCitationModal] = useState(false);
  const [selectedText, setSelectedText] = useState("");
  const [showFloatingCitation, setShowFloatingCitation] = useState(false);
  const [floatingPos, setFloatingPos] = useState({ x: 0, y: 0 });
  const overlayRef = useRef(null);
  const scrollRef = useRef(null);
  const iframeRef = useRef(null);

  // Reset when book changes
  useEffect(() => {
    setStarted(false);
    setShowHint(false);
  }, [book?.id]);

  // Show hint for 5 seconds when PDF is opened
  useEffect(() => {
    if (started) {
      setShowHint(true);
      const timer = setTimeout(() => setShowHint(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [started]);

  // Load reading progress + notes
  const loadProgress = useCallback(async () => {
    if (!book?.id) return;
    setPdfError(null);
    try {
      const progress = await base44.entities.BookProgress.filter({ book_id: book.id });
      if (progress?.length > 0) {
        setProgressRecord(progress[0]);
        setCurrentPage(progress[0].current_page || 1);
        setNumPages(progress[0].total_pages || 0);
      }
    } catch {}
    try {
      const userNotes = await base44.entities.BookNote.filter({ book_id: book.id });
      setNotes(userNotes || []);
    } catch {}
    setLoadingNotes(false);
  }, [book?.id]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  // Smooth scroll to top when page changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentPage]);

  // Text selection detection — show floating "📌 Carnet" button when user selects text in the PDF
  useEffect(() => {
    if (!started) return;
    function handleMouseUp(e) {
      setTimeout(() => {
        let text = "";
        try {
          const iframe = iframeRef.current;
          if (iframe?.contentWindow) {
            text = (iframe.contentWindow.getSelection() || "").toString();
          }
        } catch {}
        if (!text) {
          text = window.getSelection().toString();
        }
        if (text.length > 2) {
          setSelectedText(text);
          setFloatingPos({ x: e.clientX, y: e.clientY - 20 });
          setShowFloatingCitation(true);
        } else {
          setShowFloatingCitation(false);
          setSelectedText("");
        }
      }, 10);
    }
    document.addEventListener("mouseup", handleMouseUp);
    return () => document.removeEventListener("mouseup", handleMouseUp);
  }, [started]);

  // Auto-save reading progress
  useEffect(() => {
    if (!book?.id || loadingNotes) return;
    const timer = setTimeout(async () => {
      try {
        if (progressRecord?.id) {
          await base44.entities.BookProgress.update(progressRecord.id, {
            current_page: currentPage,
            total_pages: numPages,
            last_read_at: new Date().toISOString(),
          });
        } else {
          const created = await base44.entities.BookProgress.create({
            book_id: book.id,
            current_page: currentPage,
            total_pages: numPages,
            last_read_at: new Date().toISOString(),
          });
          setProgressRecord(created);
        }
      } catch {}
    }, 1500);
    return () => clearTimeout(timer);
  }, [currentPage, numPages, book?.id, loadingNotes, progressRecord]);

  // Drag in annotate mode → show floating toolbar at selection end
  function handleOverlayMouseDown(e) {
    if (noteMode !== "annotate" || e.target !== overlayRef.current) return;
    const rect = overlayRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setDragStart({ x, y });
    setDragCurrent({ x, y });
    setPendingDrag(null);
  }

  function handleOverlayMouseMove(e) {
    if (noteMode !== "annotate" || !dragStart) return;
    const rect = overlayRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setDragCurrent({ x, y });
  }

  function handleOverlayMouseUp() {
    if (noteMode !== "annotate" || !dragStart || !dragCurrent) {
      setDragStart(null);
      setDragCurrent(null);
      return;
    }
    const x = Math.min(dragStart.x, dragCurrent.x);
    const y = Math.min(dragStart.y, dragCurrent.y);
    const w = Math.abs(dragCurrent.x - dragStart.x);
    const h = Math.max(Math.abs(dragCurrent.y - dragStart.y), 2);
    const endX = Math.max(dragStart.x, dragCurrent.x);
    const endY = Math.min(dragStart.y, dragCurrent.y);
    setDragStart(null);
    setDragCurrent(null);
    if (w < 1.5) return; // ignore tiny clicks
    setPendingDrag({ x, y, w, h, endX, endY });
  }

  // Confirm highlight from floating toolbar
  async function confirmHighlight() {
    if (!pendingDrag || !book?.id) return;
    setSaving(true);
    try {
      const created = await base44.entities.BookNote.create({
        book_id: book.id,
        page_number: currentPage,
        type: "highlight",
        text: "—",
        color: noteColor,
        x_pct: pendingDrag.x,
        y_pct: pendingDrag.y,
        w_pct: pendingDrag.w,
        h_pct: pendingDrag.h,
      });
      setNotes((prev) => [...prev, created]);
    } catch {}
    setSaving(false);
    setPendingDrag(null);
  }

  // Open note input from floating toolbar
  function openNoteFromDrag() {
    if (!pendingDrag) return;
    setPendingPos({ x: pendingDrag.x, y: pendingDrag.y + pendingDrag.h + 1 });
    setNoteText("");
    setPendingDrag(null);
  }

  // Enter read mode (scroll enabled, overlay disabled)
  function enterReadMode() {
    setNoteMode(null);
    setPendingPos(null);
    setPendingDrag(null);
  }

  async function saveAnnotation() {
    if (!noteText.trim() || !book?.id || !pendingPos) return;
    setSaving(true);
    try {
      const created = await base44.entities.BookNote.create({
        book_id: book.id,
        page_number: currentPage,
        type: "note",
        text: noteText.trim(),
        color: noteColor,
        x_pct: pendingPos.x,
        y_pct: pendingPos.y,
      });
      setNotes((prev) => [...prev, created]);
      setNoteText("");
      setPendingPos(null);
    } catch {}
    setSaving(false);
  }

  async function deleteNote(id) {
    try {
      await base44.entities.BookNote.delete(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch {}
  }

  const pageNotes = notes.filter((n) => n.page_number === currentPage);
  const pdfStatus = book?.pdfStatus || (pdfUrl ? "available" : "missing");

  // ── Missing PDF ──
  if (pdfStatus === "missing" || !pdfUrl) {
    return (
      <div className="rounded-3xl p-8 text-center" style={{ background: style.panel, border: `1px solid ${accent}22` }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: accent + "11" }}>
            <FileText className="w-8 h-8" style={{ color: accent }} />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base mb-1" style={{ color: style.text }}>PDF non disponible</h3>
            <p className="text-sm font-body max-w-md" style={{ color: style.subtext }}>
              Le texte intégral de « {book?.title} » n'est pas encore disponible. Tu peux consulter toutes les fiches de révision en attendant !
            </p>
          </div>
          <div className="rounded-2xl p-4 w-full max-w-md" style={{ background: accent + "08", border: `1px solid ${accent}22` }}>
            <p className="text-xs font-bold mb-2 flex items-center gap-1.5" style={{ color: accent }}>
              <Bookmark className="w-3.5 h-3.5" /> Tes annotations sont déjà prêtes
            </p>
            <p className="text-[11px] font-body leading-relaxed" style={{ color: style.subtext }}>
              Dès que le PDF sera disponible, tu pourras surligner le texte, ajouter des notes personnelles,
              et reprendre ta lecture exactement où tu l'as laissée — tout est sauvegardé sur ton compte.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const containerStyle = showFullscreen
    ? { position: "fixed", inset: 0, zIndex: 100, background: "#fff" }
    : { height: "75vh", minHeight: "520px" };

  return (
    <div className="flex flex-col gap-2">
      {/* ── Toolbar ── */}
      <div
        className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl flex-shrink-0 flex-wrap"
        style={{ background: style.panel, border: `1px solid ${accent}22` }}
      >
        {/* Direct selection — no mode buttons needed */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold" style={{ background: accent + "12", color: accent }}>
          <BookMarked className="w-3.5 h-3.5" /> Sélectionne un texte → 📌 Carnet
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-1.5">
          {pdfStatus === "available" && (
            <>
              <button onClick={() => setScale((s) => Math.max(0.6, s - 0.2))} className="p-1.5 rounded-lg transition hover:bg-slate-100" title="Dézoomer">
                <ZoomOut className="w-4 h-4" style={{ color: style.text }} />
              </button>
              <button onClick={() => setScale((s) => Math.min(3, s + 0.2))} className="p-1.5 rounded-lg transition hover:bg-slate-100" title="Zoomer">
                <ZoomIn className="w-4 h-4" style={{ color: style.text }} />
              </button>
            </>
          )}
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="p-1.5 rounded-lg transition disabled:opacity-40 hover:bg-slate-100"
          >
            <ChevronLeft className="w-4 h-4" style={{ color: style.text }} />
          </button>
          <div className="flex items-center gap-1">
            <input
              type="number"
              min={1}
              max={numPages || undefined}
              value={currentPage}
              onChange={(e) => {
                const p = parseInt(e.target.value);
                if (!isNaN(p) && p >= 1 && (!numPages || p <= numPages)) {
                  setCurrentPage(p);
                }
              }}
              className="w-10 px-1 py-0.5 text-xs font-bold text-center rounded outline-none"
              style={{ background: accent + "12", color: style.text, border: `1px solid ${accent}22` }}
              title="Aller à la page"
            />
            <span className="text-xs font-bold whitespace-nowrap" style={{ color: style.text }}>
              / {numPages || "?"}
            </span>
          </div>
          <button
            onClick={() => setCurrentPage((p) => Math.min(numPages || 999, p + 1))}
            disabled={numPages > 0 && currentPage >= numPages}
            className="p-1.5 rounded-lg transition disabled:opacity-40 hover:bg-slate-100"
          >
            <ChevronRight className="w-4 h-4" style={{ color: style.text }} />
          </button>
          <button
            onClick={() => setShowFullscreen(true)}
            className="p-1.5 rounded-lg transition hover:bg-slate-100"
            title="Plein écran"
          >
            <Maximize2 className="w-4 h-4" style={{ color: style.text }} />
          </button>
        </div>
      </div>

      {/* ── PDF + Annotation overlay ── */}
      <div className="relative rounded-2xl overflow-hidden" style={{ ...containerStyle, background: "#f5f5f5", border: `1px solid ${accent}22` }}>
        {showFullscreen && (
          <button
            onClick={() => setShowFullscreen(false)}
            className="absolute top-3 right-3 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-lg"
            style={{ background: "#fff", color: style.text }}
          >
            <X className="w-4 h-4" /> Fermer
          </button>
        )}

        {!started ? (
          <button
            onClick={() => setStarted(true)}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 cursor-pointer transition hover:opacity-70 bg-transparent"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-20 h-20 rounded-3xl flex items-center justify-center"
              style={{ background: accent + "11" }}
            >
              <FileText className="w-10 h-10" style={{ color: accent }} />
            </motion.div>
            <p className="text-base font-heading font-bold" style={{ color: accent }}>Ouvrir le PDF</p>
            <p className="text-xs font-body" style={{ color: style.subtext }}>Le fichier ne se charge qu'au clic</p>
          </button>
        ) : (
          <>
            {/* PDF iframe — fills the entire frame */}
            <iframe
              ref={iframeRef}
              src={pdfUrl}
              className="absolute inset-0 w-full h-full"
              title={book?.title}
              style={{ border: "none" }}
            />

            {/* SVG highlight layer (pointer-events none) — saved highlights + live drag preview */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 10 }}>
              {pageNotes.filter((n) => n.type === "highlight" && n.x_pct != null).map((note) => {
                const colorObj = HIGHLIGHT_COLORS.find((c) => c.id === note.color) || HIGHLIGHT_COLORS[0];
                const w = note.w_pct || 14;
                const h = note.h_pct || 2.2;
                return (
                  <rect
                    key={note.id}
                    x={`${note.x_pct}%`}
                    y={`${note.y_pct}%`}
                    width={`${w}%`}
                    height={`${h}%`}
                    rx="2"
                    fill={colorObj.fill}
                    opacity="0.9"
                  />
                );
              })}
              {/* Live drag preview */}
              {dragStart && dragCurrent && noteMode === "annotate" && (() => {
                const colorObj = HIGHLIGHT_COLORS.find((c) => c.id === noteColor) || HIGHLIGHT_COLORS[0];
                const x = Math.min(dragStart.x, dragCurrent.x);
                const y = Math.min(dragStart.y, dragCurrent.y);
                const w = Math.abs(dragCurrent.x - dragStart.x);
                const h = Math.max(Math.abs(dragCurrent.y - dragStart.y), 2);
                return (
                  <rect
                    x={`${x}%`}
                    y={`${y}%`}
                    width={`${w}%`}
                    height={`${h}%`}
                    rx="2"
                    fill={colorObj.fill}
                    opacity="0.5"
                    stroke={colorObj.color}
                    strokeWidth="0.3"
                  />
                );
              })()}
            </svg>

            {/* Drag overlay removed — text selection is now direct in the iframe */}

            {/* Sticky note annotations */}
            {pageNotes.filter((n) => n.type === "note" && n.x_pct != null).map((note) => {
              const colorObj = HIGHLIGHT_COLORS.find((c) => c.id === note.color) || HIGHLIGHT_COLORS[0];
              return (
                <motion.div
                  key={note.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute group"
                  style={{ left: `${note.x_pct}%`, top: `${note.y_pct}%`, zIndex: 15 }}
                >
                  <div
                    className="rounded-xl p-2.5 shadow-lg"
                    style={{
                      background: colorObj.color + "30",
                      border: `2px solid ${colorObj.color}`,
                      width: 180,
                      transform: `rotate(${((note.id?.charCodeAt(0) || 0) % 5) - 2}deg)`,
                    }}
                  >
                    <div className="flex items-start gap-1.5">
                      <StickyNote className="w-3 h-3 flex-shrink-0 mt-0.5" style={{ color: colorObj.color }} />
                      <p className="flex-1 text-[11px] font-body leading-relaxed" style={{ color: style.text }}>{note.text}</p>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                        className="p-0.5 rounded hover:bg-red-100 transition flex-shrink-0"
                      >
                        <Trash2 className="w-3 h-3 text-red-400" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Highlight delete buttons — positioned at end of each highlight stroke */}
            {pageNotes.filter((n) => n.type === "highlight" && n.x_pct != null).map((note) => {
              const w = note.w_pct || 14;
              const h = note.h_pct || 2.2;
              return (
                <div
                  key={note.id}
                  className="absolute group"
                  style={{ left: `${note.x_pct + w}%`, top: `${note.y_pct - 0.5}%`, zIndex: 14 }}
                >
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                    className="w-4 h-4 rounded-full bg-red-400 text-white flex items-center justify-center text-[8px] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-md"
                  >
                    ✕
                  </button>
                </div>
              );
            })}

            {/* Floating selection toolbar — appears after drag (Google Docs style) */}
            <AnimatePresence>
              {pendingDrag && (
                <motion.div
                  initial={{ scale: 0.7, opacity: 0, y: 10 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.7, opacity: 0, y: 10 }}
                  transition={{ type: "spring", stiffness: 400, damping: 28 }}
                  className="absolute z-40 flex items-center gap-1.5 px-2 py-1.5 rounded-xl shadow-2xl"
                  style={{
                    left: `${Math.min(pendingDrag.endX, 82)}%`,
                    top: `${Math.max(pendingDrag.endY - 6, 2)}%`,
                    background: style.panel,
                    border: `1px solid ${accent}33`,
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Color picker */}
                  <div className="flex items-center gap-1 pr-1.5" style={{ borderRight: `1px solid ${accent}22` }}>
                    {HIGHLIGHT_COLORS.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setNoteColor(c.id)}
                        className={`w-5 h-5 rounded-full transition hover:scale-125 ${noteColor === c.id ? "ring-2 ring-offset-1" : ""}`}
                        style={{ background: c.color, ...(noteColor === c.id ? { boxShadow: `0 0 0 2px ${accent}` } : {}) }}
                        title={c.label}
                      />
                    ))}
                  </div>
                  {/* Surligner */}
                  <button
                    onClick={confirmHighlight}
                    disabled={saving}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold text-white transition hover:scale-105 disabled:opacity-50"
                    style={{ background: (HIGHLIGHT_COLORS.find((c) => c.id === noteColor) || HIGHLIGHT_COLORS[0]).color }}
                  >
                    {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Highlighter className="w-3 h-3" />}
                    Surligner
                  </button>
                  {/* Ajouter une note */}
                  <button
                    onClick={openNoteFromDrag}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition hover:scale-105"
                    style={{ background: accent + "12", color: accent }}
                  >
                    <StickyNote className="w-3 h-3" />
                    Note
                  </button>
                  {/* Ajouter au Carnet de Lecture */}
                  <button
                    onClick={() => { setShowCitationModal(true); setPendingDrag(null); }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold text-white transition hover:scale-105"
                    style={{ background: accent }}
                  >
                    <BookMarked className="w-3 h-3" />
                    Carnet
                  </button>
                  {/* Close */}
                  <button
                    onClick={() => setPendingDrag(null)}
                    className="p-1 rounded transition hover:opacity-70"
                  >
                    <X className="w-3 h-3" style={{ color: style.subtext }} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Note text input popover */}
            <AnimatePresence>
              {pendingPos && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className="absolute z-40 shadow-2xl rounded-2xl p-3"
                  style={{
                    left: `${Math.min(pendingPos.x, 75)}%`,
                    top: `${Math.max(pendingPos.y, 5)}%`,
                    width: 260,
                    background: style.panel,
                    border: `1px solid ${accent}33`,
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <StickyNote className="w-3.5 h-3.5" style={{ color: accent }} />
                      <span className="text-[10px] font-bold" style={{ color: style.text }}>Note — Page {currentPage}</span>
                    </div>
                    <button
                      onClick={() => { setPendingPos(null); setNoteText(""); }}
                      className="p-0.5 rounded transition hover:opacity-70"
                    >
                      <X className="w-3.5 h-3.5" style={{ color: style.subtext }} />
                    </button>
                  </div>
                  <textarea
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); saveAnnotation(); }
                      if (e.key === "Escape") { setPendingPos(null); setNoteText(""); }
                    }}
                    placeholder="Ta note…"
                    className="w-full p-2.5 rounded-lg text-xs outline-none resize-none mb-2"
                    style={{ background: accent + "08", color: style.text, border: `1px solid ${accent}22`, minHeight: "60px" }}
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => { setPendingPos(null); setNoteText(""); }}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold transition"
                      style={{ background: accent + "12", color: accent }}
                    >
                      Annuler
                    </button>
                    <button
                      onClick={saveAnnotation}
                      disabled={saving || !noteText.trim()}
                      className="flex items-center gap-1 px-3 py-1 rounded-lg text-[10px] font-bold text-white transition disabled:opacity-50"
                      style={{ background: accent }}
                    >
                      {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                      Enregistrer
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 5-second hint */}
            <AnimatePresence>
              {showHint && !pendingPos && !pendingDrag && (
                <motion.div
                  initial={{ opacity: 0, y: 20, x: "-50%" }}
                  animate={{ opacity: 1, y: 0, x: "-50%" }}
                  exit={{ opacity: 0, y: 20, x: "-50%" }}
                  className="absolute z-20 px-4 py-2 rounded-full shadow-lg flex items-center gap-2"
                  style={{ bottom: "16px", left: "50%", background: "rgba(0,0,0,0.75)", color: "#fff", backdropFilter: "blur(8px)" }}
                >
                  <MousePointerClick className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-body font-medium">
                    Sélectionne un texte dans le PDF pour l'envoyer vers ton Carnet de Lecture 📌
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Annotations count badge */}
            {notes.length > 0 && (
              <div
                className="absolute z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full shadow-lg"
                style={{ bottom: "12px", right: "12px", background: accent, color: "#fff" }}
              >
                <StickyNote className="w-3 h-3" />
                <span className="text-[10px] font-bold">{notes.length}</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Floating 📌 button — appears when text is selected in the PDF */}
      <AnimatePresence>
        {showFloatingCitation && started && (
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            className="fixed z-[80] flex items-center gap-1.5 px-3 py-2 rounded-xl shadow-2xl cursor-pointer"
            style={{
              left: floatingPos.x,
              top: floatingPos.y,
              transform: "translate(-50%, -100%)",
              background: accent,
              color: "#fff",
            }}
            onClick={() => { setShowCitationModal(true); setShowFloatingCitation(false); }}
          >
            <BookMarked className="w-4 h-4" />
            <span className="text-xs font-bold">📌 Ajouter au Carnet</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Citation modal — envoi de citation vers le Carnet de Lecture */}
      {showCitationModal && (
        <CitationModal
          book={book}
          pageNumber={currentPage}
          citationText={selectedText}
          accent={accent}
          style={style}
          onClose={() => setShowCitationModal(false)}
        />
      )}
    </div>
  );
}