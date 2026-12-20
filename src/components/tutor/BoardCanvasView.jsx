import React, { useState, useRef, useEffect } from "react";
import { ZoomIn, ZoomOut, Maximize, FileImage, FileText, LocateFixed, PenLine } from "lucide-react";
import BoardSection from "@/components/tutor/BoardSection";
import SchemaDiagram from "@/components/tutor/SchemaDiagram";
import VisualizationRenderer from "@/components/tutor/visualizations/VisualizationRenderer";
import BoardCard from "@/components/tutor/BoardCard";
import SelectionMinibar from "@/components/tutor/SelectionMinibar";
import BrainMascot from "@/components/tutor/BrainMascot";
import BoardToolbar from "@/components/tutor/BoardToolbar";
import StickyNote from "@/components/tutor/StickyNote";
import { DEBUG_BLOCK_CARDS } from "@/components/tutor/blocks/debugBlocks";
import RichMathText from "@/components/tutor/RichMathText";

// Vue Tableau — crème #FDFDF5, grille de points, titres manuscrits,
// barre de zoom/export en haut, sélecteurs de fond + boutons cerveau/chat en bas.
const BACKGROUNDS = {
  defaut: { image: "radial-gradient(#e5e7eb 1px, transparent 1px)", size: "16px 16px" },
  lignes: { image: "linear-gradient(#e5e7eb 1px, transparent 1px)", size: "100% 26px" },
  quadrillage: { image: "linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(90deg, #e5e7eb 1px, transparent 1px)", size: "26px 26px" },
  blanc: { image: "none", size: "auto" },
};

