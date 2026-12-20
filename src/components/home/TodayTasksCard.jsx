// TodayTasksCard — compact "to do today" widget. Theme-aware.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, CalendarCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/LanguageContext";

export default function TodayTasksCard() {
  const { t } = useLanguage();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.StudyTask.list("-due_date", 50)
      .then(all => {
        const todayStr = new Date().toISOString().split("T")[0];
        const todayTasks = all.filter(t => t.due_date && t.due_date.startsWith(todayStr) && !t.completed).slice(0, 4);
        setTasks(todayTasks);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <Link to="/planner" className="block rounded-2xl bg-card border border-border p-4 shadow-sm transition hover:scale-[1.02]">
      <div className="flex items-center gap-2 mb-3">
        <CalendarCheck className="w-4 h-4 text-primary" />
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("home.todayTasks")}</p>
      </div>
      {loading ? (
        <div className="space-y-2">
          <div className="h-3 rounded bg-muted animate-pulse" />
          <div className="h-3 rounded bg-muted animate-pulse w-2/3" />
        </div>
      ) : tasks.length === 0 ? (
        <p className="text-xs font-body text-muted-foreground py-2">{t("home.noTasksToday")}</p>
      ) : (
        <ul className="space-y-1.5">
          {tasks.map(task => (
            <li key={task.id} className="flex items-center gap-2">
              <Circle className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />
              <span className="text-xs font-body text-foreground truncate flex-1">{task.title}</span>
              {task.subject && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary flex-shrink-0">{task.subject}</span>}
            </li>
          ))}
        </ul>
      )}
    </Link>
  );
}