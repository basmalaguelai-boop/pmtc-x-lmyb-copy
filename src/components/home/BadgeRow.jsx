// BadgeRow — gamified badge row. Theme-aware.
// Counts ALL activity: localStorage streak sessions + completed tasks + quiz results + tutor sessions.
// Triggers a celebration popup when a NEW badge is unlocked.
// Shows progress bar toward the next badge.

import { useEffect, useState, useRef } from "react";
import { Award } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/LanguageContext";
import BadgeUnlockModal from "@/components/home/BadgeUnlockModal";
import BadgeHintModal from "@/components/home/BadgeHintModal";
import BadgeIcon from "@/components/home/BadgeIcon";

const BADGES = [
  { id: "first", emoji: "🌱", threshold: 1, label: "Premier pas" },
  { id: "five", emoji: "🔥", threshold: 5, label: "En feu" },
  { id: "ten", emoji: "⚡", threshold: 10, label: "Électrique" },
  { id: "twenty", emoji: "🏆", threshold: 20, label: "Champion" },
  { id: "fifty", emoji: "💎", threshold: 50, label: "Diamant" },
  { id: "hundred", emoji: "👑", threshold: 100, label: "Légende" },
];

export default function BadgeRow() {
  const { t } = useLanguage();
  const [count, setCount] = useState(0);
  const [newBadge, setNewBadge] = useState(null);
  const [lockedBadge, setLockedBadge] = useState(null);
  const initRef = useRef(false);

  useEffect(() => {
    let localCount = 0;
    try {
      const stats = JSON.parse(localStorage.getItem("brain_stats") || "{}");
      localCount = (stats.sessions || []).length;
    } catch {}

    Promise.all([
      base44.entities.StudyTask.list("-due_date", 200).catch(() => []),
      base44.entities.QuizResult.list("-created_date", 200).catch(() => []),
      base44.entities.TutorSession.list("-updated_date", 200).catch(() => []),
    ]).then(([tasks, quizzes, sessions]) => {
      const done = (tasks || []).filter(t => t.completed).length;
      setCount(localCount + done + (quizzes || []).length + (sessions || []).length);
    });
  }, []);

  // Detect newly unlocked badges (only after the initial load completes)
  useEffect(() => {
    if (count === 0 || initRef.current) return;
    initRef.current = true;

    const stored = localStorage.getItem("seen_badges");
    if (stored === null) {
      // First time — record all currently unlocked badges without popup
      const allUnlocked = BADGES.filter(b => count >= b.threshold).map(b => b.id);
      localStorage.setItem("seen_badges", JSON.stringify(allUnlocked));
      return;
    }

    const seen = new Set(JSON.parse(stored));
    const newlyUnlocked = BADGES.filter(b => count >= b.threshold && !seen.has(b.id));
    if (newlyUnlocked.length > 0) {
      // Show the highest newly unlocked badge
      setNewBadge(newlyUnlocked[newlyUnlocked.length - 1]);
      const allUnlocked = BADGES.filter(b => count >= b.threshold).map(b => b.id);
      localStorage.setItem("seen_badges", JSON.stringify(allUnlocked));
    }
  }, [count]);

  const unlocked = BADGES.filter(b => count >= b.threshold);
  const nextBadge = BADGES.find(b => count < b.threshold);
  const prevThreshold = nextBadge ? BADGES.filter(b => b.threshold < nextBadge.threshold).pop()?.threshold || 0 : 0;
  const progressPct = nextBadge
    ? Math.round(((count - prevThreshold) / (nextBadge.threshold - prevThreshold)) * 100)
    : 100;

  return (
    <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Award className="w-4 h-4 text-primary" />
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("home.badges")}</p>
        <span className="text-[10px] font-body text-muted-foreground ml-auto">{unlocked.length}/{BADGES.length}</span>
      </div>
      <div className="flex flex-wrap gap-2.5 mb-3">
        {BADGES.map(b => {
          const isUnlocked = count >= b.threshold;
          const progress = isUnlocked ? 100 : Math.min(100, Math.round((count / b.threshold) * 100));
          return (
            <button
              key={b.id}
              title={isUnlocked ? `${b.label} — clique pour voir !` : `${b.label} (${count}/${b.threshold})`}
              onClick={isUnlocked ? () => setNewBadge(b) : () => setLockedBadge(b)}
              className={`relative w-14 h-14 rounded-2xl flex items-center justify-center text-2xl border-2 transition-all ${isUnlocked ? "bg-gradient-to-br from-primary/15 to-accent/15 border-primary/40 shadow-md cursor-pointer hover:scale-110" : "bg-muted border-border opacity-40 grayscale"}`}>
              <BadgeIcon badgeId={b.id} emoji={b.emoji} size="w-9 h-9" animated={false} />
              {!isUnlocked && (
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 56 56">
                  <circle cx="28" cy="28" r="26" fill="none" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeLinecap="round"
                    strokeDasharray={`${(progress / 100) * 163} 163`} opacity="0.5" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
      {/* Progress bar to next badge */}
      {nextBadge ? (
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="text-[10px] font-bold tabular-nums text-muted-foreground whitespace-nowrap">
            {count}/{nextBadge.threshold} → <BadgeIcon badgeId={nextBadge.id} emoji={nextBadge.emoji} size="w-5 h-5" animated={false} className="inline-block align-middle" />
          </span>
        </div>
      ) : (
        <p className="text-[10px] font-bold text-center text-primary">🏆 Tous les badges débloqués !</p>
      )}
      <BadgeUnlockModal badge={newBadge} count={count} onClose={() => setNewBadge(null)} />
      <BadgeHintModal badge={lockedBadge} count={count} onClose={() => setLockedBadge(null)} />
    </div>
  );
}