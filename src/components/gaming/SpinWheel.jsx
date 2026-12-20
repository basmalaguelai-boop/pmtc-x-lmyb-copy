import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { RotateCw } from "lucide-react";

const SEGMENTS = [
  { id: "maths", label: "Maths", emoji: "🔢", color: "#3B82F6" },
  { id: "spc", label: "Sciences", emoji: "⚗️", color: "#8B5CF6" },
  { id: "svt", label: "SVT", emoji: "🧬", color: "#10B981" },
  { id: "histgeo", label: "Histoire-Géo", emoji: "📜", color: "#F59E0B" },
  { id: "francais", label: "Français", emoji: "📖", color: "#EC4899" },
  { id: "langues", label: "Langues", emoji: "🌐", color: "#14B8A6" },
];

const SEGMENT_ANGLE = 360 / SEGMENTS.length;

function polarToCartesian(cx, cy, r, angle) {
  const rad = (angle - 90) * Math.PI / 180.0;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export default function SpinWheel({ onSelect }) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [hovered, setHovered] = useState(null);
  const animRef = useRef(null);

  function spin() {
    if (spinning) return;
    setSpinning(true);
    const targetIdx = Math.floor(Math.random() * SEGMENTS.length);
    const targetMid = targetIdx * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
    // Rotate 5 turns + offset to land target at pointer (top = 0°)
    const finalRotation = rotation + 360 * 5 + (360 - targetMid - (rotation % 360));
    setRotation(finalRotation);
    setTimeout(() => {
      setSpinning(false);
      onSelect(SEGMENTS[targetIdx].id);
    }, 4200);
  }

  function clickSegment(idx) {
    if (spinning) return;
    const targetMid = idx * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
    setRotation(prev => prev + 360 * 2 + (360 - targetMid - (prev % 360)));
    setSpinning(true);
    setTimeout(() => {
      setSpinning(false);
      onSelect(SEGMENTS[idx].id);
    }, 3000);
  }

  return (
    <div className="relative w-full min-h-full flex flex-col items-center justify-center bg-background overflow-hidden py-8">
      {/* Background glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-6 z-10">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">🎲 La Roue des Matières</h1>
        <p className="text-xs sm:text-sm text-muted-foreground font-body mt-1">Tourne la roue ou clique sur une matière</p>
      </motion.div>

      {/* Wheel container */}
      <div className="relative z-10" style={{ width: "min(90vw, 340px)", height: "min(90vw, 340px)" }}>
        {/* Pointer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20" style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }}>
          <svg width="28" height="36" viewBox="0 0 28 36">
            <path d="M14 36 L2 8 Q14 0 26 8 Z" fill="#EF4444" stroke="white" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Wheel */}
        <motion.div
          animate={{ rotate: rotation }}
          transition={{ duration: spinning ? 4 : 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="w-full h-full relative"
        >
          <svg viewBox="0 0 200 200" className="w-full h-full" style={{ filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.15))" }}>
            <circle cx="100" cy="100" r="98" fill="white" stroke="#E2E8F0" strokeWidth="2" />
            {SEGMENTS.map((seg, i) => {
              const start = i * SEGMENT_ANGLE;
              const end = start + SEGMENT_ANGLE;
              const midAngle = start + SEGMENT_ANGLE / 2;
              const labelPos = polarToCartesian(100, 100, 62, midAngle);
              const isHovered = hovered === i;
              return (
                <g key={seg.id} onClick={() => clickSegment(i)} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} style={{ cursor: spinning ? "default" : "pointer" }}>
                  <path d={describeArc(100, 100, 96, start, end)} fill={seg.color} opacity={isHovered ? 1 : 0.85} stroke="white" strokeWidth="2" strokeLinejoin="round" />
                  <text x={labelPos.x} y={labelPos.y - 6} textAnchor="middle" fontSize="16" style={{ pointerEvents: "none" }}>{seg.emoji}</text>
                  <text x={labelPos.x} y={labelPos.y + 8} textAnchor="middle" fontSize="7" fill="white" fontWeight="bold" style={{ pointerEvents: "none" }}>{seg.label}</text>
                </g>
              );
            })}
          </svg>
        </motion.div>

        {/* Center spin button */}
        <button
          onClick={spin}
          disabled={spinning}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-16 h-16 rounded-full bg-white border-4 shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition disabled:opacity-60"
          style={{ borderColor: "#F59E0B" }}
        >
          {spinning ? (
            <RotateCw className="w-6 h-6 text-amber-500 animate-spin" />
          ) : (
            <span className="font-heading font-bold text-xs text-amber-600">SPIN</span>
          )}
        </button>
      </div>

      <p className="text-xs text-muted-foreground font-body mt-6 z-10">
        {spinning ? "🎯 La roue tourne..." : "👆 Clique sur SPIN ou choisis directement une matière"}
      </p>
    </div>
  );
}