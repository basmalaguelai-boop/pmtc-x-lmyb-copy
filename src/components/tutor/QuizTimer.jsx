// QuizTimer — floating countdown widget (Focus-timer style) that appears in the
// corner when the AI tutor asks a comprehension question or fill-in-the-blank.
// Duration scales with difficulty (30s → 2min). When it reaches 0, onExpire fires
// (the tutor assumes the student didn't understand). Student can dismiss it early.

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { X, AlertCircle } from "lucide-react";

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function QuizTimer({ duration, onExpire, onCancel }) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const intervalRef = useRef(null);
  const expiredRef = useRef(false);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current);
          if (!expiredRef.current) {
            expiredRef.current = true;
            onExpire?.();
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pct = Math.round(((duration - timeLeft) / duration) * 100);
  const urgent = timeLeft <= 10;
  const accent = urgent ? "#EF4444" : "#A855F7";

  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.7, opacity: 0 }}
      drag
      dragMomentum={false}
      className="fixed bottom-[264px] right-6 z-[200] flex items-center gap-2.5 pl-3 pr-1.5 py-2 rounded-2xl shadow-2xl bg-card border-2 touch-none"
      style={{ borderColor: urgent ? "#FCA5A5" : "#DDD6FE" }}
    >
      {/* Progress ring */}
      <div className="relative w-9 h-9 flex-shrink-0">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
          <circle
            cx="18" cy="18" r="15" fill="none" stroke={accent} strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 15}
            strokeDashoffset={2 * Math.PI * 15 - (pct / 100) * 2 * Math.PI * 15}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {urgent ? (
            <AlertCircle className="w-4 h-4" style={{ color: accent }} />
          ) : (
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: accent }} />
          )}
        </div>
      </div>

      <div className="flex flex-col">
        <span className="text-[10px] font-body text-muted-foreground leading-none">
          {urgent ? "Plus que ça !" : "À toi de jouer !"}
        </span>
        <span
          className={`font-heading font-bold text-sm tabular-nums leading-tight ${urgent ? "text-red-500" : "text-foreground"}`}
        >
          {formatTime(timeLeft)}
        </span>
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); onCancel?.(); }}
        className="w-6 h-6 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted transition flex-shrink-0"
        title="Annuler le chrono"
      >
        <X className="w-3 h-3" />
      </button>
    </motion.div>
  );
}