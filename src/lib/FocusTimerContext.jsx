// FocusTimerContext — global, route-persistent Focus timer state.
// The countdown lives here (not inside FocusMode), so when the user navigates
// away from the Focus view the timer keeps running and a floating mini-widget
// can surface anywhere in the app. Clicking it reopens Focus.

import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { useBrainState } from "@/hooks/useBrainState";

const FocusTimerContext = createContext(null);
export const useFocusTimer = () => useContext(FocusTimerContext);

export const FOCUS_MODES = [
  { id: "25/5", focus: 25 * 60, label: "25/5" },
  { id: "45/10", focus: 45 * 60, label: "45/10" },
  { id: "50/10", focus: 50 * 60, label: "50/10" },
  { id: "custom", focus: 50 * 60, label: "Custom" },
];

export function FocusTimerProvider({ children }) {
  const { recordStudySession, addCoins } = useBrainState();
  const [duration, setDuration] = useState(50 * 60);
  const [timeLeft, setTimeLeft] = useState(50 * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [activeMode, setActiveMode] = useState("50/10");
  const [sessionCount, setSessionCount] = useState(() => parseInt(localStorage.getItem("focus_session_count") || "0"));
  const [selectedTask, setSelectedTask] = useState(null);
  const [objective, setObjective] = useState(null);
  const intervalRef = useRef(null);

  // Countdown interval — runs as long as the provider is mounted (whole app).
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            setDone(true);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  // Completion side-effects: record session, award coins, bump counter (once).
  useEffect(() => {
    if (done && !recorded) {
      const minutes = Math.round(duration / 60);
      recordStudySession(minutes);
      addCoins(30, "Chrono Focus terminé");
      setRecorded(true);
      const nc = sessionCount + 1;
      setSessionCount(nc);
      localStorage.setItem("focus_session_count", String(nc));
    }
  }, [done, recorded, duration, recordStudySession, addCoins, sessionCount]);

  const start = useCallback((session) => {
    if (session?.duration) {
      setDuration(session.duration);
      setTimeLeft(session.duration);
      setActiveMode("custom");
      setObjective(session.objective ? { objective: session.objective, taskTitle: session.taskTitle } : null);
    }
    setDone(false);
    setRecorded(false);
    setRunning(true);
  }, []);

  const toggleRunning = useCallback(() => {
    if (done) return;
    setRunning(r => !r);
  }, [done]);

  const reset = useCallback(() => {
    setTimeLeft(duration);
    setRunning(false);
    setDone(false);
    setRecorded(false);
  }, [duration]);

  const selectMode = useCallback((modeId, customMin) => {
    setRunning(false);
    setDone(false);
    setRecorded(false);
    if (modeId === "custom") {
      const f = Math.max(1, customMin || 50) * 60;
      setActiveMode("custom");
      setDuration(f);
      setTimeLeft(f);
      return;
    }
    const m = FOCUS_MODES.find(x => x.id === modeId);
    setActiveMode(modeId);
    setDuration(m.focus);
    setTimeLeft(m.focus);
  }, []);

  const value = {
    duration, timeLeft, running, done, recorded, activeMode, sessionCount,
    selectedTask, objective,
    toggleRunning, reset, selectMode, setSelectedTask, start,
  };

  return <FocusTimerContext.Provider value={value}>{children}</FocusTimerContext.Provider>;
}