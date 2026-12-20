import { useState } from "react";
import { Check, GripVertical } from "lucide-react";
import { fmtHM, parseHM, sessionDuration } from "@/lib/plannerCalendar";

const FEEDBACK_EMOJI = { maitrise: "✅", a_consolider: "🟡", difficile: "😕", pas_compris: "❌" };

export default function CalendarSessionBlock({ session, date, gridStart, pxPerMin, colors, onOpen, onToggle, onResize }) {
  const start = parseHM(session.time) ?? gridStart;
  const baseDur = sessionDuration(session);
  const [previewDur, setPreviewDur] = useState(null);
  const dur = previewDur ?? baseDur;

  const top = Math.max(0, (start - gridStart) * pxPerMin);
  const height = Math.max(24, dur * pxPerMin);
  const compact = height < 42;

  function startResize(e) {
    e.stopPropagation();
    e.preventDefault();
    const startY = e.clientY;
    const initial = baseDur;
    let last = initial;
    const move = (ev) => {
      const delta = (ev.clientY - startY) / pxPerMin;
      last = Math.min(120, Math.max(15, Math.round((initial + delta) / 5) * 5));
      setPreviewDur(last);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setPreviewDur(null);
      if (last !== initial) onResize?.(date, session.id, last);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  return (
    <div
      className="absolute left-0.5 right-0.5 z-10"
      style={{ top, height }}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("application/json", JSON.stringify({ date, id: session.id }));
        e.dataTransfer.effectAllowed = "move";
      }}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen?.(session, date)}
        onKeyDown={(e) => { if (e.key === "Enter") onOpen?.(session, date); }}
        title={`${session.subject} — ${session.task}${session.objective ? `\n${session.objective}` : ""}`}
        className={`group relative h-full w-full overflow-hidden rounded-xl border-l-4 px-1.5 py-1 text-left transition hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 cursor-grab active:cursor-grabbing ${
          session.completed ? "opacity-55" : ""
        } ${previewDur ? "ring-2 ring-pink-300" : ""}`}
        style={{ background: colors.bg, borderLeftColor: colors.border, color: colors.text }}
      >
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onToggle?.(date, session.id); }}
            aria-label={session.completed ? "Marquer comme non fait" : "Marquer comme fait"}
            className={`shrink-0 w-3.5 h-3.5 rounded border flex items-center justify-center transition ${
              session.completed ? "bg-emerald-500 border-emerald-500 text-white" : "bg-white/80 border-current"
            }`}
          >
            {session.completed && <Check className="w-2.5 h-2.5" />}
          </button>
          <span className="text-[10px] font-bold tabular-nums">{fmtHM(start)}</span>
          {session.feedback && <span className="text-[9px] ml-auto">{FEEDBACK_EMOJI[session.feedback]}</span>}
          {!session.feedback && <GripVertical className="w-2.5 h-2.5 ml-auto opacity-30" />}
        </div>

        {!compact && (
          <p className={`text-[11px] font-bold leading-tight mt-0.5 line-clamp-2 ${session.completed ? "line-through" : ""}`}>
            {session.subject}
          </p>
        )}
        <p className={`text-[10px] leading-tight ${compact ? "truncate" : "line-clamp-2"} opacity-90`}>
          {compact ? `${session.subject} · ${session.task}` : session.task}
        </p>

        {height > 74 && (
          <p className="text-[9px] opacity-70 mt-0.5">{dur} min</p>
        )}

        <span
          onPointerDown={startResize}
          className="absolute bottom-0 left-0 right-0 h-1.5 cursor-ns-resize opacity-0 group-hover:opacity-100 bg-black/20 rounded-b"
          title="Redimensionner la durée"
        />
      </div>
    </div>
  );
}