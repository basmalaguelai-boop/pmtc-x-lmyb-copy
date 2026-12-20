import { useState } from "react";
import { Palmtree, School } from "lucide-react";
import CalendarSessionBlock from "@/components/planner/CalendarSessionBlock";
import { fmtHM, fromDateStr, holidayFor, parseHM, planDay, sessionDuration, todayStr, DAY_SHORT } from "@/lib/plannerCalendar";
import { blockedSlotsForDate, maxStudyMinutes, schoolSlotsForDate } from "@/lib/plannerSlots";
import { getColorStyles } from "@/lib/subjectColors";

const GRID_START = 6 * 60;
const GRID_END = 23 * 60;
const PX = 1;
const HOURS = Array.from({ length: (GRID_END - GRID_START) / 60 + 1 }, (_, i) => GRID_START / 60 + i);
const GRID_HEIGHT = (GRID_END - GRID_START) * PX;

function computeBreaks(sessions) {
  const sorted = sessions
    .filter((s) => parseHM(s.time) != null)
    .sort((a, b) => parseHM(a.time) - parseHM(b.time));
  const breaks = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const end = parseHM(sorted[i].time) + sessionDuration(sorted[i]);
    const next = parseHM(sorted[i + 1].time);
    if (next - end >= 10) breaks.push({ start: end, dur: Math.min(45, next - end) });
  }
  return breaks;
}

function DayHeader({ date, sessions, cap, deadlines, holiday, ferie }) {
  const isToday = date === todayStr();
  const d = fromDateStr(date);
  const load = sessions.reduce((acc, s) => acc + sessionDuration(s), 0);
  const pct = Math.min(100, Math.round((load / Math.max(30, cap)) * 100));

  return (
    <div className={`px-1.5 py-2 text-center border-l border-pink-100 first:border-l-0 ${isToday ? "bg-pink-50" : holiday ? "bg-amber-50" : "bg-white"}`}>
      <div className="flex items-center justify-center gap-1">
        <span className="text-[10px] font-bold uppercase text-muted-foreground">{DAY_SHORT[d.getDay()]}</span>
        {holiday && <Palmtree className="w-3 h-3 text-amber-500" />}
      </div>
      <p className={`text-sm font-heading font-bold ${isToday ? "text-pink-700" : "text-foreground"}`}>{d.getDate()}</p>
      <div className="h-1.5 mt-1 rounded-full bg-pink-100 overflow-hidden">
        <div className={`h-full ${pct > 90 ? "bg-rose-400" : "bg-gradient-to-r from-pink-400 to-amber-400"}`} style={{ width: `${pct}%` }} />
      </div>
      {deadlines.length > 0 && (
        <p className="text-[9px] font-bold text-rose-600 mt-0.5 truncate" title={deadlines.map((t) => t.title).join(", ")}>
          ⏰ {deadlines.length}
        </p>
      )}
      {ferie && (
        <p className="text-[8px] font-bold text-amber-600 truncate" title={ferie.label}>🏖 {ferie.label}</p>
      )}
    </div>
  );
}

