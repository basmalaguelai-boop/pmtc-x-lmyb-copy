import { Timer, AlertTriangle } from "lucide-react";

const mmss = (s) => {
  const v = Math.max(0, s);
  return `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
};

// Le chronomètre de l'évaluation : temps restant, temps total (PAP inclus),
// et un avertissement clair quand il ne reste plus qu'une minute.
export default function ExamTimer({ remaining, total, pap }) {
  const pct = total > 0 ? Math.max(0, Math.min(100, (remaining / total) * 100)) : 0;
  const low = remaining <= 60;
  const expired = remaining <= 0;

  return (
    <div
      className={`rounded-2xl border-2 p-3 ${expired ? "border-rose-300 bg-rose-50" : low ? "border-amber-300 bg-amber-50" : "border-[#FDE68A] bg-[#FFFBEB]"}`}
    >
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#92400E]">
          <Timer className="h-3.5 w-3.5" /> Temps restant
        </p>
        {pap && <span className="rounded-full bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#92400E]">+1/3 temps</span>}
      </div>
      <p className={`mt-1 font-code text-3xl font-bold ${expired || low ? "text-rose-700" : "text-[#2A1F45]"}`}>
        {mmss(remaining)}
      </p>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/70">
        <div
          className={`h-full rounded-full ${low ? "bg-rose-500" : "bg-[#F59E0B]"}`}
          style={{ width: `${pct}%`, transition: "width 1s linear" }}
        />
      </div>
      <p className="mt-1 text-[10px] font-body text-[#92400E]/80">sur {mmss(total)} au total</p>
      {expired && (
        <p className="mt-1.5 flex items-start gap-1 text-[10px] font-body text-rose-700">
          <AlertTriangle className="mt-[1px] h-3 w-3 shrink-0" /> Temps écoulé — tu peux rendre ta copie.
        </p>
      )}
    </div>
  );
}