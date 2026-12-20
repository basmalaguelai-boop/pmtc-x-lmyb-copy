import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";

const PRIORITY_COLORS = {
  haute: { bg: "#FFF1F2", border: "#FECDD3", dot: "#F43F5E", label: "Haute" },
  moyenne: { bg: "#FFFBEB", border: "#FDE68A", dot: "#F59E0B", label: "Moyenne" },
  basse: { bg: "#F0FDF4", border: "#BBF7D0", dot: "#22C55E", label: "Basse" },
};

function getMondayOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getSundayOfWeek(date) {
  const monday = getMondayOfWeek(date);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return sunday;
}

function getMotivationMessage(pct) {
  if (pct === 100) return { text: "Incroyable ! Toutes les tâches de la semaine sont terminées ! 🎉", color: "#166534" };
  if (pct >= 75) return { text: "Presque là ! Tu es sur la bonne voie 🔥", color: "#92400E" };
  if (pct >= 50) return { text: "Beau travail ! Continue comme ça 💪", color: "#1E40AF" };
  if (pct >= 25) return { text: "Tu as commencé, ne lâche rien ! ✨", color: "#5B21B6" };
  return { text: "La semaine commence, lance-toi ! 🚀", color: "#6B7280" };
}

export default function WeeklyProgress() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTasks() {
      try {
        const monday = getMondayOfWeek(new Date());
        const sunday = getSundayOfWeek(new Date());
        const allTasks = await base44.entities.StudyTask.list("-due_date", 100);
        const weekTasks = allTasks.filter((t) => {
          if (!t.due_date) return false;
          const due = new Date(t.due_date);
          return due >= monday && due <= sunday;
        });
        setTasks(weekTasks);
      } catch (e) {
        setTasks([]);
      }
      setLoading(false);
    }
    fetchTasks();
  }, []);

  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const motivation = getMotivationMessage(pct);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 pb-10">
        <div className="rounded-3xl border-2 border-white bg-white/60 p-6 animate-pulse h-32" />
      </div>
    );
  }

  return (
    <section className="px-6 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto rounded-3xl border-2 p-6 shadow-sm"
        style={{ background: "#FAFAFA", borderColor: "#E5E7EB" }}
      >
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h2 className="font-heading font-bold text-lg" style={{ color: "#3B2F6E" }}>
              📋 Mes tâches cette semaine
            </h2>
            <p className="text-xs font-body mt-0.5" style={{ color: "#9CA3AF" }}>
              Du lundi au dimanche
            </p>
          </div>
          <Link
            to="/planner"
            className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl transition hover:-translate-y-0.5"
            style={{ background: "#EDE9FE", color: "#6D28D9", border: "2px solid #DDD6FE" }}
          >
            Voir le planner <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {total === 0 ? (
          <div className="text-center py-6">
            <p className="text-3xl mb-2">😴</p>
            <p className="font-body text-sm" style={{ color: "#9CA3AF" }}>
              Aucune tâche cette semaine.{" "}
              <Link to="/planner" className="font-bold underline" style={{ color: "#8B5CF6" }}>
                Ajouter une tâche
              </Link>
            </p>
          </div>
        ) : (
          <>
            {/* Progress bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold font-body" style={{ color: motivation.color }}>
                  {motivation.text}
                </span>
                <span className="text-sm font-heading font-bold" style={{ color: "#3B2F6E" }}>
                  {done}/{total} tâches
                </span>
              </div>
              <div className="h-3 rounded-full overflow-hidden" style={{ background: "#F3F4F6" }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{
                    background: pct === 100
                      ? "linear-gradient(90deg, #22C55E, #16A34A)"
                      : "linear-gradient(90deg, #A78BFA, #6D28D9)",
                  }}
                />
              </div>
              <p className="text-right text-xs font-bold mt-1" style={{ color: "#6B7280" }}>{pct}%</p>
            </div>

            {/* Task list (max 5) */}
            <div className="space-y-2">
              {tasks.slice(0, 5).map((task) => {
                const cfg = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.moyenne;
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 px-3 py-2 rounded-2xl border"
                    style={{ background: task.completed ? "#F9FAFB" : cfg.bg, borderColor: task.completed ? "#E5E7EB" : cfg.border }}
                  >
                    {task.completed
                      ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: "#22C55E" }} />
                      : <Circle className="w-4 h-4 flex-shrink-0" style={{ color: cfg.dot }} />
                    }
                    <span
                      className="text-sm font-body flex-1 truncate"
                      style={{ color: task.completed ? "#9CA3AF" : "#374151", textDecoration: task.completed ? "line-through" : "none" }}
                    >
                      {task.title}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: cfg.bg, color: cfg.dot, border: `1px solid ${cfg.border}` }}>
                      {task.subject}
                    </span>
                    {task.due_date && (
                      <span className="text-xs font-body hidden sm:block" style={{ color: "#9CA3AF" }}>
                        {new Date(task.due_date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" })}
                      </span>
                    )}
                  </div>
                );
              })}
              {total > 5 && (
                <p className="text-xs text-center font-body pt-1" style={{ color: "#9CA3AF" }}>
                  + {total - 5} autre(s) tâche(s) →{" "}
                  <Link to="/planner" className="font-bold underline" style={{ color: "#8B5CF6" }}>voir tout</Link>
                </p>
              )}
            </div>
          </>
        )}
      </motion.div>
    </section>
  );
}