import { useRef } from "react";

const CANVAS_W = 800;
const CANVAS_H = 560;

export default function GeometryInstruments({ instruments, onUpdate, onRemove, onTrace, onCompassArcStart, onCompassArcPoint, onCompassArcEnd, color }) {
  const dragRef = useRef(null);
  const svgRef = useRef(null);

  function getSvgCoords(e) {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  function startDrag(e, mode, id) {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { mode, id, pointerId: e.pointerId };
    if (mode === "compass-rotate") {
      const inst = instruments.find(i => i.id === id);
      if (inst) onCompassArcStart({ cx: inst.x, cy: inst.y, r: inst.radius });
    }
  }

  function onMove(e) {
    if (!dragRef.current || dragRef.current.pointerId !== e.pointerId) return;
    const { x, y } = getSvgCoords(e);
    const { mode, id } = dragRef.current;
    const inst = instruments.find(i => i.id === id);
    if (!inst) return;

    if (mode === "move") {
      onUpdate(id, { x, y });
    } else if (mode === "rotate") {
      const angle = (Math.atan2(y - inst.y, x - inst.x) * 180) / Math.PI;
      onUpdate(id, { rot: angle });
    } else if (mode === "radius") {
      const r = Math.hypot(x - inst.x, y - inst.y);
      onUpdate(id, { radius: Math.max(15, Math.min(250, r)) });
    } else if (mode === "compass-rotate") {
      const angle = Math.atan2(y - inst.y, x - inst.x);
      const px = inst.x + inst.radius * Math.cos(angle);
      const py = inst.y + inst.radius * Math.sin(angle);
      onUpdate(id, { angle: (angle * 180) / Math.PI });
      onCompassArcPoint({ x: px, y: py });
    }
  }

  function endDrag(e) {
    if (dragRef.current?.mode === "compass-rotate") onCompassArcEnd();
    if (dragRef.current?.pointerId === e.pointerId) dragRef.current = null;
  }

  function traceFor(inst) {
    if (inst.type === "ruler") {
      const rad = (inst.rot * Math.PI) / 180;
      const len = 150;
      onTrace("segment", {
        x1: inst.x - Math.cos(rad) * len, y1: inst.y - Math.sin(rad) * len,
        x2: inst.x + Math.cos(rad) * len, y2: inst.y + Math.sin(rad) * len, color,
      });
    } else if (inst.type === "equerre") {
      const rad = (inst.rot * Math.PI) / 180;
      const len = 140;
      onTrace("segments", [
        { x1: inst.x, y1: inst.y, x2: inst.x + Math.cos(rad) * len, y2: inst.y + Math.sin(rad) * len, color },
        { x1: inst.x, y1: inst.y, x2: inst.x - Math.sin(rad) * len, y2: inst.y + Math.cos(rad) * len, color },
      ]);
    } else if (inst.type === "rapporteur") {
      const angle = ((inst.rot + inst.markAngle) * Math.PI) / 180;
      onTrace("point", { x: inst.x + Math.cos(angle) * 100, y: inst.y + Math.sin(angle) * 100, color });
    } else if (inst.type === "compass") {
      onTrace("circle", { cx: inst.x, cy: inst.y, r: inst.radius, color });
    }
  }

  return (
    <svg ref={svgRef} className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`} style={{ zIndex: 10 }}>
      {instruments.map(inst => {
        // Shared handlers for this instrument instance
        const gProps = {
          onPointerDown: e => startDrag(e, "move", inst.id),
          onPointerMove: onMove,
          onPointerUp: endDrag,
          style: { cursor: "move", pointerEvents: "auto" },
        };

        // Delete button (inlined to preserve pointer capture during drag)
        const delBtn = (x, y) => (
          <g key="del" onPointerDown={e => { e.stopPropagation(); onRemove(inst.id); }} style={{ cursor: "pointer", pointerEvents: "auto" }}>
            <circle cx={x} cy={y} r={9} fill="#EF4444" stroke="white" strokeWidth={1.5} />
            <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fill="white" fontWeight="bold">×</text>
          </g>
        );
        // Trace button (inlined)
        const traceBtn = (x, y) => (
          <g key="trace" onPointerDown={e => { e.stopPropagation(); traceFor(inst); }} style={{ cursor: "pointer", pointerEvents: "auto" }}>
            <circle cx={x} cy={y} r={9} fill="#10B981" stroke="white" strokeWidth={1.5} />
            <text x={x} y={y + 4} textAnchor="middle" fontSize={10} fill="white" fontWeight="bold">✓</text>
          </g>
        );
        // Rotate handle (inlined)
        const rotBtn = (x, y) => (
          <circle key="rot" cx={x} cy={y} r={11} fill="#6366F1" stroke="white" strokeWidth={2}
            onPointerDown={e => startDrag(e, "rotate", inst.id)} style={{ cursor: "grab", pointerEvents: "auto" }} />
        );

        if (inst.type === "ruler") {
          return (
            <g key={inst.id} {...gProps} transform={`translate(${inst.x}, ${inst.y}) rotate(${inst.rot})`}>
              <rect x={-150} y={-20} width={300} height={40} fill="rgba(251,191,36,0.2)" stroke="#F59E0B" strokeWidth={2} rx={5} />
              {Array.from({ length: 13 }).map((_, i) => {
                const x = i * 25 - 150;
                return (
                  <g key={i}>
                    <line x1={x} y1={-20} x2={x} y2={i % 2 === 0 ? -8 : -14} stroke="#F59E0B" strokeWidth={1} />
                    {i % 2 === 0 && <text x={x} y={-24} textAnchor="middle" fontSize={8} fill="#B45309">{i * 2}</text>}
                    <line x1={x} y1={20} x2={x} y2={i % 2 === 0 ? 8 : 14} stroke="#F59E0B" strokeWidth={1} />
                  </g>
                );
              })}
              <line x1={-150} y1={0} x2={150} y2={0} stroke="#F59E0B" strokeWidth={1} strokeDasharray="3 3" opacity={0.4} />
              {rotBtn(150, 0)}
              {delBtn(-150, 0)}
              {traceBtn(0, -30)}
            </g>
          );
        }

        if (inst.type === "equerre") {
          return (
            <g key={inst.id} {...gProps} transform={`translate(${inst.x}, ${inst.y}) rotate(${inst.rot})`}>
              <polygon points="0,0 140,0 0,140" fill="rgba(16,185,129,0.18)" stroke="#10B981" strokeWidth={2} />
              <polyline points="0,18 18,18 18,0" fill="none" stroke="#10B981" strokeWidth={1.5} />
              {Array.from({ length: 8 }).map((_, i) => (
                <line key={i} x1={i * 20} y1={0} x2={i * 20} y2={6} stroke="#10B981" strokeWidth={1} />
              ))}
              {Array.from({ length: 8 }).map((_, i) => (
                <line key={`v${i}`} x1={0} y1={i * 20} x2={6} y2={i * 20} stroke="#10B981" strokeWidth={1} />
              ))}
              <text x={85} y={85} fontSize={11} fill="#059669" textAnchor="middle" fontWeight="bold">45°</text>
              {rotBtn(140, 0)}
              {delBtn(0, 140)}
              {traceBtn(70, 70)}
            </g>
          );
        }

        if (inst.type === "rapporteur") {
          return (
            <g key={inst.id} {...gProps} transform={`translate(${inst.x}, ${inst.y}) rotate(${inst.rot})`}>
              <path d="M -110 0 A 110 110 0 0 1 110 0 L 110 8 L -110 8 Z" fill="rgba(59,130,246,0.15)" stroke="#3B82F6" strokeWidth={2} />
              {Array.from({ length: 19 }).map((_, i) => {
                const deg = i * 10;
                const rad = (deg * Math.PI) / 180;
                return <line key={deg} x1={Math.cos(rad) * 100} y1={-Math.sin(rad) * 100} x2={Math.cos(rad) * 110} y2={-Math.sin(rad) * 110} stroke="#3B82F6" strokeWidth={i % 3 === 0 ? 1.5 : 0.8} />;
              })}
              {[0, 30, 60, 90, 120, 150, 180].map(deg => {
                const rad = (deg * Math.PI) / 180;
                return <text key={deg} x={Math.cos(rad) * 88} y={-Math.sin(rad) * 88} textAnchor="middle" fontSize={9} fill="#1E40AF" fontWeight="bold">{deg}°</text>;
              })}
              <line x1={-110} y1={0} x2={110} y2={0} stroke="#3B82F6" strokeWidth={2} />
              <circle cx={0} cy={0} r={5} fill="#EF4444" stroke="white" strokeWidth={1.5} />
              {(() => {
                const rad = (inst.markAngle * Math.PI) / 180;
                return <line x1={0} y1={0} x2={Math.cos(rad) * 110} y2={-Math.sin(rad) * 110} stroke="#EF4444" strokeWidth={2} strokeDasharray="5 3" />;
              })()}
              {rotBtn(110, 0)}
              {delBtn(-110, 0)}
              {traceBtn(0, -90)}
            </g>
          );
        }

        if (inst.type === "compass") {
          return (
            <g key={inst.id} {...gProps} transform={`translate(${inst.x}, ${inst.y})`}>
              <circle cx={0} cy={0} r={inst.radius} fill="none" stroke={color} strokeWidth={1.5} strokeDasharray="5 3" opacity={0.3} />
              <line x1={0} y1={-55} x2={0} y2={0} stroke="#475569" strokeWidth={3} strokeLinecap="round" />
              {(() => {
                const a = ((inst.angle || 0) * Math.PI) / 180;
                const px = inst.radius * Math.cos(a);
                const py = inst.radius * Math.sin(a);
                return <line x1={0} y1={-55} x2={px} y2={py} stroke="#475569" strokeWidth={3} strokeLinecap="round" />;
              })()}
              <circle cx={0} cy={-55} r={7} fill="#475569" stroke="white" strokeWidth={1.5} />
              <polygon points="0,0 -4,-8 4,-8" fill="#EF4444" stroke="white" strokeWidth={1} />
              <text x={0} y={-68} textAnchor="middle" fontSize={10} fill="#64748B" fontWeight="bold">r = {Math.round(inst.radius)}</text>
              {/* Radius handle — drag to change radius */}
              <circle cx={0} cy={-40} r={7} fill="#8B5CF6" stroke="white" strokeWidth={1.5}
                onPointerDown={e => startDrag(e, "radius", inst.id)} style={{ cursor: "ew-resize", pointerEvents: "auto" }} />
              {/* Pencil point — drag to rotate & draw arc */}
              {(() => {
                const a = ((inst.angle || 0) * Math.PI) / 180;
                const px = inst.radius * Math.cos(a);
                const py = inst.radius * Math.sin(a);
                return (
                  <circle cx={px} cy={py} r={8} fill={color} stroke="white" strokeWidth={2}
                    onPointerDown={e => startDrag(e, "compass-rotate", inst.id)} style={{ cursor: "grab", pointerEvents: "auto" }} />
                );
              })()}
              {traceBtn(0, -85)}
              {delBtn(20, -55)}
            </g>
          );
        }
        return null;
      })}
    </svg>
  );
}