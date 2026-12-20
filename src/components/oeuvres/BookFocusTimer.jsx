import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Timer as TimerIcon, X } from "lucide-react";
import { getAudioContext, unlockAudio } from "@/lib/audioService";

const DURATIONS = [
  { label: "15 min", seconds: 15 * 60 },
  { label: "25 min", seconds: 25 * 60 },
  { label: "45 min", seconds: 45 * 60 },
];

export default function BookFocusTimer({ accent, style }) {
  const [open, setOpen] = useState(false);
  const [duration, setDuration] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining(r => {
          if (r <= 1) {
            setRunning(false);
            // Simple beep using Web Audio API
            try {
              unlockAudio();
              const ctx = getAudioContext();
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.frequency.value = 880;
              gain.gain.setValueAtTime(0.3, ctx.currentTime);
              gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
              osc.start();
              osc.stop(ctx.currentTime + 0.5);
            } catch {}
            return 0;
          }
          return r - 1;
        });
      }, 1000);
      return () => clearInterval(intervalRef.current);
    }
  }, [running]);

  function reset() {
    setRunning(false);
    setRemaining(duration);
  }

  function chooseDuration(sec) {
    setDuration(sec);
    setRemaining(sec);
    setRunning(false);
  }

  const minutes = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const progress = 1 - remaining / duration;
  const circumference = 2 * Math.PI * 28;

  return (
    <>
      {/* Floating button — sits unobtrusively in the corner */}
      {!open && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition hover:scale-110"
          style={{ background: accent, color: "#fff" }}
          title="Compagnon de révision"
        >
          <TimerIcon className="w-5 h-5" />
          {running && (
            <span className="absolute -top-1 -right-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-500 text-white">
              {minutes}:{String(secs).padStart(2, "0")}
            </span>
          )}
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-5 right-5 z-40 rounded-2xl shadow-2xl p-4 w-64"
            style={{ background: style.panel, border: `2px solid ${accent}33` }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <TimerIcon className="w-4 h-4" style={{ color: accent }} />
                <span className="font-heading font-bold text-xs" style={{ color: style.text }}>Compagnon de révision</span>
              </div>
              <button onClick={() => setOpen(false)} className="p-1 rounded-full hover:bg-slate-100">
                <X className="w-3.5 h-3.5" style={{ color: style.subtext }} />
              </button>
            </div>

            {/* Circular progress */}
            <div className="relative flex items-center justify-center mb-3">
              <svg width="72" height="72" className="-rotate-90">
                <circle cx="36" cy="36" r="28" fill="none" stroke={accent + "15"} strokeWidth="4" />
                <circle
                  cx="36" cy="36" r="28" fill="none" stroke={accent} strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - progress)}
                  className="transition-all duration-1000 ease-linear"
                />
              </svg>
              <div className="absolute font-heading font-bold text-lg" style={{ color: style.text }}>
                {minutes}:{String(secs).padStart(2, "0")}
              </div>
            </div>

            {/* Duration presets */}
            <div className="flex gap-1.5 mb-3">
              {DURATIONS.map(d => (
                <button
                  key={d.label}
                  onClick={() => chooseDuration(d.seconds)}
                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition ${duration === d.seconds ? "text-white" : ""}`}
                  style={duration === d.seconds
                    ? { background: accent }
                    : { background: accent + "12", color: accent }}
                >
                  {d.label}
                </button>
              ))}
            </div>

            {/* Controls */}
            <div className="flex gap-2">
              <button
                onClick={() => setRunning(r => !r)}
                disabled={remaining === 0}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold text-white transition disabled:opacity-50"
                style={{ background: accent }}
              >
                {running ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> {remaining === duration ? "Démarrer" : "Reprendre"}</>}
              </button>
              <button
                onClick={reset}
                className="flex items-center justify-center w-9 rounded-xl transition hover:scale-105"
                style={{ background: accent + "12", color: accent }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {remaining === 0 && (
              <p className="text-center text-xs mt-2 font-bold" style={{ color: accent }}>🎉 Session terminée !</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}