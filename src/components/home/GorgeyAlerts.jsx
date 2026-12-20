import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import GorgeyAvatar from "@/components/tutor/GorgeyAvatar";

function getDaysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr);
  due.setHours(0, 0, 0, 0);
  return Math.round((due - today) / (1000 * 60 * 60 * 24));
}

function getAlertMessage(task, days) {
  if (days < 0) return `Oups… la tâche "${task.title}" était due ${Math.abs(days)} jour${Math.abs(days) > 1 ? "s" : ""} avant ! Pense à la marquer comme faite ou à reprogrammer. 😬`;
  if (days === 0) return `C'est pour aujourd'hui ! "${task.title}" (${task.subject}) doit être rendu aujourd'hui. Fonce ! 💪`;
  if (days === 1) return `Demain c'est le jour J pour "${task.title}" (${task.subject}). Tu es prêt(e) ? 🎯`;
  return `Dans ${days} jours : "${task.title}" (${task.subject}). Commence dès maintenant pour arriver serein(e) ! ✨`;
}

function getAlertStyle(days, priority) {
  if (days < 0) return { bg: "#FFF1F2", border: "#FECDD3", dot: "#F43F5E" };
  if (days === 0) return { bg: "#FFF7ED", border: "#FED7AA", dot: "#EA580C" };
  if (days === 1) return { bg: "#FFFBEB", border: "#FDE68A", dot: "#D97706" };
  if (priority === "haute") return { bg: "#FFF1F2", border: "#FECDD3", dot: "#F43F5E" };
  return { bg: "#F5F3FF", border: "#DDD6FE", dot: "#7C3AED" };
}

const DISMISSED_KEY = "gorgey_dismissed_alerts";

export default function GorgeyAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [dismissed, setDismissed] = useState(() => {
    try { return JSON.parse(localStorage.getItem(DISMISSED_KEY) || "[]"); } catch { return []; }
  });

  useEffect(() => {
    async function fetchUrgent() {
      try {
        const all = await base44.entities.StudyTask.filter({ completed: false }, "-due_date", 50);
        const urgent = all
          .filter((t) => {
            if (!t.due_date) return false;
            const days = getDaysUntil(t.due_date);
            // Show: overdue, today, tomorrow, or haute priority within 3 days
            return days <= 1 || (days <= 3 && t.priority === "haute");
          })
          .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
          .slice(0, 3);
        setAlerts(urgent);
      } catch {
        setAlerts([]);
      }
    }
    fetchUrgent();
  }, []);

  function dismiss(id) {
    const next = [...dismissed, id];
    setDismissed(next);
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
  }

  const visible = alerts.filter((a) => !dismissed.includes(a.id));

  if (visible.length === 0) return null;

  return (
    <section className="px-6 pb-6">
      <div className="max-w-5xl mx-auto space-y-3">
        <AnimatePresence>
          {visible.map((task, i) => {
            const days = getDaysUntil(task.due_date);
            const style = getAlertStyle(days, task.priority);
            const message = getAlertMessage(task, days);
            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: -10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ duration: 0.35, delay: i * 0.08 }}
                className="flex items-start gap-3 p-4 rounded-3xl border-2 shadow-sm"
                style={{ background: style.bg, borderColor: style.border }}
              >
                {/* Gorgey avatar */}
                <div className="flex-shrink-0 mt-0.5">
                  <GorgeyAvatar size={44} mood="happy" />
                </div>

                {/* Message */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider mb-0.5 font-body" style={{ color: style.dot }}>
                    🔔 Georgie te rappelle
                  </p>
                  <p className="text-sm font-body leading-snug" style={{ color: "#374151" }}>
                    {message}
                  </p>
                  <Link
                    to="/planner"
                    className="inline-flex items-center gap-1 text-xs font-bold mt-2 hover:underline"
                    style={{ color: style.dot }}
                  >
                    Voir dans le planner <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {/* Dismiss */}
                <button
                  onClick={() => dismiss(task.id)}
                  className="flex-shrink-0 p-1.5 rounded-xl hover:bg-black/5 transition mt-0.5"
                  title="Masquer"
                >
                  <X className="w-3.5 h-3.5" style={{ color: "#9CA3AF" }} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}