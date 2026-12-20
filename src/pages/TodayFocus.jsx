// TodayFocus — la vue "Ce soir, qu'est-ce que je dois faire ?"
// Affiche la checklist quotidienne (devoirs du jour + en retard) avec cases à cocher.
// Utilise le moteur planningEngine.getDailyChecklist déjà construit.
// Pensé pour 17h après l'école : zéro friction, juste la liste du soir.

import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Clock, Plus, Sparkles, Loader2, Sunset, AlertCircle, CalendarDays, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { getDailyChecklist, getUrgencyLevel } from "@/lib/planningEngine";
import { getColorStyles, shortenSubject } from "@/lib/subjectColors";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { cn } from "@/lib/utils";
import RevisionHub from "@/components/home/RevisionHub";

const URGENCY_STYLES = {
  red: { ring: "border-red-300", badge: "bg-red-100 text-red-600", label: "En retard" },
  orange: { ring: "border-orange-300", badge: "bg-orange-100 text-orange-600", label: "Urgent" },
  yellow: { ring: "border-amber-300", badge: "bg-amber-100 text-amber-600", label: "Bientôt" },
  green: { ring: "border-emerald-300", badge: "bg-emerald-100 text-emerald-600", label: "Plus tard" },
};

function fmtDuration(mins) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
}

export default function TodayFocus({ embedded = false } = {}) {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  async function loadTasks() {
    setLoading(true);
    try {
      const data = await base44.entities.StudyTask.list("-due_date", 100);
      setTasks(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  useEffect(() => { loadTasks(); }, []);

  const checklist = useMemo(() => getDailyChecklist(tasks), [tasks]);
  const subjectColors = profile?.planner_config?.subject_colors || {};

  async function toggleTask(task) {
    setTogglingId(task.id);
    try {
      await base44.entities.StudyTask.update(task.id, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
    } catch (e) {
      toast.error("Impossible de cocher ce devoir.");
    }
    setTogglingId(null);
  }

  const doneCount = checklist.tasks.filter((t) => tasks.find((full) => full.id === t.id)?.completed).length;
  const remainingCount = checklist.count - doneCount;
  const progress = checklist.count > 0 ? (doneCount / checklist.count) * 100 : 0;

  const today = new Date();
  const dayName = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"][today.getDay()];
  const dateStr = today.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="p-6 lg:p-10 max-w-2xl mx-auto">
      {/* Back */}
      {!embedded && (
        <button
          onClick={() => navigate("/planner")}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105 bg-pink-100 text-pink-700"
        >
          <ArrowLeft className="w-4 h-4" /> Planning
        </button>
      )}

      {/* Hero header */}
      {!embedded && (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-6 mb-6 shadow-lg bg-gradient-to-br from-pink-400 to-amber-400 text-white"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Sunset className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold">Ce soir</h1>
            <p className="text-white/80 text-sm font-body capitalize">{dateStr}</p>
          </div>
        </div>

        {checklist.count > 0 ? (
          <div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-4xl font-heading font-bold">{remainingCount}</span>
              <span className="text-white/80 text-sm font-body">devoir{remainingCount > 1 ? "s" : ""} à faire</span>
              <span className="ml-auto text-sm font-body bg-white/20 px-3 py-1 rounded-full flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> {fmtDuration(checklist.total_estimated_minutes)}
              </span>
            </div>
            {/* Progress bar */}
            <div className="h-2 rounded-full bg-white/20 overflow-hidden">
              <motion.div
                className="h-full bg-white rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            {doneCount > 0 && (
              <p className="text-xs text-white/80 mt-2 font-body">
                {doneCount} fait{doneCount > 1 ? "s" : ""} — continue comme ça ! 💪
              </p>
            )}
          </div>
        ) : (
          <p className="text-lg font-body">Rien pour ce soir — profite-en pour souffler 🌙</p>
        )}
      </motion.div>
      )}

      {/* Checklist */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-pink-400" />
        </div>
      ) : checklist.count === 0 ? (
        <EmptyState onAdd={() => navigate("/planner")} />
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence>
            {checklist.tasks.map((task, i) => {
              const fullTask = tasks.find((t) => t.id === task.id);
              const completed = fullTask?.completed;
              const u = URGENCY_STYLES[task.urgency] || URGENCY_STYLES.green;
              const subjColor = getColorStyles(task.subject, subjectColors);

              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  exit={{ opacity: 0, x: 20 }}
                  layout
                  className={cn(
                    "flex items-center gap-3 p-4 rounded-2xl border-2 bg-white transition-all",
                    completed ? "opacity-50 border-slate-100" : `${u.ring} hover:shadow-md`
                  )}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleTask(task)}
                    disabled={togglingId === task.id}
                    className={cn(
                      "w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-all",
                      completed ? "bg-emerald-500 border-emerald-500" : "border-slate-300 hover:border-pink-400 hover:bg-pink-50"
                    )}
                  >
                    {togglingId === task.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
                    ) : completed ? (
                      <Check className="w-4 h-4 text-white" />
                    ) : null}
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-sm font-semibold text-slate-800", completed && "line-through")}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                        style={{ background: subjColor.bg, borderColor: subjColor.border, color: subjColor.text }}
                      >
                        {subjColor.emoji} {shortenSubject(task.subject)}
                      </span>
                      {task.urgency === "red" && (
                        <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1", u.badge)}>
                          <AlertCircle className="w-3 h-3" /> {u.label}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {fmtDuration(task.duration_minutes)}
                      </span>
                    </div>
                  </div>

                  {/* Priority dot */}
                  <span className={cn(
                    "w-2.5 h-2.5 rounded-full shrink-0",
                    task.priority === "haute" ? "bg-red-400" : task.priority === "moyenne" ? "bg-amber-400" : "bg-emerald-400"
                  )} />
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Done celebration */}
          {remainingCount === 0 && checklist.count > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <motion.span animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="text-5xl block mb-2">
                🎉
              </motion.span>
              <p className="font-heading font-bold text-lg text-slate-700">Tout est fait pour ce soir !</p>
              <p className="text-sm text-slate-400 font-body mt-1">Tu peux souffler tranquillement 🌙</p>
            </motion.div>
          )}
        </div>
      )}

      {/* Quick add CTA */}
      {!loading && (
        <button
          onClick={() => navigate("/planner")}
          className="w-full mt-6 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-pink-200 text-pink-500 font-bold text-sm hover:bg-pink-50 transition"
        >
          <Plus className="w-4 h-4" /> Ajouter un devoir
        </button>
      )}

      {/* Révisions du jour + compétences — déplacés ici depuis l'accueil du tuteur */}
      <RevisionHub />
    </div>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div className="text-center py-12">
      <motion.span animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="text-5xl block mb-3">
        🌙
      </motion.span>
      <h3 className="font-heading font-bold text-lg text-slate-700 mb-1">Rien à faire ce soir</h3>
      <p className="text-sm text-slate-400 font-body mb-4">Aucun devoir pour aujourd'hui ni en retard. Profite !</p>
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-pink-100 text-pink-700 font-bold text-sm hover:bg-pink-200 transition"
      >
        <Plus className="w-4 h-4" /> Ajouter un devoir
      </button>
    </div>
  );
}