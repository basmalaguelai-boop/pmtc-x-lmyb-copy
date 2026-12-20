import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, RefreshCw, Trophy, Heart } from "lucide-react";
import { useCoins } from "@/lib/CoinsContext";

// Organ drop zones — positions in % on the body SVG
const ORGANS = [
  { id: "brain", label: "Cerveau", emoji: "🧠", color: "#F472B6", correct: { x: 50, y: 12 } },
  { id: "heart", label: "Cœur", emoji: "❤️", color: "#EF4444", correct: { x: 42, y: 35 } },
  { id: "lungs", label: "Poumons", emoji: "🫁", color: "#60A5FA", correct: { x: 58, y: 35 } },
  { id: "stomach", label: "Estomac", emoji: "🫃", color: "#FBBF24", correct: { x: 45, y: 50 } },
  { id: "liver", label: "Foie", emoji: "🟫", color: "#A78BFA", correct: { x: 55, y: 50 } },
  { id: "kidneys", label: "Reins", emoji: "🫘", color: "#34D399", correct: { x: 50, y: 58 } },
];

const TOLERANCE = 12;

export default function BodyPuzzleGame({ onBack }) {
  const { awardCoins } = useCoins();
  const [placed, setPlaced] = useState({});
  const [dragging, setDragging] = useState(null);
  const [showResult, setShowResult] = useState(false);

  const unplaced = ORGANS.filter(o => !placed[o.id]);
  const allPlaced = ORGANS.every(o => placed[o.id]);

  function handleDrop(e) {
    if (!dragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const organ = ORGANS.find(o => o.id === dragging);
    if (!organ) return;

    const dist = Math.sqrt((x - organ.correct.x) ** 2 + (y - organ.correct.y) ** 2);
    if (dist <= TOLERANCE) {
      setPlaced(prev => ({ ...prev, [dragging]: organ.correct }));
    }
    setDragging(null);
  }

  function handleDragMove(e) {
    if (!dragging) return;
    // Visual feedback via pointer events handled by CSS
  }

  function reset() {
    setPlaced({});
    setShowResult(false);
  }

  function validate() {
    setShowResult(true);
    const correctCount = Object.keys(placed).length;
    const coins = correctCount >= 6 ? 40 : correctCount >= 4 ? 25 : correctCount >= 2 ? 15 : 5;
    awardCoins(coins, `Puzzle du Corps: ${correctCount}/${ORGANS.length}`);
  }

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="text-xs px-3 py-1.5 rounded-xl bg-muted text-foreground font-bold hover:bg-muted/70 transition"><ArrowLeft className="w-3.5 h-3.5 inline mr-1" /> Retour</button>
        <span className="text-xs font-bold text-muted-foreground">{Object.keys(placed).length}/{ORGANS.length} organes placés</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Body SVG */}
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onClick={handleDrop}
          className="relative rounded-3xl border-2 border-border bg-gradient-to-b from-teal-50 to-emerald-50 overflow-hidden shadow-lg"
          style={{ minHeight: 400 }}
        >
          {/* Body silhouette */}
          <svg viewBox="0 0 100 100" className="w-full h-full absolute inset-0" preserveAspectRatio="xMidYMid meet">
            {/* Head */}
            <circle cx="50" cy="12" r="8" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="0.5" />
            {/* Neck */}
            <rect x="47" y="18" width="6" height="5" fill="#FEE2E2" />
            {/* Torso */}
            <path d="M35 23 Q50 20 65 23 L68 55 Q68 65 65 70 L35 70 Q32 65 32 55 Z" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="0.5" />
            {/* Arms */}
            <path d="M35 25 L25 45 L22 62" fill="none" stroke="#FCA5A5" strokeWidth="5" strokeLinecap="round" />
            <path d="M65 25 L75 45 L78 62" fill="none" stroke="#FCA5A5" strokeWidth="5" strokeLinecap="round" />
            {/* Legs */}
            <path d="M42 70 L40 95" fill="none" stroke="#FCA5A5" strokeWidth="6" strokeLinecap="round" />
            <path d="M58 70 L60 95" fill="none" stroke="#FCA5A5" strokeWidth="6" strokeLinecap="round" />

            {/* Drop zone hints */}
            {unplaced.map(o => (
              <g key={o.id}>
                <circle cx={o.correct.x} cy={o.correct.y} r="6" fill={o.color} opacity="0.15" stroke={o.color} strokeWidth="0.5" strokeDasharray="2,1" opacity="0.4" />
                <text x={o.correct.x} y={o.correct.y + 1} textAnchor="middle" fontSize="4" fill={o.color} opacity="0.4">?</text>
              </g>
            ))}

            {/* Placed organs */}
            {Object.entries(placed).map(([id, pos]) => {
              const organ = ORGANS.find(o => o.id === id);
              if (!organ) return null;
              return (
                <motion.g key={id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}>
                  <text x={pos.x} y={pos.y + 2} textAnchor="middle" fontSize="7">{organ.emoji}</text>
                </motion.g>
              );
            })}
          </svg>

          {/* Instruction */}
          {dragging && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-lg">
              👆 Clique sur la zone du {ORGANS.find(o => o.id === dragging)?.label}
            </div>
          )}
        </div>

        {/* Organ tray */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Organes à placer :</p>
          <div className="grid grid-cols-2 gap-2">
            {unplaced.length === 0 ? (
              <div className="col-span-2 text-center py-4">
                <Check className="w-8 h-8 mx-auto text-emerald-500 mb-1" />
                <p className="text-sm font-bold text-emerald-600">Tous les organes sont placés ! 🎉</p>
              </div>
            ) : (
              unplaced.map(o => (
                <motion.button
                  key={o.id}
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setDragging(o.id)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition ${dragging === o.id ? "border-primary bg-primary/10 scale-105" : "border-border bg-card hover:border-primary/40"}`}
                >
                  <span className="text-2xl">{o.emoji}</span>
                  <span className="text-[10px] font-bold text-foreground">{o.label}</span>
                </motion.button>
              ))
            )}
          </div>

          {/* Result */}
          <AnimatePresence>
            {showResult ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl p-4 bg-emerald-50 border-2 border-emerald-200 text-center">
                <Trophy className="w-8 h-8 mx-auto mb-1 text-emerald-500" />
                <p className="font-bold text-emerald-700 text-sm">{Object.keys(placed).length}/{ORGANS.length} organes corrects !</p>
                <button onClick={reset} className="mt-2 px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:scale-105 transition"><RefreshCw className="w-3 h-3 inline mr-1" /> Rejouer</button>
              </motion.div>
            ) : (
              <button onClick={validate} disabled={!allPlaced} className="w-full py-3 rounded-2xl text-white text-sm font-bold transition hover:scale-[1.01] disabled:opacity-40 bg-gradient-to-r from-emerald-500 to-teal-600">
                <Check className="w-4 h-4 inline mr-1" /> Valider
              </button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}