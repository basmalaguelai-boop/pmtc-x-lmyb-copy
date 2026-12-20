import { useRef, useState, useEffect, useCallback } from "react";
import { Pencil, Ruler, Eraser, Circle as CircleIcon, Triangle as TriangleIcon, Compass, MapPin, Undo2, Trash2, Plus } from "lucide-react";
import GeometryInstruments from "@/components/matieres/GeometryInstruments";

const CANVAS_W = 800;
const CANVAS_H = 560;
const GRID = 25;
const TOL = 15;
const SNAP_DIST = 22;

const INSTRUMENT_TYPES = [
  { id: "ruler", label: "Règle", icon: Ruler },
  { id: "compass", label: "Compas", icon: CircleIcon },
  { id: "equerre", label: "Équerre", icon: TriangleIcon },
  { id: "rapporteur", label: "Rapporteur", icon: Compass },
];
const DRAW_MODES = [
  { id: "point", label: "Point", icon: MapPin },
  { id: "pencil", label: "Crayon", icon: Pencil },
  { id: "eraser", label: "Gomme", icon: Eraser },
];
const COLORS = ["#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"];

function snap(v) { return Math.round(v / GRID) * GRID; }
function getCoords(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  return { x: ((e.clientX - rect.left) / rect.width) * CANVAS_W, y: ((e.clientY - rect.top) / rect.height) * CANVAS_H };
}
function distToSeg(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
function projectToSeg(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
  if (len2 === 0) return { x: a.x, y: a.y };
  let t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return { x: a.x + t * dx, y: a.y + t * dy };
}
function drawPointLabel(ctx, x, y, label, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "white"; ctx.lineWidth = 2; ctx.stroke();
  if (label) { ctx.fillStyle = color; ctx.font = "bold 14px Montserrat, sans-serif"; ctx.fillText(label, x + 9, y - 9); }
}
function drawLineSeg(ctx, x1, y1, x2, y2, color, dashed) {
  ctx.strokeStyle = color; ctx.lineWidth = 2;
  if (dashed) ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
}
function drawCircleObj(ctx, cx, cy, r, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
  ctx.arc(cx, cy, Math.max(1, r), 0, Math.PI * 2); ctx.stroke();
}

export default function GeometryCanvas({ givenElements = [], onObjectsChange, showSolution = false, solutionPoints = [] }) {
  const canvasRef = useRef(null);
  const [instruments, setInstruments] = useState([]);
  const [drawMode, setDrawMode] = useState("pencil");
  const [color, setColor] = useState(COLORS[0]);
  const [objects, setObjects] = useState({ points: [], segments: [], circles: [], strokes: [] });
  const [drawing, setDrawing] = useState(null);
  const [history, setHistory] = useState([]);
  const [arcVersion, setArcVersion] = useState(0);
  const drawingRef = useRef(false);
  const compassArcRef = useRef(null);
  const cbRef = useRef(onObjectsChange);
  cbRef.current = onObjectsChange;

  useEffect(() => { cbRef.current?.(objects); }, [objects]);

  // Compute edges of all rulers & set squares for edge snapping
  function getInstrumentEdges() {
    const edges = [];
    instruments.forEach(inst => {
      if (inst.type === "ruler") {
        const rad = (inst.rot * Math.PI) / 180, len = 150;
        edges.push({ a: { x: inst.x - Math.cos(rad) * len, y: inst.y - Math.sin(rad) * len }, b: { x: inst.x + Math.cos(rad) * len, y: inst.y + Math.sin(rad) * len } });
      } else if (inst.type === "equerre") {
        const rad = (inst.rot * Math.PI) / 180, len = 140;
        edges.push({ a: { x: inst.x, y: inst.y }, b: { x: inst.x + Math.cos(rad) * len, y: inst.y + Math.sin(rad) * len } });
        edges.push({ a: { x: inst.x, y: inst.y }, b: { x: inst.x - Math.sin(rad) * len, y: inst.y + Math.cos(rad) * len } });
      }
    });
    return edges;
  }

  function snapToEdge(x, y) {
    const edges = getInstrumentEdges();
    for (const e of edges) {
      if (distToSeg({ x, y }, e.a, e.b) < SNAP_DIST) return projectToSeg({ x, y }, e.a, e.b);
    }
    return null;
  }

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.strokeStyle = "#E2E8F0"; ctx.lineWidth = 0.5;
    for (let x = 0; x <= CANVAS_W; x += GRID) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_H); ctx.stroke(); }
    for (let y = 0; y <= CANVAS_H; y += GRID) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_W, y); ctx.stroke(); }

    givenElements.forEach(el => {
      if (el.type === "point") drawPointLabel(ctx, el.x, el.y, el.label, "#1E293B");
      else if (el.type === "line") {
        drawLineSeg(ctx, el.x1, el.y1, el.x2, el.y2, "#475569", true);
        if (el.label) { const mx = (el.x1 + el.x2) / 2, my = (el.y1 + el.y2) / 2; ctx.fillStyle = "#475569"; ctx.font = "bold 13px Montserrat, sans-serif"; ctx.fillText(el.label, mx + 6, my - 6); }
      }
    });

    objects.strokes.forEach(s => {
      if (s.points.length < 2) return;
      ctx.strokeStyle = s.color; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(s.points[0].x, s.points[0].y);
      s.points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    });
    objects.circles.forEach(c => drawCircleObj(ctx, c.cx, c.cy, c.r, c.color));
    objects.segments.forEach(s => drawLineSeg(ctx, s.x1, s.y1, s.x2, s.y2, s.color));
    objects.points.forEach(p => drawPointLabel(ctx, p.x, p.y, p.label, p.color));

    if (showSolution && solutionPoints.length > 0) {
      solutionPoints.forEach(p => drawPointLabel(ctx, p.x, p.y, p.label || "?", "#10B981"));
      if (solutionPoints.length >= 2) {
        for (let i = 0; i < solutionPoints.length; i++) {
          const a = solutionPoints[i], b = solutionPoints[(i + 1) % solutionPoints.length];
          drawLineSeg(ctx, a.x, a.y, b.x, b.y, "#10B981", true);
        }
      }
    }

    // Compass arc in progress
    const arc = compassArcRef.current;
    if (arc && arc.points.length > 1) {
      ctx.strokeStyle = arc.color; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(arc.points[0].x, arc.points[0].y);
      arc.points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    }

    // Pencil drawing in progress
    if (drawing?.type === "pencil" && drawing.points?.length > 1) {
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
      drawing.points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    }
  }, [objects, drawing, givenElements, color, showSolution, solutionPoints, arcVersion]);

  useEffect(() => { render(); }, [render]);

  function pushHistory() { setHistory(prev => [...prev.slice(-19), JSON.parse(JSON.stringify(objects))]); }

  // Canvas pointer events — always active, uses drawMode
  function handlePointerDown(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    let { x: rx, y: ry } = getCoords(e, canvasRef.current);
    const x = snap(rx), y = snap(ry);

    if (drawMode === "point") {
      pushHistory();
      const label = String.fromCharCode(65 + objects.points.length);
      setObjects(prev => ({ ...prev, points: [...prev.points, { x, y, label, color }] }));
    } else if (drawMode === "pencil") {
      const snapped = snapToEdge(rx, ry);
      if (snapped) { rx = snapped.x; ry = snapped.y; }
      setDrawing({ type: "pencil", points: [{ x: rx, y: ry }] });
    } else if (drawMode === "eraser") {
      eraseAt(x, y);
    }
  }

  function handlePointerMove(e) {
    if (!drawingRef.current) return;
    let { x: rx, y: ry } = getCoords(e, canvasRef.current);

    if (drawing?.type === "pencil") {
      // Edge snapping: if near a ruler/square edge, snap to it
      const snapped = snapToEdge(rx, ry);
      if (snapped) { rx = snapped.x; ry = snapped.y; }
      setDrawing(prev => prev ? { ...prev, points: [...prev.points, { x: rx, y: ry }] } : prev);
    }
  }

  function handlePointerUp() {
    drawingRef.current = false;
    if (!drawing) return;
    pushHistory();
    if (drawing.type === "pencil" && drawing.points?.length > 1)
      setObjects(prev => ({ ...prev, strokes: [...prev.strokes, { points: drawing.points, color }] }));
    setDrawing(null);
  }

  function eraseAt(x, y) {
    pushHistory();
    setObjects(prev => ({
      points: prev.points.filter(p => Math.hypot(p.x - x, p.y - y) > TOL),
      segments: prev.segments.filter(s => distToSeg({ x, y }, { x: s.x1, y: s.y1 }, { x: s.x2, y: s.y2 }) > TOL),
      circles: prev.circles.filter(c => Math.abs(Math.hypot(x - c.cx, y - c.cy) - c.r) > TOL),
      strokes: prev.strokes.filter(s => !s.points.some(p => Math.hypot(p.x - x, p.y - y) < TOL)),
    }));
  }

  // Instrument management
  function addInstrument(type) {
    const id = `inst_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const defaults = {
      ruler: { x: 400, y: 280, rot: 0 },
      equerre: { x: 400, y: 280, rot: 0 },
      compass: { x: 400, y: 280, radius: 100, angle: 0 },
      rapporteur: { x: 400, y: 280, rot: 0, markAngle: 45 },
    };
    setInstruments(prev => [...prev, { id, type, ...defaults[type] }]);
  }
  function updateInstrument(id, updates) {
    setInstruments(prev => prev.map(i => (i.id === id ? { ...i, ...updates } : i)));
  }
  function removeInstrument(id) {
    setInstruments(prev => prev.filter(i => i.id !== id));
  }

  // Trace handler — called by instrument trace buttons
  function handleTrace(type, data) {
    pushHistory();
    if (type === "segment") setObjects(prev => ({ ...prev, segments: [...prev.segments, data] }));
    else if (type === "segments") setObjects(prev => ({ ...prev, segments: [...prev.segments, ...data] }));
    else if (type === "circle") setObjects(prev => ({ ...prev, circles: [...prev.circles, data] }));
    else if (type === "point") {
      const label = String.fromCharCode(65 + objects.points.length);
      setObjects(prev => ({ ...prev, points: [...prev.points, { ...data, label }] }));
    }
  }

  // Compass arc handlers
  function startCompassArc(data) {
    compassArcRef.current = { ...data, points: [], color };
    setArcVersion(v => v + 1);
  }
  function addCompassArcPoint(point) {
    if (compassArcRef.current) {
      compassArcRef.current.points.push(point);
      setArcVersion(v => v + 1);
    }
  }
  function endCompassArc() {
    const arc = compassArcRef.current;
    if (arc && arc.points.length > 1) {
      pushHistory();
      setObjects(prev => ({ ...prev, strokes: [...prev.strokes, { points: [...arc.points], color: arc.color }] }));
    }
    compassArcRef.current = null;
    setArcVersion(v => v + 1);
  }

  function undo() {
    if (history.length === 0) return;
    setObjects(history[history.length - 1]);
    setHistory(h => h.slice(0, -1));
  }
  function clearAll() {
    pushHistory();
    setObjects({ points: [], segments: [], circles: [], strokes: [] });
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3 p-2 rounded-2xl bg-slate-50 border border-slate-200">
        {/* Add instrument buttons */}
        {INSTRUMENT_TYPES.map(inst => {
          const Icon = inst.icon;
          return (
            <button key={inst.id} onClick={() => addInstrument(inst.id)} title={`Ajouter ${inst.label}`}
              className="flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-200 hover:bg-indigo-100 transition">
              <Plus className="w-3.5 h-3.5" /> <Icon className="w-4 h-4" /> {inst.label}
            </button>
          );
        })}
        <div className="w-px h-7 bg-slate-300 mx-0.5" />
        {/* Draw modes */}
        {DRAW_MODES.map(mode => {
          const Icon = mode.icon;
          const active = drawMode === mode.id;
          return (
            <button key={mode.id} onClick={() => setDrawMode(mode.id)} title={mode.label}
              className={`flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold transition ${active ? "text-white shadow-md" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"}`}
              style={active ? { background: color } : {}}>
              <Icon className="w-4 h-4" /> {mode.label}
            </button>
          );
        })}
        <div className="flex items-center gap-1 ml-1">
          {COLORS.map(c => (
            <button key={c} onClick={() => setColor(c)} className={`w-6 h-6 rounded-full transition ${color === c ? "ring-2 ring-offset-1 ring-slate-400 scale-110" : ""}`} style={{ background: c }} />
          ))}
        </div>
        <div className="ml-auto flex gap-1">
          <button onClick={undo} disabled={history.length === 0} title="Annuler" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition"><Undo2 className="w-4 h-4" /></button>
          <button onClick={clearAll} title="Tout effacer" className="p-2 rounded-xl bg-white border border-red-200 text-red-500 hover:bg-red-50 transition"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Canvas + instrument overlay */}
      <div className="relative">
        <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H}
          className="w-full h-auto rounded-xl border-2 border-slate-200 bg-white cursor-crosshair touch-none"
          onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} />
        <GeometryInstruments
          instruments={instruments}
          onUpdate={updateInstrument}
          onRemove={removeInstrument}
          onTrace={handleTrace}
          onCompassArcStart={startCompassArc}
          onCompassArcPoint={addCompassArcPoint}
          onCompassArcEnd={endCompassArc}
          color={color}
        />
      </div>

      {instruments.length > 0 ? (
        <p className="text-xs text-indigo-500 mt-2 text-center font-medium">
          🛠️ {instruments.length} outil(s) sur le canvas — déplace-les, rotationne-les (cercle indigo), ou trace avec le <strong>Crayon</strong> (le trait s'aimante au bord de la règle/équerre). Compas : tire la pointe crayon pour tracer un arc.
        </p>
      ) : (
        <p className="text-xs text-slate-400 mt-2 text-center">Ajoute un outil (Règle, Compas…) ou utilise le Crayon pour commencer ta construction</p>
      )}
    </div>
  );
}