export default function BoardCanvasView({ cards = [], tables = [], diagrams = [], schemas = [], visualizations = [], nodes = [], currentTopicTitle = "", progressRef, onWordClick, onTableAnswer, speaking = false, analyserRef = null, mood = null }) {
  const [zoom, setZoom] = useState(1);
  const [bg, setBg] = useState("defaut");
  const [progress, setProgress] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const progressRafRef = useRef(null);
  const panningRef = useRef({ active: false, startX: 0, startY: 0, panX: 0, panY: 0, moved: false });
  const hasContent = cards.length > 0 || tables.length > 0 || diagrams.length > 0 || schemas.length > 0 || visualizations.length > 0;

  // ── Poll progressRef via rAF ── the parent writes to progressRef.current
  // ~60×/sec during TTS.  We read it here and update ONLY this component's
  // local state, so the parent (and FlowMindMap) never re-renders from
  // progress changes.  Stops when progress reaches 1.
  useEffect(() => {
    let lastVal = -1;
    function tick() {
      const v = progressRef?.current ?? 1;
      if (v !== lastVal) { lastVal = v; setProgress(v); }
      if (v < 1) progressRafRef.current = requestAnimationFrame(tick);
    }
    progressRafRef.current = requestAnimationFrame(tick);
    return () => { if (progressRafRef.current) cancelAnimationFrame(progressRafRef.current); };
  }, [progressRef]);

  // ── Outils interactifs du tableau ── surligneur (lignes droites) + sticky notes
  const HIGHLIGHTER_HEX = { yellow: "#FDE047", pink: "#F9A8D4", green: "#86EFAC", blue: "#93C5FD" };
  const [tool, setTool] = useState("none");
  const [highlighterColor, setHighlighterColor] = useState("yellow");
  const [stickyColor, setStickyColor] = useState("yellow");
  const [strokes, setStrokes] = useState([]);
  const [currentStroke, setCurrentStroke] = useState(null);
  const [stickies, setStickies] = useState([]);
  const svgRef = useRef(null);
  const dragStickyRef = useRef(null);
  const currentStrokeRef = useRef(null);
  useEffect(() => { currentStrokeRef.current = currentStroke; }, [currentStroke]);

  // Convertit les coordonnées écran en coordonnées locales du contenu (hors zoom)
  function getLocalCoords(clientX, clientY) {
    const rect = contentRef.current.getBoundingClientRect();
    return { x: (clientX - rect.left) / zoom, y: (clientY - rect.top) / zoom };
  }

  // Surligneur : la ligne est TOUJOURS droite (accrochage horizontal ou vertical dominant)
  function handleHighlighterDown(e) {
    if (tool !== "highlighter") return;
    const { x, y } = getLocalCoords(e.clientX, e.clientY);
    setCurrentStroke({ x1: x, y1: y, x2: x, y2: y, color: HIGHLIGHTER_HEX[highlighterColor] });
  }
  useEffect(() => {
    if (!currentStroke) return;
    function move(e) {
      const { x, y } = getLocalCoords(e.clientX, e.clientY);
      setCurrentStroke((s) => {
        if (!s) return s;
        const dx = Math.abs(x - s.x1);
        const dy = Math.abs(y - s.y1);
        return dx >= dy ? { ...s, x2: x, y2: s.y1 } : { ...s, x2: s.x1, y2: y };
      });
    }
    function up() {
      const s = currentStrokeRef.current;
      if (s && (s.x1 !== s.x2 || s.y1 !== s.y2)) {
        setStrokes((prev) => [...prev, { ...s, id: `hl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` }]);
      }
      setCurrentStroke(null);
    }
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
  }, [currentStroke, zoom]);

  // Sticky notes — création au clic sur le canevas
  function handleStickyCreate(e) {
    const { x, y } = getLocalCoords(e.clientX, e.clientY);
    setStickies((prev) => [...prev, { id: `sticky_${Date.now()}`, x: x - 90, y: y - 40, color: stickyColor, text: "" }]);
    setTool("none");
  }
  function handleStickyUpdate(id, patch) {
    setStickies((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }
  function handleStickyDelete(id) {
    setStickies((prev) => prev.filter((s) => s.id !== id));
  }
  function handleStickyDragStart(note, e) {
    e.stopPropagation();
    e.preventDefault();
    const { x, y } = getLocalCoords(e.clientX, e.clientY);
    dragStickyRef.current = { id: note.id, dx: x - note.x, dy: y - note.y };
  }
  useEffect(() => {
    function move(e) {
      if (!dragStickyRef.current) return;
      const { x, y } = getLocalCoords(e.clientX, e.clientY);
      const { id, dx, dy } = dragStickyRef.current;
      setStickies((prev) => prev.map((s) => (s.id === id ? { ...s, x: x - dx, y: y - dy } : s)));
    }
    function up() { dragStickyRef.current = null; }
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
  }, [zoom]);

  // ── Pan / Drag du canvas ── déplacement libre par glisser-déposer (souris + toucher)
  // Ne démarre le pan QUE sur le fond du canvas, pas sur les éléments interactifs.
  // Un seuil de 5px distingue un clic d'un drag — les clics sur les cartes passent normalement.
  const PAN_THRESHOLD = 5;
  function isInteractiveTarget(target) {
    if (!target || typeof target.closest !== "function") return false;
    return !!target.closest("button, input, a, textarea, select, [role=\"button\"], [data-sticky], [data-no-pan]");
  }
  function handleCanvasDown(e) {
    if (tool !== "none") return;
    if (isInteractiveTarget(e.target)) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    panningRef.current = { active: true, startX: clientX, startY: clientY, panX: pan.x, panY: pan.y, moved: false };
  }
  function handleCanvasMove(e) {
    if (!panningRef.current.active) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const dx = clientX - panningRef.current.startX;
    const dy = clientY - panningRef.current.startY;
    if (!panningRef.current.moved && Math.abs(dx) < PAN_THRESHOLD && Math.abs(dy) < PAN_THRESHOLD) return;
    if (!panningRef.current.moved) { panningRef.current.moved = true; setIsPanning(true); }
    setPan({ x: panningRef.current.panX + dx, y: panningRef.current.panY + dy });
  }
  function handleCanvasUp() {
    if (!panningRef.current.active) return;
    panningRef.current.active = false;
    setIsPanning(false);
  }
  useEffect(() => {
    window.addEventListener("mouseup", handleCanvasUp);
    window.addEventListener("touchend", handleCanvasUp);
    return () => {
      window.removeEventListener("mouseup", handleCanvasUp);
      window.removeEventListener("touchend", handleCanvasUp);
    };
  }, []);
  function resetView() {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }

  // Auto-scroll : suit l'écriture du prof. On ne déclenche le scroll QUE quand
  // de nouvelles cartes/diagrammes sont ajoutés — PAS sur chaque tick de
  // progress (qui change ~60 fois/seconde via rAF et saturait le thread).
  const sentinelRef = useRef(null);
  const contentCount = cards.length + tables.length + diagrams.length + schemas.length + visualizations.length;
  useEffect(() => {
    // Pan-based auto-scroll: adjust pan.y to keep new content visible
    if (sentinelRef.current && scrollRef.current) {
      const sentinelRect = sentinelRef.current.getBoundingClientRect();
      const containerRect = scrollRef.current.getBoundingClientRect();
      if (sentinelRect.bottom > containerRect.bottom - 50) {
        const dy = sentinelRect.bottom - containerRect.bottom + 80;
        setPan(prev => ({ ...prev, y: prev.y - dy / zoom }));
      }
    }
  }, [contentCount]);

  // Streaming réel : seules les cartes réellement générées par l'IA (wbCards) sont affichées.
  // Aucun squelette de pré-affichage — le contenu apparaît point par point au rythme de la voix.
  // ?debug=1 : préfixe un jeu de cartes de test (blocs scientifiques calculés) sans passer par l'IA.
  const debugMode = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("debug") === "1";
  const allCards = debugMode ? [...DEBUG_BLOCK_CARDS, ...cards] : cards;

  // Debug (?debug=1) : blocs reçus sur le tableau + signalement du filet de sécurité.
  const blockDebugLine = (() => {
    if (!debugMode) return null;
    const withBlock = allCards.filter((c) => c?.block);
    const types = [...new Set(withBlock.map((c) => c.block.type))];
    const salvaged = allCards.some((c) => c?.blockSalvaged);
    return `blocs reçus : ${withBlock.length}${types.length ? ` (${types.join(", ")})` : ""}${salvaged ? " | bloc ajouté par secours" : ""}`;
  })();
  const topicNode = nodes.find(n => n.data?.type === "topic");
  const displayTitle = String(currentTopicTitle || topicNode?.data?.label || "Synthèse du Cours").replace(/\*\*/g, "").replace(/[#_`]/g, "").trim();
  // Schémas interactifs des branches de la carte mentale : les mêmes blocs que
  // dans la carte, rendus au tableau et remplissables comme les autres.
  const cardBlockKeys = new Set(allCards.filter((c) => c?.block).map((c) => JSON.stringify(c.block)));
  const nodeBlocks = nodes.filter((n) => n.data?.block && !cardBlockKeys.has(JSON.stringify(n.data.block)));
  const showEmpty = allCards.length === 0 && nodeBlocks.length === 0 && tables.length === 0 && diagrams.length === 0 && schemas.length === 0;

  async function exportPNG() {
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(contentRef.current, { scale: 2, backgroundColor: "#FDFDF5" });
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = "tableau.png";
      a.click();
    } catch (e) { console.error(e); }
  }

  function exportPDF() { window.print(); }

  function fullscreen() {
    const el = scrollRef.current?.parentElement;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  }

  return (
    <div className="relative w-full h-full flex flex-col" style={{ backgroundColor: "#FDFDF5", paddingBottom: "100px" }}>
      {/* Barre du haut — zoom + plein écran + export */}
      <div className="flex items-center gap-2 px-3 py-2 bg-white border-b border-gray-200 shadow-sm flex-shrink-0 z-30">
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl px-1 py-1">
          <button onClick={() => setZoom(z => Math.max(0.5, +(z - 0.1).toFixed(1)))} className="p-1.5 rounded-lg hover:bg-white text-gray-600 transition" title="Dézoomer">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-gray-700 w-10 text-center select-none">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(1.5, +(z + 0.1).toFixed(1)))} className="p-1.5 rounded-lg hover:bg-white text-gray-600 transition" title="Zoomer">
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
        <button onClick={resetView} className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-600 transition" title="Recentrer la vue">
          <LocateFixed className="w-4 h-4" />
        </button>
        <div className="flex-1" />
        <button onClick={fullscreen} className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-600 transition" title="Plein écran">
          <Maximize className="w-4 h-4" />
        </button>
        <button onClick={exportPNG} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-bold transition border border-violet-200">
          <FileImage className="w-3.5 h-3.5" /> PNG
        </button>
        <button onClick={exportPDF} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-bold transition border border-violet-200">
          <FileText className="w-3.5 h-3.5" /> PDF
        </button>
      </div>

      {/* Zone du canevas */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-hidden relative"
        style={{
          backgroundColor: "#FDFDF5",
          backgroundImage: BACKGROUNDS[bg].image,
          backgroundSize: BACKGROUNDS[bg].size,
          cursor: isPanning ? 'grabbing' : 'grab',
          touchAction: 'none',
        }}
        onMouseDown={handleCanvasDown}
        onMouseMove={handleCanvasMove}
        onTouchStart={handleCanvasDown}
        onTouchMove={handleCanvasMove}
      >
        <div ref={contentRef} className="relative max-w-4xl mx-auto p-6 origin-top" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, willChange: "transform", userSelect: isPanning ? 'none' : 'auto' }}>
          {/* Titre du chapitre — police manuscrite, soulignement jaune */}
          <div className="pb-3 mb-6 relative z-10">
            <h2 className="font-heading text-xl font-bold text-[#2A1F45] block w-full break-words">
              <RichMathText text={displayTitle} />
            </h2>
            <div className="w-12 h-1 bg-yellow-300 rounded-full mt-1.5" />
            {blockDebugLine && (
              <p className="text-[11px] font-hand text-gray-400 mt-2">{blockDebugLine}</p>
            )}
          </div>

          {showEmpty ? (
            <div className="relative z-10 mt-6 flex flex-col items-center rounded-3xl border-2 border-dashed border-violet-200 bg-white/60 px-6 py-10 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F0FF]">
                <PenLine className="h-6 w-6 text-[#7C3AED]" />
              </div>
              <p className="font-fredoka text-base font-semibold text-[#2A1F45]">Ton tableau apparaîtra ici</p>
              <p className="mt-1 max-w-sm font-hand text-[13px] leading-relaxed text-[#6B6480]">
                Pose ta question à Georgie : l'explication s'écrit au fil de la voix, avec les formules, les résultats calculés et les exemples.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                {["explication", "formule", "resultat", "exemple"].map((kind) => (
                  <BoardSection key={kind} kind={kind} />
                ))}
              </div>
            </div>
          ) : (
            <div className="relative z-10">
              {allCards.map((card, idx) => (
                <BoardCard
                  key={card.id || idx}
                  title={card.title}
                  bullets={card.bullets}
                  formula={card.formula}
                  content={card.content}
                  block={card.block}
                  isLoading={card.isSkeleton || card.isLoading}
                  isPlaceholder={card.isPlaceholder}
                  progress={idx === allCards.length - 1 && !card.isPlaceholder && !card.isSkeleton ? progress : 1}
                  isActive={idx === allCards.length - 1 && !card.isPlaceholder && !card.isSkeleton}
                  onWordClick={onWordClick}
                  onAnswer={onTableAnswer}
                />
              ))}

              {nodeBlocks.map((n) => (
                <BoardCard
                  key={`node-${n.id}`}
                  title={String(n.data?.label || "").replace(/\*\*/g, "")}
                  block={n.data.block}
                  onAnswer={onTableAnswer}
                />
              ))}

              {tables.map((t, idx) => (
                <div key={t.id || idx} className="mb-6">
                  {t.title && (
                    <div className="mb-2">
                      <h3 className="font-heading text-xl font-bold text-[#2A1F45] inline-block break-words">
                        <RichMathText text={String(t.title)} />
                      </h3>
                      <div className="w-10 h-1 bg-yellow-300 rounded-full mt-1" />
                    </div>
                  )}
                  <SelectionMinibar onWordClick={onWordClick} className="rounded-xl bg-white rounded-b-xl shadow-md border border-purple-100 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm font-hand">
                        <thead>
                          <tr className="bg-[#8B5CF6] text-white font-semibold rounded-t-xl">
                            {t.headers.map((h, hIdx) => (
                              <th key={hIdx} className="text-left px-4 py-2 whitespace-nowrap"><RichMathText text={String(h)} /></th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {t.rows.map((row, rIdx) => (
                            <tr key={rIdx} style={{ background: rIdx % 2 === 0 ? "#F5F3FF" : "#FFFFFF" }}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="px-4 py-2 text-[#2A1F45] select-text cursor-text" style={{ borderTop: "1px solid #EDE9FE" }}><RichMathText text={String(cell)} /></td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </SelectionMinibar>
                </div>
              ))}

              {diagrams.map((d, idx) => (
                <div key={d.id || idx} className="space-y-2.5 mb-6">
                  {d.title && (
                    <div className="mb-1">
                      <h3 className="font-heading text-xl font-bold text-[#2A1F45] inline-block break-words">
                        <RichMathText text={String(d.title)} />
                      </h3>
                      <div className="w-10 h-1 bg-yellow-300 rounded-full mt-1" />
                    </div>
                  )}
                  <SchemaDiagram schema={{ steps: d.steps }} />
                </div>
              ))}

              {schemas.map((s, idx) => (
                <div key={s.id || idx} className="flex justify-center mb-6">
                  <img src={s.url} alt="Schéma" className="rounded-xl max-w-full" style={{ border: "2px solid #E9D5FF" }} />
                </div>
              ))}

              {/* Visualisations dynamiques interactives — graphiques mathématiques et schémas scientifiques animés.
                  La dernière visualisation (active) reçoit `progress` pour le tracé progressif synchronisé avec la voix. */}
              {visualizations.map((v, idx) => (
                <div key={v.id || idx} className="mb-6 max-w-2xl mx-auto">
                  <VisualizationRenderer
                    visualization={v}
                    progress={idx === visualizations.length - 1 ? progress : 1}
                  />
                </div>
              ))}
              <div ref={sentinelRef} className="h-2" />
            </div>
          )}

          {/* Calque SVG surligneur — lignes droites uniquement, par-dessus le contenu */}
          <svg
            ref={svgRef}
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: tool === "highlighter" ? "auto" : "none", cursor: tool === "highlighter" ? "crosshair" : "default", touchAction: "none", zIndex: 15 }}
            onMouseDown={handleHighlighterDown}
          >
            {strokes.map((s) => (
              <line key={s.id} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.color} strokeWidth={16} strokeLinecap="round" opacity={0.45} vectorEffect="non-scaling-stroke" />
            ))}
            {currentStroke && (
              <line x1={currentStroke.x1} y1={currentStroke.y1} x2={currentStroke.x2} y2={currentStroke.y2} stroke={currentStroke.color} strokeWidth={16} strokeLinecap="round" opacity={0.45} vectorEffect="non-scaling-stroke" />
            )}
          </svg>

          {/* Calque création sticky note — capture le clic sur le canevas */}
          {tool === "sticky" && (
            <div className="absolute inset-0" style={{ cursor: "copy", zIndex: 12 }} onClick={handleStickyCreate} />
          )}

          {/* Sticky notes — déplaçables, éditables, supprimables */}
          {stickies.map((note) => (
            <StickyNote
              key={note.id}
              note={note}
              onUpdate={handleStickyUpdate}
              onDelete={handleStickyDelete}
              onDragStart={handleStickyDragStart}
            />
          ))}
        </div>
      </div>

      {/* Barre d'outils interactive — surligneur + sticky notes */}
      <BoardToolbar
        tool={tool}
        setTool={setTool}
        highlighterColor={highlighterColor}
        setHighlighterColor={setHighlighterColor}
        stickyColor={stickyColor}
        setStickyColor={setStickyColor}
      />

      {/* Sélecteurs de fond — flottants en bas à gauche, fond translucide (pas de bande blanche) */}
      <div className="absolute bottom-[104px] left-4 z-30 flex items-center gap-1 bg-white/60 backdrop-blur-md rounded-xl p-1 shadow-md border border-gray-200/50">
        {[
          { id: "defaut", label: "Défaut" },
          { id: "lignes", label: "Lignes" },
          { id: "quadrillage", label: "Quadrillage" },
          { id: "blanc", label: "Blanc" },
        ].map((b) => (
          <button
            key={b.id}
            onClick={() => setBg(b.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              bg === b.id ? "bg-white text-violet-700 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {/* Mascotte Georgie — PNG détouré à fond transparent, posé directement sur le tableau (aucun cadre) */}
      <div className="absolute bottom-[108px] right-4 z-50 pointer-events-none" title="Georgie">
        <BrainMascot speaking={speaking} analyserRef={analyserRef} size={96} mood={mood} />
      </div>
    </div>
  );
}