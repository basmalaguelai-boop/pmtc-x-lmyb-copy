import { useMemo } from "react";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, BookMarked, CalendarClock, Flame, GraduationCap, Palmtree, School, Sparkles, Target, TrendingUp } from "lucide-react";
import {
  chaptersNeedingAttention,
  daysBetween,
  daySessions,
  formatDayLabel,
  gradeStrategy,
  holidayStatus,
  nextExam,
  sessionDuration,
  todayStr,
  weekProgress,
  getMondayStr,
} from "@/lib/plannerCalendar";
import { maxStudyMinutes } from "@/lib/plannerSlots";
import { masteryMeta } from "@/lib/plannerChapters";

function Stat({ icon: Icon, label, value, tone = "pink" }) {
  const tones = {
    pink: "bg-pink-100 text-pink-700",
    amber: "bg-amber-100 text-amber-700",
    emerald: "bg-emerald-100 text-emerald-700",
    sky: "bg-sky-100 text-sky-700",
  };
  return (
    <div className="flex items-center gap-2">
      <span className={`w-7 h-7 rounded-xl flex items-center justify-center ${tones[tone]}`}>
        <Icon className="w-3.5 h-3.5" />
      </span>
      <div className="leading-tight">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className="text-xs font-bold text-foreground">{value}</p>
      </div>
    </div>
  );
}

