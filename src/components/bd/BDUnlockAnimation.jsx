// BDUnlockAnimation — Brawl Stars-style gift box opening with confetti and light rays.
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { playReward } from "@/lib/soundUtils";

export default function BDUnlockAnimation({ caseData, caseIndex, episode, queueLength = 1, onContinue }) {
  const [phase, setPhase] = useState(0); // 0=appear, 1=shake, 2=open, 3=revealed

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400);
    const t2 = setTimeout(() => {
      setPhase(2);
      playReward();
      confetti({ particleCount: 120, spread: 80, startVelocity: 45, origin: { y: 0.5 }, colors: ["#fbbf24", "#f59e0b", "#ef4444", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"] });
      setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 55, origin: { x: 0, y: 0.6 }, colors: ["#fbbf24", "#f59e0b", "#ec4899"] }), 200);
      setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 55, origin: { x: 1, y: 0.6 }, colors: ["#3b82f6", "#8b5cf6", "#10b981"] }), 400);
    }, 1400);
    const t3 = setTimeout(() => setPhase(3), 1700);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4">
      {/* Light rays */}
      {phase >= 2 && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 4, opacity: [0, 0.9, 0.2] }}
          transition={{ duration: 1 }}
          className="absolute w-96 h-96 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(251,191,36,0.5) 0%, rgba(251,191,36,0.1) 40%, transparent 70%)" }}
        />
      )}

      {/* Rotating rays */}
      {phase >= 2 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4, rotate: 360 }}
          transition={{ opacity: { duration: 0.3 }, rotate: { duration: 8, repeat: Infinity, ease: "linear" } }}
          className="absolute w-[600px] h-[600px] pointer-events-none"
          style={{
            background: "conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.3) 10deg, transparent 20deg, transparent 30deg, rgba(251,191,36,0.3) 40deg, transparent 50deg, transparent 60deg, rgba(251,191,36,0.3) 70deg, transparent 80deg, transparent 90deg, rgba(251,191,36,0.3) 100deg, transparent 110deg, transparent 120deg, rgba(251,191,36,0.3) 130deg, transparent 140deg, transparent 150deg, rgba(251,191,36,0.3) 160deg, transparent 170deg, transparent 180deg, rgba(251,191,36,0.3) 190deg, transparent 200deg, transparent 210deg, rgba(251,191,36,0.3) 220deg, transparent 230deg, transparent 240deg, rgba(251,191,36,0.3) 250deg, transparent 260deg, transparent 270deg, rgba(251,191,36,0.3) 280deg, transparent 290deg, transparent 300deg, rgba(251,191,36,0.3) 310deg, transparent 320deg, transparent 330deg, rgba(251,191,36,0.3) 340deg, transparent 350deg)",
          }}
        />
      )}

      <AnimatePresence mode="wait">
        {phase < 2 ? (
          <motion.div key="box" exit={{ scale: 2, opacity: 0 }} transition={{ duration: 0.2 }} className="relative z-10">
            {/* Gift box */}
            <motion.div
              initial={{ scale: 0, y: 50 }}
              animate={{
                scale: 1,
                y: 0,
                x: phase >= 1 ? [0, -12, 12, -10, 10, -8, 8, 0] : 0,
                rotate: phase >= 1 ? [0, -3, 3, -2, 2, 0] : 0,
              }}
              transition={{
                scale: { type: "spring", stiffness: 200, damping: 12 },
                x: { duration: 1, repeat: phase >= 1 ? Infinity : 0, repeatDelay: 0.1 },
                rotate: { duration: 1, repeat: phase >= 1 ? Infinity : 0, repeatDelay: 0.1 },
              }}
              className="relative"
            >
              {/* Box body */}
              <div className="w-36 h-36 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-orange-600 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent" />
                {/* Ribbon vertical */}
                <div className="absolute left-1/2 top-0 bottom-0 w-6 -translate-x-1/2 bg-gradient-to-b from-rose-500 to-rose-600" />
                {/* Ribbon horizontal */}
                <div className="absolute top-1/2 left-0 right-0 h-6 -translate-y-1/2 bg-gradient-to-r from-rose-500 to-rose-600" />
              </div>
              {/* Lid */}
              <motion.div
                animate={phase >= 2 ? { y: -200, rotate: -30, opacity: 0 } : { y: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute -top-2 left-1/2 -translate-x-1/2 w-40 h-8 rounded-t-xl bg-gradient-to-br from-amber-300 to-orange-500 shadow-lg z-20"
              >
                <div className="absolute left-1/2 top-0 bottom-0 w-6 -translate-x-1/2 bg-rose-500" />
                {/* Bow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-rose-500 shadow-lg border-2 border-rose-300" />
              </motion.div>
            </motion.div>
            {/* Glow under box */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-40 h-6 rounded-full bg-amber-400/30 blur-xl" />
          </motion.div>
        ) : (
          <motion.div
            key="reveal"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="relative z-10 max-w-md w-full"
          >
            <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-amber-400/60">
              <div className="relative">
                <img src={caseData.image_url} alt={`Case ${caseIndex + 1}`} className="w-full aspect-square object-cover" />
                <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-amber-400 text-slate-900 text-xs font-bold shadow-lg">
                  Case {caseIndex + 1}
                </div>
              </div>
              <div className="p-4 bg-slate-900">
                <p className="text-xs font-bold text-amber-400 mb-1.5">{episode.title}</p>
                <p className="text-sm text-white leading-relaxed">{caseData.caption}</p>
              </div>
            </div>
            {phase >= 3 && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                onClick={onContinue}
                className="mt-5 w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-sm shadow-lg hover:scale-105 transition"
              >
                {queueLength > 1 ? "Suivant" : "Continuer"}
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}