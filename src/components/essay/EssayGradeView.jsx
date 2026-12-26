import { Loader2, Check, ArrowUpRight } from "lucide-react";

export default function EssayGradeView({ grade, loading, discipline }) {
  const accent = discipline.accent;

  if (loading) {
    return (
      <div className="h-full min-h-[300px] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 animate-spin" style={{ color: accent }} />
        <p className="font-patrick text-lg text-slate-400">Correction de ta copie…</p>
      </div>
    );
  }

  if (!grade) {
    return (
      <div className="h-full min-h-[300px] flex items-center justify-center text-center px-6">
        <p className="font-patrick text-xl text-slate-400">
          Génère d'abord une copie, puis lance la correction.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5 pb-2">
      <div className="flex items-center gap-4 rounded-2xl p-4" style={{ background: `linear-gradient(135deg, ${accent}14, ${accent}04)` }}>
        <div
          className="w-16 h-16 rounded-full bg-white flex flex-col items-center justify-center shrink-0"
          style={{ boxShadow: `0 4px 12px ${accent}30` }}
        >
          <span className="font-heading font-bold text-xl leading-none" style={{ color: accent }}>
            {Math.round(grade.score)}
          </span>
          <span className="font-body text-[9px] text-slate-400 mt-0.5">/ 20</span>
        </div>
        <p className="font-body text-[12.5px] leading-relaxed text-slate-700">{grade.verdict}</p>
      </div>

      <div className="rounded-2xl bg-white/75 border border-slate-900/8 p-3.5 space-y-3">
        {(grade.criteria || []).map((criterion, i) => (
          <div key={i}>
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <p className="font-body text-[12px] font-bold text-slate-700">{criterion.label}</p>
              <span className="font-body text-[11px] font-bold shrink-0" style={{ color: accent }}>
                {Math.round(criterion.score)}/20
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-900/8 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.min(100, (criterion.score / 20) * 100)}%`, background: accent }}
              />
            </div>
            <p className="font-body text-[11px] text-slate-500 mt-1 leading-snug">{criterion.comment}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-emerald-700 mb-2">Points forts</p>
          <ul className="space-y-1.5">
            {(grade.strengths || []).map((item, i) => (
              <li key={i} className="flex gap-1.5 font-body text-[11.5px] leading-snug text-emerald-900">
                <Check className="w-3 h-3 shrink-0 mt-0.5" /> {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-3.5">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-rose-700 mb-2">À améliorer</p>
          <ul className="space-y-1.5">
            {(grade.improvements || []).map((item, i) => (
              <li key={i} className="flex gap-1.5 font-body text-[11.5px] leading-snug text-rose-900">
                <ArrowUpRight className="w-3 h-3 shrink-0 mt-0.5" /> {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}