// FocusMode — 3-column productivity dashboard (clone of reference design).
// Left: Calculator · Center: Timer circle + progress dots · Right: Activity + Tasks
// Timer state lives in the global FocusTimerContext so the countdown survives
// navigation (a FloatingTimer surfaces elsewhere when this view is closed).
// Theme-aware: uses global CSS variables.

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Play, Pause, RotateCcw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CalculatorWidget from "@/components/focus/Calculator";
import ActivityCard from "@/components/focus/ActivityCard";
import FocusTasksCard from "@/components/focus/FocusTasksCard";
import SessionSummary from "@/components/focus/SessionSummary";
import FocusMusicPlayer from "@/components/focus/FocusMusicPlayer";
import FocusMascot from "@/components/focus/FocusMascot";
import { useBrainState } from "@/hooks/useBrainState";
import { useFocusTimer, FOCUS_MODES } from "@/lib/FocusTimerContext";

const MODES = FOCUS_MODES;

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function FocusMode({ onClose, initialSession }) {
  const { mood } = useBrainState();
  const timer = useFocusTimer();
  const { duration, timeLeft, running, done, activeMode, sessionCount, selectedTask, objective,
    toggleRunning, reset, selectMode, setSelectedTask, start } = timer;
  const [customFocus, setCustomFocus] = useState(50);
  const [showCustom, setShowCustom] = useState(false);

  // Launch from planner (or Focus button) — seed the global timer once.
  useEffect(() => {
    if (initialSession?.duration) {
      start(initialSession);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSession]);

  async function handleCompleteTask() {
    if (selectedTask) {
      await base44.entities.StudyTask.update(selectedTask.id, { completed: true });
    }
    reset();
  }

  function handleMode(modeId) {
    if (modeId === "custom") { setShowCustom(true); return; }
    setShowCustom(false);
    selectMode(modeId);
  }

  function applyCustom() {
    selectMode("custom", parseInt(customFocus) || 50);
    setShowCustom(false);
  }

  const pct = Math.round(((duration - timeLeft) / duration) * 100);
  const radius = 90;
  const circ = 2 * Math.PI * radius;
  const strokeDashoffset = circ - (pct / 100) * circ;
  const currentInSet = sessionCount % 4;

  // Post-session summary (shown when timer completed while this view is open).
  if (done) {
    return (
      <SessionSummary duration={duration} selectedTask={selectedTask} mood={mood}
        onComplete={handleCompleteTask} onNewSession={reset} onClose={onClose} />
    );
  }

  // Main 3-column dashboard
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-background overflow-y-auto">

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <h1 className="font-heading font-bold text-xl text-foreground">🎯 Focus</h1>
        <button onClick={onClose} title="Réduire (le timer continue en arrière-plan)"
          className="p-2 rounded-xl hover:bg-muted text-muted-foreground transition">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Mode selector pills */}
      <div className="px-6 max-w-6xl mx-auto mb-5">
        <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-card border border-border shadow-sm">
          {MODES.map(m => (
            <button key={m.id} onClick={() => handleMode(m.id)}
              className={`px-4 py-2 rounded-full text-sm font-bold transition ${
                activeMode === m.id ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground"
              }`}>
              {m.label}
            </button>
          ))}
        </div>
        <AnimatePresence>
          {showCustom && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap items-center gap-3 mt-3 overflow-hidden">
              <div className="flex items-center gap-2">
                <label className="text-xs text-muted-foreground font-bold">Focus</label>
                <input type="number" value={customFocus} onChange={e => setCustomFocus(e.target.value)}
                  className="w-16 px-3 py-1.5 rounded-xl bg-card border border-border text-sm text-foreground text-center outline-none focus:border-primary" />
                <span className="text-xs text-muted-foreground">min</span>
              </div>
              <button onClick={applyCustom}
                className="px-4 py-1.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:scale-105 transition">
                Appliquer
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr_320px] gap-5 px-6 pb-6 max-w-6xl mx-auto items-start">
        {/* Left: Calculator */}
        <div className="order-2 lg:order-1">
          <CalculatorWidget />
        </div>

        {/* Center: Timer */}
        <div className="order-1 lg:order-2 flex flex-col items-center justify-start pt-4">
          {/* Timer circle — mascotte cerveau en méditation intégrée dans le disque */}
          <div className="relative w-64 h-64">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="4" />
              <motion.circle cx="100" cy="100" r={radius} fill="none" stroke="hsl(var(--primary))" strokeWidth="4"
                strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={strokeDashoffset}
                transition={{ duration: 0.5 }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
              <FocusMascot state="running" size={68} />
              <span className="font-heading font-bold text-4xl text-foreground tabular-nums leading-none">{formatTime(timeLeft)}</span>
            </div>
          </div>
          <p className="text-sm font-body text-muted-foreground mt-4">Flip Clock</p>

          {/* Progress dots */}
          <div className="flex gap-2.5 mt-3">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className="w-2.5 h-2.5 rounded-full transition-colors"
                style={{ background: i < currentInSet ? "hsl(var(--primary))" : "hsl(var(--muted))" }} />
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">{currentInSet + 1} of 4 until long break</p>

          {/* Controls */}
          <div className="flex items-center gap-3 mt-6">
            <button onClick={reset} title="Réinitialiser"
              className="p-3.5 rounded-2xl bg-card border border-border hover:bg-muted transition">
              <RotateCcw className="w-5 h-5 text-muted-foreground" />
            </button>
            <button onClick={toggleRunning}
              className="flex items-center gap-2 px-10 py-3.5 rounded-full font-bold text-primary-foreground bg-primary shadow-lg transition hover:scale-105">
              {running ? <><Pause className="w-5 h-5" /> Pause</> : <><Play className="w-5 h-5" /> Start</>}
            </button>
          </div>

          {/* Objective (if launched from planner) */}
          {objective?.objective && (
            <div className="mt-6 w-full max-w-xs rounded-2xl p-3 text-left bg-card border border-border">
              <p className="text-xs font-bold text-primary mb-1">🎯 Objectif</p>
              <p className="text-sm text-foreground font-body">{objective.objective}</p>
              {objective.taskTitle && <p className="text-xs text-muted-foreground mt-1">📚 {objective.taskTitle}</p>}
            </div>
          )}

          {/* Study music player — just below the timer */}
          <FocusMusicPlayer />
        </div>

        {/* Right: Activity + Tasks */}
        <div className="order-3 space-y-4">
          <ActivityCard sessionCount={sessionCount} />
          <FocusTasksCard selectedTask={selectedTask} setSelectedTask={setSelectedTask} />
        </div>
      </div>
    </motion.div>
  );
}