import { typesetBlock } from "@/lib/evaluationDocument";
import ExerciseDocument from "@/components/tutor/evaluation/ExerciseDocument";

// Le sujet, affiché comme une vraie feuille d'examen — pas dans le chat.
// Cliquer un exercice ouvre sa réponse dans la colonne de droite.
export default function ExamPaper({ evaluation, onFocusQuestion }) {
  if (!evaluation) return null;
  return (
    <div className="mx-auto w-full max-w-[820px] rounded-xl bg-white px-8 py-10 shadow-lg ring-1 ring-black/5">
      <header className="border-b border-slate-200 pb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
          Évaluation en conditions d'examen
        </p>
        <h1 className="mt-1 font-heading text-xl font-bold text-[#2A1F45]">{evaluation.titre}</h1>
        <p className="mt-1 text-[11px] text-slate-500 font-body">
          {evaluation.questions.length} exercices · barème {evaluation.bareme_total} points · durée conseillée{" "}
          {evaluation.duree_minutes} min
        </p>
      </header>

      {evaluation.consignes?.length > 0 && (
        <ul className="mt-4 space-y-1">
          {evaluation.consignes.map((c, i) => (
            <li key={i} className="text-[11px] leading-relaxed text-slate-600 font-body">
              • {c}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 space-y-6">
        {evaluation.questions.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => onFocusQuestion?.(q.numero)}
            className="block w-full rounded-lg text-left transition hover:bg-slate-50"
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-heading text-sm font-bold text-[#2A1F45]">Exercice {q.numero}</p>
              <p className="text-[10px] font-bold text-slate-400">
                {q.points} pt{q.points > 1 ? "s" : ""}
              </p>
            </div>
            <div
              className="mt-1 text-[13px] leading-relaxed text-slate-800 font-body [&_p]:mb-1.5"
              dangerouslySetInnerHTML={{ __html: typesetBlock(q.enonce) }}
            />
            <ExerciseDocument doc={q.document} />
            {q.choix?.length > 0 && (
              <ul className="mt-1.5 space-y-0.5">
                {q.choix.map((c, i) => (
                  <li key={i} className="text-[12px] text-slate-700 font-body">
                    {String.fromCharCode(65 + i)}. {c}
                  </li>
                ))}
              </ul>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}