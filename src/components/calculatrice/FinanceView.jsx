// Application FINANCE — solveur TVM (N, I%, PV, PMT, FV) de la TI-83/84
import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, Calculator, Landmark } from "lucide-react";

const FIELDS = [
  { key: "N", label: "N (périodes)" },
  { key: "I", label: "I% (taux annuel)" },
  { key: "PV", label: "PV (valeur actuelle)" },
  { key: "PMT", label: "PMT (versement)" },
  { key: "FV", label: "FV (valeur future)" },
  { key: "PY", label: "P/Y (paiements/an)" },
  { key: "CY", label: "C/Y (compositions/an)" },
];

const SOLVABLE = ["N", "I", "PV", "PMT", "FV"];

const num = (v) => {
  const n = parseFloat(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

function balance({ N, i, PV, PMT, FV }) {
  const g = Math.pow(1 + i, N);
  if (Math.abs(i) < 1e-12) return PV + PMT * N + FV;
  return PV * g + PMT * ((g - 1) / i) + FV;
}

// Résolution du taux par balayage + bissection
function solveRate(vals) {
  const f = (rate) => {
    const i = rate / 100 / (vals.CY || 1);
    return balance({ ...vals, i });
  };
  let prev = -0.9999, prevF = f(prev);
  for (let r = -0.9999; r <= 100; r += 0.01) {
    const cur = r + 0.01;
    const curF = f(cur);
    if (Number.isFinite(prevF) && Number.isFinite(curF) && prevF * curF < 0) {
      let lo = prev, hi = cur;
      for (let k = 0; k < 200; k++) {
        const mid = (lo + hi) / 2;
        if (f(lo) * f(mid) <= 0) hi = mid;
        else lo = mid;
      }
      return (lo + hi) / 2;
    }
    prev = cur;
    prevF = curF;
  }
  return NaN;
}

export default function FinanceView({ onQuit }) {
  const [values, setValues] = useState({ N: 60, I: 4.5, PV: 15000, PMT: -280, FV: 0, PY: 12, CY: 12 });
  const [solveFor, setSolveFor] = useState("FV");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  function compute() {
    setError(null);
    const vals = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, num(v)]));
    const i = vals.I / 100 / (vals.CY || 1);
    const n = vals.N;
    try {
      let value;
      if (solveFor === "I") {
        value = solveRate(vals);
        if (!Number.isFinite(value)) throw new Error("Pas de solution pour ce taux.");
      } else if (solveFor === "FV") {
        value = -(vals.PV * Math.pow(1 + i, n) + (Math.abs(i) < 1e-12 ? vals.PMT * n : (vals.PMT * (Math.pow(1 + i, n) - 1)) / i));
      } else if (solveFor === "PV") {
        const g = Math.pow(1 + i, n);
        const pmtSum = Math.abs(i) < 1e-12 ? vals.PMT * n : (vals.PMT * (g - 1)) / i;
        value = -(vals.FV + pmtSum) / g;
      } else if (solveFor === "PMT") {
        const g = Math.pow(1 + i, n);
        value = Math.abs(i) < 1e-12 ? -(vals.FV + vals.PV) / n : (-(vals.FV + vals.PV * g) * i) / (g - 1);
      } else if (solveFor === "N") {
        if (Math.abs(i) < 1e-12) {
          value = -(vals.FV + vals.PV) / vals.PMT;
        } else {
          const a = vals.PMT / i - vals.FV;
          const b = vals.PV + vals.PMT / i;
          value = Math.log(a / b) / Math.log(1 + i);
        }
        if (!Number.isFinite(value)) throw new Error("Pas de solution pour N.");
      }
      setResult({ key: solveFor, value });
      setValues((prev) => ({ ...prev, [solveFor]: Number(value.toFixed(6)) }));
    } catch (e) {
      setResult(null);
      setError(e.message || "ERR");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl mt-4 rounded-2xl border-2 border-primary/30 bg-card shadow-xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2.5 bg-primary/10 border-b-2 border-primary/20">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <Landmark className="w-4 h-4" />
          </span>
          <p className="font-heading font-bold text-sm text-foreground">Finance — solveur TVM</p>
        </div>
        <button
          onClick={onQuit}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-xs font-bold hover:bg-secondary/80 transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Quitter
        </button>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
          {FIELDS.map((f) => (
            <label key={f.key} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-muted/40 border border-border">
              <span className="text-xs font-bold text-foreground">{f.label}</span>
              <input
                value={values[f.key]}
                onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                inputMode="decimal"
                className="w-24 text-right text-sm font-code bg-card border border-border rounded-lg px-2 py-1 text-foreground focus:outline-none focus:border-primary"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          <span className="text-xs font-bold text-muted-foreground">Calculer :</span>
          {SOLVABLE.map((k) => (
            <button
              key={k}
              onClick={() => setSolveFor(k)}
              className={`px-2.5 py-1 rounded-lg text-xs font-code font-bold transition ${
                solveFor === k ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/70"
              }`}
            >
              {k}
            </button>
          ))}
          <button
            onClick={compute}
            className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:opacity-90 transition"
          >
            <Calculator className="w-3.5 h-3.5" /> Calculer
          </button>
        </div>

        {error ? (
          <p className="text-xs text-destructive font-bold">{error}</p>
        ) : result ? (
          <div className="rounded-xl border-2 border-amber-200 bg-amber-50/50 p-3 text-center">
            <p className="text-xs font-bold text-amber-700 mb-1">{result.key} =</p>
            <p className="text-2xl font-code font-bold text-foreground">
              {Number(result.value.toFixed(6))}
              {result.key === "I" && <span className="text-sm"> %</span>}
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground font-body">
            Choisis la variable à calculer, puis lance le calcul. Les sorties d'argent (versements) sont négatives,
            les entrées positives, comme sur la TI.
          </p>
        )}
      </div>
    </motion.div>
  );
}