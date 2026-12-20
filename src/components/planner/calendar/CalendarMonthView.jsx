import { holidayFor, monthGrid, planDay, sessionDuration, todayStr } from "@/lib/plannerCalendar";
import { getColorStyles, shortenSubject } from "@/lib/subjectColors";

const WEEK_LABELS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

export default function CalendarMonthView({ anchor, plan, tasks = [], subjectColors = {}, holidays = [], onOpenSession, onMoveSession, onSelectDay }) {
  const today = todayStr();
  const d = new Date(`${anchor}T00:00:00`);
  const cells = monthGrid(d.getFullYear(), d.getMonth());

  function handleDrop(e, date) {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData("application/json"));
      if (data?.date && data?.id) onMoveSession?.(data.date, data.id, date);
    } catch { /* ignore */ }
  }

  return (
    <div className="p-2 sm:p-3">
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEK_LABELS.map((l) => (
          <div key={l} className="text-center text-[10px] font-bold text-pink-500 py-1">{l}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const day = planDay(plan, cell.date);
          const sessions = day?.sessions || [];
          const holiday = holidayFor(cell.date, holidays);
          const deadlines = tasks.filter((t) => !t.completed && t.due_date === cell.date);
          const load = sessions.reduce((acc, s) => acc + sessionDuration(s), 0);
          const isToday = cell.date === today;

          return (
            <div
              key={cell.date}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, cell.date)}
              onClick={() => onSelectDay?.(cell.date)}
              className={`min-h-[84px] rounded-xl border p-1 flex flex-col gap-0.5 cursor-pointer transition hover:border-pink-300 ${
                cell.inMonth ? "bg-white border-pink-100" : "bg-muted/40 border-transparent opacity-60"
              } ${holiday ? "bg-amber-50 border-amber-200" : ""} ${isToday ? "ring-2 ring-pink-400" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold ${isToday ? "text-pink-700" : cell.inMonth ? "text-foreground" : "text-muted-foreground"}`}>
                  {cell.day}
                </span>
                <div className="flex items-center gap-1">
                  {holiday && <span className="text-[9px]">🌴</span>}
                  {load > 0 && <span className="text-[9px] font-bold text-muted-foreground">{Math.round(load)}′</span>}
                </div>
              </div>

              <div className="flex flex-col gap-0.5 overflow-hidden">
                {sessions.slice(0, 3).map((s) => {
                  const c = getColorStyles(s.subject, subjectColors);
                  return (
                    <button
                      key={s.id}
                      draggable
                      onDragStart={(e) => {
                        e.stopPropagation();
                        e.dataTransfer.setData("application/json", JSON.stringify({ date: cell.date, id: s.id }));
                      }}
                      onClick={(e) => { e.stopPropagation(); onOpenSession?.(s, cell.date); }}
                      title={`${s.time} · ${s.task}`}
                      className={`text-[9px] font-bold px-1 py-0.5 rounded truncate text-left ${s.completed ? "opacity-50 line-through" : ""}`}
                      style={{ background: c.bg, color: c.text, borderLeft: `2px solid ${c.border}` }}
                    >
                      {c.emoji} {shortenSubject(s.subject)}
                    </button>
                  );
                })}
                {sessions.length > 3 && (
                  <span className="text-[9px] font-bold text-muted-foreground pl-1">+{sessions.length - 3}</span>
                )}
                {deadlines.slice(0, 2).map((t) => (
                  <span key={t.id} className="text-[9px] font-bold text-rose-600 truncate" title={t.title}>
                    ⏰ {t.title}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">
        Astuce : glisse une session sur un autre jour, ou clique un jour pour l'ouvrir en détail.
      </p>
    </div>
  );
}