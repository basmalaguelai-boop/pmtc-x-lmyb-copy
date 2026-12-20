// Moteur mathématique partagé — évaluateur d'expressions + compilateur de graphiques
// Utilisé par TI83Simulator (home/y=), l'interpréteur TI-BASIC (ti84Basic.js)
// et les modules statistiques (ti84Tests.js).

import { DIST_JS } from "@/lib/ti84Distrib";

export const DEG = Math.PI / 180;

// Toutes les fonctions disponibles dans le moteur (distributions, arrondis, listes)
export const MATH_FUNCS = DIST_JS;

// Noms autorisés dans une expression (whitelist de sécurité)
const ALLOWED = "_lgamma|_betacf|_betai|_gammp|_fact|_binom|_npdf|_ncdf|_invStd|_invN|_bpdf|_bcdf|_ppdf|_pcdf|_tcdf|_invT|_chi2cdf|_chi2pdf|_fcdf|_round|_gcd|_lcm|_nPr|_nCr|_sum|_prod|_mean|_median|_dim|_cumSum|__L[1-6]|asin|acos|atan|sin|cos|tan|Math\\.\\w+";

function isClean(src) {
  const stripped = src.replace(new RegExp(ALLOWED, "g"), "").replace(/[\s0-9+\-*/().,<>=![\]]/g, "");
  return stripped.length === 0;
}

// Liste L1..L6 exposée comme variables du moteur
function listsPrelude(lists) {
  if (!lists) return "";
  return ["1", "2", "3", "4", "5", "6"]
    .map((n) => `const __L${n}=${JSON.stringify((lists["L" + n] || []).filter((v) => typeof v === "number"))};`)
    .join("");
}

