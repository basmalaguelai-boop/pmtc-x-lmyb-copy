// Shared hook for the Brain coin/accessory economy + behavioral analytics.
// Persists to localStorage so BrainMarketplace, MonCerveauRoom, and FocusMode stay in sync.
// Mood is computed from real activity: study sessions, active days, and overwork detection.
// Coins are managed by CoinsContext (single source of truth) for global sync + popups.

import { useState, useEffect, useContext } from "react";
import { CoinsContext } from "@/lib/CoinsContext";

const STATS_KEY = "brain_stats";

function getStats() {
  try { return JSON.parse(localStorage.getItem(STATS_KEY) || "{}"); } catch { return {}; }
}

function saveStats(stats) {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

// Local date string (YYYY-MM-DD) — timezone-safe for the user's day.
function todayStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function yesterdayStr() {
  const d = new Date(); d.setDate(d.getDate() - 1);
  return todayStr(d);
}
const sessionMinutes = (s) => (s.minutes ?? s.duration) || 0;

// Register an active day + maintain the streak counter (app open or session).
// Returns true if a new day was registered (for daily streak rewards).
function touchDay(stats) {
  const today = todayStr();
  const days = stats.activityDays || [];
  let isNewDay = false;
  if (!days.includes(today)) { days.push(today); isNewDay = true; }
  while (days.length > 14) days.shift();
  stats.activityDays = days;
  stats.lastActive = today;
  if (stats.lastActiveDate !== today) {
    stats.streakCount = stats.lastActiveDate === yesterdayStr() ? (stats.streakCount || 0) + 1 : 1;
    stats.lastActiveDate = today;
    isNewDay = true;
  }
  return isNewDay;
}

function computeMood() {
  const stats = getStats();
  const isNewDay = touchDay(stats);
  saveStats(stats);

  const today = todayStr();
  const sessions = stats.sessions || [];
  const activityDays = stats.activityDays || [];

  // Overworked: >3h study in last 2 days → zen (calming, low-stimulation)
  const last2DaysMin = sessions
    .filter(s => (new Date(today) - new Date(s.date)) / 86400000 <= 2)
    .reduce((sum, s) => sum + sessionMinutes(s), 0);
  if (last2DaysMin > 180) return { mood: "zen", isNewDay };

  // Frequent & productive: 3+ active days in last 7 AND 60+ min study in last 3 days → energized
  const active7 = activityDays.filter(d => (new Date(today) - new Date(d)) / 86400000 <= 7).length;
  const study3 = sessions
    .filter(s => (new Date(today) - new Date(s.date)) / 86400000 <= 3)
    .reduce((sum, s) => sum + sessionMinutes(s), 0);
  if (active7 >= 3 && study3 >= 60) return { mood: "energized", isNewDay };

  // Has studied recently → happy
  if (study3 > 0) return { mood: "happy", isNewDay };

  // No study session in 3+ days → sluggish (tired, dim room)
  const lastSession = sessions[sessions.length - 1];
  if (lastSession) {
    const daysSince = Math.floor((new Date(today) - new Date(lastSession.date)) / 86400000);
    if (daysSince >= 3) return { mood: "sluggish", isNewDay };
  }

  return { mood: "neutral", isNewDay };
}

export function useBrainState() {
  const coinsCtx = useContext(CoinsContext);
  const coins = coinsCtx?.coins ?? parseInt(localStorage.getItem("brain_coins") || "100");
  const [owned, setOwned] = useState(() => JSON.parse(localStorage.getItem("brain_owned") || "[]"));
  const [equipped, setEquipped] = useState(() => JSON.parse(localStorage.getItem("brain_equipped") || "{}"));
  const [mood, setMood] = useState("neutral");
  const [lastPurchase, setLastPurchase] = useState(null);

  useEffect(() => {
    const result = computeMood();
    setMood(result.mood);
    if (result.isNewDay) {
      // Award daily streak coins — delayed so popup shows after page load
      setTimeout(() => coinsCtx?.awardCoins(20, "Connexion quotidienne"), 2000);
    }
  }, []);

  function persistOwned(o) { setOwned(o); localStorage.setItem("brain_owned", JSON.stringify(o)); }
  function persistEquipped(e) { setEquipped(e); localStorage.setItem("brain_equipped", JSON.stringify(e)); }

  function buyItem(item) {
    if (owned.includes(item.id) || coins < item.price) return false;
    coinsCtx?.spendCoins(item.price);
    persistOwned([...owned, item.id]);
    setLastPurchase(item);
    return true;
  }

  function toggleEquip(item) {
    if (!owned.includes(item.id)) return;
    const next = { ...equipped };
    if (next[item.cat] === item.id) delete next[item.cat];
    else next[item.cat] = item.id;
    persistEquipped(next);
  }

  function addCoins(amount, reason = "") {
    coinsCtx?.awardCoins(amount, reason);
  }

  // Records a completed focus session — feeds into Brain Emotions engine
  function recordStudySession(durationMinutes) {
    const stats = getStats();
    touchDay(stats);
    if (!stats.sessions) stats.sessions = [];
    stats.sessions.push({ date: todayStr(), minutes: durationMinutes });
    while (stats.sessions.length > 30) stats.sessions.shift();
    stats.timeSpent = (stats.timeSpent || 0) + durationMinutes;
    saveStats(stats);
    setMood(computeMood().mood);
  }

  return {
    coins, owned, equipped, mood, lastPurchase,
    buyItem, toggleEquip, addCoins, recordStudySession,
    clearPurchase: () => setLastPurchase(null),
  };
}