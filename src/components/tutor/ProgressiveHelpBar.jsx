import { useState } from "react";
import { LifeBuoy, Check, RotateCcw } from "lucide-react";

// Aide progressive : quatre marches, dans cet ordre strict — piste, indice
// précis, méthode, puis correction complète. L'élève demande UNE marche à la
// fois ; le corrigé n'arrive que s'il le demande explicitement.
const LADDER = [
  { id: "piste", label: "Piste", prompt: "Donne-moi juste une piste pour démarrer, sans me donner la réponse." },
  { id: "indice", label: "Indice précis", prompt: "Donne-moi un indice plus précis sur l'étape exacte où je bloque, sans la réponse finale." },
  { id: "methode", label: "Méthode", prompt: "Montre-moi la méthode complète, étape par étape, sans faire les calculs à ma place." },
  { id: "correction", label: "Correction", prompt: "Je te demande la correction complète : donne-la moi expliquée étape par étape." },
];

export default function ProgressiveHelpBar({ onRequest, disabled }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const finished = step >= LADDER.length;

  function ask(i) {
    if (disabled || i !== step) return;
    onRequest?.(LADDER[i].prompt);
    setStep(i + 1);
    setOpen(false);
  }

  return (
    <div className="w-full mb-1.5">
      {open && (
        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
          {LADDER.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <button
                key={s.id}
                onClick={() => ask(i)}
                disabled={disabled || !active}
                title={active ? `Demander : ${s.label.toLowerCase()}` : done ? "Déjà utilisé" : "Demande d'abord la marche précédente"}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border-2 transition ${
                  done
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : active
                      ? "bg-[#7C3AED] text-white border-[#7C3AED] hover:bg-[#6D28D9]"
                      : "bg-white text-slate-400 border-[#E5E0F5]"
                } disabled:opacity-70`}
              >
                {done ? <Check className="w-3 h-3" /> : <span className="text-[10px]">{i + 1}</span>}
                {s.label}
              </button>
            );
          })}
          {step > 0 && (
            <button
              onClick={() => setStep(0)}
              title="Recommencer l'aide progressive"
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold text-[#7251b8] hover:bg-white border-2 border-transparent"
            >
              <RotateCcw className="w-3 h-3" /> Recommencer
            </button>
          )}
        </div>
      )}

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setOpen((v) => !v)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
            finished
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-white text-[#5B21B6] border-[#D3C5F3] hover:bg-[#F5F0FF]"
          }`}
        >
          <LifeBuoy className="w-3.5 h-3.5" />
          {finished ? "Aide progressive terminée" : `Aide progressive · ${step + 1}/4`}
        </button>
        {!finished && !open && (
          <span className="text-[10px] text-[#9575E8] font-body">
            {step === 0 ? "Une piste, puis un indice, puis la méthode" : `Prochaine marche : ${LADDER[step].label.toLowerCase()}`}
          </span>
        )}
      </div>
    </div>
  );
}