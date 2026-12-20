// Échantillonnage des tracés TI-84 : paramétrique, polaire, nuages de points,
// boîtes à moustaches et histogrammes (STAT PLOT).

const push = (pts, x, y, bounds) => {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  if (y < bounds.yMin - (bounds.yMax - bounds.yMin) * 2 || y > bounds.yMax + (bounds.yMax - bounds.yMin) * 2) return;
  pts.push([x, y]);
};

// Courbe paramétrique (X1T, Y1T) — points {x,y}
export function sampleParametric(xFn, yFn, tMin, tMax, bounds, samples = 300) {
  if (!xFn || !yFn) return null;
  const pts = [];
  const step = (tMax - tMin) / samples;
  for (let i = 0; i <= samples; i++) {
    const t = tMin + step * i;
    try {
      push(pts, xFn(t), yFn(t), bounds);
    } catch {
      /* ignoré */
    }
  }
  return pts.length > 1 ? pts : null;
}

// Courbe polaire r(θ) — points cartésiens
export function samplePolar(rFn, thetaMin, thetaMax, bounds, samples = 720) {
  if (!rFn) return null;
  const pts = [];
  const step = (thetaMax - thetaMin) / samples;
  for (let i = 0; i <= samples; i++) {
    const th = thetaMin + step * i;
    try {
      const r = rFn(th);
      push(pts, r * Math.cos(th), r * Math.sin(th), bounds);
    } catch {
      /* ignoré */
    }
  }
  return pts.length > 1 ? pts : null;
}

function median(arr) {
  const m = arr.length;
  if (!m) return NaN;
  const s = [...arr].sort((a, b) => a - b);
  return m % 2 ? s[(m - 1) / 2] : (s[m / 2 - 1] + s[m / 2]) / 2;
}

// Boîte à moustaches (min, Q1, Med, Q3, max)
export function boxStats(values) {
  const v = (values || []).filter((x) => Number.isFinite(x));
  if (!v.length) return null;
  const s = [...v].sort((a, b) => a - b);
  const m = s.length;
  return {
    min: s[0],
    q1: median(s.slice(0, Math.floor(m / 2))),
    med: median(s),
    q3: median(s.slice(Math.ceil(m / 2))),
    max: s[m - 1],
  };
}

// Histogramme : classes de largeur (max-min)/bins
export function histogram(values, bins = 10) {
  const v = (values || []).filter((x) => Number.isFinite(x));
  if (!v.length) return null;
  const min = Math.min(...v);
  const max = Math.max(...v);
  const width = (max - min) / bins || 1;
  const counts = Array(bins).fill(0);
  v.forEach((x) => {
    const idx = Math.min(bins - 1, Math.floor((x - min) / width));
    counts[Math.max(0, idx)] += 1;
  });
  return { min, max, width, counts, maxCount: Math.max(...counts) };
}