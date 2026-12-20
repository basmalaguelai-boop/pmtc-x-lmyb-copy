import { useState, useRef, useEffect, useMemo } from "react";
import { ZoomIn, ZoomOut, Maximize, Download, Loader2, Sparkles, HelpCircle, X, Send, Highlighter, Trash2, EyeOff, ListChecks, Pencil, Maximize2, Bold, Underline, Type } from "lucide-react";
import WhiteboardTable from "@/components/tutor/WhiteboardTable";
import SchemaDiagram from "@/components/tutor/SchemaDiagram";
import TutorPaletteButton from "@/components/tutor/TutorPaletteButton";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

// ── Pastel highlighter palette (feutre doux) ───────────────────────────────────
const PASTEL = {
  yellow: { backgroundColor: "#FEF9C3", color: "#854d0e" }, // définitions / termes
  green: { backgroundColor: "#D1FAE5", color: "#065f46" },  // mécanismes / processus / exemples
  pink: { backgroundColor: "#FCE7F3", color: "#9d174d" },   // dates / formules / liaisons
};

// Pastel highlighter free-draw palette (feutre doux semi-transparent).
const HL_COLORS = [
  { name: "jaune", color: "#FDE68A" },
  { name: "vert", color: "#A7F3D0" },
  { name: "rose", color: "#FBCFE8" },
  { name: "bleu", color: "#BAE6FD" },
];

function highlightColor(word, segKind) {
  if (segKind === "formula") return "pink";
  const s = String(word || "").toLowerCase();
  if (/[0-9]/.test(s) || /^(janv|févr|mars|avr|mai|juin|juil|août|sept|oct|nov|déc)/.test(s)) return "pink";
  if (/(isation|ement|tion|ment)$/.test(s) || /^(est|sont|désigne|signifie|représente|consiste|correspond|permet|entraine|provoque|déclenche|assure|produit|transforme|crée|forme|conduit|mène|aboutit)/.test(s)) return "green";
  return "yellow";
}

// Tokenize a segment's text: **bold** spans become highlight tokens.
function tokenize(text, segKind) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*)/g).filter((p) => p !== "");
  const tokens = [];
  parts.forEach((p) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      const w = p.slice(2, -2);
      tokens.push({ highlight: true, color: highlightColor(w, segKind), words: w.split(/\s+/).filter(Boolean) });
    } else {
      tokens.push({ highlight: false, color: null, words: p.split(/\s+/).filter(Boolean) });
    }
  });
  return tokens;
}

function noteSegments(note) {
  const segs = [];
  if (note.title) segs.push({ key: "title", kind: "title", rawText: note.title, tokens: tokenize(note.title, "title") });
  note.bullets.forEach((b, i) => { if (b.text) segs.push({ key: `b${i}`, kind: "bullet", index: i, rawText: b.text, tokens: tokenize(b.text, "bullet") }); });
  if (note.formula?.expression) segs.push({ key: "formula", kind: "formula", rawText: note.formula.expression, tokens: [{ highlight: true, color: "pink", words: note.formula.expression.split(/\s+/).filter(Boolean) }] });
  return segs;
}
const segWordCount = (seg) => seg.tokens.reduce((s, t) => s + t.words.length, 0);
const totalWords = (segs) => segs.reduce((s, seg) => s + segWordCount(seg), 0);

const BG_PATTERNS = {
  default: { image: "radial-gradient(circle, #e7d9b8 1px, transparent 1px)", size: "26px 26px", color: "#faf8f2", label: "Défaut" },
  lines: { image: "repeating-linear-gradient(to bottom, transparent 0, transparent 31px, #cbd5e1 31px, #cbd5e1 32px)", size: "auto", color: "#fffef9", label: "Lignes" },
  grid: { image: "linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)", size: "28px 28px", color: "#fffef9", label: "Quadrillage" },
  blank: { image: "none", size: "auto", color: "#ffffff", label: "Blanc" },
};