export default function PlannerDashboard({ profile, plan, constraints, schoolCalendar, tasks = [], chapters = [], conflicts = [], onOpenSchool, onOpenChapters }) {
  const today = todayStr();
  const holidays = schoolCalendar?.holidays || [];
  const status = holidayStatus(today, holidays);
  const exam = nextExam(schoolCalendar?.exams || [], today);
  const grade = gradeStrategy(profile?.level);

  const cfg = useMemo(
    () => ({ constraints: constraints || {}, holidays }),
    [constraints, holidays]
  );

  const todayList = daySessions(plan, today);
  const todayMinutes = todayList.reduce((acc, s) => acc + sessionDuration(s), 0);
  const cap = maxStudyMinutes(today, cfg);
  const loadPct = Math.min(100, Math.round((todayMinutes / cap) * 100));
  const progress = weekProgress(plan, getMondayStr(today));
  const attention = chaptersNeedingAttention(chapters, today, 3);

  const nextDeadline = useMemo(() => {
    return [...tasks]
      .filter((t) => !t.completed && t.due_date && t.due_date >= today)
      .sort((a, b) => a.due_date.localeCompare(b.due_date))[0] || null;
  }, [tasks, today]);

  const modeLabel = status.active ? "Mode vacances" : "Mode école";
  const nextToday = todayList.find((s) => !s.completed);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-3">
        {/* Salutation + mode */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="xl:col-span-2 rounded-3xl bg-gradient-to-br from-pink-100 via-pink-50 to-amber-50 border border-pink-200 p-5 sm:p-6 shadow-sm"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-pink-600">Bonjour {profile?.first_name || "toi"} 👋</p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-pink-950 mt-1">
            {!plan?.days?.length
              ? "Ton coach est prêt"
              : status.active
              ? "Tes vacances sont organisées"
              : "Ton planning est prêt"}
          </h1>
          <p className="text-sm text-pink-800/80 font-body mt-1.5 max-w-xl">
            {!plan?.days?.length
              ? "Génère ton planning : les sessions seront placées dans tes vrais créneaux libres, autour de tes cours."
              : status.active
              ? `Objectifs répartis sur les ${status.daysRemaining} jours restants de vacances, sans surcharge.`
              : grade.focus[0]}
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-pink-200 text-xs font-bold text-pink-800">
              {status.active ? <Palmtree className="w-3.5 h-3.5" /> : <School className="w-3.5 h-3.5" />}
              {modeLabel}
            </span>
            {status.active && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-200 text-xs font-bold text-amber-800">
                <CalendarClock className="w-3.5 h-3.5" />
                {status.daysRemaining} jour{status.daysRemaining > 1 ? "s" : ""} restant{status.daysRemaining > 1 ? "s" : ""}
              </span>
            )}
            {!status.active && status.next && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-pink-200 text-xs font-bold text-pink-800">
                <Palmtree className="w-3.5 h-3.5" />
                Vacances dans {status.daysToNext} j
              </span>
            )}
            {exam && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700">
                <GraduationCap className="w-3.5 h-3.5" />
                {exam.label} · J-{exam.days}
              </span>
            )}
            <button
              onClick={onOpenSchool}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-pink-200 text-xs font-bold text-pink-700 hover:bg-pink-50 transition"
            >
              Calendrier scolaire <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {status.unconfirmed > 0 && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              {status.unconfirmed} date(s) de vacances importée(s) à confirmer
            </p>
          )}
        </motion.div>

        {/* Aujourd'hui */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-3xl bg-card border border-border/60 p-5 shadow-sm flex flex-col"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="w-7 h-7 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center">
              <Target className="w-3.5 h-3.5" />
            </span>
            <h2 className="font-heading font-bold text-sm">Aujourd'hui</h2>
            <span className="ml-auto text-[11px] font-bold text-muted-foreground">{formatDayLabel(today)}</span>
          </div>

          {todayList.length === 0 ? (
            <p className="text-xs text-muted-foreground font-body py-3">
              Aucune session prévue. Ton coach garde ta journée libre.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {todayList.slice(0, 4).map((s) => (
                <li key={s.id} className={`flex items-start gap-2 text-xs ${s.completed ? "line-through text-muted-foreground" : ""}`}>
                  <span className="text-[11px] font-bold text-pink-600 shrink-0 w-9">{s.time}</span>
                  <span className="font-body leading-snug">{s.task}</span>
                </li>
              ))}
              {todayList.length > 4 && (
                <li className="text-[11px] text-muted-foreground pl-11">+{todayList.length - 4} autre(s)</li>
              )}
            </ul>
          )}

          <div className="mt-auto pt-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground mb-1">
              <span>Charge du jour</span>
              <span>{Math.round(todayMinutes)} min / {Math.round(cap)} min</span>
            </div>
            <div className="h-2 rounded-full bg-pink-100 overflow-hidden">
              <div
                className={`h-full rounded-full ${loadPct > 90 ? "bg-rose-400" : "bg-gradient-to-r from-pink-400 to-amber-400"}`}
                style={{ width: `${Math.max(3, loadPct)}%` }}
              />
            </div>
            {nextToday && (
              <p className="text-[11px] text-muted-foreground mt-2 leading-snug">
                Prochaine étape : <span className="font-bold text-foreground">{nextToday.subject}</span> à {nextToday.time}
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Deuxième rangée */}
      <div className="grid gap-4 md:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl bg-card border border-border/60 p-5 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
            <h2 className="font-heading font-bold text-sm">Progression de la semaine</h2>
          </div>
          <div className="flex items-end gap-2">
            <p className="font-heading text-3xl font-bold text-emerald-700">{progress.pct}%</p>
            <p className="text-xs text-muted-foreground mb-1.5">{progress.done} / {progress.total} sessions</p>
          </div>
          <div className="h-2.5 rounded-full bg-emerald-100 overflow-hidden mt-2">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400" style={{ width: `${Math.max(2, progress.pct)}%` }} />
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <Stat icon={Flame} label="Sessions terminées" value={progress.done} tone="emerald" />
            <Stat icon={CalendarClock} label="Restantes" value={Math.max(0, progress.total - progress.done)} tone="amber" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-3xl bg-card border border-border/60 p-5 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <BookMarked className="w-3.5 h-3.5" />
            </span>
            <h2 className="font-heading font-bold text-sm">Chapitres à retravailler</h2>
            <button onClick={onOpenChapters} className="ml-auto text-[11px] font-bold text-pink-600 hover:underline">
              Gérer
            </button>
          </div>
          {attention.length === 0 ? (
            <p className="text-xs text-muted-foreground font-body">
              Aucun chapitre fragile. Ajoute tes chapitres pour des révisions plus précises.
            </p>
          ) : (
            <ul className="space-y-2">
              {attention.map((c) => {
                const meta = masteryMeta(c.mastery_level);
                return (
                  <li key={c.id || `${c.subject}-${c.name}`} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: meta.dot }} />
                    <span className="text-xs font-body truncate flex-1">{c.name}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${meta.badge}`}>{meta.label}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-3xl bg-card border border-border/60 p-5 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="w-7 h-7 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <h2 className="font-heading font-bold text-sm">Prochaine échéance</h2>
          </div>
          {nextDeadline ? (
            <>
              <p className="text-sm font-bold text-foreground leading-snug">{nextDeadline.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{nextDeadline.subject} · {formatDayLabel(nextDeadline.due_date)}</p>
              <p className="text-xs font-bold text-sky-700 mt-2">
                {daysBetween(today, nextDeadline.due_date) === 0
                  ? "C'est aujourd'hui"
                  : `Dans ${daysBetween(today, nextDeadline.due_date)} jour(s)`}
              </p>
            </>
          ) : (
            <p className="text-xs text-muted-foreground font-body">Aucune échéance enregistrée.</p>
          )}

          {conflicts.length > 0 && (
            <div className="mt-3 rounded-2xl bg-rose-50 border border-rose-200 p-2.5">
              <p className="text-[11px] font-bold text-rose-700 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" /> {conflicts.length} objectif(s) ne rentrent pas
              </p>
              <p className="text-[11px] text-rose-600 mt-1 leading-snug">{conflicts[0].reason}</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}