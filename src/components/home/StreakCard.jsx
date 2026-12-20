// StreakCard — shows consecutive active days + XP level. Theme-aware.

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Flame, Star } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

const LEVELS = [
  { min: 0, max: 4, label: "Débutant", emoji: "🐣", color: "#9CA3AF" },
  { min: 5, max: 9, label: "Apprenti", emoji: "📖", color: "#60A5FA" },
  { min: 10, max: 19, label: "Studieux", emoji: "📚", color: "#34D399" },
  { min: 20, max: 49, label: "Acharné", emoji: "🔥", color: "#FB923C" },
  { min: 50, max: 999, label: "Légende", emoji: "🏆", color: "#FBBF24" },
];

function computeStreak() {
  try {
    const stats = JSON.parse(localStorage.getItem("brain_stats") || "{}");
    if (stats.streakCount) return stats.streakCount;
    const days = new Set([...(stats.activityDays || []), ...((stats.sessions || []).map((s) => s.date))]);
    if (!days.size) return 0;
    const local = (d) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD local
    let streak = 0;
    const check = new Date();
    if (!days.has(local(check))) check.setDate(check.getDate() - 1);
    while (days.has(local(check))) { streak++; check.setDate(check.getDate() - 1); }
    return streak;
  } catch { return 0; }
}

export default function StreakCard({ totalDone }) {
  const { t } = useLanguage();
  const [streak, setStreak] = useState(0);

  useEffect(() => { setStreak(computeStreak()); }, []);

  const level = LEVELS.find(l => totalDone >= l.min && totalDone <= l.max) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.min > totalDone);
  const progress = nextLevel ? Math.round(((totalDone - level.min) / (nextLevel.min - level.min)) * 100) : 100;

  return (
    <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Flame className="w-4 h-4 text-primary" />
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("home.streak")}</p>
      </div>
      <div className="flex items-baseline gap-1.5 mb-3">
        <span className="font-heading text-3xl font-bold text-foreground">{streak}</span>
        <span className="text-xs text-muted-foreground font-body">{t("home.days")}</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden bg-muted mb-2">
        <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(streak * 14, 100)}%` }} transition={{ duration: 0.8 }}
          className="h-full rounded-full bg-primary" />
      </div>
      <div className="flex items-center gap-1.5">
        <Star className="w-3 h-3 text-primary" />
        <span className="text-[10px] font-body text-muted-foreground">{level.emoji} {level.label}</span>
      </div>
    </div>
  );
}