import { Quote, Lightbulb } from "lucide-react";

export default function EssayPlanView({ result, discipline }) {
  if (!result) {
    return (
      <div className="h-full min-h-[320px] flex items-center justify-center text-center px-6">
        <p className="font-patrick text-xl text-slate-400">
          Génère une copie : le plan et ses arguments se construisent ici.
        </p>
      </div>
    );
  }

  const parts = result.parts || [];
  const accent = discipline.accent;

  return (
    <div className="space-y-4 pb-2">
      {result.problematique && (
        <div
          className="relative rounded-2xl p-4 pl-5 overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${accent}12, ${accent}04)` }}
        >
          <span className="absolute left-0 top-0 bottom-0 w-1.5" style={{ background: accent }} />
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] mb-1.5" style={{ color: accent }}>
            Problématique
          </p>
          <p className="font-body text-[13px] leading-relaxed text-slate-700 italic">{result.problematique}</p>
        </div>
      )}

      {parts.map((part, pi) => (
        <div
          key={pi}
          className="rounded-2xl bg-white/75 border border-slate-900/8 overflow-hidden"
          style={{ boxShadow: "0 1px 3px rgba(80,50,60,0.06)" }}
        >
          <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-slate-900/5" style={{ background: `${accent}08` }}>
            <span
              className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
              style={{ background: accent }}
            >
              {pi + 1}
            </span>
            <p className="font-heading font-bold text-[13px] text-slate-800">{part.title}</p>
          </div>

          <div className="px-4 py-3 space-y-3">
            {(part.arguments || []).map((arg, ai) => (
              <div key={ai} className="flex gap-2.5">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: `${accent}99` }} />
                <div className="min-w-0">
                  <p className="font-body text-[12.5px] leading-snug text-slate-700">{arg.claim}</p>
                  {arg.evidence && (
                    <p className="mt-1 inline-flex items-start gap-1.5 rounded-lg px-2 py-1 text-[11px] font-body leading-snug text-slate-500" style={{ background: `${accent}0d` }}>
                      <Quote className="w-3 h-3 shrink-0 mt-0.5" style={{ color: accent }} />
                      {arg.evidence}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {parts.length === 0 && (
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3">
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="font-body text-xs text-amber-800">
            Le plan n'a pas été généré. Relance la génération depuis le sujet.
          </p>
        </div>
      )}
    </div>
  );
}