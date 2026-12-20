import { useEffect, useState } from "react";
import { BookOpen, Check, Clock, Lightbulb, MoveRight, Timer } from "lucide-react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FEEDBACK_OPTIONS, masteryMeta } from "@/lib/plannerChapters";
import { sessionDuration, todayStr, formatLongDate } from "@/lib/plannerCalendar";

export default function SessionDetailModal({ open, onClose, session, date, colors, chapter, onToggle, onFeedback, onMove, onResize }) {
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(30);
  const [moveDate, setMoveDate] = useState("");

  useEffect(() => {
    if (!session) return;
    setTime(session.time || "18:00");
    setDuration(sessionDuration(session));
    setMoveDate(date || todayStr());
  }, [session, date]);

  if (!session) return null;
  const c = colors || { bg: "#FDF2F8", border: "#F9A8D4", text: "#9D174D", emoji: "📚" };

  function launchFocus() {
    window.dispatchEvent(
      new CustomEvent("launch-focus-mode", {
        detail: {
          duration: duration * 60,
          objective: session.objective || session.task,
          taskTitle: session.task,
          subject: session.subject,
        },
      })
    );
    onClose?.();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose?.()}>
      <DialogContent className="max-w-lg max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg leading-snug">{session.task}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2 -mt-1">
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full border" style={{ background: c.bg, borderColor: c.border, color: c.text }}>
            {c.emoji} {session.subject}
          </span>
          <span className="text-[11px] text-muted-foreground">{date ? formatLongDate(date) : ""}</span>
          {chapter && (
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${masteryMeta(chapter.mastery_level).badge}`}>
              {chapter.name} · {masteryMeta(chapter.mastery_level).label}
            </span>
          )}
        </div>

        {session.reason && (
          <div className="flex items-start gap-2 rounded-2xl bg-amber-50 border border-amber-200 p-3">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 font-body leading-snug">{session.reason}</p>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-2.5">
          <div className="rounded-2xl border p-3" style={{ borderColor: c.border, background: c.bg }}>
            <p className="text-[11px] font-bold text-muted-foreground mb-1">Objectif concret</p>
            <p className="text-xs font-body leading-snug">{session.objective || "—"}</p>
          </div>
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
            <p className="text-[11px] font-bold text-amber-700 mb-1">Comment s'entraîner</p>
            <p className="text-xs font-body leading-snug">{session.method || "—"}</p>
          </div>
        </div>

        {/* Horaires */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Clock className="w-3.5 h-3.5" />
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              onBlur={() => onMove?.(date, session.id, date, time)}
              className="rounded-lg border border-border px-2 py-1 text-xs font-bold text-foreground"
            />
          </label>
          <select
            value={duration}
            onChange={(e) => { const v = Number(e.target.value); setDuration(v); onResize?.(date, session.id, v); }}
            className="rounded-lg border border-border px-2 py-1 text-xs font-bold text-foreground bg-card"
          >
            {[15, 25, 30, 45, 50, 60, 90].map((m) => (
              <option key={m} value={m}>{m} min</option>
            ))}
          </select>
          <span className="text-[11px] text-muted-foreground">Glisse le bloc ou son bord inférieur pour ajuster.</span>
        </div>

        {/* Retour d'expérience */}
        <div className="rounded-2xl border border-border/60 p-3">
          <p className="text-[11px] font-bold text-muted-foreground mb-2">Après cette session, c'était…</p>
          <div className="grid grid-cols-2 gap-1.5">
            {FEEDBACK_OPTIONS.map((f) => (
              <button
                key={f.id}
                onClick={() => onFeedback?.(date, session.id, f.id)}
                className={`flex items-center gap-1.5 rounded-xl border px-2 py-1.5 text-[11px] font-bold transition hover:brightness-95 ${f.className} ${
                  session.feedback === f.id ? "ring-2 ring-offset-1 ring-pink-400" : ""
                }`}
              >
                <span>{f.emoji}</span> {f.label}
              </button>
            ))}
          </div>
          {session.feedback && (
            <p className="text-[11px] text-emerald-700 font-bold mt-2">Pris en compte : les prochaines sessions s'adaptent.</p>
          )}
        </div>

        {/* Déplacer */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-muted/40 p-2.5">
          <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
            <MoveRight className="w-3.5 h-3.5" /> Déplacer au
          </span>
          <input
            type="date"
            value={moveDate}
            onChange={(e) => setMoveDate(e.target.value)}
            className="rounded-lg border border-border px-2 py-1 text-xs bg-card"
          />
          <button
            onClick={() => onMove?.(date, session.id, moveDate, session.time)}
            className="px-2.5 py-1 rounded-lg bg-pink-500 text-white text-[11px] font-bold hover:bg-pink-600 transition"
          >
            Déplacer
          </button>
        </div>

        {session.library_resource?.title && (
          <div className="rounded-2xl border p-3" style={{ borderColor: c.border, background: c.bg }}>
            <p className="text-[11px] font-bold text-muted-foreground mb-1">Fiche associée</p>
            {session.library_resource.file_url ? (
              <a href={session.library_resource.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:underline">
                <BookOpen className="w-3.5 h-3.5" /> {session.library_resource.title}
              </a>
            ) : (
              <Link to="/library" onClick={onClose} className="flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:underline">
                <BookOpen className="w-3.5 h-3.5" /> Voir la bibliothèque
              </Link>
            )}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => onToggle?.(date, session.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold transition ${
              session.completed
                ? "bg-muted text-muted-foreground hover:bg-muted/70"
                : "bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg"
            }`}
          >
            <Check className="w-4 h-4" /> {session.completed ? "Marquer comme non fait" : "Marquer comme fait"}
          </button>
          <button
            onClick={launchFocus}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 text-white text-sm font-bold hover:shadow-lg transition"
          >
            <Timer className="w-4 h-4" /> Lancer le focus
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}