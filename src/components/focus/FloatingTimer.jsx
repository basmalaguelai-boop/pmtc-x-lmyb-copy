// FloatingTimer — compact Picture-in-Picture timer that appears when the user
// navigates away from the Focus view while the countdown is active (or finished
// but not yet dismissed). Clicking it reopens the Focus dashboard.

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Play, Pause, Check, X } from "lucide-react";
import { useFocusTimer } from "@/lib/FocusTimerContext";

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function FloatingTimer({ onReopen, onClose }) {
  const { timeLeft, running, done, duration, toggleRunning, reset } = useFocusTimer();

  // Auto-dismiss 7s after the countdown ends so the "Terminé" widget never lingers.
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => { reset(); onClose(); }, 7000);
    return () => clearTimeout(t);
  }, [done, reset, onClose]);

  // Only show when there's something to show: running, or finished-but-not-dismissed.
  if (!running && !done) return null;

  const pct = done ? 100 : Math.round(((duration - timeLeft) / duration) * 100);
  const accent = done ? "#F59E0B" : "#22C55E";

  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.7, opacity: 0 }}
      drag dragMomentum={false}
      className="fixed bottom-5 right-5 z-[190] flex items-center gap-2.5 pl-3 pr-1.5 py-2 rounded-2xl shadow-2xl bg-card border border-border cursor-pointer touch-none"
      onClick={onReopen}
    >
      {/* Progress ring */}
      <div className="relative w-9 h-9 flex-shrink-0">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
          <circle cx="18" cy="18" r="15" fill="none" stroke={accent} strokeWidth="3"
            strokeLinecap="round" strokeDasharray={2 * Math.PI * 15}
            strokeDashoffset={2 * Math.PI * 15 - (pct / 100) * 2 * Math.PI * 15} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {done ? <Check className="w-3.5 h-3.5" style={{ color: accent }} /> :
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: accent }} />}
        </div>
      </div>

      <div className="flex flex-col">
        <span className="text-[10px] font-body text-muted-foreground leading-none">{done ? "Terminé" : "Focus"}</span>
        <span className="font-heading font-bold text-sm tabular-nums text-foreground leading-tight">{formatTime(timeLeft)}</span>
      </div>

      {!done && (
        <button onClick={(e) => { e.stopPropagation(); toggleRunning(); }}
          className="w-7 h-7 rounded-full flex items-center justify-center text-white shadow-md transition hover:scale-105 flex-shrink-0"
          style={{ background: accent }}>
          {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
        </button>
      )}

      <button onClick={(e) => { e.stopPropagation(); reset(); onClose(); }}
        className="w-6 h-6 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted transition flex-shrink-0">
        <X className="w-3 h-3" />
      </button>
    </motion.div>
  );
}