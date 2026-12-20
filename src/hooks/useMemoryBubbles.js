// useMemoryBubbles — manages the student's memory notions with time-based decay.
// Each bubble: { id, subject, name, strength (0-100 at last review), lastReviewed (timestamp) }
// Live strength = stored strength - (days since last review × DECAY_PER_DAY)
// 4 states: mastered (>70), learning (40-70), fragile (15-40), critical (<15)

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "memory_bubbles_v1";
const DECAY_PER_DAY = 3; // strength points lost per day without review
const REFRESH_INTERVAL = 30000; // recompute every 30s

const SEED_BUBBLES = [
  { id: "b1", subject: "Maths", name: "Pythagore", strength: 100, lastReviewed: Date.now() - 3 * 86400000 },
  { id: "b2", subject: "SVT", name: "Photosynthèse", strength: 90, lastReviewed: Date.now() - 5 * 86400000 },
  { id: "b3", subject: "Français", name: "Subjonctif", strength: 80, lastReviewed: Date.now() - 12 * 86400000 },
  { id: "b4", subject: "Physique", name: "Loi d'Ohm", strength: 70, lastReviewed: Date.now() - 15 * 86400000 },
  { id: "b5", subject: "Histoire", name: "Révolution", strength: 60, lastReviewed: Date.now() - 20 * 86400000 },
  { id: "b6", subject: "Maths", name: "Fractions", strength: 50, lastReviewed: Date.now() - 18 * 86400000 },
  { id: "b7", subject: "Anglais", name: "Present perfect", strength: 85, lastReviewed: Date.now() - 8 * 86400000 },
];

export function getBubbleState(strength) {
  if (strength > 70) return "mastered";
  if (strength >= 40) return "learning";
  if (strength >= 15) return "fragile";
  return "critical";
}

function computeLiveStrength(bubble) {
  const daysSince = (Date.now() - bubble.lastReviewed) / 86400000;
  return Math.max(0, Math.round(bubble.strength - daysSince * DECAY_PER_DAY));
}

export function useMemoryBubbles() {
  const [bubbles, setBubbles] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [, setTick] = useState(0);

  // Load from localStorage or seed
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setBubbles(JSON.parse(stored));
      } else {
        setBubbles(SEED_BUBBLES);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_BUBBLES));
      }
    } catch {
      setBubbles(SEED_BUBBLES);
    }
    setLoaded(true);
  }, []);

  // Periodic refresh to recompute decayed strength
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  // Compute live strength + state for each bubble
  const liveBubbles = bubbles.map((b) => {
    const liveStrength = computeLiveStrength(b);
    return { ...b, liveStrength, state: getBubbleState(liveStrength) };
  });

  const reviewBubble = useCallback((id) => {
    setBubbles((prev) => {
      const updated = prev.map((b) =>
        b.id === id ? { ...b, strength: 100, lastReviewed: Date.now() } : b
      );
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, []);

  const hasCritical = loaded && liveBubbles.some((b) => b.state === "critical");
  const criticalSubjects = [...new Set(liveBubbles.filter((b) => b.state === "critical").map((b) => b.subject))];

  return { bubbles: liveBubbles, reviewBubble, hasCritical, criticalSubjects, loaded };
}