import { useState } from "react";
import { CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { gradeExercise } from "@/lib/exerciseGrading";

// Un exercice : question, réponse de l'élève, puis correction immédiate avec
// l'explication du raisonnement avant de passer au suivant.
export default function ExerciseCard({ exercise, index, total, onNext }) {
  const [choice, setChoice] = useState(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const isQcm = exercise?.type === "qcm";

  function check() {
    if (result) return;
    setResult(gradeExercise(exercise, isQcm ? choice : text));
  }

  const ready = isQcm ? choice !== null : text.trim().length > 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-wide text-[#9575E8] font-body">
          Exercice {index + 1} / {total} · {exercise?.difficulty || "moyen"}
        </p>
      </div>

      <p className="text-sm font-body font-semibold text-[#2A1F45] leading-snug whitespace-pre-wrap">
        {exercise?.question}
      </p>

      {isQcm ? (
        <div className="space-y-1.5">
          {(exercise?.choices || []).map((c, i) => {
            const chosen = choice === i;
            const right = result && i === exercise.answer_index;
            const wrong = result && chosen && i !== exercise.answer_index;
            return (
              <button
                key={i}
                onClick={() => !result && setChoice(i)}
                disabled={!!result}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-body border-2 transition ${
                  right
                    ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                    : wrong
                      ? "bg-rose-50 border-rose-300 text-rose-800"
                      : chosen
                        ? "bg-[#F5F0FF] border-[#A685E2] text-[#2A1F45]"
                        : "bg-white border-[#E5E0F5] text-[#2A1F45] hover:bg-[#F5F0FF]"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      ) : (
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ready && !result && check()}
          disabled={!!result}
          placeholder="Ta réponse…"
          className="w-full px-3 py-2 rounded-xl text-sm font-body border-2 border-[#D3C5F3] focus:outline-none focus:border-[#BCA6F1] disabled:bg-slate-50"
        />
      )}

      {!result ? (
        <button
          onClick={check}
          disabled={!ready}
          className="w-full px-3 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] transition disabled:opacity-40"
        >
          Vérifier
        </button>
      ) : (
        <div className="space-y-2">
          <div className={`flex items-start gap-2 p-2.5 rounded-xl text-xs font-body ${result.correct ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
            {result.correct ? <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
            <div className="space-y-1">
              <p className="font-bold">{result.correct ? "Bonne réponse" : "Pas encore"}</p>
              {!result.correct && result.expected && <p>Réponse attendue : {result.expected}</p>}
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-[#F5F0FF] text-xs font-body text-[#2A1F45] leading-relaxed">
            <p className="font-bold text-[#7251b8] mb-1">Pourquoi</p>
            {exercise?.explanation}
          </div>
          <button
            onClick={() => onNext?.(result.correct)}
            className="w-full px-3 py-2 rounded-xl bg-[#2A1F45] text-white text-xs font-bold hover:bg-[#3B2C63] transition flex items-center justify-center gap-1.5"
          >
            {index + 1 < total ? "Exercice suivant" : "Voir mon score"} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}