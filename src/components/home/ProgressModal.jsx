// ProgressModal — kawaii, pastel, student-friendly progress dashboard.
// Theme-aware: uses CSS variables so it adapts to every personalization.

import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SUBJECTS = [
  { name: "Mathématiques", emoji: "🔢", color: "hsl(var(--chart-1))" },
  { name: "Physique-Chimie", emoji: "⚗️", color: "hsl(var(--chart-3))" },
  { name: "SVT", emoji: "🌱", color: "hsl(var(--success))" },
  { name: "Français", emoji: "📖", color: "hsl(var(--warning))" },
  { name: "Histoire-Géo", emoji: "🗺️", color: "hsl(var(--destructive))" },
  { name: "Anglais", emoji: "🌍", color: "hsl(var(--info))" },
];

const BADGES = [
  { id: "first", icon: "🎯", label: "Premier pas", desc: "1ère session", check: (d) => d.sessionCount >= 1 },
  { id: "studieux", icon: "📚", label: "Studieux", desc: "5 sessions", check: (d) => d.sessionCount >= 5 },
  { id: "streak3", icon: "🔥", label: "Streak 3", desc: "3 jours de suite", check: (d) => d.streak >= 3 },
  { id: "streak7", icon: "🔥", label: "Streak 7", desc: "7 jours de suite", check: (d) => d.streak >= 7 },
  { id: "quiz10", icon: "🎮", label: "Quiz Runner", desc: "10 quiz complétés", check: (d) => d.quizCount >= 10 },
  { id: "feynman", icon: "🧠", label: "Master Feynman", desc: "Mode Feynman x5", check: (d) => d.feynmanCount >= 5 },
  { id: "fiveStar", icon: "⭐", label: "Top Noté", desc: "5 sessions 5★", check: (d) => d.fiveStarCount >= 5 },
  { id: "legende", icon: "🏆", label: "Légende", desc: "50 sessions", check: (d) => d.sessionCount >= 50 },
];

