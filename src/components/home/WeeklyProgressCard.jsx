// WeeklyProgressCard — thin elegant gauge for weekly task completion. Theme-aware.

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/LanguageContext";

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day + (day === 0 ? -6 : 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function WeeklyProgressCard() {
  const { t } = useLanguage();
  const [done, setDone] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.StudyTask.list("-due_date", 100)
      .then(all => {
        const monday = getMonday(new Date());
        const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6); sunday.setHours(23, 59, 59);
        const week = all.filter(t => t.due_date && new Date(t.due_date) >= monday && new Date(t.due_date) <= sunday);
        setTotal(week.length);
        setDone(week.filter(t => t.completed).length);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <Link to="/planner" className="block rounded-2xl bg-card border border-border p-4 shadow-sm transition hover:scale-[1.02]">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="w-4 h-4 text-primary" />
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t("home.weeklyGoal")}</p>
      </div>
      <div className="flex items-baseline gap-1.5 mb-3">
        <span className="font-heading text-3xl font-bold text-foreground">{loading ? "—" : `${done}/${total}`}</span>
        <span className="text-xs text-muted-foreground font-body">{t("home.tasks")}</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden bg-muted mb-1">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }}
          className="h-full rounded-full bg-primary" />
      </div>
      <p className="text-[10px] font-body text-muted-foreground">{t("home.thisWeek")} · {pct}%</p>
    </Link>
  );
}