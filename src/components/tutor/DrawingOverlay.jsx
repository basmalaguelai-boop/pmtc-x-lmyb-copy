import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";

// Overlay de dessin SVG — stylo, surligneur, gomme, texte, formes.
// Active uniquement quand un outil de dessin est sélectionné.
// En mode "select", l'overlay laisse passer les événements (sélection de texte).
export default function DrawingOverlay({ activeTool, onClear }) {
  const [strokes, setStrokes] = useState([]);
  const [currentStroke, setCurrentStroke] = useState(null);
  const [shapes, setShapes] = useState([]);
  const [currentShape, setCurrentShape] = useState(null);
  const [texts, setTexts] = useState([]);
  const [textInput, setTextInput] = useState(null);
  const svgRef = useRef(null);
  const startPosRef = useRef(null);

  const isDrawing = activeTool && activeTool !== "select";

  function getPos(e) {
    const rect = svgRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function startDraw(e) {
    if (!isDrawing) return;
    const pos = getPos(e);
    startPosRef.current = pos;

    if (activeTool === "pen" || activeTool === "highlighter") {
      setCurrentStroke({ points: [pos], tool: activeTool });
    } else if (activeTool === "eraser") {
      // Gomme : supprime les traits proches du clic
      setStrokes(prev => prev.filter(s => !s.points.some(p => Math.hypot(p.x - pos.x, p.y - pos.y) < 18)));
      setShapes(prev => prev.filter(s => Math.hypot(s.x + s.w / 2 - pos.x, s.y + s.h / 2 - pos.y) > 25));
    } else if (activeTool === "text") {
      setTextInput({ x: pos.x, y: pos.y, value: "" });
    } else if (activeTool === "shapes") {
      setCurrentShape({ x: pos.x, y: pos.y, w: 0, h: 0 });
    }
  }

  function draw(e) {
    if (!isDrawing) return;
    const pos = getPos(e);
    if (currentStroke) {
      setCurrentStroke(prev => ({ ...prev, points: [...prev.points, pos] }));
    } else if (currentShape) {
      const s = startPosRef.current;
      setCurrentShape({
        x: Math.min(s.x, pos.x), y: Math.min(s.y, pos.y),
        w: Math.abs(pos.x - s.x), h: Math.abs(pos.y - s.y),
      });
    }
  }

  function endDraw() {
    if (currentStroke) {
      setStrokes(prev => [...prev, currentStroke]);
      setCurrentStroke(null);
    }
    if (currentShape) {
      if (currentShape.w > 5 && currentShape.h > 5) setShapes(prev => [...prev, currentShape]);
      setCurrentShape(null);
    }
    startPosRef.current = null;
  }

  function clearAll() {
    setStrokes([]); setShapes([]); setTexts([]);
    onClear?.();
  }

  function commitText() {
    if (textInput?.value?.trim()) {
      setTexts(prev => [...prev, { x: textInput.x, y: textInput.y + 16, text: textInput.value.trim() }]);
    }
    setTextInput(null);
  }

  const strokeStyle = (tool) => ({
    stroke: tool === "highlighter" ? "rgba(250, 204, 21, 0.45)" : "#7C3AED",
    strokeWidth: tool === "highlighter" ? 18 : 3,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    fill: "none",
  });

  return (
    <>
      {/* Bouton effacer — visible seulement en mode dessin */}
      {isDrawing && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-14 right-4 z-40 flex items-center gap-2"
        >
          <span className="text-xs font-bold text-gray-500 bg-white/80 px-2.5 py-1.5 rounded-lg shadow-sm">
            ✏️ {activeTool === "pen" ? "Stylo" : activeTool === "highlighter" ? "Surligneur" : activeTool === "eraser" ? "Gomme" : activeTool === "text" ? "Texte" : "Formes"}
          </span>
          <button
            onClick={clearAll}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border-2 border-rose-300 text-rose-600 text-xs font-bold hover:bg-rose-50 transition shadow-sm"
          >
            <Trash2 className="w-3.5 h-3.5" /> Effacer
          </button>
        </motion.div>
      )}

      <svg
        ref={svgRef}
        className="absolute inset-0 w-full h-full"
        style={{ pointerEvents: isDrawing ? "auto" : "none", zIndex: isDrawing ? 25 : 0 }}
        onPointerDown={startDraw}
        onPointerMove={draw}
        onPointerUp={endDraw}
      >
        {/* Traits terminés */}
        {strokes.map((s, i) => (
          <polyline key={i} points={s.points.map(p => `${p.x},${p.y}`).join(" ")} {...strokeStyle(s.tool)} />
        ))}
        {/* Trait en cours */}
        {currentStroke && (
          <polyline points={currentStroke.points.map(p => `${p.x},${p.y}`).join(" ")} {...strokeStyle(currentStroke.tool)} />
        )}
        {/* Formes terminées */}
        {shapes.map((s, i) => (
          <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill="none" stroke="#7C3AED" strokeWidth="3" rx="10" />
        ))}
        {/* Forme en cours */}
        {currentShape && (
          <rect x={currentShape.x} y={currentShape.y} width={currentShape.w} height={currentShape.h}
            fill="none" stroke="#7C3AED" strokeWidth="3" rx="10" strokeDasharray="6,4" />
        )}
        {/* Annotations texte */}
        {texts.map((t, i) => (
          <text key={i} x={t.x} y={t.y} fill="#7C3AED" fontSize="16" fontWeight="700" fontFamily="Montserrat, sans-serif">
            {t.text}
          </text>
        ))}
        {/* Input texte en cours */}
        {textInput && (
          <foreignObject x={textInput.x} y={textInput.y} width="220" height="36">
            <input
              autoFocus
              value={textInput.value}
              onChange={e => setTextInput(prev => ({ ...prev, value: e.target.value }))}
              onKeyDown={e => {
                if (e.key === "Enter") commitText();
                if (e.key === "Escape") setTextInput(null);
              }}
              onBlur={commitText}
              placeholder="Tape ton texte…"
              className="w-full px-3 py-1.5 text-sm rounded-lg border-2 border-violet-400 outline-none bg-white shadow-md"
            />
          </foreignObject>
        )}
      </svg>
    </>
  );
}