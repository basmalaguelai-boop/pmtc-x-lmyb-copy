// Menu MODE de la TI-84 Plus CE — lignes, options et formatage des résultats
export const MODE_ROWS = [
  { key: "print", opts: ["MATHPRINT", "CLASSIC"] },
  { key: "notation", opts: ["NORMAL", "SCI", "ENG"] },
  { key: "float", opts: ["FLOAT", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] },
  { key: "angle", opts: ["RADIAN", "DEGREE"] },
  { key: "func", opts: ["FUNCTION", "PARAMETRIC", "POLAR", "SEQ"] },
  { key: "thick", opts: ["THICK", "DOT-THICK", "THIN", "DOT-THIN"] },
  { key: "seq", opts: ["SEQUENTIAL", "SIMUL"] },
  { key: "real", opts: ["REAL", "a+bi", "re^(θi)"] },
  { key: "full", opts: ["FULL", "HORIZONTAL", "GRAPH-TABLE"] },
  { key: "frac", label: "FRACTION TYPE:", opts: ["n/d", "Un/d"] },
  { key: "answers", label: "ANSWERS:", opts: ["AUTO", "DEC"] },
  { key: "statdiag", label: "STAT DIAGNOSTICS:", opts: ["OFF", "ON"] },
  { key: "statwiz", label: "STAT WIZARDS:", opts: ["ON", "OFF"] },
];

export const DEFAULT_MODE = Object.fromEntries(MODE_ROWS.map(r => [r.key, 0]));

// Applique NORMAL/SCI/ENG + nombre de décimales (FLOAT 0-9) à un résultat
export function formatResult(str, sel) {
  const v = Number(str);
  if (str === "" || str === "ERR" || !Number.isFinite(v)) return str;
  const digits = sel.float === 0 ? null : sel.float - 1;
  if (sel.notation === 0) {
    if (digits !== null) return v.toFixed(digits);
    const a = Math.abs(v);
    if (v !== 0 && (a >= 1e10 || a < 1e-3)) { const [m, e] = v.toExponential(9).split("e"); return `${Number(m)}ᴇ${Number(e)}`; }
    return String(Number(v.toPrecision(10)));
  }
  const exp = v === 0 ? 0 : Math.floor(Math.log10(Math.abs(v)));
  const e = sel.notation === 2 ? Math.floor(exp / 3) * 3 : exp;
  const m = v / 10 ** e;
  const ms = digits === null ? String(Number(m.toPrecision(10))) : m.toFixed(digits);
  return `${ms}ᴇ${e}`;
}