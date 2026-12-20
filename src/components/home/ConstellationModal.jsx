// ConstellationModal — fullscreen interactive starry sky explorer.
// Pan, zoom, click stars to see details and revive them via mini-quiz.

import { useState, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ZoomIn, ZoomOut, RotateCcw, Zap } from "lucide-react";
import {
  buildConstellation,
  generateBackgroundStars,
  getStarState,
  STAR_STYLES,
  SUBJECT_COLORS,
  starPath,
} from "@/lib/constellationData";
import MiniQuizModal from "@/components/home/MiniQuizModal";

const W = 800, H = 600;

export default function ConstellationModal({ bubbles = [], onReview, onClose }) {
  const { stars, lines, subjectGroups } = useMemo(() => buildConstellation(bubbles, W, H), [bubbles]);
  const bgStars = useMemo(() => generateBackgroundStars(80, W, H, 123), []);

  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [activeStar, setActiveStar] = useState(null);
  const [quizBubble, setQuizBubble] = useState(null);

  const isPanning = useRef(false);
  const hasMoved = useRef(false);
  const panStart = useRef({ x: 0, y: 0 });
  const mouseStart = useRef({ x: 0, y: 0 });

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const delta = -e.deltaY * 0.0015;
    setTransform((t) => ({ ...t, scale: Math.max(0.5, Math.min(3, t.scale + delta)) }));
  }, []);

  const handleMouseDown = useCallback((e) => {
    isPanning.current = true;
    hasMoved.current = false;
    panStart.current = { x: e.clientX - transform.x, y: e.clientY - transform.y };
    mouseStart.current = { x: e.clientX, y: e.clientY };
  }, [transform]);

  const handleMouseMove = useCallback((e) => {
    if (!isPanning.current) return;
    const dx = e.clientX - mouseStart.current.x;
    const dy = e.clientY - mouseStart.current.y;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) hasMoved.current = true;
    setTransform((t) => ({ ...t, x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y }));
  }, []);

  const handleMouseUp = useCallback(() => {
    isPanning.current = false;
  }, []);

  const handleStarClick = useCallback((star) => {
    if (hasMoved.current) return;
    setActiveStar(star);
  }, []);

  const resetView = () => setTransform({ x: 0, y: 0, scale: 1 });

  const masteredCount = stars.filter((s) => s.liveStrength > 80).length;
  const fragileCount = stars.filter((s) => s.liveStrength >= 50 && s.liveStrength <= 80).length;
  const criticalCount = stars.filter((s) => s.liveStrength < 50).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50"
      style={{ background: "radial-gradient(ellipse at 50% 40%, #1A1F38 0%, #0B0E14 72%)" }}
    >
      {/* Violet/blue cosmic halo */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(139,92,246,0.15) 0%, transparent 55%)" }}
      />

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-5 py-4 bg-gradient-to-b from-slate-950/90 to-transparent">
        <div className="flex items-center gap-2">
          <span className="text-xl">✨</span>
          <div>
            <h2 className="font-heading font-bold text-lg text-white">Constellation du Savoir</h2>
            <p className="text-xs text-white/50">Explore ton univers — clique une étoile pour la raviver</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTransform((t) => ({ ...t, scale: Math.min(3, t.scale + 0.3) }))}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTransform((t) => ({ ...t, scale: Math.max(0.5, t.scale - 0.3) }))}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button onClick={resetView} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Star map */}
      <div
        className="w-full h-full overflow-hidden cursor-grab active:cursor-grabbing"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-full"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transformOrigin: "center",
            transition: isPanning.current ? "none" : "transform 0.1s ease-out",
          }}
        >
          {/* Background stars */}
          {bgStars.map((s, i) => (
            <motion.circle
              key={`bg-${i}`}
              cx={s.x}
              cy={s.y}
              r={s.size}
              fill="white"
              animate={{ opacity: [0.1, 0.5, 0.1] }}
              transition={{ repeat: Infinity, duration: s.duration, delay: s.delay }}
            />
          ))}

          {/* Constellation lines — neon glow */}
          {lines.map((line, i) => (
            <line
              key={`l-${i}`}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke={line.color}
              strokeWidth={1.3}
              strokeOpacity={0.6}
              style={{ filter: `drop-shadow(0 0 2.5px ${line.color})` }}
            />
          ))}

          {/* Subject labels */}
          {subjectGroups.map((g) => (
            <text
              key={`label-${g.subject}`}
              x={g.x}
              y={g.y - 35}
              textAnchor="middle"
              fill={g.color}
              fontSize="11"
              fontWeight="bold"
              opacity="0.6"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              {g.subject}
            </text>
          ))}

          {/* Stars — sparkle shapes with neon glow */}
          {stars.map((star) => {
            const state = getStarState(star.liveStrength);
            const style = STAR_STYLES[state];
            return (
              <g
                key={star.id}
                className="cursor-pointer"
                onClick={(e) => { e.stopPropagation(); handleStarClick(star); }}
                transform={`translate(${star.x},${star.y})`}
              >
                {/* Glow halo for mastered */}
                {state === "mastered" && (
                  <circle r={style.size * 2.5} fill={style.glow} opacity={0.2} />
                )}
                <motion.path
                  d={starPath(style.size)}
                  fill={style.fill}
                  animate={state === "mastered" ? { opacity: [0.7, 1, 0.7] } : { opacity: [0.3, 0.6, 0.3] }}
                  transition={{ repeat: Infinity, duration: 2 + (parseInt(star.id.replace(/\D/g, "")) % 3) }}
                  style={{ filter: state === "mastered" ? `drop-shadow(0 0 6px ${style.glow})` : `drop-shadow(0 0 2px ${style.glow})` }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-20 flex gap-4 px-4 py-2.5 rounded-xl bg-slate-900/80 backdrop-blur-sm border border-white/10">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400" style={{ boxShadow: "0 0 6px #FBBF24" }} />
          <span className="text-[10px] text-white/70 font-body">Maîtrisé ({masteredCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-orange-400" />
          <span className="text-[10px] text-white/70 font-body">Fragile ({fragileCount})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-600" />
          <span className="text-[10px] text-white/70 font-body">Critique ({criticalCount})</span>
        </div>
      </div>

      {/* Star detail popover */}
      <AnimatePresence>
        {activeStar && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute top-20 right-5 z-30 w-64 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-white/10 shadow-2xl p-4"
          >
            <button
              onClick={() => setActiveStar(null)}
              className="absolute top-2.5 right-2.5 p-1 rounded-full hover:bg-white/10 transition"
            >
              <X className="w-3.5 h-3.5 text-white/50" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{
                  background: STAR_STYLES[getStarState(activeStar.liveStrength)].fill,
                  boxShadow: activeStar.liveStrength > 80 ? `0 0 8px ${STAR_STYLES[getStarState(activeStar.liveStrength)].glow}` : "none",
                }}
              />
              <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: activeStar.subjectColor }}>
                {activeStar.subject}
              </span>
            </div>

            <h3 className="font-heading font-bold text-base text-white mb-3 pr-5">{activeStar.name}</h3>

            {/* Mastery bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-white/50 font-body">Maîtrise</span>
                <span className="text-xs font-bold tabular-nums" style={{ color: STAR_STYLES[getStarState(activeStar.liveStrength)].fill }}>
                  {activeStar.liveStrength}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${activeStar.liveStrength}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full rounded-full"
                  style={{ background: STAR_STYLES[getStarState(activeStar.liveStrength)].fill }}
                />
              </div>
            </div>

            <button
              onClick={() => {
                setQuizBubble(activeStar);
                setActiveStar(null);
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-white font-bold text-sm transition hover:scale-[1.02]"
              style={{
                background: activeStar.liveStrength > 80
                  ? "linear-gradient(135deg, #10B981, #059669)"
                  : "linear-gradient(135deg, #8B5CF6, #6366F1)",
              }}
            >
              <Zap className="w-4 h-4" />
              {activeStar.liveStrength > 80 ? "Tester à nouveau" : "Raviver l'étoile"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mini quiz modal — revive the star */}
      <AnimatePresence>
        {quizBubble && (
          <MiniQuizModal
            key={quizBubble.id}
            bubble={quizBubble}
            onClose={() => setQuizBubble(null)}
            onReview={onReview}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}