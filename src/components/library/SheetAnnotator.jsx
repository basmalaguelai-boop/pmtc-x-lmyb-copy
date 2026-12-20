import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2 } from "lucide-react";
import { getSheetKeys } from "@/lib/sheetGeneration";
import renderMathInElement from "katex/contrib/auto-render";
import "katex/dist/katex.min.css";

// ── Same constants as PdfAnnotator — native library styles ──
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

function loadAnns(card) {
  try {
    const r = localStorage.getItem(getSheetKeys(card).ann);
    return r ? JSON.parse(r) : [];
  } catch { return []; }
}
function saveAnns(card, a) {
  try { localStorage.setItem(getSheetKeys(card).ann, JSON.stringify(a)); } catch {}
}
function extractBody(html) {
  const m = html.match(/<body[^>]*>([\s\S]*)<\/body>/);
  return m ? m[1] : html;
}

export default function SheetAnnotator({ card, html }) {
  const [tool, setTool] = useState("highlight");
  const [activeColor, setActiveColor] = useState(PASTEL_COLORS[0]);
  const [activeSticker, setActiveSticker] = useState("⭐");
  const [activeStickyColor, setActiveStickyColor] = useState(STICKY_COLORS[0]);
  const [annotations, setAnnotations] = useState(() => loadAnns(card));
  const [editingNote, setEditingNote] = useState(null);
  const [pendingStickyPos, setPendingStickyPos] = useState(null);
  const [pendingStickyText, setPendingStickyText] = useState("");
  const [dragging, setDragging] = useState(null);
  const contentRef = useRef(null);
  const wrapperRef = useRef(null);

  // Set innerHTML once on mount (not dangerouslySetInnerHTML — preserves highlights across re-renders)
  useEffect(() => {
    if (!contentRef.current) return;
    const saved = localStorage.getItem(getSheetKeys(card).html);
    contentRef.current.innerHTML = saved || extractBody(html);
    // Render LaTeX formulas (KaTeX auto-render) — $...$ inline, $$...$$ display
    try {
      renderMathInElement(contentRef.current, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true },
        ],
        throwOnError: false,
      });
    } catch (e) { /* KaTeX render error — ignore, keep raw text */ }
  }, [html]);

  // Auto-save annotations
  useEffect(() => {
    saveAnns(card, annotations);
  }, [annotations, card]);

  function saveHtml() {
    if (contentRef.current) {
      try { localStorage.setItem(getSheetKeys(card).html, contentRef.current.innerHTML); } catch {}
    }
  }

  function getPct(e) {
    const rect = wrapperRef.current.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    };
  }

  // Highlight: wrap text selection in colored span (same pastel palette as PdfAnnotator)
  function handleMouseUp() {
    if (tool !== "highlight") return;
    const sel = window.getSelection();
    const text = sel?.toString().trim();
    if (!text) return;
    if (!contentRef.current?.contains(sel.anchorNode)) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) return;
    try {
      const span = document.createElement("span");
      span.style.backgroundColor = activeColor.fill;
      span.style.padding = "1px 2px";
      span.style.borderRadius = "2px";
      range.surroundContents(span);
    } catch {
      const fragment = range.extractContents();
      const span = document.createElement("span");
      span.style.backgroundColor = activeColor.fill;
      span.style.padding = "1px 2px";
      span.style.borderRadius = "2px";
      span.appendChild(fragment);
      range.insertNode(span);
    }
    saveHtml();
    sel.removeAllRanges();
  }

  function handleContentClick(e) {
    if (e.target.closest("[data-annotation]")) return;
    if (tool === "sticker") {
      const { x, y } = getPct(e);
      setAnnotations(prev => [...prev, { id: Date.now(), type: "sticker", emoji: activeSticker, x, y }]);
    } else if (tool === "sticky") {
      const { x, y } = getPct(e);
      setPendingStickyPos({ x, y });
      setPendingStickyText("");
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
    const rect = wrapperRef.current.getBoundingClientRect();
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
    const rect = wrapperRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(92, ((e.clientX - rect.left - dragging.offsetX) / rect.width) * 100));
    const y = Math.max(0, Math.min(95, ((e.clientY - rect.top - dragging.offsetY) / rect.height) * 100));
    setAnnotations(prev => prev.map(a => a.id === dragging.id ? { ...a, x, y } : a));
  }

  function clearAll() {
    setAnnotations([]);
    if (contentRef.current) {
      contentRef.current.querySelectorAll("span[style*='background-color']").forEach(s => {
        if (s.style.backgroundColor && s.style.backgroundColor.includes("rgba")) {
          const p = s.parentNode;
          while (s.firstChild) p.insertBefore(s.firstChild, s);
          p.removeChild(s);
        }
      });
      saveHtml();
    }
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Toolbar — same design as PdfAnnotator */}
      <div className="px-4 py-2 border-b border-gray-100 bg-white flex flex-wrap items-center gap-3 shrink-0">
        <div className="flex items-center gap-1 bg-gray-100 rounded-2xl p-1">
          {TOOLS.map(t => (
            <button key={t.id} onClick={() => setTool(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all
                ${tool === t.id ? "bg-white shadow-sm text-violet-700 border border-violet-200" : "text-gray-500 hover:text-gray-700"}`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {tool === "highlight" && (
          <div className="flex items-center gap-1.5">
            {PASTEL_COLORS.map(c => (
              <button key={c.id} onClick={() => setActiveColor(c)} title={c.label}
                className={`w-6 h-6 rounded-full border-2 transition-all hover:scale-110
                  ${activeColor.id === c.id ? "border-violet-500 scale-125 shadow-md ring-2 ring-violet-300 ring-offset-1" : "border-gray-300"}`}
                style={{ background: c.fill, pointerEvents: "auto" }} />
            ))}
            <span className="text-xs text-gray-400 ml-1">Sélectionne du texte à surligner</span>
          </div>
        )}

        {tool === "sticky" && (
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

        {tool === "sticker" && (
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

        <button onClick={clearAll} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-500 transition border border-red-100 ml-auto">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Scrollable content with annotation overlay */}
      <div className="flex-1 min-h-0 overflow-y-auto bg-gray-100 p-4">
        <div
          ref={wrapperRef}
          className="relative bg-white rounded-xl shadow-lg max-w-[820px] mx-auto"
          onMouseMove={onMouseMove}
          onMouseUp={() => setDragging(null)}
        >
          <div
            ref={contentRef}
            onMouseUp={handleMouseUp}
            onClick={handleContentClick}
            style={{ cursor: tool === "sticky" ? "copy" : tool === "sticker" ? "cell" : "text" }}
          />

          {/* Pending sticky note input — same design as PdfAnnotator */}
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

          {/* Stickers + sticky notes — same design as PdfAnnotator */}
          <AnimatePresence>
            {annotations.map(ann => (
              <motion.div
                key={ann.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                style={{ left: `${ann.x}%`, top: `${ann.y}%`, position: "absolute", zIndex: 20 }}
                className="group"
                onMouseDown={e => startDrag(e, ann.id)}
                data-annotation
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
        </div>
      </div>
    </div>
  );
}