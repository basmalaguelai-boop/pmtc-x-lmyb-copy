import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import BadgeIcon from "@/components/home/BadgeIcon";

const BADGES = [
  {
    id: "first_task",
    emoji: "🌱",
    label: "Premier pas",
    description: "Complète ta 1ère tâche",
    condition: (done) => done >= 1,
    bg: "#F0FDF4", border: "#BBF7D0", color: "#166534",
  },
  {
    id: "five_tasks",
    emoji: "🔥",
    label: "En feu",
    description: "Complète 5 tâches",
    condition: (done) => done >= 5,
    bg: "#FFF7ED", border: "#FED7AA", color: "#C2410C",
  },
  {
    id: "ten_tasks",
    emoji: "⚡",
    label: "Électrique",
    description: "Complète 10 tâches",
    condition: (done) => done >= 10,
    bg: "#FEFCE8", border: "#FDE68A", color: "#92400E",
  },
  {
    id: "twenty_tasks",
    emoji: "🏆",
    label: "Champion(ne)",
    description: "Complète 20 tâches",
    condition: (done) => done >= 20,
    bg: "#FFFBEB", border: "#FDE68A", color: "#78350F",
  },
  {
    id: "fifty_tasks",
    emoji: "💎",
    label: "Diamant",
    description: "Complète 50 tâches",
    condition: (done) => done >= 50,
    bg: "#EFF6FF", border: "#BFDBFE", color: "#1E40AF",
  },
  {
    id: "perfect_week",
    emoji: "🎯",
    label: "Semaine parfaite",
    description: "100% de tes tâches cette semaine",
    condition: (done, total, weekPct) => weekPct === 100 && total > 0,
    bg: "#F5F3FF", border: "#DDD6FE", color: "#5B21B6",
  },
];

// XP levels
const LEVELS = [
  { min: 0,   max: 4,   label: "Débutant",    emoji: "🐣", color: "#9CA3AF" },
  { min: 5,   max: 9,   label: "Apprenti",    emoji: "📖", color: "#60A5FA" },
  { min: 10,  max: 19,  label: "Studieux",    emoji: "📚", color: "#34D399" },
  { min: 20,  max: 49,  label: "Acharné",     emoji: "🔥", color: "#FB923C" },
  { min: 50,  max: 999, label: "Légende",     emoji: "🏆", color: "#FBBF24" },
];

function getLevel(done) {
  return LEVELS.find((l) => done >= l.min && done <= l.max) || LEVELS[0];
}

function getMondayOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day + (day === 0 ? -6 : 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function BadgesSection() {
  const [totalDone, setTotalDone] = useState(0);
  const [weekDone, setWeekDone] = useState(0);
  const [weekTotal, setWeekTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const all = await base44.entities.StudyTask.list("-due_date", 200);
        const done = all.filter((t) => t.completed).length;
        setTotalDone(done);

        const monday = getMondayOfWeek(new Date());
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        sunday.setHours(23, 59, 59, 999);
        const weekTasks = all.filter((t) => {
          if (!t.due_date) return false;
          const due = new Date(t.due_date);
          return due >= monday && due <= sunday;
        });
        setWeekTotal(weekTasks.length);
        setWeekDone(weekTasks.filter((t) => t.completed).length);
      } catch {
        // silent
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  const weekPct = weekTotal > 0 ? Math.round((weekDone / weekTotal) * 100) : 0;
  const level = getLevel(totalDone);
  const nextLevel = LEVELS.find((l) => l.min > totalDone) || null;
  const progressToNext = nextLevel
    ? Math.round(((totalDone - level.min) / (nextLevel.min - level.min)) * 100)
    : 100;

  const unlockedBadges = BADGES.filter((b) => b.condition(totalDone, weekTotal, weekPct));
  const lockedBadges = BADGES.filter((b) => !b.condition(totalDone, weekTotal, weekPct));

  if (loading) return null;

  return (
    <section className="px-6 pb-10">
      <div className="max-w-5xl mx-auto">
        <h2 className="font-heading font-bold text-lg mb-4" style={{ color: "#3B2F6E" }}>
          🏅 Mes badges & niveau
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          {/* Level card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="rounded-3xl border-2 p-5 shadow-sm"
            style={{ background: "#FAFAFA", borderColor: "#E5E7EB" }}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="text-4xl">{level.emoji}</span>
              <div>
                <p className="font-heading font-bold text-base" style={{ color: level.color }}>{level.label}</p>
                <p className="text-xs font-body text-gray-400">{totalDone} tâche{totalDone !== 1 ? "s" : ""} complétée{totalDone !== 1 ? "s" : ""}</p>
              </div>
            </div>
            {nextLevel && (
              <>
                <div className="flex justify-between text-xs font-body text-gray-400 mb-1">
                  <span>Vers {nextLevel.emoji} {nextLevel.label}</span>
                  <span>{nextLevel.min - totalDone} tâche{nextLevel.min - totalDone > 1 ? "s" : ""} restante{nextLevel.min - totalDone > 1 ? "s" : ""}</span>
                </div>
                <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "#F3F4F6" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressToNext}%` }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${level.color}, ${nextLevel.color})` }}
                  />
                </div>
              </>
            )}
            {!nextLevel && (
              <p className="text-sm font-bold mt-1" style={{ color: "#FBBF24" }}>Niveau maximum atteint ! 🏆</p>
            )}
          </motion.div>

          {/* Badges grid */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="rounded-3xl border-2 p-5 shadow-sm"
            style={{ background: "#FAFAFA", borderColor: "#E5E7EB" }}
          >
            <p className="text-xs font-bold font-body uppercase tracking-wider mb-3" style={{ color: "#9CA3AF" }}>
              {unlockedBadges.length}/{BADGES.length} badges débloqués
            </p>
            <div className="flex flex-wrap gap-2">
              {unlockedBadges.map((b) => (
                <motion.div
                  key={b.id}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  title={b.description}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border-2 text-xs font-bold shadow-sm cursor-default"
                  style={{ background: b.bg, borderColor: b.border, color: b.color }}
                >
                  <BadgeIcon badgeId={b.id} emoji={b.emoji} size="w-4 h-4" /> {b.label}
                </motion.div>
              ))}
              {lockedBadges.map((b) => (
                <div
                  key={b.id}
                  title={b.description}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border-2 text-xs font-bold cursor-default opacity-35 grayscale"
                  style={{ background: "#F3F4F6", borderColor: "#E5E7EB", color: "#9CA3AF" }}
                >
                  <BadgeIcon badgeId={b.id} emoji={b.emoji} size="w-4 h-4" /> {b.label}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}