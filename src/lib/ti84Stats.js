export const STAT_LISTS = ["L1", "L2", "L3", "L4", "L5", "L6"];

export function emptyLists() {
  const o = {};
  STAT_LISTS.forEach((n) => (o[n] = []));
  return o;
}

export function sortList(arr, asc) {
  return [...arr].sort((a, b) => (asc ? a - b : b - a));
}

function median(arr) {
  const m = arr.length;
  if (!m) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return m % 2 ? s[(m - 1) / 2] : (s[m / 2 - 1] + s[m / 2]) / 2;
}

function fmt(v) {
  if (typeof v !== "number" || !Number.isFinite(v)) return "ERR";
  return Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(10)));
}

export function oneVarStats(vals, freqs) {
  const n = vals.length;
  if (!n) return null;
  const useF = freqs && freqs.length === n;
  let N = 0, sum = 0, sumSq = 0;
  const expanded = [];
  for (let i = 0; i < n; i++) {
    const f = useF ? freqs[i] : 1;
    N += f; sum += vals[i] * f; sumSq += vals[i] * vals[i] * f;
    const rf = Math.max(0, Math.round(f));
    for (let k = 0; k < rf; k++) expanded.push(vals[i]);
  }
  const mean = sum / N;
  let ss = 0;
  for (let i = 0; i < n; i++) { const f = useF ? freqs[i] : 1; ss += f * (vals[i] - mean) ** 2; }
  const sx = N > 1 ? Math.sqrt(ss / (N - 1)) : 0;
  const sigmax = Math.sqrt(ss / N);
  const sorted = [...expanded].sort((a, b) => a - b);
  const m = sorted.length;
  const med = median(sorted);
  const q1 = median(sorted.slice(0, Math.floor(m / 2)));
  const q3 = median(sorted.slice(Math.ceil(m / 2)));
  return {
    type: "1-Var Stats",
    lines: [
      ["x̄", fmt(mean)], ["Σx", fmt(sum)], ["Σx²", fmt(sumSq)],
      ["Sx", fmt(sx)], ["σx", fmt(sigmax)], ["n", fmt(N)],
      ["minX", fmt(sorted[0])], ["Q1", fmt(q1)], ["Med", fmt(med)],
      ["Q3", fmt(q3)], ["maxX", fmt(sorted[m - 1])],
    ],
  };
}

export function twoVarStats(xs, ys) {
  const n = Math.min(xs.length, ys.length);
  if (!n) return null;
  const X = xs.slice(0, n), Y = ys.slice(0, n);
  const sx = X.reduce((a, b) => a + b, 0), sy = Y.reduce((a, b) => a + b, 0);
  const sxx = X.reduce((a, b) => a + b * b, 0), syy = Y.reduce((a, b) => a + b * b, 0);
  const sxy = X.reduce((a, b, i) => a + b * Y[i], 0);
  const xb = sx / n, yb = sy / n;
  const ssx = X.reduce((a, b) => a + (b - xb) ** 2, 0);
  const ssy = Y.reduce((a, b) => a + (b - yb) ** 2, 0);
  return {
    type: "2-Var Stats",
    lines: [
      ["x̄", fmt(xb)], ["Σx", fmt(sx)], ["Σx²", fmt(sxx)],
      ["Sx", fmt(n > 1 ? Math.sqrt(ssx / (n - 1)) : 0)], ["σx", fmt(Math.sqrt(ssx / n))], ["n", fmt(n)],
      ["ȳ", fmt(yb)], ["Σy", fmt(sy)], ["Σy²", fmt(syy)],
      ["Sy", fmt(n > 1 ? Math.sqrt(ssy / (n - 1)) : 0)], ["σy", fmt(Math.sqrt(ssy / n))],
      ["Σxy", fmt(sxy)],
      ["minX", fmt(Math.min(...X))], ["maxX", fmt(Math.max(...X))],
      ["minY", fmt(Math.min(...Y))], ["maxY", fmt(Math.max(...Y))],
    ],
  };
}

