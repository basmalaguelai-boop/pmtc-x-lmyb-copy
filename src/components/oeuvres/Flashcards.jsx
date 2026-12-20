import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

export default function Flashcards({ cards = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (!cards.length) return null;

  const card = cards[currentIndex];
  const total = cards.length;

  function handleNext() {
    setFlipped(false);
    setTimeout(() => setCurrentIndex((i) => Math.min(i + 1, total - 1)), 150);
  }

  function handlePrev() {
    setFlipped(false);
    setTimeout(() => setCurrentIndex((i) => Math.max(i - 1, 0)), 150);
  }

  function handleRestart() {
    setFlipped(false);
    setCurrentIndex(0);
  }

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Progress */}
      <div className="flex items-center gap-3 w-full max-w-md">
        <span className="text-xs font-bold text-slate-500">
          Carte {currentIndex + 1}/{total}
        </span>
        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-500 to-amber-400"
            animate={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          />
        </div>
      </div>

      {/* Card */}
      <div className="w-full max-w-md" style={{ perspective: "1000px" }}>
        <motion.div
          onClick={() => setFlipped(!flipped)}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 200, damping: 20 }}
          className="relative w-full h-56 cursor-pointer"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-6 text-center border-2"
            style={{
              backfaceVisibility: "hidden",
              background: "linear-gradient(135deg, #EDE9FE, #FEF3C7)",
              borderColor: "#7C3AED",
            }}
          >
            <span className="text-xs font-bold text-violet-500 mb-2 uppercase tracking-wide">Question</span>
            <p className="text-base font-body font-semibold text-slate-800">{card.front}</p>
            <span className="absolute bottom-3 text-[10px] text-slate-400">👆 Clique pour retourner</span>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-6 text-center border-2"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              background: "linear-gradient(135deg, #FEF3C7, #FDE68A)",
              borderColor: "#F59E0B",
            }}
          >
            <span className="text-xs font-bold text-amber-600 mb-2 uppercase tracking-wide">Réponse</span>
            <p className="text-sm font-body text-slate-800 leading-relaxed">{card.back}</p>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="p-3 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 transition disabled:opacity-30"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => setFlipped(!flipped)}
          className="px-4 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-amber-400 text-white font-bold text-xs shadow-lg hover:scale-105 transition"
        >
          ↻ Retourner
        </button>
        <button
          onClick={handleNext}
          disabled={currentIndex === total - 1}
          className="p-3 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-700 transition disabled:opacity-30"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {currentIndex === total - 1 && (
        <button
          onClick={handleRestart}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Recommencer
        </button>
      )}
    </div>
  );
}