import { useState, useEffect, useRef, useCallback } from "react";
import { X, ExternalLink, Trash2, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import FlashcardsViewer from "./FlashcardsViewer";

const PASTEL_COLORS = [
  { id: "yellow",  label: "💛 Jaune",  color: "#FFEC8B", fill: "rgba(255,236,139,0.6)"  },
  { id: "rose",    label: "🌸 Rose",   color: "#FFB6C1", fill: "rgba(255,182,193,0.55)" },
  { id: "sky",     label: "🩵 Ciel",   color: "#87CEEB", fill: "rgba(135,206,235,0.55)" },
  { id: "mint",    label: "🌿 Menthe", color: "#90EE90", fill: "rgba(144,238,144,0.55)" },
  { id: "lavande", label: "💜 Lavande",color: "#D8BFD8", fill: "rgba(216,191,216,0.55)" },
  { id: "peach",   label: "🍑 Pêche", color: "#FFDAB9", fill: "rgba(255,218,185,0.55)" },
];

const STICKER_LIST = ["⭐", "💡", "❗", "✅", "🔥", "💜", "📌", "🎯", "🌟", "❓"];

const STICKY_COLORS = [
  { bg: "#FFF9C4", border: "#F9A825", text: "#5D4037" },
  { bg: "#FCE4EC", border: "#E91E63", text: "#880E4F" },
  { bg: "#E8F5E9", border: "#4CAF50", text: "#1B5E20" },
  { bg: "#E3F2FD", border: "#2196F3", text: "#0D47A1" },
  { bg: "#F3E5F5", border: "#9C27B0", text: "#4A148C" },
];

const TOOLS = [
  { id: "highlight", icon: "✏️", label: "Fluo" },
  { id: "sticky",    icon: "📌", label: "Post-it" },
  { id: "sticker",   icon: "⭐", label: "Sticker" },
];

export default function PdfAnnotator({ fileUrl, title, chapterKey, onClose }) {
  const storageKey = `annotations_v3_${chapterKey}`;
  const [tool, setTool] = useState("highlight");
  const [activeColor, setActiveColor] = useState(PASTEL_COLORS[0]);
  const [activeSticker, setActiveSticker] = useState("⭐");
  const [activeStickyColor, setActiveStickyColor] = useState(STICKY_COLORS[0]);
  const [annotations, setAnnotations] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || "[]"); } catch { return []; }
  });
  const [editingNote, setEditingNote] = useState(null);
  const [pendingStickyPos, setPendingStickyPos] = useState(null);
  const [pendingStickyText, setPendingStickyText] = useState("");
  const [dragging, setDragging] = useState(null);
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [generatingFC, setGeneratingFC] = useState(false);
  const [flashcards, setFlashcards] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`flashcards_${chapterKey}`) || "[]"); } catch { return []; }
  });
  const [readMode, setReadMode] = useState(false);

  const overlayRef = useRef(null);

  // Auto-save
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(annotations));
  }, [annotations, storageKey]);

  useEffect(() => {
    localStorage.setItem(`flashcards_${chapterKey}`, JSON.stringify(flashcards));
  }, [flashcards, chapterKey]);

  // Percent coords helpers
  function getPct(e) {
    const rect = overlayRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    };
  }

  function handleOverlayClick(e) {
    if (e.target !== overlayRef.current) return;
    const { x, y } = getPct(e);
    if (tool === "sticker") {
      setAnnotations(prev => [...prev, { id: Date.now(), type: "sticker", emoji: activeSticker, x, y }]);
    } else if (tool === "sticky") {
      setPendingStickyPos({ x, y });
      setPendingStickyText("");
    } else if (tool === "highlight") {
      setAnnotations(prev => [...prev, { id: Date.now(), type: "highlight", color: activeColor, x, y }]);
    }
  }

  function confirmSticky() {
    if (!pendingStickyPos) return;
    setAnnotations(prev => [...prev, {
      id: Date.now(), type: "sticky",
      text: pendingStickyText.trim() || " ",
      stickyColor: activeStickyColor,
      x: pendingStickyPos.x, y: pendingStickyPos.y,
    }]);
    setPendingStickyPos(null);
    setPendingStickyText("");
  }

  function deleteAnnotation(id) {
    setAnnotations(prev => prev.filter(a => a.id !== id));
  }

  function updateStickyText(id, text) {
    setAnnotations(prev => prev.map(a => a.id === id ? { ...a, text } : a));
  }

  function startDrag(e, id) {
    e.stopPropagation();
    if (editingNote === id) return;
    const rect = overlayRef.current.getBoundingClientRect();
    const ann = annotations.find(a => a.id === id);
    if (!ann) return;
    setDragging({
      id,
      offsetX: e.clientX - rect.left - (ann.x / 100) * rect.width,
      offsetY: e.clientY - rect.top - (ann.y / 100) * rect.height,
    });
  }

  function onMouseMove(e) {
    if (!dragging) return;
    const rect = overlayRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(92, ((e.clientX - rect.left - dragging.offsetX) / rect.width) * 100));
    const y = Math.max(0, Math.min(92, ((e.clientY - rect.top - dragging.offsetY) / rect.height) * 100));
    setAnnotations(prev => prev.map(a => a.id === dragging.id ? { ...a, x, y } : a));
  }

  async function generateFlashcards() {
    setGeneratingFC(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Tu es un expert pédagogique. Analyse ce chapitre de lycée "${title}" et génère 8 à 12 flashcards de révision. Chaque carte doit avoir une question précise au recto (front) et une réponse concise au verso (back). Couvre les concepts clés, définitions et formules importantes. Ajoute une courte catégorie.`,
      response_json_schema: {
        type: "object",
        properties: {
          cards: {
            type: "array",
            items: {
              type: "object",
              properties: {
                front: { type: "string" },
                back: { type: "string" },
                category: { type: "string" }
              }
            }
          }
        }
      }
    });
    if (result?.cards?.length) {
      setFlashcards(result.cards);
      setShowFlashcards(true);
    }
    setGeneratingFC(false);
  }

  // Highlight rendered as SVG path with organic brush effect
  function HighlightSVG({ ann, containerRef }) {
    const [rect, setRect] = useState(null);
    useEffect(() => {
      if (containerRef.current) {
        const r = containerRef.current.getBoundingClientRect();
        setRect(r);
      }
    }, [containerRef]);
    if (!rect) return null;
    const px = (ann.x / 100) * rect.width;
    const py = (ann.y / 100) * rect.height;
    const w = Math.min(160, rect.width * 0.18);
    const h = 14;
    // Organic wavy path simulating a real highlighter stroke
    const path = `M${px},${py+h*0.7} Q${px+w*0.25},${py+h*0.2} ${px+w*0.5},${py+h*0.8} Q${px+w*0.75},${py+h*0.15} ${px+w},${py+h*0.6}`;
    return (
      <g>
        {/* Main stroke */}
        <path d={`M${px},${py+h} L${px+w},${py+h} L${px+w},${py} L${px},${py} Z`}
          fill={ann.color.fill} filter="url(#roughen)" />
        {/* Inner glow */}
        <path d={`M${px+2},${py+h-2} L${px+w-2},${py+h-2} L${px+w-2},${py+2} L${px+2},${py+2} Z`}
          fill={ann.color.fill} opacity="0.4" />
      </g>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden" style={{ pointerEvents: "auto" }}>

          {/* Top bar */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gradient-to-r from-pink-50 to-purple-50 shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-xl">📄✨</span>
              <div>
                <p className="font-bold text-gray-800 text-sm">{title}</p>
                <p className="text-xs text-gray-400">
                  {annotations.length} annotation{annotations.length !== 1 ? "s" : ""} · Auto-sauvegardé ✓
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={flashcards.length > 0 ? () => setShowFlashcards(true) : generateFlashcards}
                disabled={generatingFC}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white text-xs font-bold shadow-md transition disabled:opacity-60"
              >
                {generatingFC ? <span className="animate-spin inline-block">⚙️</span> : <BookOpen className="w-3.5 h-3.5" />}
                {generatingFC ? "Génération…" : flashcards.length > 0 ? `Flashcards (${flashcards.length})` : "Générer Flashcards"}
              </button>
              <a href={fileUrl} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-600 transition">
                <ExternalLink className="w-3.5 h-3.5" /> Plein écran
              </a>
              <button onClick={() => setAnnotations([])}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-500 transition border border-red-100">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={onClose}
                className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Toolbar */}
          <div className="px-4 py-2 border-b border-gray-100 bg-white flex flex-wrap items-center gap-3 shrink-0">
            {/* Read / Annotate toggle — lets the user scroll the PDF when not annotating */}
            <button
              onClick={() => setReadMode(r => !r)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border-2 ${
                readMode
                  ? "bg-violet-600 text-white border-violet-600 shadow-md"
                  : "bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300"
              }`}
              title={readMode ? "Mode lecture — le PDF défile normalement" : "Mode annotation — clique sur la fiche pour placer"}
            >
              {readMode ? "📖 Lecture" : "✏️ Annoter"}
            </button>

            {/* Tool selector — disabled in read mode */}
            <div className={`flex items-center gap-1 bg-gray-100 rounded-2xl p-1 ${readMode ? "opacity-40 pointer-events-none" : ""}`}>
              {TOOLS.map(t => (
                <button key={t.id} onClick={() => { setTool(t.id); setReadMode(false); }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all
                    ${tool === t.id && !readMode ? "bg-white shadow-sm text-violet-700 border border-violet-200" : "text-gray-500 hover:text-gray-700"}`}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            {/* Color palette — highlight */}
            {tool === "highlight" && !readMode && (
              <div className="flex items-center gap-1.5">
                {PASTEL_COLORS.map(c => (
                  <button key={c.id} onClick={() => setActiveColor(c)} title={c.label}
                    className={`w-6 h-6 rounded-full border-2 transition-all hover:scale-110
                      ${activeColor.id === c.id ? "border-violet-500 scale-125 shadow-md ring-2 ring-violet-300 ring-offset-1" : "border-gray-300"}`}
                    style={{ background: c.fill, pointerEvents: "auto" }} />
                ))}
              </div>
            )}

            {/* Color palette — sticky */}
            {tool === "sticky" && !readMode && (
              <div className="flex items-center gap-2">
                {STICKY_COLORS.map((c, i) => (
                  <button key={i} onClick={() => setActiveStickyColor(c)}
                    className={`w-6 h-6 rounded-md border-2 transition-all hover:scale-110
                      ${JSON.stringify(activeStickyColor) === JSON.stringify(c) ? "border-violet-500 scale-125 shadow-md ring-2 ring-violet-300 ring-offset-1" : "border-gray-300"}`}
                    style={{ background: c.bg, borderColor: c.border, pointerEvents: "auto" }} />
                ))}
                <span className="text-xs text-gray-400">Cliquer sur la fiche pour placer</span>
              </div>
            )}

            {/* Sticker picker */}
            {tool === "sticker" && !readMode && (
              <div className="flex items-center gap-1 flex-wrap">
                {STICKER_LIST.map(s => (
                  <button key={s} onClick={() => setActiveSticker(s)}
                    className={`text-xl px-1 py-0.5 rounded-xl transition-all hover:scale-110
                      ${activeSticker === s ? "bg-yellow-100 border-2 border-yellow-300 scale-125 shadow-md ring-2 ring-yellow-200 ring-offset-1" : ""}`}
                    style={{ pointerEvents: "auto" }}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            <p className="text-xs text-gray-400 ml-auto hidden lg:block">
              {readMode ? "📖 Mode lecture — le PDF défile normalement" : "👆 Clique sur la fiche · Glisse pour déplacer · Double-clic Post-it pour éditer"}
            </p>
          </div>

          {/* PDF + annotation layer */}
          <div
            className="flex-1 relative overflow-hidden"
            onMouseMove={onMouseMove}
            onMouseUp={() => setDragging(null)}
          >
            <iframe src={fileUrl} className="absolute inset-0 w-full h-full" title={title} />

            {/* SVG highlight overlay (pointer-events none so iframe still scrolls) */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ zIndex: 11 }}
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <filter id="highlighter-roughen" x="-5%" y="-20%" width="110%" height="140%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.035 0.06" numOctaves="3" seed="2" result="noise" />
                  <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </defs>
              {annotations.filter(a => a.type === "highlight").map(ann => (
                <g key={ann.id}>
                  <rect
                    x={`${ann.x}%`} y={`${ann.y}%`}
                    width="12%" height="1.8%"
                    rx="4" ry="8"
                    fill={ann.color.fill}
                    filter="url(#highlighter-roughen)"
                    opacity="0.9"
                  />
                </g>
              ))}
            </svg>

            {/* Annotation overlay (click target) — pointer-events: none in read mode so the iframe scrolls */}
            <div
              ref={overlayRef}
              onClick={handleOverlayClick}
              className="absolute inset-0 w-full h-full"
              style={{
                cursor: readMode ? "default" : tool === "highlight" ? "crosshair" : tool === "sticky" ? "copy" : "cell",
                zIndex: 12,
                pointerEvents: readMode ? "none" : "auto",
                touchAction: readMode ? "auto" : "manipulation",
              }}
            >

              {/* Pending sticky note input */}
              <AnimatePresence>
                {pendingStickyPos && (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    style={{ left: `${pendingStickyPos.x}%`, top: `${pendingStickyPos.y}%`, position: "absolute", zIndex: 50 }}
                    onClick={e => e.stopPropagation()}
                  >
                    <div className="rounded-xl overflow-hidden shadow-2xl" style={{
                      background: activeStickyColor.bg,
                      borderTop: `4px solid ${activeStickyColor.border}`,
                      width: 160,
                    }}>
                      <textarea
                        autoFocus
                        value={pendingStickyText}
                        onChange={e => setPendingStickyText(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); confirmSticky(); }
                          if (e.key === "Escape") setPendingStickyPos(null);
                        }}
                        placeholder={"Tape ta note…\n(Entrée pour valider)"}
                        className="w-full p-2.5 text-xs resize-none bg-transparent focus:outline-none"
                        style={{ color: activeStickyColor.text, height: 80 }}
                      />
                      <div className="flex justify-end gap-1 px-2 pb-2" style={{ pointerEvents: "auto" }}>
                        <button onClick={() => setPendingStickyPos(null)} onTouchEnd={(e) => { e.preventDefault(); setPendingStickyPos(null); }} className="text-[10px] px-2 py-0.5 rounded-md bg-gray-200 text-gray-600 hover:bg-gray-300 min-h-[28px]">✕</button>
                        <button onClick={confirmSticky} onTouchEnd={(e) => { e.preventDefault(); confirmSticky(); }} className="text-[10px] px-2 py-0.5 rounded-md text-white font-bold min-h-[28px]" style={{ background: activeStickyColor.border }}>OK</button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Stickers + sticky notes */}
              <AnimatePresence>
                {annotations.filter(a => a.type !== "highlight").map(ann => (
                  <motion.div
                    key={ann.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    style={{ left: `${ann.x}%`, top: `${ann.y}%`, position: "absolute", zIndex: 20 }}
                    className="group"
                    onMouseDown={e => startDrag(e, ann.id)}
                  >
                    {ann.type === "sticker" && (
                      <span className="text-2xl cursor-grab hover:scale-125 transition-transform select-none leading-none">
                        {ann.emoji}
                      </span>
                    )}

                    {ann.type === "sticky" && (
                      <div
                        className="shadow-lg hover:shadow-xl transition-shadow"
                        style={{
                          background: ann.stickyColor.bg,
                          borderTop: `4px solid ${ann.stickyColor.border}`,
                          borderRadius: "6px",
                          width: 140,
                          cursor: dragging?.id === ann.id ? "grabbing" : "grab",
                          transform: `rotate(${((ann.id % 7) - 3)}deg)`,
                          userSelect: "none",
                        }}
                        onClick={e => e.stopPropagation()}
                        onDoubleClick={() => setEditingNote(ann.id)}
                      >
                        {editingNote === ann.id ? (
                          <textarea
                            autoFocus
                            value={ann.text}
                            onChange={e => updateStickyText(ann.id, e.target.value)}
                            onBlur={() => setEditingNote(null)}
                            onKeyDown={e => { if (e.key === "Escape") setEditingNote(null); }}
                            className="w-full p-2 text-xs resize-none bg-transparent focus:outline-none"
                            style={{ color: ann.stickyColor.text, height: 70 }}
                            onMouseDown={e => e.stopPropagation()}
                          />
                        ) : (
                          <p className="p-2 text-xs font-medium leading-snug" style={{ color: ann.stickyColor.text, minHeight: 50 }}>
                            {ann.text}
                          </p>
                        )}
                        <div className="px-2 pb-1 flex justify-end">
                          <span className="text-[9px] opacity-40" style={{ color: ann.stickyColor.text }}>✎ dbl-clic</span>
                        </div>
                      </div>
                    )}

                    <button
                      onMouseDown={e => { e.stopPropagation(); deleteAnnotation(ann.id); }}
                      className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-red-400 text-white flex items-center justify-center text-[8px] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-30"
                    >✕</button>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Invisible drag handles for highlights */}
              {annotations.filter(a => a.type === "highlight").map(ann => (
                <div
                  key={ann.id}
                  className="absolute group"
                  style={{ left: `${ann.x}%`, top: `${ann.y}%`, width: "12%", height: "1.8%", minHeight: 14, zIndex: 13, cursor: "grab" }}
                  onMouseDown={e => startDrag(e, ann.id)}
                >
                  <button
                    onMouseDown={e => { e.stopPropagation(); deleteAnnotation(ann.id); }}
                    className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-red-400 text-white flex items-center justify-center text-[8px] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  >✕</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showFlashcards && (
        <FlashcardsViewer
          cards={flashcards}
          title={title}
          onClose={() => setShowFlashcards(false)}
          onRegenerate={generateFlashcards}
          generating={generatingFC}
        />
      )}
    </>
  );
}