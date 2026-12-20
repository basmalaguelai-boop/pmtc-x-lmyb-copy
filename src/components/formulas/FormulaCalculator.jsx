import { useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

function InlineMath({ math }) {
  return (
    <span
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(math, { displayMode: false, throwOnError: false }),
      }}
    />
  );
}
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Calculator, RotateCcw } from "lucide-react";

// Unit conversion factors to SI base unit
const UNIT_GROUPS = {
  length: {
    label: "Longueur",
    units: { mm: 0.001, cm: 0.01, dm: 0.1, m: 1, km: 1000 },
    base: "m",
  },
  mass: {
    label: "Masse",
    units: { mg: 0.000001, g: 0.001, kg: 1, t: 1000 },
    base: "kg",
  },
  time: {
    label: "Temps",
    units: { s: 1, min: 60, h: 3600 },
    base: "s",
  },
  volume: {
    label: "Volume",
    units: { mL: 0.000001, cL: 0.00001, dL: 0.0001, L: 0.001, m3: 1 },
    base: "m³",
  },
  speed: {
    label: "Vitesse",
    units: { "m/s": 1, "km/h": 0.2778 },
    base: "m/s",
  },
};

// Map variable symbols to unit groups
const SYMBOL_UNIT_MAP = {
  d: "length", L: "length", l: "length", r: "length", h: "length", a: null, b: null, c: null,
  m: "mass",
  t: "time",
  V: "volume",
  v: "speed",
};

// Calculators per formula
const FORMULA_CALCS = {
  "perimetre-rectangle": {
    inputs: ["L", "l"],
    compute: ({ L, l }) => ({ result: 2 * (L + l), label: "P (Périmètre)", unit: "m" }),
  },
  "perimetre-cercle": {
    inputs: ["r"],
    compute: ({ r }) => ({ result: 2 * Math.PI * r, label: "P (Périmètre)", unit: "m" }),
  },
  "aire-rectangle": {
    inputs: ["L", "l"],
    compute: ({ L, l }) => ({ result: L * l, label: "A (Aire)", unit: "m²" }),
  },
  "aire-triangle": {
    inputs: ["b", "h"],
    compute: ({ b, h }) => ({ result: (b * h) / 2, label: "A (Aire)", unit: "m²" }),
  },
  "aire-cercle": {
    inputs: ["r"],
    compute: ({ r }) => ({ result: Math.PI * r * r, label: "A (Aire)", unit: "m²" }),
  },
  "vitesse-distance-temps": {
    inputs: ["d", "t"],
    compute: ({ d, t }) => ({ result: d / t, label: "v (Vitesse)", unit: "m/s" }),
  },
  "pourcentage": {
    inputs: ["p", "Total"],
    compute: ({ p, Total }) => ({ result: (p / 100) * Total, label: "Valeur", unit: "" }),
  },
  "pythagore": {
    inputs: ["a", "b"],
    compute: ({ a, b }) => ({ result: Math.sqrt(a * a + b * b), label: "c (Hypoténuse)", unit: "m" }),
  },
  "loi-ohm": {
    inputs: ["R", "I"],
    compute: ({ R, I }) => ({ result: R * I, label: "U (Tension)", unit: "V" }),
  },
  "puissance-electrique": {
    inputs: ["U", "I"],
    compute: ({ U, I }) => ({ result: U * I, label: "P (Puissance)", unit: "W" }),
  },
  "energie-cinetique": {
    inputs: ["m", "v"],
    compute: ({ m, v }) => ({ result: 0.5 * m * v * v, label: "Ec (Énergie cinétique)", unit: "J" }),
  },
  "masse-volumique": {
    inputs: ["m", "V"],
    compute: ({ m, V }) => ({ result: m / V, label: "ρ (Masse volumique)", unit: "kg/m³" }),
  },
  "concentration-molaire": {
    inputs: ["n", "V"],
    compute: ({ n, V }) => ({ result: n / V, label: "C (Concentration)", unit: "mol/L" }),
  },
  "loi-gravitation": {
    inputs: ["m", "g"],
    compute: ({ m, g }) => ({ result: m * g, label: "P (Poids)", unit: "N" }),
  },
  "volume-pave": {
    inputs: ["L", "l", "h"],
    compute: ({ L, l, h }) => ({ result: L * l * h, label: "V (Volume)", unit: "m³" }),
  },
  "volume-sphere": {
    inputs: ["r"],
    compute: ({ r }) => ({ result: (4 / 3) * Math.PI * r * r * r, label: "V (Volume)", unit: "m³" }),
  },
};