export function linReg(xs, ys) {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return null;
  let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sx += xs[i]; sy += ys[i];
    sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; syy += ys[i] * ys[i];
  }
  const denom = n * sxx - sx * sx;
  if (denom === 0) return null;
  const a = (n * sxy - sx * sy) / denom;
  const b = (sy - a * sx) / n;
  const rDen = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
  const r = rDen === 0 ? 0 : (n * sxy - sx * sy) / rDen;
  return {
    type: "LinReg(ax+b)",
    lines: [["a", fmt(a)], ["b", fmt(b)], ["r²", fmt(r * r)], ["r", fmt(r)]],
  };
}

function solve3(M, v) {
  const a = M.map((row, i) => [...row, v[i]]);
  for (let c = 0; c < 3; c++) {
    let p = c;
    for (let r = c + 1; r < 3; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    [a[c], a[p]] = [a[p], a[c]];
    if (Math.abs(a[c][c]) < 1e-14) return null;
    for (let r = 0; r < 3; r++) {
      if (r === c) continue;
      const f = a[r][c] / a[c][c];
      for (let j = c; j < 4; j++) a[r][j] -= f * a[c][j];
    }
  }
  return [a[0][3] / a[0][0], a[1][3] / a[1][1], a[2][3] / a[2][2]];
}

// Régression quadratique y = ax² + bx + c
export function quadReg(xs, ys) {
  const n = Math.min(xs.length, ys.length);
  if (n < 3) return null;
  let sx = 0, sx2 = 0, sx3 = 0, sx4 = 0, sy = 0, sxy = 0, sx2y = 0;
  for (let i = 0; i < n; i++) {
    const x = xs[i], y = ys[i];
    sx += x; sx2 += x * x; sx3 += x ** 3; sx4 += x ** 4;
    sy += y; sxy += x * y; sx2y += x * x * y;
  }
  const coef = solve3([[n, sx, sx2], [sx, sx2, sx3], [sx2, sx3, sx4]], [sy, sxy, sx2y]);
  if (!coef) return null;
  const [c, b, a] = coef;
  const yb = sy / n;
  let ssRes = 0, ssTot = 0;
  for (let i = 0; i < n; i++) {
    const pred = a * xs[i] ** 2 + b * xs[i] + c;
    ssRes += (ys[i] - pred) ** 2;
    ssTot += (ys[i] - yb) ** 2;
  }
  const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;
  return { type: "QuadReg", lines: [["a", fmt(a)], ["b", fmt(b)], ["c", fmt(c)], ["R²", fmt(r2)]] };
}

// Régression exponentielle y = a·b^x
export function expReg(xs, ys) {
  const n = Math.min(xs.length, ys.length);
  if (n < 2 || ys.some((y) => y <= 0)) return null;
  const ly = ys.map((y) => Math.log(y));
  const fit = linReg(xs.slice(0, n), ly.slice(0, n));
  if (!fit) return null;
  const slope = Number(fit.lines[0][1]);
  const inter = Number(fit.lines[1][1]);
  return {
    type: "ExpReg",
    lines: [["a", fmt(Math.exp(inter))], ["b", fmt(Math.exp(slope))], ["r²", fit.lines[2][1]], ["r", fit.lines[3][1]]],
  };
}

// Droite de Med-Med (médianes des trois groupes)
export function medMed(xs, ys) {
  const n = Math.min(xs.length, ys.length);
  if (n < 3) return null;
  const pairs = Array.from({ length: n }, (_, i) => [xs[i], ys[i]]).sort((p, q) => p[0] - q[0]);
  const k = Math.floor(n / 3);
  const group = (arr) => ({ mx: median(arr.map((p) => p[0])), my: median(arr.map((p) => p[1])) });
  const g1 = group(pairs.slice(0, k));
  const g2 = group(pairs.slice(k, n - k));
  const g3 = group(pairs.slice(n - k));
  if (g3.mx === g1.mx) return null;
  const a = (g3.my - g1.my) / (g3.mx - g1.mx);
  const b = (g1.my + g2.my + g3.my - a * (g1.mx + g2.mx + g3.mx)) / 3;
  return { type: "Med-Med", lines: [["a", fmt(a)], ["b", fmt(b)]] };
}