export function normalize(expr) {
  let s = expr
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\(-\)/g, "-")
    .replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/≠/g, "!=").replace(/→/g, "")
    .replace(/ᴇ/g, "e");

  // Multiplication implicite (avant renommage des fonctions)
  s = s.replace(
    /(\d|\)|X)(?=\(|sin\(|cos\(|tan\(|asin\(|acos\(|atan\(|ln\(|log\(|√\(|abs\(|e\^\(|10\^\(|normalpdf\(|normalcdf\(|invNorm\(|invT\(|tcdf\(|χ²cdf\(|binomialpdf\(|binompdf\(|π|X)/g,
    "$1*"
  );

  s = s
    .replace(/³√\(/g, "Math.cbrt(")
    .replace(/√\(/g, "Math.sqrt(")
    .replace(/abs\(/g, "Math.abs(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/ln\(/g, "Math.log(")
    .replace(/e\^\(/g, "Math.exp(")
    .replace(/10\^\(/g, "Math.pow(10,")
    .replace(/normalpdf\(/g, "_npdf(")
    .replace(/normalcdf\(/g, "_ncdf(")
    .replace(/invNorm\(/g, "_invN(")
    .replace(/invT\(/g, "_invT(")
    .replace(/tcdf\(/g, "_tcdf(")
    .replace(/χ²cdf\(/g, "_chi2cdf(")
    .replace(/χ²pdf\(/g, "_chi2pdf(")
    .replace(/Fcdf\(/g, "_fcdf(")
    .replace(/binomialpdf\(|binompdf\(/g, "_bpdf(")
    .replace(/binomialcdf\(|binomcdf\(/g, "_bcdf(")
    .replace(/poissonpdf\(/g, "_ppdf(")
    .replace(/poissoncdf\(/g, "_pcdf(")
    .replace(/\bround\(/g, "_round(")
    .replace(/\bgcd\(/g, "_gcd(")
    .replace(/\blcm\(/g, "_lcm(")
    .replace(/\bnPr\(/g, "_nPr(")
    .replace(/\bnCr\(/g, "_nCr(")
    .replace(/\bsum\(/g, "_sum(")
    .replace(/\bprod\(/g, "_prod(")
    .replace(/\bmean\(/g, "_mean(")
    .replace(/\bmedian\(/g, "_median(")
    .replace(/\bdim\(/g, "_dim(")
    .replace(/\bcumSum\(/g, "_cumSum(")
    .replace(/{/g, "[").replace(/}/g, "]")
    .replace(/²/g, "^2").replace(/³/g, "^3")
    .replace(/\bL([1-6])\b/g, "__L$1")
    .replace(/(\d)e([-+]?\d+)/g, "$1*10**($2)")
    .replace(/π/g, "Math.PI")
    .replace(/\^/g, "**");
  return s;
}

// Évalue une expression TI-84. vars = { A: 5, B: 3, ... }, lists = { L1: [...], ... }
export function evaluate(expr, angleMode, ans, vars, lists) {
  if (!expr || !expr.trim()) return "";
  let actualExpr = expr;
  if (expr.includes("→")) actualExpr = expr.split("→")[0];
  let s = normalize(actualExpr);
  const dd = angleMode === "RADIAN" ? DEG : 1;
  s = s.replace(/°/g, `*(${dd})`);
  s = s.replace(/\bAns\b/g, `(${ans != null ? ans : 0})`);
  if (vars) {
    for (const [name, val] of Object.entries(vars)) {
      if (name === "Ans") continue;
      s = s.replace(new RegExp(`\\b${name}\\b`, "g"), `(${val})`);
    }
  }
  s = s.replace(/(?<![<>!=])=(?!=)/g, "==");
  if (!isClean(s)) return "ERR";
  const d = angleMode === "DEGREE" ? DEG : 1;
  const r = angleMode === "DEGREE" ? 1 / DEG : 1;
  try {
    const val = Function(
      `"use strict";const _D=${d},_R=${r};${MATH_FUNCS}${listsPrelude(lists)}` +
        `const sin=(x)=>Math.sin(x*_D),cos=(x)=>Math.cos(x*_D),tan=(x)=>Math.tan(x*_D),` +
        `asin=(x)=>Math.asin(x)*_R,acos=(x)=>Math.acos(x)*_R,atan=(x)=>Math.atan(x)*_R;` +
        `const π=Math.PI,e=Math.E;return (${s});`
    )();
    if (typeof val === "boolean") return val ? "1" : "0";
    if (Array.isArray(val)) return `{${val.map((v) => Number(v.toPrecision(6))).join(" ")}}`;
    if (val === undefined || val === null || Number.isNaN(val) || !Number.isFinite(val)) return "ERR";
    return String(Number(val.toPrecision(14)));
  } catch {
    return "ERR";
  }
}

// Compile une formule de suite (SEQ) — remplace u/v/w par des fonctions de lookup
export function compileSeq(formula, angleMode) {
  if (!formula || !formula.trim()) return null;
  let s = formula
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\(-\)/g, "-")
    .replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/≠/g, "!=");
  s = s.replace(/\bu\(/g, "_u(").replace(/\bv\(/g, "_v(").replace(/\bw\(/g, "_w(");
  s = s.replace(/(\d|\))n/g, "$1*n").replace(/n(\(|\d)/g, "n*$1");
  s = s.replace(/(\d|\))_([uvw])\(/g, "$1*_$2(");
  s = s
    .replace(/³√\(/g, "Math.cbrt(").replace(/√\(/g, "Math.sqrt(").replace(/abs\(/g, "Math.abs(")
    .replace(/log\(/g, "Math.log10(").replace(/ln\(/g, "Math.log(")
    .replace(/e\^\(/g, "Math.exp(").replace(/10\^\(/g, "Math.pow(10,")
    .replace(/π/g, "Math.PI").replace(/\^/g, "**");
  const d = angleMode === "DEGREE" ? DEG : 1;
  const r = angleMode === "DEGREE" ? 1 / DEG : 1;
  try {
    return Function("n", "_u", "_v", "_w", `"use strict";const _D=${d},_R=${r};${MATH_FUNCS}const sin=(v)=>Math.sin(v*_D),cos=(v)=>Math.cos(v*_D),tan=(v)=>Math.tan(v*_D),asin=(v)=>Math.asin(v)*_R,acos=(v)=>Math.acos(v)*_R,atan=(v)=>Math.atan(v)*_R;const π=Math.PI,e=Math.E;return (${s});`);
  } catch { return null; }
}

// Calcule une table de valeurs pour les suites u, v, w
export function computeSeqTable(seqData, seqType, nMin, angleMode, rowCount = 6) {
  const ns = [], us = [], vs = [], ws = [];
  const uFn = seqData.u_n ? compileSeq(seqData.u_n, angleMode) : null;
  const vFn = seqData.v_n ? compileSeq(seqData.v_n, angleMode) : null;
  const wFn = seqData.w_n ? compileSeq(seqData.w_n, angleMode) : null;
  const num = (e) => { const v = evaluate(e, angleMode, "0"); const n = parseFloat(v); return Number.isFinite(n) ? n : NaN; };
  const uI1 = seqData.u_init1 ? num(seqData.u_init1) : NaN;
  const vI1 = seqData.v_init1 ? num(seqData.v_init1) : NaN;
  const wI1 = seqData.w_init1 ? num(seqData.w_init1) : NaN;
  const uI2 = seqData.u_init2 ? num(seqData.u_init2) : NaN;
  const vI2 = seqData.v_init2 ? num(seqData.v_init2) : NaN;
  const wI2 = seqData.w_init2 ? num(seqData.w_init2) : NaN;
  const lookup = (arr, k) => { const idx = k - nMin; return idx >= 0 && idx < arr.length ? arr[idx] : undefined; };
  for (let i = 0; i < rowCount; i++) {
    const n = nMin + i;
    ns.push(n);
    const computeOne = (fn, init1, init2) => {
      if (!fn) return null;
      if (seqType === 0) return fn(n, k => lookup(us, k), k => lookup(vs, k), k => lookup(ws, k));
      if (n === nMin) return Number.isFinite(init1) ? init1 : null;
      if (seqType === 2 && n === nMin + 1) return Number.isFinite(init2) ? init2 : null;
      try { return fn(n, k => lookup(us, k), k => lookup(vs, k), k => lookup(ws, k)); } catch { return null; }
    };
    us.push(computeOne(uFn, uI1, uI2));
    vs.push(computeOne(vFn, vI1, vI2));
    ws.push(computeOne(wFn, wI1, wI2));
  }
  return { ns, us, vs, ws };
}

export function compileY(expr, angleMode) {
  if (!expr || !expr.trim()) return null;
  let s = normalize(expr).replace(/X/g, "x");
  const d = angleMode === "DEGREE" ? DEG : 1;
  const r = angleMode === "DEGREE" ? 1 / DEG : 1;
  try {
    return Function("x", `"use strict";const _D=${d},_R=${r};${MATH_FUNCS}const sin=(v)=>Math.sin(v*_D),cos=(v)=>Math.cos(v*_D),tan=(v)=>Math.tan(v*_D),asin=(v)=>Math.asin(v)*_R,acos=(v)=>Math.acos(v)*_R,atan=(v)=>Math.atan(v)*_R;const π=Math.PI,e=Math.E;return (${s});`);
  } catch {
    return null;
  }
}

// Compile une expression d'une autre variable (T en paramétrique, θ en polaire)
export function compileVar(expr, angleMode, variable) {
  if (!expr || !expr.trim()) return null;
  return compileY(expr.split(variable).join("X"), angleMode);
}

const VAR_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Comme evaluate, mais renvoie { value } ou { error } avec le type d'erreur de la TI
export function evaluateEx(expr, angleMode, ans, vars, lists) {
  if (!expr || !expr.trim()) return { value: "" };
  let src = expr.replace(/(\d|\)|[A-Zπ])(?=[A-Zπ])/g, "$1*").replace(/([A-Z])(?=\d|\(|π)/g, "$1*");
  const all = {};
  for (const c of VAR_LETTERS) all[c] = 0;
  Object.assign(all, vars || {});
  let s = normalize(src);
  const dd = angleMode === "RADIAN" ? DEG : 1;
  s = s.replace(/°/g, `*(${dd})`);
  s = s.replace(/\bAns\b/g, `(${ans != null && ans !== "" ? ans : 0})`);
  for (const [name, val] of Object.entries(all)) {
    s = s.replace(new RegExp(`\\b${name}\\b`, "g"), `(${val})`);
  }
  s = s.replace(/(?<![<>!=])=(?!=)/g, "==");
  if (!isClean(s)) return { error: "SYNTAX" };
  const d = angleMode === "DEGREE" ? DEG : 1;
  const r = angleMode === "DEGREE" ? 1 / DEG : 1;
  try {
    const val = Function(
      `"use strict";const _D=${d},_R=${r};${MATH_FUNCS}${listsPrelude(lists)}` +
        `const sin=(x)=>Math.sin(x*_D),cos=(x)=>Math.cos(x*_D),tan=(x)=>Math.tan(x*_D),` +
        `asin=(x)=>Math.asin(x)*_R,acos=(x)=>Math.acos(x)*_R,atan=(x)=>Math.atan(x)*_R;` +
        `const π=Math.PI,e=Math.E,X=0;return (${s});`
    )();
    if (typeof val === "boolean") return { value: val ? "1" : "0" };
    if (Array.isArray(val)) return { value: `{${val.map((v) => Number(v.toPrecision(6))).join(" ")}}` };
    if (typeof val !== "number") return { error: "SYNTAX" };
    if (Number.isNaN(val)) return { error: "DOMAIN" };
    if (!Number.isFinite(val)) {
      if (/Math\.log/.test(s)) return { error: "DOMAIN" };
      if (/\/|\*\*\s*\(?-/.test(s)) return { error: "DIVIDE BY 0" };
      return { error: "OVERFLOW" };
    }
    return { value: String(Number(val.toPrecision(14))) };
  } catch {
    return { error: "SYNTAX" };
  }
}