export default function WhiteboardCanvas({ notes, schemas = [], tables = [], diagrams = [], onUpdateNote, onGenerateSchema, onAskQuestion, onUpdateSchema, progress = 0, progressNonce = 0, currentTopicTitle = "" }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef(null);
  const layerRef = useRef(null);
  const savedRangeRef = useRef(null);

  // Streaming state — bullet-by-bullet reveal driven by audio progress (0..1)
  const [streamingId, setStreamingId] = useState(null);
  const [streamed, setStreamed] = useState(() => new Set(notes.map((n) => n.id)));
  const [draggingSchema, setDraggingSchema] = useState(null);
  const [draggingDiagram, setDraggingDiagram] = useState(null);
  const [diagramPositions, setDiagramPositions] = useState({});
  const [schemaWidths, setSchemaWidths] = useState({});
  const [resizingSchema, setResizingSchema] = useState(null);
  const [fullscreenSchema, setFullscreenSchema] = useState(null);
  const [bgPattern, setBgPattern] = useState("default");
  const [generating, setGenerating] = useState(false);

  // Selection menu + inline question box (screen coords)
  const [menu, setMenu] = useState(null);
  const [askBox, setAskBox] = useState(null);
  const [showFontMenu, setShowFontMenu] = useState(false);

  // Curved arrows: per-arrow hide + selection
  const [hiddenArrows, setHiddenArrows] = useState([]);
  const [selectedArrow, setSelectedArrow] = useState(null);

  // Highlighter free-draw tool
  const [tool, setTool] = useState("pan"); // "pan" | "highlight"
  const [hlColor, setHlColor] = useState(HL_COLORS[0].color);
  const [highlights, setHighlights] = useState([]); // [{ color, points: [{x,y}] }]
  const [activeStroke, setActiveStroke] = useState(null);

  // Multi-select of bullet points + free-edit override
  const [multiSelect, setMultiSelect] = useState(false);
  const [selectedSegs, setSelectedSegs] = useState(() => new Set());
  const [forceEdit, setForceEdit] = useState(false);

  // Free arrow end-anchors (Canva-style draggable handle per schema arrow).
  const [anchors, setAnchors] = useState({});
  const [draggingAnchor, setDraggingAnchor] = useState(null);

  const bounds = useMemo(() => {
    let maxX = 1000, maxY = 700;
    notes.forEach((n) => { maxX = Math.max(maxX, n.x + 520); maxY = Math.max(maxY, n.y + 350); });
    schemas.forEach((s) => { maxX = Math.max(maxX, s.x + 320); maxY = Math.max(maxY, s.y + 320); });
    diagrams.forEach((d) => { maxX = Math.max(maxX, d.x + 320); maxY = Math.max(maxY, d.y + 360); });
    return { w: maxX + 120, h: maxY + 200 };
  }, [notes, schemas, diagrams]);

  // Reset streaming state when the board is cleared.
  useEffect(() => {
    if (notes.length === 0) {
      setStreamed(new Set());
      setStreamingId(null);
    }
  }, [notes]);

  // A new audio started → attach it to the latest pending note.
  useEffect(() => {
    if (!progressNonce) return;
    let target = null;
    for (let i = notes.length - 1; i >= 0; i--) {
      if (!streamed.has(notes[i].id) && notes[i].id !== streamingId) { target = notes[i]; break; }
    }
    if (target) setStreamingId(target.id);
  }, [progressNonce]);

  // Audio finished → release the live note (becomes editable).
  useEffect(() => {
    if (streamingId && progress >= 0.999) {
      setStreamed((p) => new Set(p).add(streamingId));
      setStreamingId(null);
    }
  }, [progress, streamingId]);

  // Initialize / sync free arrow anchors for schemas that don't have one yet.
  useEffect(() => {
    setAnchors((prev) => {
      let changed = false;
      const next = { ...prev };
      schemas.forEach((s) => {
        if (!next[s.id]) { next[s.id] = { x: s.anchorX, y: s.anchorY }; changed = true; }
      });
      return changed ? next : prev;
    });
  }, [schemas]);

  // Pan / zoom
  function onPointerDown(e) {
    if (e.target.closest("[data-note]") || e.target.closest("[data-schema]")) return;
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  }
  function onPointerMove(e) {
    if (resizingSchema) {
      const delta = e.clientX - resizingSchema.startX;
      const newW = Math.max(120, Math.min(600, resizingSchema.startW + delta));
      setSchemaWidths((prev) => ({ ...prev, [resizingSchema.id]: newW }));
      return;
    }
    if (draggingSchema && layerRef.current) {
      const r = layerRef.current.getBoundingClientRect();
      onUpdateSchema?.(draggingSchema.id, (e.clientX - r.left) / zoom - draggingSchema.dx, (e.clientY - r.top) / zoom - draggingSchema.dy);
      return;
    }
    if (draggingDiagram && layerRef.current) {
      const r = layerRef.current.getBoundingClientRect();
      const nx = (e.clientX - r.left) / zoom - draggingDiagram.dx;
      const ny = (e.clientY - r.top) / zoom - draggingDiagram.dy;
      setDiagramPositions((prev) => ({ ...prev, [draggingDiagram.id]: { x: nx, y: ny } }));
      return;
    }
    if (draggingAnchor && layerRef.current) {
      const p = layerCoords(e.clientX, e.clientY);
      setAnchors((prev) => ({ ...prev, [draggingAnchor.id]: { x: p.x, y: p.y } }));
      return;
    }
    if (!dragging) return;
    setPan({ x: dragStart.current.panX + (e.clientX - dragStart.current.x), y: dragStart.current.panY + (e.clientY - dragStart.current.y) });
  }
  function onPointerUp() { setDragging(false); setDraggingSchema(null); setDraggingDiagram(null); setDraggingAnchor(null); setResizingSchema(null); }

  function onSchemaDown(e, s) {
    e.stopPropagation();
    if (!layerRef.current) return;
    const r = layerRef.current.getBoundingClientRect();
    setDraggingSchema({ id: s.id, dx: (e.clientX - r.left) / zoom - s.x, dy: (e.clientY - r.top) / zoom - s.y });
  }
  // Resize handle for schemas (Word-style corner drag)
  function onResizeDown(e, s) {
    e.stopPropagation();
    setResizingSchema({ id: s.id, startX: e.clientX, startW: schemaWidths[s.id] || 280 });
  }
  // Drag a structured SVG diagram card
  function onDiagramDown(e, d) {
    e.stopPropagation();
    if (!layerRef.current) return;
    const r = layerRef.current.getBoundingClientRect();
    const pos = diagramPositions[d.id] || { x: d.x, y: d.y };
    setDraggingDiagram({ id: d.id, dx: (e.clientX - r.left) / zoom - pos.x, dy: (e.clientY - r.top) / zoom - pos.y });
  }
  // Drag the free end-handle of an arrow (Canva-style).
  function onAnchorDown(e, s) {
    e.stopPropagation();
    setDraggingAnchor({ id: s.id });
  }
  function onWheel(e) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      setZoom((z) => Math.min(2, Math.max(0.3, +(z + (e.deltaY > 0 ? -0.1 : 0.1)).toFixed(2))));
    }
  }
  const zoomIn = () => setZoom((z) => Math.min(2, +(z + 0.1).toFixed(2)));
  const zoomOut = () => setZoom((z) => Math.max(0.3, +(z - 0.1).toFixed(2)));
  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  // Text selection → floating menu
  function onMouseUp(e) {
    const sel = window.getSelection();
    const text = sel ? sel.toString().trim() : "";
    if (!text || text.length < 1) { setMenu(null); return; }
    // Save range + check if selection is inside an editable element
    let isEditable = false;
    if (sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
      let node = sel.getRangeAt(0).commonAncestorContainer;
      if (node.nodeType === 3) node = node.parentElement;
      isEditable = !!(node && node.closest && node.closest("[data-editable]"));
    }
    setMenu({ x: e.clientX, y: e.clientY, text, isEditable });
  }
  function restoreSelection() {
    const sel = window.getSelection();
    if (!sel || !savedRangeRef.current) return;
    sel.removeAllRanges();
    sel.addRange(savedRangeRef.current);
  }
  function runFormat(cmd, val) {
    const sel = window.getSelection();
    if (!sel || !savedRangeRef.current) return;
    // Restore the saved selection
    sel.removeAllRanges();
    sel.addRange(savedRangeRef.current);
    if (sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (range.collapsed) return;
    // Find + focus the editable element
    let node = range.commonAncestorContainer;
    if (node.nodeType === 3) node = node.parentElement;
    const editable = node && node.closest && node.closest("[data-editable]");
    if (!editable) return;
    editable.focus({ preventScroll: true });
    // Re-restore selection after focus
    sel.removeAllRanges();
    sel.addRange(range);
    // Extract selection and wrap in a styled span — real WYSIWYG via Range API
    const fragment = range.extractContents();
    const wrapper = document.createElement("span");
    if (cmd === "bold") wrapper.style.fontWeight = "700";
    else if (cmd === "underline") wrapper.style.textDecoration = "underline";
    else if (cmd === "fontName") wrapper.style.fontFamily = val;
    else if (cmd === "hiliteColor") wrapper.style.backgroundColor = val;
    wrapper.appendChild(fragment);
    range.insertNode(wrapper);
    // Reselect the wrapped content so the user can apply more formatting
    const newRange = document.createRange();
    newRange.selectNodeContents(wrapper);
    sel.removeAllRanges();
    sel.addRange(newRange);
    savedRangeRef.current = newRange.cloneRange();
    // Persist the formatted HTML to state immediately
    const noteId = editable.getAttribute("data-note-id");
    const segKind = editable.getAttribute("data-seg-kind");
    const segIndex = editable.getAttribute("data-seg-index");
    if (noteId) {
      const html = editable.innerHTML;
      const text = editable.textContent;
      if (segKind === "title") {
        onUpdateNote(noteId, (n) => ({ ...n, titleHtml: html, title: text }));
      } else if (segIndex != null) {
        onUpdateNote(noteId, (n) => ({ ...n, bullets: (n.bullets || []).map((b, idx) => (idx === Number(segIndex) ? { html, text } : b)) }));
      }
    }
  }

  function layerCoords(screenX, screenY) {
    const r = layerRef.current.getBoundingClientRect();
    return { x: (screenX - r.left) / zoom, y: (screenY - r.top) / zoom };
  }

  // Highlighter drawing — strokes live in layer coords (scale/pan with the board).
  // The line is forced perfectly horizontal (y locked to the start point) so it
  // aligns cleanly with the text rows.
  function onHlDown(e) {
    if (tool !== "highlight") return;
    e.stopPropagation();
    const p = layerCoords(e.clientX, e.clientY);
    setActiveStroke({ color: hlColor, y0: p.y, points: [p] });
  }
  function onHlMove(e) {
    if (tool !== "highlight" || !activeStroke) return;
    e.stopPropagation();
    const p = layerCoords(e.clientX, e.clientY);
    setActiveStroke((s) => (s ? { ...s, points: [...s.points, { x: p.x, y: s.y0 }] } : s));
  }
  function onHlUp() {
    if (activeStroke && activeStroke.points.length > 1) {
      setHighlights((h) => [...h, { color: activeStroke.color, points: activeStroke.points }]);
    }
    setActiveStroke(null);
  }

  // ── Multi-select of bullet points ──
  function toggleSeg(noteId, segKey) {
    setSelectedSegs((prev) => {
      const next = new Set(prev);
      const id = `${noteId}|${segKey}`;
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }
  function clearSelection() { setSelectedSegs(new Set()); }
  function buildSelectedText() {
    const out = [];
    notes.forEach((n) => {
      noteSegments(n).forEach((seg) => {
        if (selectedSegs.has(`${n.id}|${seg.key}`)) out.push((seg.rawText || "").replace(/\*\*/g, ""));
      });
    });
    return out.join("\n");
  }
  function askSelection() {
    const text = buildSelectedText();
    if (!text) return;
    setAskBox({ x: window.innerWidth / 2, y: window.innerHeight / 2 - 40, text, value: "" });
  }

  async function doGenerateSchema() {
    if (!menu) return;
    const anchor = layerCoords(menu.x, menu.y + 14);
    const text = menu.text;
    setMenu(null);
    window.getSelection()?.removeAllRanges();
    setGenerating(true);
    try { await onGenerateSchema(text, anchor.x, anchor.y); } finally { setGenerating(false); }
  }

  function openAsk() {
    if (!menu) return;
    setAskBox({ x: menu.x, y: menu.y + 14, text: menu.text, value: "" });
    setMenu(null);
    window.getSelection()?.removeAllRanges();
  }
  function submitAsk() {
    if (askBox && askBox.value.trim()) onAskQuestion(askBox.text, askBox.value.trim());
    setAskBox(null);
  }


  async function handleExport(type) {
    const layer = layerRef.current;
    if (!layer) return;
    const prev = layer.style.transform;
    layer.style.transform = "translate(0px,0px) scale(1)";
    try {
      const canvas = await html2canvas(layer, { backgroundColor: "#faf8f2", scale: 2, useCORS: true });
      if (type === "png") {
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = "tableau-blanc.png";
        a.click();
      } else {
        const img = canvas.toDataURL("image/png");
        const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
        const pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
        const sc = Math.min(pw / canvas.width, ph / canvas.height);
        pdf.addImage(img, "PNG", (pw - canvas.width * sc) / 2, (ph - canvas.height * sc) / 2, canvas.width * sc, canvas.height * sc);
        pdf.save("tableau-blanc.pdf");
      }
    } catch (err) { console.error("Export failed", err); }
    finally { layer.style.transform = prev; }
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Highlighter toolbar */}
      <div className="absolute top-3 left-3 z-30 flex items-center gap-1 bg-white/95 backdrop-blur border border-amber-200 rounded-xl shadow px-2 py-1.5">
        <button onClick={() => { const next = !multiSelect; setMultiSelect(next); if (!next) setSelectedSegs(new Set()); }}
          className={`p-1.5 rounded-lg transition ${multiSelect ? "bg-violet-200 text-violet-800" : "hover:bg-violet-50 text-slate-600"}`}
          title="Sélection multiple de bullet points">
          <ListChecks className="w-4 h-4" />
        </button>
        <button onClick={() => setForceEdit((f) => !f)}
          className={`p-1.5 rounded-lg transition ${forceEdit ? "bg-emerald-200 text-emerald-800" : "hover:bg-emerald-50 text-slate-600"}`}
          title="Édition libre du tableau (réactive la modification du texte)">
          <Pencil className="w-4 h-4" />
        </button>
        <div className="w-px h-5 bg-slate-200 mx-0.5" />
        <button onClick={() => setTool((t) => (t === "highlight" ? "pan" : "highlight"))}
          className={`p-1.5 rounded-lg transition ${tool === "highlight" ? "bg-amber-200 text-amber-800" : "hover:bg-amber-50 text-slate-600"}`}
          title="Surligneur">
          <Highlighter className="w-4 h-4" />
        </button>
        {tool === "highlight" && (
          <>
            <div className="flex gap-1 ml-0.5">
              {HL_COLORS.map((c) => (
                <button key={c.color} onClick={() => setHlColor(c.color)} title={c.name}
                  className={`w-5 h-5 rounded-full border-2 transition ${hlColor === c.color ? "border-amber-700 scale-110" : "border-white"}`}
                  style={{ background: c.color }} />
              ))}
            </div>
            <button onClick={() => setHighlights([])} className="ml-1 p-1.5 rounded-lg hover:bg-rose-50 text-rose-500" title="Effacer les surlignages">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {/* Background pattern selector */}
      <div className="absolute bottom-3 left-3 z-30 flex items-center gap-1 bg-white/95 backdrop-blur border border-amber-200 rounded-xl shadow px-2 py-1.5">
        {Object.entries(BG_PATTERNS).map(([key, pat]) => (
          <button key={key} onClick={() => setBgPattern(key)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${bgPattern === key ? "bg-amber-200 text-amber-800" : "text-slate-500 hover:bg-amber-50"}`}
            title={pat.label}>
            {pat.label}
          </button>
        ))}
      </div>

      {/* Restore hidden arrows */}
      {hiddenArrows.length > 0 && (
        <button onClick={() => setHiddenArrows([])}
          className="absolute left-3 z-30 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-amber-200 shadow text-amber-700 text-[11px] font-bold"
          style={{ top: 52 }}>
          <EyeOff className="w-3 h-3" /> {hiddenArrows.length} flèche(s) masquée(s) — réafficher
        </button>
      )}

      {/* Toolbar */}
      <div className="absolute top-3 right-3 z-30 flex items-center gap-1 bg-white/95 backdrop-blur border border-amber-200 rounded-xl shadow px-2 py-1.5">
        <button onClick={zoomOut} title="Dézoomer" className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-600"><ZoomOut className="w-4 h-4" /></button>
        <span className="text-[10px] font-bold w-9 text-center text-slate-600">{Math.round(zoom * 100)}%</span>
        <button onClick={zoomIn} title="Zoomer" className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-600"><ZoomIn className="w-4 h-4" /></button>
        <button onClick={resetView} title="Recentrer" className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-600"><Maximize className="w-4 h-4" /></button>
        <div className="w-px h-5 bg-slate-200 mx-0.5" />
        <button onClick={() => handleExport("png")} className="flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-amber-50 text-amber-700 text-[11px] font-bold"><Download className="w-3.5 h-3.5" /> PNG</button>
        <button onClick={() => handleExport("pdf")} className="flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-amber-50 text-amber-700 text-[11px] font-bold"><Download className="w-3.5 h-3.5" /> PDF</button>
        {generating && <Loader2 className="w-4 h-4 animate-spin text-amber-500 ml-1" />}
        <div className="w-px h-5 bg-slate-200 mx-0.5" />
        <TutorPaletteButton />
      </div>

      <div
        className="w-full h-full"
        style={{ cursor: dragging ? "grabbing" : "grab", touchAction: "none", backgroundImage: BG_PATTERNS[bgPattern].image, backgroundSize: BG_PATTERNS[bgPattern].size, backgroundColor: BG_PATTERNS[bgPattern].color }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheel}
      >
        <div
          ref={layerRef}
          className="absolute origin-top-left"
          style={{ width: bounds.w, height: bounds.h, transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})`, transformOrigin: "0 0" }}
          onMouseUp={onMouseUp}
        >
          {notes.length === 0 && tables.length === 0 && diagrams.length === 0 && (
            <div className="absolute" style={{ left: 80, top: 80, width: 760 }}>
              <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-amber-100">
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-3xl">📋</span>
                  <h2 className="text-2xl font-bold text-amber-900 font-heading">
                    {currentTopicTitle || "Synthèse du Cours"}
                  </h2>
                </div>
                <div className="space-y-3 text-gray-700">
                  <p className="text-lg font-body">
                    Sélectionne un point dans le chat pour commencer à remplir le tableau interactif.
                  </p>
                  <div className="flex items-center gap-2 text-sm text-amber-700 font-body bg-amber-50 rounded-xl px-4 py-3">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Les définitions, formules compilées et schémas apparaîtront ici automatiquement au fil de la conversation.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {notes.map((n) => {
            const isLive = n.id === streamingId;
            // Always render — content must never be hidden if audio fails to drive progress.
            return <NoteView key={n.id} note={n} isLive={isLive} liveProgress={isLive ? progress : 1} onUpdateNote={onUpdateNote}
              multiSelect={multiSelect} selectedSegs={selectedSegs} onToggleSeg={toggleSeg} forceEdit={forceEdit} />;
          })}

          {/* Auto-generated structured tables */}
          {tables.map((t) => (
            <WhiteboardTable key={t.id} table={t} />
          ))}

          {/* Structured SVG diagrams (schema/flux/circuit requests) — real blocks + arrows */}
          {diagrams.map((d) => {
            const pos = diagramPositions[d.id] || { x: d.x, y: d.y };
            return (
              <div
                key={d.id}
                data-schema
                onPointerDown={(e) => onDiagramDown(e, d)}
                className="absolute z-20 select-none cursor-grab active:cursor-grabbing"
                style={{ left: pos.x, top: pos.y, width: 300 }}
              >
                <div className="rounded-2xl bg-white border-2 border-[#A685E2] shadow-lg p-3">
                  {d.title && (
                    <p className="font-heading font-bold text-sm text-[#2A1F45] mb-1.5 flex items-center gap-1.5">
                      <span>🔀</span> {d.title}
                    </p>
                  )}
                  <SchemaDiagram schema={{ steps: d.steps }} />
                </div>
              </div>
            );
          })}

          {/* Curved arrow connectors — Bézier arcs to avoid crossing text */}
          <svg className="absolute" style={{ left: 0, top: 0, width: bounds.w, height: bounds.h, pointerEvents: "none" }}>
            <defs>
              <marker id="wbArrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
                <path d="M0,0 L8,3 L0,6 Z" fill="#d97706" />
              </marker>
            </defs>
            {schemas.map((s) => {
              if (hiddenArrows.includes(s.id)) return null;
              const a = anchors[s.id] || { x: s.anchorX, y: s.anchorY };
              const mx = (s.x + a.x) / 2, my = (s.y + a.y) / 2;
              const dx = a.x - s.x, dy = a.y - s.y;
              const len = Math.hypot(dx, dy) || 1;
              const off = 70; // perpendicular offset → gentle arc that bypasses blocks
              const cx = mx + (-dy / len) * off, cy = my + (dx / len) * off;
              const d = `M ${s.x} ${s.y} Q ${cx} ${cy} ${a.x} ${a.y}`;
              return (
                <g key={s.id}>
                  <path d={d} fill="none" stroke="#d97706" strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#wbArrow)" />
                  {/* invisible fat hit area so the arrow is easy to click */}
                  <path d={d} fill="none" stroke="transparent" strokeWidth="16" style={{ pointerEvents: "all", cursor: "pointer" }}
                    onClick={() => setSelectedArrow(selectedArrow === s.id ? null : s.id)} />
                  {/* End-point handle (Canva-style) — drag freely anywhere on the board */}
                  <circle cx={a.x} cy={a.y} r={7} fill="#fff" stroke="#d97706" strokeWidth={2.5}
                    style={{ pointerEvents: "all", cursor: "grab" }}
                    onPointerDown={(e) => onAnchorDown(e, s)} />
                </g>
              );
            })}
          </svg>

          {/* Arrow hide popup */}
          {selectedArrow && (() => {
            const s = schemas.find((x) => x.id === selectedArrow);
            if (!s) return null;
            return (
              <div className="absolute z-30 flex gap-1 bg-white border border-amber-200 rounded-xl shadow-lg p-1"
                style={{ left: s.x, top: s.y - 38 }}>
                <button onClick={() => { setHiddenArrows((h) => [...h, selectedArrow]); setSelectedArrow(null); }}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-[11px] font-bold">
                  <EyeOff className="w-3 h-3" /> Masquer la flèche
                </button>
              </div>
            );
          })()}

          {/* Schemas */}
          {schemas.map((s) => {
            const w = schemaWidths[s.id] || 280;
            return (
              <div
                key={s.id}
                data-schema
                onPointerDown={(e) => onSchemaDown(e, s)}
                className="absolute z-20 select-none cursor-grab active:cursor-grabbing group"
                style={{ left: s.x, top: s.y }}
              >
                <div className="relative">
                  <img src={s.url} alt="Schéma" draggable={false}
                    onClick={(e) => { e.stopPropagation(); setFullscreenSchema(s); }}
                    className="rounded-lg border-2 border-amber-300 shadow-lg bg-white pointer-events-auto cursor-zoom-in transition"
                    style={{ width: w, height: "auto" }} />
                  {/* Fullscreen button overlay */}
                  <button
                    onClick={(e) => { e.stopPropagation(); setFullscreenSchema(s); }}
                    className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-black/40 text-white opacity-0 group-hover:opacity-100 transition hover:bg-black/60"
                    title="Agrandir">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  {/* Resize handle — bottom-right corner (Word-style) */}
                  <div
                    onPointerDown={(e) => onResizeDown(e, s)}
                    className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize opacity-0 group-hover:opacity-100 transition"
                    style={{ touchAction: "none" }}
                  >
                    <div className="absolute bottom-1 right-1 w-3 h-3 border-r-2 border-b-2 border-amber-500 rounded-br-md" />
                  </div>
                </div>
              </div>
            );
          })}

          {/* Highlighter free-draw overlay (semi-transparent pastel strokes) */}
          <svg
            className="absolute"
            style={{ left: 0, top: 0, width: bounds.w, height: bounds.h, pointerEvents: tool === "highlight" ? "auto" : "none", cursor: tool === "highlight" ? "crosshair" : "default" }}
            onPointerDown={onHlDown}
            onPointerMove={onHlMove}
            onPointerUp={onHlUp}
            onPointerLeave={onHlUp}
          >
            {highlights.map((h, i) => (
              <polyline key={i} points={h.points.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none" stroke={h.color} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" opacity={0.38} />
            ))}
            {activeStroke && activeStroke.points.length > 0 && (
              <polyline points={activeStroke.points.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none" stroke={activeStroke.color} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" opacity={0.38} />
            )}
          </svg>
        </div>
      </div>

      {/* Multi-select action bar */}
      {multiSelect && selectedSegs.size > 0 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3 py-2 rounded-2xl bg-white border-2 border-violet-300 shadow-xl">
          <span className="text-xs font-bold text-violet-700">{selectedSegs.size} point(s) sélectionné(s)</span>
          <button onClick={askSelection} className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-xs font-bold">
            <HelpCircle className="w-3.5 h-3.5" /> Question sur la sélection
          </button>
          <button onClick={clearSelection} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {/* Floating selection menu — unified toolbar (editing + actions) */}
      {menu && (
        <div className="fixed inset-0 z-[55]" onClick={() => setMenu(null)}>
          <div
            className="absolute flex items-center gap-0.5 bg-white/95 backdrop-blur shadow-xl border border-slate-200 rounded-xl p-1"
            style={{ left: menu.x, top: menu.y, transform: "translate(-50%, -100%)" }}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Editing tools — only when text is inside an editable note */}
            {menu.isEditable && (
              <>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => runFormat("bold")}
                  className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700 transition"
                  title="Gras (Ctrl+B)">
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => runFormat("underline")}
                  className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700 transition"
                  title="Souligner (Ctrl+U)">
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <div className="relative">
                  <button onMouseDown={(e) => e.preventDefault()} onClick={() => setShowFontMenu(v => !v)}
                    className="flex items-center gap-0.5 h-7 px-1.5 rounded-lg hover:bg-slate-100 text-slate-700 text-[11px] font-bold transition cursor-pointer"
                    title="Changer de police">
                    <Type className="w-3 h-3" /> Police
                  </button>
                  {showFontMenu && (
                    <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl py-1 z-10 min-w-[110px]">
                      {[["Quicksand","Quicksand"],["Fredoka","Fredoka"],["JetBrains Mono","Mono"],["Caveat","Manuscrit"]].map(([val,label]) => (
                        <button key={val} onMouseDown={(e) => e.preventDefault()} onClick={() => { runFormat("fontName", val); setShowFontMenu(false); }}
                          className="block w-full text-left px-3 py-1.5 hover:bg-slate-100 text-[11px] text-slate-700 transition" style={{ fontFamily: val }}>
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => runFormat("hiliteColor", "#FEF08A")}
                  className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-amber-100 text-amber-500 transition"
                  title="Surligner">
                  <Highlighter className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-5 bg-slate-200 mx-1" />
              </>
            )}
            {/* Action tools */}
            <button onClick={doGenerateSchema}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold transition"
              title="Générer un schéma visuel à partir du texte sélectionné">
              <Sparkles className="w-3.5 h-3.5" /> Schéma
            </button>
            <button onClick={openAsk}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-bold transition"
              title="Poser une question sur le texte sélectionné">
              <HelpCircle className="w-3.5 h-3.5" /> Question
            </button>
          </div>
        </div>
      )}

      {/* Inline question box */}
      {askBox && (
        <div className="fixed inset-0 z-40" onClick={() => setAskBox(null)}>
          <div
            className="absolute bg-white shadow-xl border border-violet-200 rounded-xl p-2 flex items-center gap-1.5 w-72"
            style={{ left: askBox.x, top: askBox.y, transform: "translate(-50%, 0)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              autoFocus
              value={askBox.value}
              onChange={(e) => setAskBox({ ...askBox, value: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Enter") submitAsk(); if (e.key === "Escape") setAskBox(null); }}
              placeholder="Ta question sur ce passage…"
              className="flex-1 text-sm outline-none bg-violet-50 rounded-lg px-2 py-1.5"
            />
            <button onClick={submitAsk} className="p-2 rounded-lg bg-violet-500 hover:bg-violet-600 text-white"><Send className="w-3.5 h-3.5" /></button>
            <button onClick={() => setAskBox(null)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400"><X className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      )}

      {/* Schema fullscreen modal */}
      {fullscreenSchema && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-6 bg-black/70" onClick={() => setFullscreenSchema(null)}>
          <button className="absolute top-4 right-4 p-2.5 rounded-xl bg-white/20 text-white hover:bg-white/30 transition" onClick={() => setFullscreenSchema(null)}>
            <X className="w-5 h-5" />
          </button>
          <img src={fullscreenSchema.url} alt="Schéma plein écran" className="max-w-full max-h-full rounded-xl shadow-2xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

    </div>
  );
}

function escapeHtml(s) {
  return (s == null ? "" : String(s)).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
// Render a segment's tokens as an HTML string (mirrors renderContent) so that
// user-applied formatting (bold / underline / font) persisted as HTML is shown.
function tokensToHtml(seg) {
  if (!seg) return "";
  if (!seg.tokens) return escapeHtml((seg.rawText || "").replace(/\*\*/g, ""));
  const parts = [];
  seg.tokens.forEach((tok, ti) => {
    tok.words.forEach((w, wi) => {
      if (tok.highlight) {
        const p = PASTEL[tok.color] || {};
        const style = `background:${p.backgroundColor || "transparent"};color:${p.color || "inherit"};border-radius:4px;padding:1px 5px;font-weight:600;-webkit-box-decoration-break:clone;box-decoration-break:clone;`;
        parts.push(`<span style="${style}">${escapeHtml(w)}</span>`);
      } else {
        parts.push(escapeHtml(w));
      }
      parts.push(" ");
    });
  });
  return parts.join("");
}

function NoteView({ note, isLive, liveProgress, onUpdateNote, multiSelect, selectedSegs, onToggleSeg, forceEdit }) {
  const segs = noteSegments(note);
  const [editingKey, setEditingKey] = useState(null);
  const canEdit = (!isLive) || forceEdit;
  const total = segs.length;

  // A segment appears instantly once the audio progress passes its threshold
  // (evenly distributed across the spoken duration). Title shows at start.
  function segmentShown(i) {
    if (!isLive) return true;
    if (!liveProgress) return true; // audio not started/failed — never block content
    return liveProgress >= i / Math.max(1, total);
  }

  // Render a segment's tokens fully (instant) with pastel highlight on bold.
  function renderContent(seg) {
    const out = [];
    seg.tokens.forEach((tok, ti) => {
      tok.words.forEach((w, wi) => {
        if (tok.highlight) {
          out.push(<span key={`${ti}-${wi}`} style={{ ...PASTEL[tok.color], borderRadius: 4, paddingTop: 1, paddingBottom: 1, paddingLeft: 5, paddingRight: 5, WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }} className="font-semibold">{w}</span>);
        } else {
          out.push(<span key={`${ti}-${wi}`}>{w}</span>);
        }
        out.push(" ");
      });
    });
    return out;
  }

  return (
    <div data-note className="absolute select-text" style={{ left: note.x, top: note.y, width: 480, userSelect: "text", WebkitUserSelect: "text" }}>
      {segs.map((seg, i) => {
        if (!segmentShown(i)) return null;
        const editing = canEdit && editingKey === seg.key;
        const stripped = (seg.rawText || "").replace(/\*\*/g, "");

        if (seg.kind === "title") {
          return (
            <div key={seg.key} className="mb-4">
              {editing ? (
                <div
                  contentEditable suppressContentEditableWarning autoFocus data-editable data-note-id={note.id} data-seg-kind="title"
                  onBlur={(e) => { const el = e.currentTarget; onUpdateNote(note.id, (n) => ({ ...n, titleHtml: el.innerHTML, title: el.textContent })); setEditingKey(null); }}
                  className="font-chalk text-3xl text-slate-800 outline-none focus:bg-amber-50 rounded px-1 pb-1 inline-block cursor-text leading-tight"
                  dangerouslySetInnerHTML={{ __html: note.titleHtml || tokensToHtml(seg) }}
                />
              ) : (
                <div
                  onClick={canEdit ? () => setEditingKey(seg.key) : undefined}
                  className={`font-chalk text-3xl text-slate-800 pb-1 inline-block leading-tight ${canEdit ? "cursor-text hover:bg-amber-50/50 rounded px-1" : ""}`}
                  style={{ borderBottom: "3px solid #FBBF24" }}
                  dangerouslySetInnerHTML={{ __html: note.titleHtml || tokensToHtml(seg) }}
                />
              )}
            </div>
          );
        }

        if (seg.kind === "bullet") {
          const segId = `${note.id}|${seg.key}`;
          const selected = selectedSegs?.has(segId);
          return (
            <div key={seg.key} className={`flex items-start gap-2.5 mb-2.5 ${selected ? "rounded-lg px-1.5 -mx-1.5 py-0.5" : ""}`}
              style={selected ? { outline: "2.5px solid #7C3AED", outlineOffset: 1, background: "rgba(124,58,237,0.06)" } : undefined}>
              <span className="text-amber-500 font-bold text-xl mt-0.5 leading-none">•</span>
              {editing ? (
                <div
                  contentEditable suppressContentEditableWarning autoFocus data-editable data-note-id={note.id} data-seg-index={seg.index}
                  onBlur={(e) => { const el = e.currentTarget; onUpdateNote(note.id, (n) => ({ ...n, bullets: n.bullets.map((b, idx) => (idx === seg.index ? { html: el.innerHTML, text: el.textContent } : b)) })); setEditingKey(null); }}
                  className="flex-1 font-body text-lg text-slate-700 outline-none focus:bg-amber-50 rounded px-1 cursor-text leading-[1.6]"
                  dangerouslySetInnerHTML={{ __html: (note.bullets && note.bullets[seg.index] && note.bullets[seg.index].html) || tokensToHtml(seg) }}
                />
              ) : (
                <div
                  onClick={(canEdit && !multiSelect) ? () => setEditingKey(seg.key) : multiSelect ? () => onToggleSeg?.(note.id, seg.key) : undefined}
                  className={`flex-1 font-body text-lg text-slate-700 leading-[1.6] ${(canEdit && !multiSelect) ? "cursor-text hover:bg-amber-50/40 rounded px-1" : ""} ${multiSelect ? "cursor-pointer" : ""}`}
                  dangerouslySetInnerHTML={{ __html: (note.bullets && note.bullets[seg.index] && note.bullets[seg.index].html) || tokensToHtml(seg) }}
                />
              )}
            </div>
          );
        }

        // formula
        return (
          <div key={seg.key} className="mt-3">
            {editing ? (
              <div
                contentEditable suppressContentEditableWarning autoFocus
                onBlur={(e) => { onUpdateNote(note.id, (n) => ({ ...n, formula: { ...(n.formula || {}), expression: e.target.textContent } })); setEditingKey(null); }}
                className="font-code text-lg text-indigo-700 bg-indigo-50/50 rounded px-2 py-1 outline-none focus:bg-indigo-100 cursor-text"
              >{stripped}</div>
            ) : (
              <div
                onClick={canEdit ? () => setEditingKey(seg.key) : undefined}
                className={`font-code text-lg text-indigo-700 ${canEdit ? "cursor-text hover:bg-indigo-50/60 rounded px-1" : ""}`}
              >{renderContent(seg)}</div>
            )}
            {canEdit && note.formula?.note && (
              <div
                contentEditable suppressContentEditableWarning
                onBlur={(e) => onUpdateNote(note.id, (n) => ({ ...n, formula: { ...(n.formula || {}), note: e.target.textContent } }))}
                className="text-xs text-slate-500 mt-1 font-body outline-none focus:bg-amber-50 rounded px-1 cursor-text"
              >{note.formula.note}</div>
            )}
            {note.formula?.example && (
              <div className="mt-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2">
                <span className="text-xs font-bold text-emerald-700">💡 Exemple : </span>
                <span className="text-sm font-body text-emerald-800">{note.formula.example}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}