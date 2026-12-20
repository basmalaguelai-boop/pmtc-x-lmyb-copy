import { useMemo, useState } from "react";
import { Eye, RotateCcw, CheckCircle2, XCircle, Calculator } from "lucide-react";
import { PROBE_MODELS, probeDefaults, probeVerdict, fmtNum } from "@/lib/sciProbe";
import SignTable from "./SignTable";
import VariationTable from "./VariationTable";
import CalcSteps from "./CalcSteps";

const RENDERERS = {
  sign_table: SignTable,
  variation_table: VariationTable,
  calc_steps: CalcSteps,
};

/**
 * InteractiveProbe — contrôle scientifique interactif.
 * L'élève modifie les valeurs, PRÉDIT le résultat, puis découvre la
 * démonstration calculée par l'application (jamais écrite par l'IA).
 */
export default function InteractiveProbe({ data }) {
  const model = PROBE_MODELS[data?.modele];
  const [values, setValues] = useState(() => probeDefaults(model));
  const [choice, setChoice] = useState(null);
  const [numberInput, setNumberInput] = useState("");
  const [revealed, setRevealed] = useState(false);

  const preview = useMemo(() => (model ? model.compute(values) : null), [model, values]);
  if (!model || !preview) return null;

  const numeric = preview.numeric != null;
  const options = Array.isArray(data.options) ? data.options : [];
  const canReveal = numeric ? numberInput.trim() !== "" : options.length === 0 || choice !== null;
  const verdict = revealed ? probeVerdict({
    modelId: data.modele,
    values,
    choice,
    options,
    bonneReponse: data.bonne_reponse,
    numberInput,
  }) : null;

  function reset() {
    setValues(probeDefaults(model));
    setChoice(null);
    setNumberInput("");
    setRevealed(false);
  }

  return (
    <div className="rounded-2xl border-2 border-[#DCD6F7] bg-white p-3">
      <p className="text-[10px] font-bold uppercase tracking-wide text-[#7C3AED]">
        {data.titre || model.label}
      </p>

      {/* Valeurs modifiables */}
      <div className="mt-2 space-y-2">
        {model.controls.map((ctrl) => (
          <label key={ctrl.id} className="block">
            <span className="flex items-center justify-between text-[11px] font-semibold text-[#2A1F45]">
              <span>{ctrl.label}</span>
              <span className="tabular-nums text-[#7C3AED]">
                {fmtNum(values[ctrl.id], 2)} {ctrl.unit || ""}
              </span>
            </span>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              step={ctrl.step}
              value={values[ctrl.id]}
              onChange={(e) => { setValues((v) => ({ ...v, [ctrl.id]: Number(e.target.value) })); setRevealed(false); }}
              className="mt-1 h-1.5 w-full cursor-pointer accent-[#7C3AED]"
            />
          </label>
        ))}
      </div>

      {/* Question de prédiction */}
      <p className="mt-3 text-sm font-semibold leading-snug text-[#2A1F45]">{data.question}</p>

      {!revealed && (
        <div className="mt-2 space-y-2">
          {numeric ? (
            <div className="flex items-center gap-2">
              <input
                value={numberInput}
                onChange={(e) => setNumberInput(e.target.value)}
                inputMode="decimal"
                placeholder="Ta prédiction…"
                className="h-9 flex-1 rounded-xl border border-[#D3C5F3] bg-white px-3 text-sm text-[#2A1F45] placeholder:text-[#9b8db8] focus:outline-none focus:ring-2 focus:ring-[#BCA6F1]/40"
              />
              <span className="text-xs font-bold text-[#7C3AED]">{preview.unit || ""}</span>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setChoice(i)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    choice === i
                      ? "border-[#7C3AED] bg-[#7C3AED] text-white"
                      : "border-[#DCD6F7] bg-[#FAF8FF] text-[#5B21B6] hover:bg-[#F1EAFF]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={() => setRevealed(true)}
            disabled={!canReveal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#6D28D9] disabled:opacity-40"
          >
            <Eye className="h-3.5 w-3.5" /> Révéler le résultat
          </button>
        </div>
      )}

      {/* Résultat calculé par l'application */}
      {revealed && verdict && (
        <div className="mt-3 space-y-2">
          <div className={`flex items-start gap-2 rounded-xl border p-2.5 ${
            verdict.correct === true
              ? "border-emerald-200 bg-emerald-50"
              : verdict.correct === false
                ? "border-amber-200 bg-amber-50"
                : "border-[#DCD6F7] bg-[#FAF8FF]"
          }`}>
            {verdict.correct === true
              ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              : verdict.correct === false
                ? <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                : <Eye className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />}
            <div className="min-w-0">
              <p className={`text-xs font-bold ${
                verdict.correct === true ? "text-emerald-700" : verdict.correct === false ? "text-amber-800" : "text-[#5B21B6]"
              }`}>
                {verdict.correct === true
                  ? "Bonne prédiction"
                  : verdict.correct === false
                    ? "Ce n'est pas ce que donne le calcul"
                    : "Résultat du calcul"}
              </p>
              {verdict.correct === false && verdict.expected && (
                <p className="mt-0.5 text-[11px] text-amber-800">Attendu : {verdict.expected}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {verdict.result.blocks.map((block, i) => {
              const Comp = RENDERERS[block.type];
              return Comp ? <Comp key={i} data={block.data} /> : null;
            })}
          </div>

          <p className="text-[11px] leading-relaxed text-[#5F5878]">{verdict.result.summary}</p>
          {verdict.result.extra ? (
            <p className="text-[11px] leading-relaxed text-[#5F5878]">{verdict.result.extra}</p>
          ) : null}

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
              <Calculator className="h-3 w-3" /> Calculé par l'application
            </span>
            <button
              onClick={reset}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DCD6F7] px-2 py-1 text-[10px] font-bold text-[#5B21B6] hover:bg-[#F1EAFF]"
            >
              <RotateCcw className="h-3 w-3" /> Recommencer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}