function getUnitGroup(symbol) {
  return SYMBOL_UNIT_MAP[symbol] ? UNIT_GROUPS[SYMBOL_UNIT_MAP[symbol]] : null;
}

function convertToBase(value, symbol, selectedUnit) {
  const group = getUnitGroup(symbol);
  if (!group || !selectedUnit) return value;
  return value * (group.units[selectedUnit] || 1);
}

export default function FormulaCalculator({ formula }) {
  const calc = FORMULA_CALCS[formula.id];
  const [values, setValues] = useState({});
  const [units, setUnits] = useState({});
  const [result, setResult] = useState(null);
  const [steps, setSteps] = useState([]);

  if (!calc) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        Calculateur non disponible pour cette formule.
      </div>
    );
  }

  function compute() {
    const converted = {};
    const stepLines = [];

    for (const sym of calc.inputs) {
      const raw = parseFloat(values[sym]);
      if (isNaN(raw)) return;
      const unit = units[sym];
      const group = getUnitGroup(sym);
      const base = convertToBase(raw, sym, unit);
      converted[sym] = base;

      if (group && unit && unit !== group.base) {
        stepLines.push(`${sym} = ${raw} ${unit} → ${base.toFixed(6)} ${group.base}`);
      } else {
        stepLines.push(`${sym} = ${raw}${unit ? " " + unit : ""}`);
      }
    }

    const res = calc.compute(converted);
    setSteps(stepLines);
    setResult(res);
  }

  function reset() {
    setValues({});
    setUnits({});
    setResult(null);
    setSteps([]);
  }

  const allFilled = calc.inputs.every((s) => values[s] !== undefined && values[s] !== "");

  return (
    <div className="p-4 bg-muted/30 space-y-4">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
        <Calculator className="w-3.5 h-3.5" /> Calculateur interactif
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {calc.inputs.map((sym) => {
          const group = getUnitGroup(sym);
          return (
            <div key={sym} className="space-y-1">
              <label className="text-xs font-medium text-foreground flex items-center gap-1">
                <InlineMath math={sym} />
                {group && <span className="text-muted-foreground">({group.label})</span>}
              </label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder={`Valeur de ${sym}`}
                  value={values[sym] || ""}
                  onChange={(e) => setValues((v) => ({ ...v, [sym]: e.target.value }))}
                  className="bg-background"
                />
                {group && (
                  <Select
                    value={units[sym] || group.base}
                    onValueChange={(u) => setUnits((v) => ({ ...v, [sym]: u }))}
                  >
                    <SelectTrigger className="w-24 bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(group.units).map((u) => (
                        <SelectItem key={u} value={u}>{u}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-2">
        <Button onClick={compute} disabled={!allFilled} className="flex-1 gap-2" size="sm">
          <Calculator className="w-4 h-4" /> Calculer
        </Button>
        <Button onClick={reset} variant="outline" size="sm">
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      {result && (
        <div className="rounded-xl bg-green-50 border border-green-200 p-4 space-y-2">
          <p className="text-xs font-semibold text-green-700 mb-1">📋 Raisonnement :</p>
          {steps.map((s, i) => (
            <p key={i} className="text-xs text-green-800 font-mono">→ {s}</p>
          ))}
          <div className="mt-2 pt-2 border-t border-green-200 flex items-center justify-between">
            <span className="text-sm font-medium text-green-800">{result.label}</span>
            <Badge className="bg-green-600 text-white text-base px-3 py-1">
              {result.result.toFixed(4)} {result.unit}
            </Badge>
          </div>
        </div>
      )}
    </div>
  );
}