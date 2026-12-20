// Matrices TI-83 Premium CE : [A] à [J], opérations det, rref, ref, transpose, inverse, identité

export const MATRIX_NAMES = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

export function emptyMatrices() {
  const o = {};
  MATRIX_NAMES.forEach((n) => (o[n] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]));
  return o;
}

// Déterminant — expansion par cofacteurs (récursive)
export function det(m) {
  const n = m.length;
  if (n === 0) return 0;
  if (n === 1) return m[0][0];
  if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  let d = 0;
  for (let j = 0; j < n; j++) {
    const minor = m.slice(1).map((row) => row.filter((_, idx) => idx !== j));
    d += (j % 2 === 0 ? 1 : -1) * m[0][j] * det(minor);
  }
  return d;
}

// Transposée
export function transpose(m) {
  if (!m.length) return m;
  return m[0].map((_, j) => m.map((row) => row[j]));
}

// Multiplication matricielle
export function matMul(a, b) {
  const n = a.length, k = a[0].length, p = b[0].length;
  const r = Array(n).fill(0).map(() => Array(p).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < p; j++)
      for (let l = 0; l < k; l++) r[i][j] += a[i][l] * b[l][j];
  return r;
}

// Addition matricielle
export function matAdd(a, b) {
  return a.map((row, i) => row.map((v, j) => v + b[i][j]));
}

// Inverse via Gauss-Jordan
export function inverse(m) {
  const n = m.length;
  if (n !== m[0].length) return null;
  const aug = m.map((row, i) => [...row, ...Array(n).fill(0).map((_, j) => (i === j ? 1 : 0))]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > Math.abs(aug[pivot][col])) pivot = r;
    }
    [aug[col], aug[pivot]] = [aug[pivot], aug[col]];
    if (Math.abs(aug[col][col]) < 1e-12) return null;
    const pv = aug[col][col];
    for (let j = 0; j < 2 * n; j++) aug[col][j] /= pv;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = aug[r][col];
      for (let j = 0; j < 2 * n; j++) aug[r][j] -= f * aug[col][j];
    }
  }
  return aug.map((row) => row.slice(n));
}

// Forme échelonnée réduite (RREF) — Gauss-Jordan
export function rref(m) {
  const rows = m.length, cols = m[0].length;
  const a = m.map((row) => [...row]);
  let lead = 0;
  for (let col = 0; col < cols && lead < rows; col++) {
    let pivot = lead;
    for (let r = lead + 1; r < rows; r++) {
      if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
    }
    if (Math.abs(a[pivot][col]) < 1e-12) continue;
    [a[lead], a[pivot]] = [a[pivot], a[lead]];
    const pv = a[lead][col];
    for (let j = col; j < cols; j++) a[lead][j] /= pv;
    for (let r = 0; r < rows; r++) {
      if (r === lead) continue;
      const f = a[r][col];
      for (let j = col; j < cols; j++) a[r][j] -= f * a[lead][j];
    }
    lead++;
  }
  return a.map((row) => row.map((v) => Math.abs(v) < 1e-10 ? 0 : v));
}

// Forme échelonnée (REF) — élimination forward uniquement
export function ref(m) {
  const rows = m.length, cols = m[0].length;
  const a = m.map((row) => [...row]);
  let lead = 0;
  for (let col = 0; col < cols && lead < rows; col++) {
    let pivot = lead;
    for (let r = lead + 1; r < rows; r++) {
      if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
    }
    if (Math.abs(a[pivot][col]) < 1e-12) continue;
    [a[lead], a[pivot]] = [a[pivot], a[lead]];
    const pv = a[lead][col];
    for (let j = col; j < cols; j++) a[lead][j] /= pv;
    for (let r = lead + 1; r < rows; r++) {
      const f = a[r][col];
      for (let j = col; j < cols; j++) a[r][j] -= f * a[lead][j];
    }
    lead++;
  }
  return a.map((row) => row.map((v) => Math.abs(v) < 1e-10 ? 0 : v));
}

// Matrice identité n×n
export function identity(n) {
  return Array(n).fill(0).map((_, i) => Array(n).fill(0).map((_, j) => (i === j ? 1 : 0)));
}

// Formatage pour affichage
export function fmtNum(v) {
  if (typeof v !== "number" || !Number.isFinite(v)) return "ERR";
  const r = Math.abs(v) < 1e-10 ? 0 : v;
  return Number.isInteger(r) ? String(r) : String(Number(r.toFixed(4)));
}