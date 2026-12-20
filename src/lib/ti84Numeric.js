// Méthodes numériques pour le menu CALC de la TI-84

function bisectRoot(fn, lo, hi, iter = 60) {
  let fLo = fn(lo), fHi = fn(hi);
  if (!Number.isFinite(fLo) || !Number.isFinite(fHi) || fLo * fHi > 0) return null;
  for (let i = 0; i < iter; i++) {
    const mid = (lo + hi) / 2, fMid = fn(mid);
    if (!Number.isFinite(fMid)) return null;
    if (Math.abs(fMid) < 1e-9 || (hi - lo) < 1e-9) return mid;
    if (fLo * fMid < 0) { hi = mid; fHi = fMid; } else { lo = mid; fLo = fMid; }
  }
  return (lo + hi) / 2;
}

export function scanRoot(fn, xMin, xMax, near, steps = 300) {
  let best = null, bestDist = Infinity;
  let prevX = xMin, prevF = fn(xMin);
  for (let i = 1; i <= steps; i++) {
    const x = xMin + (xMax - xMin) * i / steps, f = fn(x);
    if (Number.isFinite(prevF) && Number.isFinite(f) && prevF * f < 0) {
      const r = bisectRoot(fn, prevX, x);
      if (r != null) { const d = Math.abs(r - near); if (d < bestDist) { bestDist = d; best = r; } }
    }
    prevX = x; prevF = f;
  }
  return best;
}

export function findIntersection(f, g, xMin, xMax, near, steps = 300) {
  const h = (x) => { const a = f(x), b = g(x); return Number.isFinite(a) && Number.isFinite(b) ? a - b : NaN; };
  let best = null, bestDist = Infinity;
  let prevX = xMin, prevH = h(xMin);
  for (let i = 1; i <= steps; i++) {
    const x = xMin + (xMax - xMin) * i / steps, hv = h(x);
    if (Number.isFinite(prevH) && Number.isFinite(hv) && prevH * hv < 0) {
      const r = bisectRoot(h, prevX, x);
      if (r != null) { const d = Math.abs(r - near); if (d < bestDist) { bestDist = d; best = r; } }
    }
    prevX = x; prevH = hv;
  }
  return best;
}

function goldenExtremum(fn, lo, hi, findMin, iter = 80) {
  const gr = (Math.sqrt(5) - 1) / 2;
  let c = hi - gr * (hi - lo), d = lo + gr * (hi - lo);
  let fc = fn(c), fd = fn(d);
  for (let i = 0; i < iter; i++) {
    if (!Number.isFinite(fc) || !Number.isFinite(fd)) return null;
    const cond = findMin ? fc < fd : fc > fd;
    if (cond) { hi = d; d = c; fd = fc; c = hi - gr * (hi - lo); fc = fn(c); }
    else { lo = c; c = d; fc = fd; d = lo + gr * (hi - lo); fd = fn(d); }
  }
  return (lo + hi) / 2;
}

export function scanExtremum(fn, xMin, xMax, near, findMin, steps = 300) {
  let best = null, bestDist = Infinity;
  let pp = fn(xMin), pX = xMin, pF = fn(xMin + (xMax - xMin) / steps);
  for (let i = 2; i <= steps; i++) {
    const x = xMin + (xMax - xMin) * i / steps, f = fn(x);
    if (Number.isFinite(pp) && Number.isFinite(pF) && Number.isFinite(f)) {
      const isExt = findMin ? (pF < pp && pF < f) : (pF > pp && pF > f);
      if (isExt) { const d = Math.abs(pX - near); if (d < bestDist) { bestDist = d; best = pX; } }
    }
    pp = pF; pX = x; pF = f;
  }
  if (best == null) return null;
  const step = (xMax - xMin) / steps;
  return goldenExtremum(fn, best - step, best + step, findMin);
}

export function derivative(fn, x, h = 1e-5) {
  const a = fn(x + h), b = fn(x - h);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return NaN;
  return (a - b) / (2 * h);
}

// Intégrale numérique (Simpson) sur [a, b] — menu CALC ▸ ∫f(x)dx
export function integrate(fn, a, b, n = 400) {
  if (!fn || !Number.isFinite(a) || !Number.isFinite(b)) return NaN;
  const steps = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / steps;
  let sum = 0;
  for (let i = 0; i <= steps; i++) {
    const x = a + h * i;
    let y;
    try {
      y = fn(x);
    } catch {
      return NaN;
    }
    if (!Number.isFinite(y)) return NaN;
    sum += y * (i === 0 || i === steps ? 1 : i % 2 === 0 ? 2 : 4);
  }
  return (h / 3) * sum;
}

// ►Frac : approximation rationnelle par fractions continues
export function toFraction(value, maxDen = 1000000) {
  if (!Number.isFinite(value)) return null;
  const sign = value < 0 ? "-" : "";
  let x = Math.abs(value);
  let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
  const tol = 1e-6 * Math.max(1, x);
  do {
    const a = Math.floor(b);
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;
    if (k2 > maxDen) break;
    h0 = h1; h1 = h2;
    k0 = k1; k1 = k2;
    if (Math.abs(b - a) < 1e-12) break;
    b = 1 / (b - a);
  } while (Math.abs(x - h1 / k1) > tol);
  if (Math.abs(x - Math.round(x)) < 1e-10) return sign + String(Math.round(x));
  if (k1 === 1) return sign + String(h1);
  return `${sign}${h1}/${k1}`;
}