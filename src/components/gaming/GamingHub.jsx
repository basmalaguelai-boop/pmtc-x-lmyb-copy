// Hub immersif "Le Parc du Cerveau" — univers d'attraction plein viewport.
// Aucune grille/tableau : 3 édifices 3D illustrés posés dans un décor pastel.

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { FerrisWheel, ScienceDome, TimeMachine } from "@/components/gaming/ParkEdifices";

const EDIFICES = [
  { id: "maths", name: "Grand Huit des Formules", sub: "Mathématiques", Comp: FerrisWheel, accent: "#8B5CF6" },
  { id: "spc", name: "Dôme Scientifique", sub: "SPC & SVT", Comp: ScienceDome, accent: "#06B6D4" },
  { id: "histgeo", name: "Machine à Remonter le Temps", sub: "Histoire-Géo", Comp: TimeMachine, accent: "#F59E0B" },
];

// Hub — ambiance feutrée chaleureuse (slate chaud / dark grey), reposant pour les yeux.
function ParkScene() {
  return (
    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="parkSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A2533" />
          <stop offset="0.5" stopColor="#241F2C" />
          <stop offset="1" stopColor="#1E1A26" />
        </linearGradient>
        <radialGradient id="parkGlow" cx="50%" cy="35%"><stop offset="0" stopColor="#3F3744" stopOpacity="0.85" /><stop offset="1" stopColor="#3F3744" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1000" height="600" fill="hsl(var(--background))" />
      <circle cx="500" cy="200" r="320" fill="url(#parkGlow)" />
      <path d="M0 470 Q 250 400 500 450 T 1000 430 L 1000 600 L 0 600 Z" fill="#332E3D" />
      <path d="M0 510 Q 300 450 600 490 T 1000 480 L 1000 600 L 0 600 Z" fill="#3A3445" opacity="0.8" />
      <path d="M0 560 C 200 490, 400 525, 500 505 S 800 470, 1000 505" fill="none" stroke="#4A4356" strokeWidth="18" strokeLinecap="round" />
      {["π", "⚛", "⏳", "√", "⚡", "∠"].map((g, i) => (
        <text key={i} x={120 + i * 150} y={180 + (i % 2) * 40} fontSize="22" fill="#FFFFFF" opacity="0.05" textAnchor="middle">{g}</text>
      ))}
    </svg>
  );
}

export default function GamingHub({ onSelect }) {
  const [showSub, setShowSub] = useState(false);

  function pick(id) {
    if (id === "histgeo") { setShowSub(true); return; }
    onSelect(id);
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-background">
      <ParkScene />

      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="absolute top-4 left-0 right-0 z-20 text-center px-4 pointer-events-none">
        <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-white drop-shadow">Le Parc du Cerveau</h1>
        <p className="text-xs sm:text-sm text-white/60 font-body mt-0.5">Choisis ton pavillon d'attraction ✨</p>
      </motion.div>

      {/* Édifices 3D — posés sur les collines, pas de cartes plates */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-row items-end justify-center gap-1 sm:gap-5 md:gap-10 px-2 pb-2 sm:pb-5">
        {EDIFICES.map((e, i) => (
          <motion.button
            key={e.id}
            initial={{ opacity: 0, y: 70 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12, type: "spring", stiffness: 150, damping: 14 }}
            whileHover={{ scale: 1.05, y: -10, filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.18))" }}
            whileTap={{ scale: 0.96 }}
            onClick={() => pick(e.id)}
            className="relative flex flex-col items-center"
            style={{ width: "31%", maxWidth: 240 }}
          >
            <div className="w-full" style={{ aspectRatio: "240 / 320" }}>
              <e.Comp />
            </div>
            <div className="mt-1 sm:mt-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl bg-white/70 backdrop-blur border border-white shadow-md text-center max-w-[90%]">
              <p className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wide" style={{ color: e.accent }}>{e.sub}</p>
              <p className="text-[9px] sm:text-sm font-heading font-bold text-slate-800 leading-tight">{e.name}</p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Sous-choix Histoire / Géo */}
      <AnimatePresence>
        {showSub && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-30 flex items-center justify-center bg-background/40 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-card rounded-3xl border-2 border-border shadow-2xl p-6 max-w-md w-full">
              <h3 className="font-heading font-bold text-lg text-foreground mb-1">Machine à Remonter le Temps</h3>
              <p className="text-xs text-muted-foreground font-body mb-4">Choisis ton époque ou ta carte :</p>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => onSelect("history")} className="rounded-2xl p-4 bg-gradient-to-br from-amber-100 to-orange-100 border-2 border-amber-200 hover:scale-105 transition text-left">
                  <span className="text-3xl block mb-1">📜</span>
                  <p className="font-heading font-bold text-sm text-foreground">Histoire</p>
                  <p className="text-[10px] text-muted-foreground">Frises chronologiques</p>
                </button>
                <button onClick={() => onSelect("geo")} className="rounded-2xl p-4 bg-gradient-to-br from-teal-100 to-emerald-100 border-2 border-teal-200 hover:scale-105 transition text-left">
                  <span className="text-3xl block mb-1">🗺️</span>
                  <p className="font-heading font-bold text-sm text-foreground">Géographie</p>
                  <p className="text-[10px] text-muted-foreground">Cartes & synthèses</p>
                </button>
              </div>
              <button onClick={() => setShowSub(false)} className="mt-4 flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold bg-muted text-foreground border-2 border-border hover:scale-105 transition">
                <ArrowLeft className="w-4 h-4" /> Retour
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}