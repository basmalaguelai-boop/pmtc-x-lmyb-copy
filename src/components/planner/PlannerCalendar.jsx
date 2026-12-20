import { useMemo, useState } from "react";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import CalendarToolbar from "@/components/planner/calendar/CalendarToolbar";
import CalendarTimeGrid from "@/components/planner/calendar/CalendarTimeGrid";
import CalendarMonthView from "@/components/planner/calendar/CalendarMonthView";
import { getColorStyles, shortenSubject } from "@/lib/subjectColors";
import {
  MONTHS_FR,
  addDaysStr,
  formatDayLabel,
  formatLongDate,
  fromDateStr,
  getMondayStr,
  toDateStr,
  todayStr,
} from "@/lib/plannerCalendar";
import { getWeekType } from "@/lib/plannerSlots";

export default function PlannerCalendar({
  plan,
  tasks = [],
  subjectColors = {},
  timetable = null,
  weekReference = null,
  constraints = {},
  schoolCalendar = null,
  blockedSlots = [],
  generating = false,
  onMoveSession,
  onResizeSession,
  onToggleSession,
  onOpenSession,
  onSetWeekType,
}) {
  const today = todayStr();
  const [view, setView] = useState("week");
  const [anchor, setAnchor] = useState(today);
  const [fullscreen, setFullscreen] = useState(false);

  const holidays = schoolCalendar?.holidays || [];
  const commitments = schoolCalendar?.commitments || [];

  const cfg = useMemo(
    () => ({
      constraints,
      timetable,
      weekReference,
      blockedSlots,
      commitments,
      holidays,
      publicHolidays: schoolCalendar?.public_holidays || [],
      preferredHours: schoolCalendar?.preferred_hours || null,
    }),
    [constraints, timetable, weekReference, blockedSlots, commitments, holidays, schoolCalendar]
  );

  const weekStart = getMondayStr(anchor);
  const weekDates = Array.from({ length: 7 }, (_, i) => addDaysStr(weekStart, i));
  const dates = view === "day" ? [anchor] : weekDates;

  const hasWeekB = (timetable?.weekB || []).some((d) => (d.slots || []).length > 0);
  const weekType = getWeekType(weekReference, weekStart);

  function shift(direction) {
    if (view === "day") setAnchor(addDaysStr(anchor, direction));
    else if (view === "week") setAnchor(addDaysStr(anchor, direction * 7));
    else {
      const d = fromDateStr(anchor);
      setAnchor(toDateStr(new Date(d.getFullYear(), d.getMonth() + direction, 1)));
    }
  }

  const label = (() => {
    if (view === "day") return formatLongDate(anchor);
    if (view === "week") return `Du ${formatDayLabel(weekStart)} au ${formatDayLabel(addDaysStr(weekStart, 6))}`;
    const d = fromDateStr(anchor);
    return `${MONTHS_FR[d.getMonth()]} ${d.getFullYear()}`;
  })();

  const sessionCount = (plan?.days || []).reduce((acc, d) => acc + (d.sessions || []).length, 0);
  const legendSubjects = [...new Set((plan?.days || []).flatMap((d) => (d.sessions || []).map((s) => s.subject)))].slice(0, 8);

  return (
    <div className={`relative rounded-3xl bg-card border border-pink-200/70 shadow-lg overflow-hidden ${fullscreen ? "fixed inset-2 z-50 lg:inset-4 flex flex-col" : ""}`}>
      <CalendarToolbar
        view={view}
        setView={setView}
        onPrev={() => shift(-1)}
        onNext={() => shift(1)}
        onToday={() => setAnchor(today)}
        label={label}
        hasWeekB={hasWeekB}
        weekType={weekType}
        onToggleWeekType={() => onSetWeekType?.(weekType === "A" ? "B" : "A")}
        plan={plan}
        fullscreen={fullscreen}
        setFullscreen={setFullscreen}
      />

      {(!plan || sessionCount === 0) && (
        <div className="px-4 py-2.5 bg-pink-50/70 border-b border-pink-100 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-pink-500 shrink-0" />
          <p className="text-[11px] text-pink-900 font-body">
            Ton coach n'a pas encore construit ton planning. Utilise « Générer mon planning » : il place les sessions dans tes vrais créneaux libres.
          </p>
        </div>
      )}

      {plan?.conflicts?.length > 0 && (
        <div className="px-4 py-2.5 bg-rose-50 border-b border-rose-200">
          <p className="text-[11px] font-bold text-rose-700 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            Tout ne rentre pas dans le temps disponible ({plan.conflicts.length} objectif(s)) — ajuste ta charge ou libère un créneau.
          </p>
          <ul className="mt-1 space-y-0.5">
            {plan.conflicts.slice(0, 3).map((c, i) => (
              <li key={i} className="text-[11px] text-rose-600">
                · {c.subject ? `${c.subject} — ` : ""}{c.task || c.reason} <span className="opacity-80">({c.reason})</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={fullscreen ? "flex-1 overflow-auto" : ""}>
        {view === "month" ? (
          <CalendarMonthView
            anchor={anchor}
            plan={plan}
            tasks={tasks}
            subjectColors={subjectColors}
            holidays={holidays}
            onOpenSession={onOpenSession}
            onMoveSession={onMoveSession}
            onSelectDay={(date) => { setAnchor(date); setView("day"); }}
          />
        ) : (
          <CalendarTimeGrid
            dates={dates}
            plan={plan}
            tasks={tasks}
            subjectColors={subjectColors}
            timetable={timetable}
            weekReference={weekReference}
            cfg={cfg}
            blockedSlots={blockedSlots}
            commitments={commitments}
            holidays={holidays}
            publicHolidays={schoolCalendar?.public_holidays || []}
            onMoveSession={onMoveSession}
            onOpenSession={onOpenSession}
            onToggleSession={onToggleSession}
            onResizeSession={onResizeSession}
          />
        )}
      </div>

      {/* Légende */}
      <div className="px-4 py-2.5 border-t border-pink-100 bg-pink-50/40 flex flex-wrap items-center gap-x-3 gap-y-1">
        {legendSubjects.map((s) => {
          const c = getColorStyles(s, subjectColors);
          return (
            <span key={s} className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground">
              <span className="w-2 h-2 rounded-full" style={{ background: c.hex }} />
              {c.emoji} {shortenSubject(s)}
            </span>
          );
        })}
        <span className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground"><span className="w-2 h-2 rounded-sm bg-slate-200" /> École</span>
        <span className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground"><span className="w-2 h-2 rounded-sm bg-amber-200" /> Engagement</span>
        <span className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground"><span className="w-2 h-2 rounded-sm border border-dashed border-slate-300" /> Pause auto</span>
      </div>

      {generating && (
        <div className="absolute inset-0 z-40 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
          <p className="text-sm font-heading font-bold text-pink-900">Ton coach construit ton planning…</p>
          <p className="text-xs text-muted-foreground">Il vérifie chaque créneau avec ton emploi du temps.</p>
        </div>
      )}
    </div>
  );
}