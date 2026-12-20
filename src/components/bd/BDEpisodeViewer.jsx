// BDEpisodeViewer — Story/slider mode: one case at a time, swipe/click to navigate.
// New cases trigger Brawl Stars unlock animation directly on the slide.
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, Lock, Sparkles } from "lucide-react";
import BDUnlockAnimation from "./BDUnlockAnimation";

export default function BDEpisodeViewer({ episode, unlockedCount, globalOffset = 0, globalViewed = 0, onBack, onComplete }) {
  const total = episode.cases?.length || 0;
  const allUnlocked = unlockedCount >= total && total > 0;
  const localViewedUpTo = Math.max(0, globalViewed - globalOffset);

  const [current, setCurrent] = useState(() => (localViewedUpTo < unlockedCount ? localViewedUpTo : 0));
  const [showUnlock, setShowUnlock] = useState(false);
  const [animatedCases, setAnimatedCases] = useState(() => new Set());
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  // Trigger unlock animation when landing on a new case
  useEffect(() => {
    if (current < unlockedCount && current >= localViewedUpTo && !animatedCases.has(current)) {
      setShowUnlock(true);
      setAnimatedCases((prev) => new Set(prev).add(current));
    }
  }, [current]);

  function markViewed(localIdx) {
    const globalIdx = globalOffset + localIdx + 1;
    const prev = parseInt(localStorage.getItem("bd_viewed_unlocked") || "0") || 0;
    if (globalIdx > prev) {
      localStorage.setItem("bd_viewed_unlocked", String(globalIdx));
      window.dispatchEvent(new Event("bd-viewed-updated"));
    }
  }

  function handleUnlockContinue() {
    setShowUnlock(false);
    markViewed(current);
  }

  function goNext() {
    if (current < unlockedCount - 1) setCurrent((c) => c + 1);
  }

  function goPrev() {
    if (current > 0) setCurrent((c) => c - 1);
  }

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      if (dx < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  }

  // No unlocked cases
  if (unlockedCount === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6">
        <button onClick={onBack} className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition">
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <Lock className="w-16 h-16 text-white/30 mb-4" />
        <p className="text-white/60 text-sm text-center font-bold">Aucune case débloquée</p>
        <p className="text-white/40 text-xs mt-2 text-center">Gagne 50 points pour débloquer la première case !</p>
      </div>
    );
  }

  const caseData = episode.cases?.[current];
  const isLastUnlocked = current === unlockedCount - 1;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col select-none">
      {/* Top: progress bars + header */}
      <div className="absolute top-0 left-0 right-0 z-30 px-3 pt-3 bg-gradient-to-b from-black/60 to-transparent pb-4">
        <div className="flex gap-1 mb-3">
          {Array.from({ length: total }).map((_, i) => (
            <div key={i} className="flex-1 h-1.5 rounded-full bg-white/20 overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: i <= current ? "100%" : "0%" }}
                transition={{ duration: 0.3 }}
                className={`h-full rounded-full ${i >= unlockedCount ? "bg-white/40" : "bg-white"}`}
              />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition flex-shrink-0">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-bold text-sm truncate">{episode.title}</h2>
            <p className="text-white/50 text-[10px]">
              Case {current + 1} sur {unlockedCount} débloquée{unlockedCount > 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Slide content */}
      <div
        className="flex-1 flex flex-col items-center justify-center px-4 relative"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-md flex flex-col items-center"
          >
            {caseData && (
              <>
                <div className="relative w-full">
                  <img
                    src={caseData.image_url}
                    alt={`Case ${current + 1}`}
                    className="w-full aspect-square object-cover rounded-2xl shadow-2xl"
                  />
                  <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-amber-400 text-slate-900 text-[10px] font-bold shadow-lg">
                    Case {current + 1}
                  </div>
                  {/* Click zones — left = prev, right = next */}
                  {current > 0 && (
                    <button onClick={goPrev} className="absolute left-0 top-0 bottom-0 w-1/3 z-10" aria-label="Case précédente" />
                  )}
                  {current < unlockedCount - 1 && (
                    <button onClick={goNext} className="absolute right-0 top-0 bottom-0 w-2/3 z-10" aria-label="Case suivante" />
                  )}
                </div>
                <p className="text-white text-sm leading-relaxed text-center mt-4 px-2">{caseData.caption}</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation arrows */}
        {current > 0 && (
          <button
            onClick={goPrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition"
            aria-label="Case précédente"
          >
            <ChevronLeft className="w-7 h-7 text-white" />
          </button>
        )}
        {current < unlockedCount - 1 && (
          <button
            onClick={goNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition"
            aria-label="Case suivante"
          >
            <ChevronRight className="w-7 h-7 text-white" />
          </button>
        )}
      </div>

      {/* Bottom: reveal button or hint */}
      <div className="p-4 z-20 min-h-[60px] flex items-center justify-center">
        {allUnlocked && isLastUnlocked ? (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onComplete(episode)}
            className="w-full max-w-md flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-purple-500 text-white font-bold text-sm shadow-xl"
          >
            <Sparkles className="w-5 h-5" /> Révéler la planche complète !
          </motion.button>
        ) : isLastUnlocked && !allUnlocked ? (
          <p className="text-white/50 text-xs text-center">
            🎁 Gagne plus de points pour débloquer la case {current + 2} !
          </p>
        ) : (
          <p className="text-white/30 text-xs text-center">← Swipe pour continuer →</p>
        )}
      </div>

      {/* Unlock animation overlay — Brawl Stars style on new cases */}
      <AnimatePresence>
        {showUnlock && caseData && (
          <BDUnlockAnimation
            caseData={caseData}
            caseIndex={current}
            episode={episode}
            queueLength={1}
            onContinue={handleUnlockContinue}
          />
        )}
      </AnimatePresence>
    </div>
  );
}