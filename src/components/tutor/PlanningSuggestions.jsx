import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { CalendarClock, AlertTriangle, BookOpen, Zap, X } from "lucide-react";

// V29 Block 2: Planning contextual suggestions
// Scans StudyTask entities, analyzes urgency, generates 2-3 actionable suggestion chips.

export default function PlanningSuggestions() {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  // Replié par défaut : le panneau ne recouvre plus la carte mentale.
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      try {
        const tasks = await base44.entities.StudyTask.filter({ completed: false });
        const now = new Date();
        const sorted = [...(tasks || [])].sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
        const result = [];

        for (const task of sorted.slice(0, 6)) {
          if (!task.due_date) continue;
          const due = new Date(task.due_date);
          const hoursUntil = (due - now) / (1000 * 60 * 60);
          if (hoursUntil < 0) continue; // skip overdue

          const isExam = /contrôle|examen|ds\b|compo|brevet|bac|évaluation/i.test(task.title + " " + (task.notes || ""));

          // Priority 1: Exam < 48h → suggest Tutor
          if (isExam && hoursUntil <= 48) {
            result.push({
              text: `Contrôle de ${task.subject} ${hoursUntil <= 24 ? "demain" : "sous 48h"} — je prépare le Tuteur ?`,
              action: "tutor",
              subject: task.subject,
              chapter: task.title,
              icon: AlertTriangle,
              color: "#EF4444",
              priority: 1,
            });
          }
          // Priority 2: Homework tomorrow → suggest Library/Tools
          else if (!isExam && hoursUntil <= 24) {
            result.push({
              text: `Devoir de ${task.subject} pour demain — ouvrir la boîte à outils ?`,
              action: "library",
              subject: task.subject,
              icon: BookOpen,
              color: "#F59E0B",
              priority: 2,
            });
          }
        }

        // If schedule is light or empty → suggest light review (Priority 3)
        if (result.length < 2) {
          result.push({
            text: "Planning allégé — 10 min de rappels mémoire ?",
            action: "quiz",
            icon: Zap,
            color: "#10B981",
            priority: 3,
          });
        }
        if (result.length < 3 && (tasks || []).length === 0) {
          result.push({
            text: "Profite-en pour avancer une œuvre au programme",
            action: "oeuvres",
            icon: BookOpen,
            color: "#8B5CF6",
            priority: 3,
          });
        }

        setSuggestions(result.sort((a, b) => (a.priority || 3) - (b.priority || 3)).slice(0, 3));
      } catch {
        setSuggestions([]);
      }
      setLoading(false);
    }
    load();
  }, []);

  function handleAction(s) {
    if (s.action === "tutor") {
      sessionStorage.setItem("tutor_auto_message", `Explique-moi ${s.chapter} en ${s.subject}`);
      navigate("/tutor");
    } else if (s.action === "library") {
      navigate("/library");
    } else if (s.action === "quiz") {
      navigate("/jeu-et-quiz?section=quiz");
    } else if (s.action === "oeuvres") {
      navigate("/oeuvres-au-programme");
    }
  }

  if (dismissed || loading || suggestions.length === 0) return null;

  // Replié : une simple pastille discrète, qui ne masque aucun nœud.
  if (!open) {
    return (
      <motion.button
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={() => setOpen(true)}
        className="absolute top-[52px] left-3 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 border border-violet-200 shadow-md text-[10px] font-bold uppercase tracking-wide text-violet-500 hover:bg-violet-50 transition dyslexia-hide"
      >
        <CalendarClock className="w-3 h-3" /> Suggestions
      </motion.button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute top-[52px] left-3 z-30 max-w-[260px] dyslexia-hide"
    >
      <div className="bg-white rounded-2xl shadow-lg border border-violet-100 p-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] font-bold uppercase tracking-wide text-violet-500 flex items-center gap-1">
            <CalendarClock className="w-3 h-3" /> Suggestions Planning
          </p>
          <button onClick={() => setOpen(false)} className="text-slate-300 hover:text-slate-500 transition">
            <X className="w-3 h-3" />
          </button>
        </div>
        <div className="space-y-1.5">
          {suggestions.map((s, i) => (
            <motion.button
              key={i}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleAction(s)}
              className="w-full flex items-start gap-2 px-2.5 py-2 rounded-xl text-left text-[11px] font-body transition"
              style={{ background: `${s.color}10`, border: `1px solid ${s.color}30` }}
            >
              <s.icon className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: s.color }} />
              <span className="text-slate-600 leading-tight">{s.text}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}