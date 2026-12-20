// MicroAnimations — subtle UI micro-animations replacing the brain mascot.
// Confetti, success pulse, failure shake, idle wave ring. No character.

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

// ── Confetti burst (framer-motion particles, no dependency) ──
export function ConfettiBurst({ trigger, count = 18 }) {
  const [pieces, setPieces] = useState([]);
  useEffect(() => {
    if (!trigger) return;
    const colors = ["#F9A8D4", "#FCD34D", "#6EE7B7", "#93C5FD", "#C4B5FD", "#FCA5A5"];
    setPieces(
      Array.from({ length: count }).map((_, i) => ({
        id: `${trigger}-${i}`,
        x: (Math.random() - 0.5) * 320,
        y: -120 - Math.random() * 160,
        rot: Math.random() * 360,
        color: colors[i % colors.length],
        delay: Math.random() * 0.12,
      }))
    );
    const t = setTimeout(() => setPieces([]), 1600);
    return () => clearTimeout(t);
  }, [trigger, count]);
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-50">
      <AnimatePresence>
        {pieces.map((p) => (
          <motion.div
            key={p.id}
            initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
            animate={{ x: p.x, y: p.y, rotate: p.rot, opacity: 0, scale: 0.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.3, delay: p.delay, ease: "easeOut" }}
            className="absolute w-2.5 h-2.5 rounded-sm"
            style={{ background: p.color }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// ── Success pulse — expanding green ring on validation success ──
export function SuccessPulse({ trigger }) {
  return (
    <AnimatePresence>
      {trigger && (
        <motion.div
          initial={{ scale: 0.4, opacity: 0.7 }}
          animate={{ scale: 2.4, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 rounded-3xl ring-4 ring-emerald-400/60"
        />
      )}
    </AnimatePresence>
  );
}

// ── Failure shake — wraps children, shakes on trigger ──
export function FailureShake({ trigger, children }) {
  return (
    <motion.div
      animate={trigger ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.45 }}
      className="relative"
    >
      {children}
      <AnimatePresence>
        {trigger && (
          <motion.div
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="pointer-events-none absolute inset-0 rounded-3xl ring-4 ring-rose-400/50"
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Idle wave ring — subtle pulsing ring for idle stations ──
export function WavePulse({ color = "#F9A8D4" }) {
  return (
    <>
      {[0, 0.6, 1.2].map((delay, i) => (
        <motion.span
          key={i}
          className="absolute inset-0 rounded-[1.4rem]"
          style={{ border: `2px solid ${color}` }}
          initial={{ scale: 1, opacity: 0.5 }}
          animate={{ scale: 1.35, opacity: 0 }}
          transition={{ duration: 2.2, delay, repeat: Infinity, ease: "easeOut" }}
        />
      ))}
    </>
  );
}

// ── Encouragement toast — soft ephemeral message on success/failure ──
const SUCCESS_MSGS = ["Bravo ! 🎉", "Excellent ! ✨", "Parfait ! 💫", "Tu déchires ! 🔥"];
const FAIL_MSGS = ["Presque ! Réessaie 💪", "Pas loin ! Continue 🌱", "Tu vas y arriver ! 🤍"];

export function EncouragementToast({ type, trigger }) {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    if (!trigger) return;
    const pool = type === "success" ? SUCCESS_MSGS : FAIL_MSGS;
    setMsg(pool[Math.floor(Math.random() * pool.length)]);
    const t = setTimeout(() => setMsg(null), 1800);
    return () => clearTimeout(t);
  }, [trigger, type]);
  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 320, damping: 18 }}
          className={`pointer-events-none fixed top-5 left-1/2 -translate-x-1/2 z-[60] px-5 py-2.5 rounded-2xl font-heading font-bold text-sm shadow-xl border-2 ${
            type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-rose-50 text-rose-700 border-rose-200"
          }`}
        >
          {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}