export default function CalendarTimeGrid({
  dates,
  plan,
  tasks = [],
  subjectColors = {},
  timetable,
  weekReference,
  cfg = {},
  blockedSlots = [],
  commitments = [],
  holidays = [],
  publicHolidays = [],
  onMoveSession,
  onOpenSession,
  onToggleSession,
  onResizeSession,
}) {
  const [dragOver, setDragOver] = useState(null);
  const wide = dates.length > 1;

  function handleDrop(e, date) {
    e.preventDefault();
    setDragOver(null);
    try {
      const data = JSON.parse(e.dataTransfer.getData("application/json"));
      if (!data?.date || !data?.id) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const raw = GRID_START + (e.clientY - rect.top) / PX;
      const snapped = Math.max(GRID_START, Math.min(GRID_END - 15, Math.round(raw / 15) * 15));
      onMoveSession?.(data.date, data.id, date, fmtHM(snapped));
    } catch { /* ignore */ }
  }

  return (
    <div className="overflow-x-auto">
      <div className={wide ? "min-w-[860px]" : "min-w-full"}>
        {/* En-têtes des jours */}
        <div className="flex border-b border-pink-100">
          <div className="w-12 shrink-0" />
          {dates.map((date) => {
            const sessions = planDay(plan, date)?.sessions || [];
            const deadlines = tasks.filter((t) => !t.completed && t.due_date === date);
            return (
              <div key={date} className="flex-1 min-w-0">
                <DayHeader
                  date={date}
                  sessions={sessions}
                  cap={maxStudyMinutes(date, cfg)}
                  deadlines={deadlines}
                  holiday={holidayFor(date, holidays)}
                  ferie={(publicHolidays || []).find((h) => h.date === date)}
                />
              </div>
            );
          })}
        </div>

        {/* Grille horaire */}
        <div className="max-h-[62vh] overflow-y-auto">
          <div className="flex" style={{ height: GRID_HEIGHT }}>
            {/* Gouttière des heures */}
            <div className="w-12 shrink-0 relative bg-white">
              {HOURS.map((h) => (
                <div key={h} className="absolute right-1.5 -translate-y-1/2 text-[10px] font-bold text-muted-foreground tabular-nums" style={{ top: (h * 60 - GRID_START) * PX }}>
                  {fmtHM(h * 60)}
                </div>
              ))}
            </div>

            {dates.map((date) => {
              const sessions = planDay(plan, date)?.sessions || [];
              const school = holidayFor(date, holidays) ? [] : schoolSlotsForDate(date, timetable, weekReference);
              const blocks = blockedSlotsForDate(date, blockedSlots, commitments);
              const holiday = holidayFor(date, holidays);
              const breaks = computeBreaks(sessions);

              const schoolTop = school.length
                ? (Math.min(...school.map((s) => parseHM(s.start) ?? GRID_START)) - GRID_START) * PX
                : 0;
              const schoolEnd = school.length
                ? Math.max(...school.map((s) => parseHM(s.end) ?? GRID_START))
                : 0;
              const schoolHeight = Math.max(0, (schoolEnd - GRID_START) * PX - schoolTop);

              return (
                <div
                  key={date}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(date); }}
                  onDragLeave={() => setDragOver((d) => (d === date ? null : d))}
                  onDrop={(e) => handleDrop(e, date)}
                  className={`relative flex-1 min-w-0 border-l border-pink-100 ${holiday ? "bg-amber-50/50" : "bg-white"} ${
                    dragOver === date ? "ring-2 ring-inset ring-pink-400 bg-pink-50/40" : ""
                  }`}
                >
                  {HOURS.map((h) => (
                    <div key={h} className="absolute left-0 right-0 border-t border-pink-50" style={{ top: (h * 60 - GRID_START) * PX }} />
                  ))}

                  {holiday && (
                    <div className="absolute top-1 left-1 right-1 text-center">
                      <span className="text-[9px] font-bold text-amber-600 bg-amber-100/80 rounded px-1 py-0.5">🌴 Vacances</span>
                    </div>
                  )}

                  {school.length > 0 && schoolHeight > 12 && (
                    <div
                      className="absolute left-0.5 right-0.5 rounded-lg bg-slate-100/90 border border-slate-200 px-1.5 py-1 overflow-hidden pointer-events-none"
                      style={{ top: schoolTop, height: schoolHeight }}
                      title={`École ${fmtHM(parseHM(school[0].start))}–${fmtHM(schoolEnd)}`}
                    >
                      <p className="text-[9px] font-bold text-slate-500 flex items-center gap-1">
                        <School className="w-2.5 h-2.5" /> École
                      </p>
                      {schoolHeight > 40 && (
                        <p className="text-[9px] text-slate-400 mt-0.5">
                          {fmtHM(parseHM(school[0].start))}–{fmtHM(schoolEnd)}
                        </p>
                      )}
                    </div>
                  )}

                  {blocks.map((b, i) => (
                    <div
                      key={`b-${i}`}
                      className="absolute left-0.5 right-0.5 rounded-lg border border-amber-200 bg-amber-100/70 px-1.5 py-1 overflow-hidden pointer-events-none"
                      style={{ top: (b.from - GRID_START) * PX, height: Math.max(14, (b.to - b.from) * PX) }}
                      title={`${b.label} ${fmtHM(b.from)}–${fmtHM(b.to)}`}
                    >
                      <p className="text-[9px] font-bold text-amber-800 truncate">{b.label}</p>
                    </div>
                  ))}

                  {breaks.map((b, i) => (
                    <div
                      key={`p-${i}`}
                      className="absolute left-0.5 right-0.5 rounded-md border border-dashed border-slate-200 bg-slate-50/70 px-1 overflow-hidden pointer-events-none"
                      style={{ top: (b.start - GRID_START) * PX, height: Math.max(10, b.dur * PX) }}
                    >
                      <p className="text-[8px] font-bold text-slate-400">Pause</p>
                    </div>
                  ))}

                  {sessions.map((s) => (
                    <CalendarSessionBlock
                      key={s.id || `${date}-${s.time}-${s.task}`}
                      session={s}
                      date={date}
                      gridStart={GRID_START}
                      pxPerMin={PX}
                      colors={getColorStyles(s.subject, subjectColors)}
                      onOpen={onOpenSession}
                      onToggle={onToggleSession}
                      onResize={onResizeSession}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}