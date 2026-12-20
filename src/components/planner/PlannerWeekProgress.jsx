// Progression de la semaine — réutilise les calculs existants du planning
// (weekProgress / getMondayStr / daySessions) et la carte de progression de l'accueil.
import { motion } from "framer-motion";
import { CalendarDays } from "lucide-react";
import WeeklyProgressCard from "@/components/home/WeeklyProgressCard";
import {
  DAY_SHORT,
  addDaysStr,
  daySessions,
  fromDateStr,
  getMondayStr,
  sessionDuration,
  todayStr,
  weekProgress,
} from "@/lib/plannerCalendar";

export default function PlannerWeekProgress({ plan }) {
  const today = todayStr();
  const monday = getMondayStr(today);
  const week = weekProgress(plan, monday);

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDaysStr(monday, i);
    const sessions = daySessions(plan, date);
    const d = fromDateStr(date);
    return {
      date,
      label: DAY_SHORT[d.getDay()],
      num: d.getDate(),
      total: sessions.length,
      done: sessions.filter((s) => s.completed).length,
      minutes: sessions.reduce((acc, s) => acc + sessionDuration(s), 0),
      isToday: date === today,
    };
  });

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <WeeklyProgressCard />

        <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <CalendarDays className="w-4 h-4 text-primary" />
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Sessions planifiées</p>
          </div>
          <div className="flex items-baseline gap-1.5 mb-3">
            <span className="font-heading text-3xl font-bold text-foreground">
              {week.done}/{week.total}
            </span>
            <span className="text-xs text-muted-foreground font-body">sessions terminées</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden bg-muted mb-1">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${week.pct}%` }}
              transition={{ duration: 0.8 }}
              className="h-full rounded-full bg-primary"
            />
          </div>
          <p className="text-[10px] font-body text-muted-foreground">Cette semaine · {week.pct}%</p>
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border p-4 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Détail des 7 jours</p>
        {week.total === 0 ? (
          <p className="text-sm text-muted-foreground font-body">Aucune session planifiée cette semaine.</p>
        ) : (
          <ul className="divide-y divide-border">
            {days.map((day) => (
              <li key={day.date} className="flex items-center gap-3 py-2">
                <span className={`w-16 text-xs font-body ${day.isToday ? "text-primary font-bold" : "text-muted-foreground"}`}>
                  {day.label} {day.num}
                </span>
                <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: day.total ? `${(day.done / day.total) * 100}%` : "0%" }}
                  />
                </div>
                <span className="text-[11px] font-body text-muted-foreground w-28 text-right">
                  {day.total ? `${day.done}/${day.total} · ${day.minutes} min` : "—"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}