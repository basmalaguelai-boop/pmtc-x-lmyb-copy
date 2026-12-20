import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, RotateCcw, RefreshCw } from "lucide-react";

export default function FlashcardsViewer({ cards, title, onClose, onRegenerate, generating }) {
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(new Set());
  const [finished, setFinished] = useState(false);

  function next() {
    setFlipped(false);
    if (current + 1 >= cards.length) { setFinished(true); return; }
    setTimeout(() => setCurrent(c => c + 1), 150);
  }

  function prev() {
    if (current === 0) return;
    setFlipped(false);
    setTimeout(() => setCurrent(c => c - 1), 150);
  }

  function markKnown() {
    setKnown(prev => new Set([...prev, cards[current]?.front]));
    next();
  }

  function restart() {
    setCurrent(0);
    setFlipped(false);
    setFinished(false);
  }

  const card = cards[current];
  const progress = ((current + 1) / cards.length) * 100;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b bg-gradient-to-r from-violet-50 to-purple-50">
          <div>
            <h3 className="font-bold text-violet-800 text-sm flex items-center gap-2">
              🃏 Flashcards — {title}
            </h3>
            <p className="text-xs text-gray-400">{known.size}/{cards.length} maîtrisées</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onRegenerate} disabled={generating}
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-violet-100 hover:bg-violet-200 text-xs font-semibold text-violet-700 transition">
              <RefreshCw className={`w-3 h-3 ${generating ? "animate-spin" : ""}`} />
              Regénérer
            </button>
            <button onClick={onClose} className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-gray-100">
          <motion.div
            className="h-full bg-gradient-to-r from-violet-400 to-purple-500 rounded-full"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Card area */}
        <div className="p-6 flex flex-col items-center gap-5">
          {finished ? (
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center py-6">
              <div className="text-5xl mb-3">🎉</div>
              <h3 className="font-bold text-xl text-violet-800 mb-1">Session terminée !</h3>
              <p className="text-sm text-gray-500 mb-4">{known.size} carte{known.size > 1 ? "s" : ""} maîtrisée{known.size > 1 ? "s" : ""} sur {cards.length}</p>
              <button onClick={restart} className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded-2xl bg-violet-500 text-white font-bold text-sm hover:bg-violet-600 transition">
                <RotateCcw className="w-4 h-4" /> Recommencer
              </button>
            </motion.div>
          ) : (
            <>
              <p className="text-xs text-gray-400 font-medium">
                Carte {current + 1} / {cards.length}
                {card?.category && <span className="ml-2 px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 font-bold">{card.category}</span>}
              </p>

              {/* Flip card */}
              <div
                className="w-full cursor-pointer"
                style={{ perspective: 1000, height: 200 }}
                onClick={() => setFlipped(f => !f)}
              >
                <motion.div
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={{ duration: 0.4, type: "spring", damping: 20 }}
                  style={{ transformStyle: "preserve-3d", position: "relative", width: "100%", height: "100%" }}
                >
                  {/* Front */}
                  <div
                    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                    className="absolute inset-0 rounded-2xl border-2 border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 flex flex-col items-center justify-center p-5 shadow-md"
                  >
                    <div className="text-xs font-bold text-violet-400 uppercase tracking-wide mb-3">❓ Question</div>
                    <p className="text-base font-semibold text-gray-800 text-center leading-snug">{card?.front}</p>
                    <p className="text-xs text-gray-400 mt-4">Clique pour révéler la réponse</p>
                  </div>

                  {/* Back */}
                  <div
                    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                    className="absolute inset-0 rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 flex flex-col items-center justify-center p-5 shadow-md"
                  >
                    <div className="text-xs font-bold text-emerald-400 uppercase tracking-wide mb-3">✅ Réponse</div>
                    <p className="text-base font-semibold text-gray-800 text-center leading-snug">{card?.back}</p>
                  </div>
                </motion.div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 w-full">
                <button onClick={prev} disabled={current === 0}
                  className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center disabled:opacity-30 transition">
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                <button
                  onClick={next}
                  className="flex-1 py-2.5 rounded-2xl bg-gray-100 hover:bg-gray-200 text-sm font-bold text-gray-700 transition"
                >
                  À revoir 🔄
                </button>
                <button
                  onClick={markKnown}
                  className="flex-1 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold shadow-md transition"
                >
                  Maîtrisé ✅
                </button>
                <button onClick={next}
                  className="w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition">
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}