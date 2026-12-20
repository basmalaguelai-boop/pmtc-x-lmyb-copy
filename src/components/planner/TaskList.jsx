// TaskList — Compact, minimal task list with filter tabs and pagination.
// Replaces the old heavy card-based list with sleek divider rows.
import { useState } from "react";
import { Loader2, Trash2, Check, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { getColorStyles, shortenSubject } from "@/lib/subjectColors";
import { cn } from "@/lib/utils";
import UrgencyBadge from "@/components/planner/UrgencyBadge";
import { useLanguage } from "@/lib/LanguageContext";

const PRIORITY_CONFIG = {
  haute: { labelKey: "pl.priHigh", pill: "bg-red-100 text-red-600", border: "border-red-300" },
  moyenne: { labelKey: "pl.priMedium", pill: "bg-amber-100 text-amber-600", border: "border-amber-300" },
  basse: { labelKey: "pl.priLow", pill: "bg-emerald-100 text-emerald-600", border: "border-emerald-300" },
};

function getDaysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / 86400000);
}

function isUrgentTask(t) {
  return !t.completed && (t.priority === "haute" || (t.due_date && getDaysUntil(t.due_date) <= 3));
}

const FILTERS = [
  { id: "all", labelKey: "pl.all" },
  { id: "urgent", labelKey: "pl.urgentFilter" },
  { id: "upcoming", labelKey: "pl.upcoming" },
  { id: "done", labelKey: "pl.completed" },
];

export default function TaskList({ tasks, loading, onToggleComplete, onDeleteTask, onAddFirst, subjectColors = {} }) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState("all");
  const [showAll, setShowAll] = useState(false);

  const counts = {
    all: tasks.length,
    urgent: tasks.filter(isUrgentTask).length,
    upcoming: tasks.filter(t => !t.completed && !isUrgentTask(t)).length,
    done: tasks.filter(t => t.completed).length,
  };

  const filtered = tasks.filter(t => {
    if (filter === "all") return true;
    if (filter === "urgent") return isUrgentTask(t);
    if (filter === "upcoming") return !t.completed && !isUrgentTask(t);
    if (filter === "done") return t.completed;
    return true;
  });

  // Sort: incomplete first, then by closest deadline
  const sorted = [...filtered].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const aDays = getDaysUntil(a.due_date);
    const bDays = getDaysUntil(b.due_date);
    if (aDays === null && bDays === null) return 0;
    if (aDays === null) return 1;
    if (bDays === null) return -1;
    return aDays - bDays;
  });

  const visible = showAll ? sorted : sorted.slice(0, 5);
  const hiddenCount = sorted.length - 5;

  return (
    <div className="rounded-2xl bg-white border-2 border-pink-200 mb-6 overflow-hidden">
      {/* Header + Filter tabs */}
      <div className="px-5 pt-4 pb-3 bg-gradient-to-r from-pink-50/60 to-amber-50/40">
        <h2 className="font-heading font-semibold text-lg flex items-center gap-2 mb-3">
          📋 {t("pl.myTasks")}
          <span className="text-sm font-normal text-muted-foreground">({t("pl.pendingShort", { n: counts.all - counts.done })})</span>
        </h2>
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => { setFilter(f.id); setShowAll(false); }}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-bold transition-all",
                filter === f.id
                  ? "bg-pink-200 text-pink-900"
                  : "bg-amber-100 text-amber-900 hover:bg-amber-200"
              )}
            >
              {t(f.labelKey)} ({counts[f.id]})
            </button>
          ))}
        </div>
      </div>

      {/* Task rows */}
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : sorted.length === 0 ? (
        <div className="text-center py-10 px-5">
          <p className="text-4xl mb-3">📚</p>
          <p className="text-muted-foreground text-sm">
            {filter === "done" ? t("pl.noCompleted") : t("pl.noneInCategory")}
          </p>
          {filter === "all" && (
            <button
              onClick={onAddFirst}
              className="mt-3 px-4 py-2 rounded-2xl bg-pink-100 text-pink-700 text-sm font-bold hover:bg-pink-200 transition"
            >
              + {t("pl.addFirst")}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="divide-y divide-border/50">
            {visible.map((task) => {
              const daysLeft = getDaysUntil(task.due_date);
              const isUrgent = daysLeft !== null && daysLeft <= 3 && !task.completed;
              const isOverdue = daysLeft !== null && daysLeft <= 0 && !task.completed;
              const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.moyenne;
              const subjColor = getColorStyles(task.subject, subjectColors);

              return (
                <div
                  key={task.id}
                  className={cn(
                    "group flex items-center gap-3 px-5 py-2.5 transition-colors",
                    task.completed ? "opacity-50" : "hover:bg-muted/30"
                  )}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => onToggleComplete(task)}
                    aria-label={task.completed ? t("pl.markUndoneAria", { title: task.title }) : t("pl.markDoneAria", { title: task.title })}
                    className={cn(
                      "w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors",
                      task.completed ? "bg-emerald-500 border-emerald-500" : "border-border hover:border-primary"
                    )}
                  >
                    {task.completed && <Check className="w-3 h-3 text-white" />}
                  </button>

                  {/* Title */}
                  <p className={cn("text-sm font-semibold flex-1 min-w-0 truncate text-slate-800", task.completed && "line-through text-muted-foreground")}>
                    {task.title}
                  </p>

                  {/* Subject badge */}
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full shrink-0 hidden sm:inline-flex border"
                    style={{ background: subjColor.bg, borderColor: subjColor.border, color: subjColor.text }}
                  >
                    {subjColor.emoji} {shortenSubject(task.subject)}
                  </span>

                  {/* Priority badge — icon + text, not colour alone */}
                  <UrgencyBadge level={PRIORITY_CONFIG[task.priority] ? task.priority : "moyenne"} text={t(pc.labelKey)} />

                  {/* Due date */}
                  {task.due_date && (
                    <div className="flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <span className={cn("text-xs", isUrgent && !task.completed ? "text-red-600 font-bold" : "text-muted-foreground")}>
                        {task.due_date}
                      </span>
                      {isOverdue && <UrgencyBadge level="overdue" />}
                      {!isOverdue && isUrgent && <UrgencyBadge level="urgent" text={t("pl.urgentDays", { n: daysLeft })} />}
                      {!isOverdue && !isUrgent && daysLeft !== null && !task.completed && daysLeft > 0 && (
                        <span className="text-xs text-muted-foreground">{t("pl.daysLeft", { n: daysLeft })}</span>
                      )}
                    </div>
                  )}

                  {/* Trash — hover only */}
                  <button
                    onClick={() => onDeleteTask(task)}
                    className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors shrink-0 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100"
                    aria-label={t("pl.deleteAria", { title: task.title })}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Show more / less */}
          {hiddenCount > 0 && (
            <button
              onClick={() => setShowAll(v => !v)}
              className="w-full px-5 py-2.5 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors flex items-center justify-center gap-1.5 border-t border-border/50"
            >
              {showAll ? (
                <><ChevronUp className="w-3.5 h-3.5" /> {t("pl.collapse")}</>
              ) : (
                <><ChevronDown className="w-3.5 h-3.5" /> {t("pl.expandMore", { n: hiddenCount })}</>
              )}
            </button>
          )}
        </>
      )}
    </div>
  );
}