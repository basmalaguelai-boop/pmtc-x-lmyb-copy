import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// ── Assets personnalisés PMTC ──
const SEGMENTS = [
  { id: "maths", label: "Maths", icon: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/517970fc9_1.png", angle: 270 },
  { id: "physique", label: "Physique-Chimie", icon: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/51c418d0d_3.png", angle: 330 },
  { id: "svt", label: "SVT", icon: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/ebf1bcb3a_2.png", angle: 30 },
  { id: "hg", label: "Histoire-Géo", icon: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/2f209315c_Designsanstitre1.png", angle: 90 },
  { id: "francais", label: "Français", icon: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/7bfd05a67_4.png", angle: 150 },
  { id: "langues", label: "Langues", icon: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/0e8011cff_5.png", angle: 210 },
];

// Tailles responsives : grande roue sur desktop, adaptée sur mobile
function computeDims() {
  const w = typeof window !== "undefined" ? window.innerWidth : 1280;
  if (w < 400) return { wheel: 280, radius: 98, nacelle: 56, nacelleH: 74, halo: 360 };
  if (w < 640) return { wheel: 320, radius: 112, nacelle: 62, nacelleH: 82, halo: 420 };
  if (w < 1024) return { wheel: 380, radius: 135, nacelle: 72, nacelleH: 94, halo: 500 };
  return { wheel: 440, radius: 158, nacelle: 80, nacelleH: 104, halo: 580 };
}

export default function FerrisWheel({ onSelect }) {
  const [hovered, setHovered] = useState(null);
  const [paused, setPaused] = useState(false);
  const [dims, setDims] = useState(() => computeDims());

  useEffect(() => {
    const onResize = () => setDims(computeDims());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  function handleHover(id, isEntering) {
    setHovered(isEntering ? id : null);
    setPaused(isEntering);
  }

  return (
    <div className="flex flex-col items-center w-full px-4 py-6 bg-background gap-4">
      {/* ── Titre ── */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="text-center z-10">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">🎡 La Grande Roue</h1>
        <p className="text-xs sm:text-sm text-muted-foreground font-body mt-1">Clique sur une nacelle pour choisir ta matière</p>
      </motion.div>

      {/* ── CADRE DE LA ROUE — visuel pur, aucun bouton/filtre superposé ── */}
      <div
        className="relative flex items-center justify-center"
        data-tour="ferriswheel"
        style={{ width: dims.wheel, height: dims.wheel + dims.wheel * 0.14 }}
      >
        {/* Halo pastel d'ambiance */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="rounded-full bg-primary/5 dark:bg-primary/10 blur-3xl" style={{ width: dims.halo, height: dims.halo }} />
        </div>

        {/* Supports fixes (ne tournent pas) — dessinés du moyeu vers la base */}
        <svg
          viewBox="0 0 100 114"
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.06))", zIndex: 1 }}
        >
          <path d="M 50 50 L 34 106" stroke="#6B6B6B" strokeWidth="2" strokeLinecap="round" />
          <path d="M 50 50 L 66 106" stroke="#6B6B6B" strokeWidth="2" strokeLinecap="round" />
          <path d="M 50 50 L 42 106" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
          <path d="M 50 50 L 58 106" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
          <rect x="32" y="104" width="36" height="4" rx="2" fill="#6B6B6B" />
          <rect x="30" y="102" width="40" height="2" rx="1" fill="#475569" />
        </svg>

        {/* Roue en rotation : jante + rayons + moyeu + nacelles */}
        <div
          className={paused ? "ferris-wheel paused" : "ferris-wheel"}
          style={{ width: dims.wheel, height: dims.wheel, position: "relative", zIndex: 2 }}
        >
          {/* SVG structure métallique : jante, rayons, moyeu */}
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none" style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.06))" }}>
            <circle cx="50" cy="50" r="40" fill="none" stroke="#A685E2" strokeWidth="1.2" opacity="0.7" />
            <circle cx="50" cy="50" r="40" fill="none" stroke="#E9D5FF" strokeWidth="2.5" strokeDasharray="1.5,2.5" opacity="0.8" />
            {SEGMENTS.map((sub, i) => {
              const rad = (sub.angle * Math.PI) / 180;
              const x2 = 50 + 40 * Math.cos(rad);
              const y2 = 50 + 40 * Math.sin(rad);
              return <line key={i} x1="50" y1="50" x2={x2} y2={y2} stroke="#A685E2" strokeWidth="0.9" opacity="0.55" strokeLinecap="round" />;
            })}
            <circle cx="50" cy="50" r="5" fill="#FFE169" stroke="#2A1F45" strokeWidth="0.8" />
            <circle cx="50" cy="50" r="2.2" fill="#2A1F45" />
            {[0, 60, 120, 180, 240, 300].map((a) => {
              const rad = a * Math.PI / 180;
              return <circle key={a} cx={50 + 4 * Math.cos(rad)} cy={50 + 4 * Math.sin(rad)} r="0.5" fill="#2A1F45" opacity="0.6" />;
            })}
          </svg>

          {/* 6 NACELLES — orbitent avec la roue, contre-rotation pour rester droites */}
          {SEGMENTS.map((sub) => {
            const rad = (sub.angle * Math.PI) / 180;
            const x = Math.round(dims.radius * Math.cos(rad));
            const y = Math.round(dims.radius * Math.sin(rad));
            const isHovered = hovered === sub.id;
            const fontSize = dims.nacelle < 60 ? 7 : dims.nacelle < 72 ? 8 : 9;

            return (
              <div
                key={sub.id}
                style={{
                  position: "absolute",
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                {/* Contre-rotation : annule la rotation parent pour garder le contenu lisible */}
                <div className={paused ? "ferris-nacelle-inner paused" : "ferris-nacelle-inner"}>
                  <motion.button
                    type="button"
                    onClick={() => onSelect(sub.id)}
                    onMouseEnter={() => handleHover(sub.id, true)}
                    onMouseLeave={() => handleHover(sub.id, false)}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 14 }}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    className="cursor-pointer"
                    aria-label={`Choisir ${sub.label}`}
                  >
                    {/* Carte Nacelle — icône + étiquette À L'INTÉRIEUR */}
                    <div
                      className="bg-white rounded-2xl flex flex-col items-center justify-center overflow-hidden transition-all"
                      style={{
                        width: dims.nacelle,
                        height: dims.nacelleH,
                        border: isHovered ? "2px solid #A685E2" : "1px solid #E9D5FF",
                        boxShadow: isHovered
                          ? "0 8px 20px rgba(166,133,226,0.4), 0 0 0 4px rgba(233,213,255,0.4)"
                          : "0 4px 12px rgba(0,0,0,0.1)",
                      }}
                    >
                      <div className="flex-1 flex items-center justify-center w-full" style={{ minHeight: 0 }}>
                        <img
                          src={sub.icon}
                          alt={sub.label}
                          className="object-contain pointer-events-none"
                          style={{ width: dims.nacelle * 0.75, height: dims.nacelle * 0.75 }}
                          draggable={false}
                        />
                      </div>
                      <div className="w-full px-1 pb-1 flex items-center justify-center" style={{ height: dims.nacelleH * 0.3 }}>
                        <span
                          className="font-bold text-[#2A1F45] text-center leading-tight break-words"
                          style={{ fontSize, maxHeight: dims.nacelleH * 0.28, overflow: "hidden" }}
                        >
                          {sub.label}
                        </span>
                      </div>
                    </div>
                  </motion.button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── BARRE DE SÉLECTION DES MATIÈRES — nettement sous la roue, aucun chevauchement ── */}
      <div className="w-full max-w-2xl mt-6 pt-5 border-t border-purple-100/50">
        <p className="text-xs text-muted-foreground text-center mb-3 font-body">Ou choisis directement ta matière :</p>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 sm:flex-wrap sm:justify-center">
          {SEGMENTS.map((seg) => (
            <button
              key={seg.id}
              onClick={() => onSelect(seg.id)}
              onMouseEnter={() => handleHover(seg.id, true)}
              onMouseLeave={() => handleHover(seg.id, false)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-bold border transition hover:scale-105 bg-white border-[#E9D5FF] text-[#2A1F45] shadow-sm whitespace-nowrap shrink-0 ${
                hovered === seg.id ? "ring-2 ring-[#A685E2]" : ""
              }`}
            >
              <img src={seg.icon} alt="" className="w-7 h-7 object-contain shrink-0" draggable={false} />
              {seg.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}