export default function ProgressModal({ open, onClose }) {
  const [quizResults, setQuizResults] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [streak, setStreak] = useState(0);
  const [activityDays, setActivityDays] = useState([]);

  useEffect(() => {
    if (!open) return;
    async function loadData() {
      try {
        const [results, sess] = await Promise.all([
          base44.entities.QuizResult.list("-created_date", 200),
          base44.entities.TutorSession.list("-created_date", 200),
        ]);
        setQuizResults(results || []);
        setSessions(sess || []);
      } catch (e) { console.error(e); }
      setLoading(false);
    }
    loadData();

    try {
      const stats = JSON.parse(localStorage.getItem("brain_stats") || "{}");
      const days = new Set([...(stats.activityDays || []), ...((stats.sessions || []).map((s) => s.date))]);
      setActivityDays([...days]);
      const local = (d) => d.toLocaleDateString("en-CA");
      let s = 0;
      const check = new Date();
      if (!days.has(local(check))) check.setDate(check.getDate() - 1);
      while (days.has(local(check))) { s++; check.setDate(check.getDate() - 1); }
      setStreak(s);
    } catch {}
  }, [open]);

  const mastery = {};
  SUBJECTS.forEach((s) => {
    const subjectResults = quizResults.filter((r) => r.subject === s.name);
    mastery[s.name] = subjectResults.length > 0
      ? Math.round(subjectResults.reduce((sum, r) => sum + (r.score || 0), 0) / subjectResults.length)
      : 0;
  });

  const sessionCount = sessions.length;
  const fiveStarCount = sessions.filter((s) => s.rating === 5).length;
  const feynmanCount = sessions.filter((s) => s.title?.includes("Feynman")).length;
  const quizCount = quizResults.length;
  const badgeData = { sessionCount, streak, quizCount, feynmanCount, fiveStarCount };

  const calendar = [];
  const today = new Date();
  const local = (d) => d.toLocaleDateString("en-CA");
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = local(d);
    calendar.push({ date: d, active: activityDays.includes(dateStr) });
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="bg-background rounded-[2rem] shadow-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto overflow-x-hidden scrollbar-hide"
            onClick={(e) => e.stopPropagation()}
            style={{ border: "3px solid hsl(var(--primary) / 0.25)" }}
          >
            {/* Cute pastel header */}
            <div className="sticky top-0 flex items-center justify-between px-6 py-4 z-10"
              style={{ background: "hsl(var(--primary) / 0.1)", backdropFilter: "blur(8px)" }}>
              <h2 className="font-heading font-bold text-xl flex items-center gap-2" style={{ color: "hsl(var(--primary))" }}>
                <motion.span animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="text-2xl">🌸</motion.span>
                Ma Progression
              </h2>
              <button onClick={onClose} className="p-2.5 rounded-2xl bg-card border-2 hover:scale-110 transition"
                style={{ borderColor: "hsl(var(--primary) / 0.3)" }}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="text-4xl">🌸</motion.div>
                  <p className="text-sm font-body text-muted-foreground">Chargement de tes progrès…</p>
                </div>
              ) : (
                <>
                  {/* Cute stat cards */}
                  <div className="grid grid-cols-3 gap-3">
                    <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
                      className="rounded-3xl p-4 text-center border-2"
                      style={{ background: "hsl(var(--primary) / 0.08)", borderColor: "hsl(var(--primary) / 0.2)" }}>
                      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="text-3xl mb-1">🔥</motion.div>
                      <p className="text-3xl font-heading font-bold" style={{ color: "hsl(var(--primary))" }}>{streak}</p>
                      <p className="text-[10px] font-body text-muted-foreground uppercase tracking-wide">Streak</p>
                    </motion.div>
                    <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}
                      className="rounded-3xl p-4 text-center border-2"
                      style={{ background: "hsl(var(--accent) / 0.08)", borderColor: "hsl(var(--accent) / 0.2)" }}>
                      <motion.div animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 2.5 }} className="text-3xl mb-1">📚</motion.div>
                      <p className="text-3xl font-heading font-bold" style={{ color: "hsl(var(--accent))" }}>{sessionCount}</p>
                      <p className="text-[10px] font-body text-muted-foreground uppercase tracking-wide">Sessions</p>
                    </motion.div>
                    <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}
                      className="rounded-3xl p-4 text-center border-2"
                      style={{ background: "hsl(var(--chart-3) / 0.08)", borderColor: "hsl(var(--chart-3) / 0.2)" }}>
                      <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="text-3xl mb-1">🎯</motion.div>
                      <p className="text-3xl font-heading font-bold" style={{ color: "hsl(var(--chart-3))" }}>{quizCount}</p>
                      <p className="text-[10px] font-body text-muted-foreground uppercase tracking-wide">Quiz</p>
                    </motion.div>
                  </div>

                  {/* Activity calendar — cute pastel dots with sparkles */}
                  <div className="rounded-3xl bg-card border-2 p-4" style={{ borderColor: "hsl(var(--primary) / 0.15)" }}>
                    <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-1.5">
                      <span>📅</span> Activité (30 jours)
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {calendar.map((d, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.3 + i * 0.01 }}
                          className={`w-7 h-7 rounded-xl flex items-center justify-center text-[8px] ${d.active ? "" : "bg-muted"}`}
                          style={d.active ? { background: "hsl(var(--primary))" } : {}}
                          title={`${d.date.toLocaleDateString("fr-FR")} ${d.active ? "✅" : ""}`}
                        >
                          {d.active && "✨"}
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Mastery bars — colorful with subject emojis */}
                  <div className="rounded-3xl bg-card border-2 p-4" style={{ borderColor: "hsl(var(--primary) / 0.15)" }}>
                    <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-1.5">
                      <span>📈</span> Maîtrise par matière
                    </h3>
                    <div className="space-y-3">
                      {SUBJECTS.map((s) => (
                        <div key={s.name}>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-body font-medium flex items-center gap-1.5">
                              <span className="text-base">{s.emoji}</span> {s.name}
                            </span>
                            <span className="text-xs font-bold" style={{ color: s.color }}>{mastery[s.name]}%</span>
                          </div>
                          <div className="h-3 rounded-full bg-muted overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${mastery[s.name]}%` }}
                              transition={{ duration: 0.8, type: "spring" }}
                              className="h-full rounded-full"
                              style={{ background: s.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Badges — kawaii grid */}
                  <div className="rounded-3xl bg-card border-2 p-4" style={{ borderColor: "hsl(var(--primary) / 0.15)" }}>
                    <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-1.5">
                      <span>🏅</span> Badges
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {BADGES.map((b, i) => {
                        const unlocked = b.check(badgeData);
                        return (
                          <motion.div
                            key={b.id}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.05, type: "spring" }}
                            className={`rounded-2xl p-3 text-center border-2 transition ${unlocked ? "" : "opacity-40 grayscale"}`}
                            style={unlocked
                              ? { background: "hsl(var(--primary) / 0.08)", borderColor: "hsl(var(--primary) / 0.3)" }
                              : { borderColor: "hsl(var(--border))" }}>
                            <motion.div animate={unlocked ? { rotate: [0, -5, 5, 0] } : {}} transition={{ repeat: Infinity, duration: 3 }} className="text-3xl mb-1">{b.icon}</motion.div>
                            <p className="text-xs font-bold">{b.label}</p>
                            <p className="text-[10px] text-muted-foreground">{b.desc}</p>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}