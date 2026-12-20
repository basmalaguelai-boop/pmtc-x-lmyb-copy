// CelebrationContext — confetti + combo tracking for dopamine rush.
// Wraps the app so any component can trigger celebrations.

import { createContext, useContext, useState, useCallback, useRef } from "react";
import confetti from "canvas-confetti";
import { playPop, playSuccess, playCoin, playWrong } from "@/lib/soundUtils";

const CelebrationContext = createContext(null);
export const useCelebration = () => useContext(CelebrationContext);

// Custom confetti canvas with z-index 9999 — guarantees it renders above all modals/overlays.
let customConfetti = null;
function getConfetti() {
  if (customConfetti) return customConfetti;
  try {
    const canvas = document.createElement("canvas");
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "9999";
    document.body.appendChild(canvas);
    customConfetti = confetti.create(canvas, { resize: true, useWorker: true });
    return customConfetti;
  } catch {
    return confetti; // fallback to default
  }
}

export function CelebrationProvider({ children }) {
  const [combo, setCombo] = useState(0);
  const [comboFlash, setComboFlash] = useState(null);
  const flashIdRef = useRef(0);

  const triggerConfetti = useCallback((intensity = "light") => {
    const fire = getConfetti();
    const colors = ["#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#3B82F6", "#FBBF24"];
    if (intensity === "big") {
      // Epic celebration — dual side bursts + center finale
      fire({ particleCount: 60, spread: 70, origin: { x: 0.2, y: 0.6 }, colors, disableForReducedMotion: true });
      fire({ particleCount: 60, spread: 70, origin: { x: 0.8, y: 0.6 }, colors, disableForReducedMotion: true });
      setTimeout(() => {
        fire({ particleCount: 50, spread: 100, origin: { y: 0.5 }, colors, disableForReducedMotion: true, scalar: 1.1 });
      }, 150);
    } else {
      const count = intensity === "medium" ? 40 : 20;
      const spread = intensity === "medium" ? 55 : 45;
      fire({ particleCount: count, spread, origin: { y: 0.6 }, colors, disableForReducedMotion: true, scalar: 0.9 });
    }
  }, []);

  const registerCorrect = useCallback(() => {
    setCombo(prev => {
      const next = prev + 1;
      playPop();
      if (next >= 2) {
        const id = ++flashIdRef.current;
        setComboFlash({ level: next, id });
        setTimeout(() => setComboFlash(f => (f?.id === id ? null : f)), 1800);
      }
      if (next >= 3) {
        triggerConfetti("light");
        playSuccess();
      }
      return next;
    });
  }, [triggerConfetti]);

  const registerWrong = useCallback(() => {
    setCombo(0);
    playWrong();
  }, []);

  const celebrate = useCallback((intensity = "medium") => {
    triggerConfetti(intensity);
    playSuccess();
    if (intensity === "big") {
      setTimeout(() => playCoin(), 200);
    }
  }, [triggerConfetti]);

  return (
    <CelebrationContext.Provider value={{ combo, comboFlash, registerCorrect, registerWrong, celebrate, triggerConfetti }}>
      {children}
    </CelebrationContext.Provider>
  );
}