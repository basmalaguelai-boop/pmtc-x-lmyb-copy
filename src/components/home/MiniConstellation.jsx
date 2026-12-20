// MiniConstellation — compact starry sky widget for the Home dashboard.
// Deep cosmic background with sparkle-shaped stars and neon constellation lines.

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Maximize2, Sparkles } from "lucide-react";
import { buildConstellation, generateBackgroundStars, getStarState, STAR_STYLES, starPath } from "@/lib/constellationData";

const W = 200, H = 170;

export default function MiniConstellation({ bubbles = [], onExpand }) {
  const { stars, lines, subjectGroups } = useMemo(() => buildConstellation(bubbles, W, H), [bubbles]);
  const bgStars = useMemo(() => generateBackgroundStars(35, W, H), []);

  const masteredCount = stars.filter((s) => s.liveStrength > 80).length;
  const total = stars.length;

  return (
    <div
      className="relative rounded-2xl overflow-hidden border border-indigo-500/20 shadow-lg h-full cursor-pointer group"
      style={{ background: "radial-gradient(ellipse at 50% 38%, #1A1F38 0%, #0B0E14 72%)", minHeight: 170 }}
      onClick={onExpand}
    >
      {/* Violet/blue cosmic halo */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(139,92,246,0.18) 0%, transparent 55%)" }}
      />

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-3 py-2 bg-gradient-to-b from-slate-950/60 to-transparent">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span className="text-[11px] font-bold text-white/90">Constellation du Savoir</span>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onExpand(); }}
          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 text-[10px] font-bold transition"
        >
          <Maximize2 className="w-3 h-3" /> Agrandir
        </button>
      </div>

      {/* Star map */}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full block absolute inset-0">
        {/* Background micro-stars */}
        {bgStars.map((s, i) => (
          <motion.circle
            key={`bg-${i}`}
            cx={s.x}
            cy={s.y}
            r={s.size}
            fill="white"
            animate={{ opacity: [0.08, 0.45, 0.08] }}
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
            strokeWidth={0.7}
            strokeOpacity={0.55}
            style={{ filter: `drop-shadow(0 0 1.5px ${line.color})` }}
          />
        ))}

        {/* Subject labels */}
        {subjectGroups.map((g) => (
          <text
            key={`label-${g.subject}`}
            x={g.x}
            y={g.y + 34}
            textAnchor="middle"
            fill={g.color}
            fontSize="6.5"
            fontWeight="bold"
            opacity="0.55"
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
            <motion.g
              key={star.id}
              transform={`translate(${star.x},${star.y})`}
              animate={state === "mastered" ? { opacity: [0.75, 1, 0.75] } : { opacity: [0.35, 0.65, 0.35] }}
              transition={{ repeat: Infinity, duration: 2 + (parseInt(star.id.replace(/\D/g, "")) % 3) }}
            >
              {/* Glow halo for mastered */}
              {state === "mastered" && (
                <circle r={style.size * 2.2} fill={style.glow} opacity={0.25} />
              )}
              <path
                d={starPath(style.size)}
                fill={style.fill}
                style={{ filter: `drop-shadow(0 0 ${state === "mastered" ? 3 : 1.5}px ${style.glow})` }}
              />
            </motion.g>
          );
        })}
      </svg>

      {/* Footer stats */}
      <div className="absolute bottom-0 left-0 right-0 px-3 py-1.5 bg-gradient-to-t from-slate-950/80 to-transparent z-10">
        <p className="text-[10px] text-white/60 font-body">
          {masteredCount}/{total} étoiles brillantes ✨
        </p>
      </div>
    </div>
  );
}