// Tests d'hypothèses et intervalles de confiance — menu STAT ▸ TESTS
import { dist } from "@/lib/ti84Distrib";

const f = (v) => (Number.isFinite(v) ? String(Number(v.toPrecision(6))) : "ERR");

// Écart-type et effectif d'une liste
export function summary(values) {
  const v = (values || []).filter((x) => Number.isFinite(x));
  const n = v.length;
  if (!n) return { n: 0, mean: NaN, s: NaN };
  const mean = v.reduce((a, b) => a + b, 0) / n;
  const ss = v.reduce((a, b) => a + (b - mean) ** 2, 0);
  return { n, mean, s: n > 1 ? Math.sqrt(ss / (n - 1)) : 0 };
}

export function zTest({ xbar, mu0, sigma, n }) {
  if (!(n > 0) || !(sigma > 0)) return null;
  const z = (xbar - mu0) / (sigma / Math.sqrt(n));
  const p = 2 * dist.ncdf(Math.abs(z), 1e99, 0, 1);
  return {
    type: "Z-Test",
    lines: [["μ≠", f(mu0)], ["z", f(z)], ["p", f(p)], ["x̄", f(xbar)], ["n", f(n)]],
  };
}

export function tTest({ xbar, mu0, sx, n }) {
  if (!(n > 1) || !(sx > 0)) return null;
  const t = (xbar - mu0) / (sx / Math.sqrt(n));
  const p = 2 * (1 - dist.tcdf(Math.abs(t), n - 1));
  return {
    type: "T-Test",
    lines: [["μ≠", f(mu0)], ["t", f(t)], ["p", f(p)], ["x̄", f(xbar)], ["Sx", f(sx)], ["n", f(n)]],
  };
}

export function twoSampTTest({ xbar1, sx1, n1, xbar2, sx2, n2 }) {
  if (!(n1 > 1) || !(n2 > 1)) return null;
  const a = (sx1 * sx1) / n1;
  const b = (sx2 * sx2) / n2;
  const se = Math.sqrt(a + b);
  if (!(se > 0)) return null;
  const t = (xbar1 - xbar2) / se;
  const df = (se ** 4) / ((a * a) / (n1 - 1) + (b * b) / (n2 - 1));
  const p = 2 * (1 - dist.tcdf(Math.abs(t), df));
  return {
    type: "2-SampTTest",
    lines: [["t", f(t)], ["p", f(p)], ["df", f(df)], ["x̄1", f(xbar1)], ["x̄2", f(xbar2)]],
  };
}

export function onePropZTest({ p0, x, n }) {
  if (!(n > 0) || p0 <= 0 || p0 >= 1) return null;
  const ph = x / n;
  const z = (ph - p0) / Math.sqrt((p0 * (1 - p0)) / n);
  const p = 2 * dist.ncdf(Math.abs(z), 1e99, 0, 1);
  return {
    type: "1-PropZTest",
    lines: [["p0", f(p0)], ["z", f(z)], ["p", f(p)], ["p̂", f(ph)], ["n", f(n)]],
  };
}

// Test du chi² d'adéquation : observés dans une liste, théoriques dans une autre (ou uniforme)
export function chiSquareGOF(observed, expected) {
  const o = (observed || []).filter((x) => Number.isFinite(x));
  if (!o.length) return null;
  const total = o.reduce((a, b) => a + b, 0);
  const e = (expected || []).filter((x) => Number.isFinite(x));
  const exp = e.length === o.length ? e : o.map(() => total / o.length);
  let chi2 = 0, valid = true;
  for (let i = 0; i < o.length; i++) {
    if (!(exp[i] > 0)) { valid = false; break; }
    chi2 += ((o[i] - exp[i]) ** 2) / exp[i];
  }
  if (!valid) return null;
  const df = o.length - 1;
  const p = 1 - dist.chi2cdf(chi2, df);
  return {
    type: "χ²-Test",
    lines: [["χ²", f(chi2)], ["p", f(p)], ["df", f(df)]],
  };
}

export function zInterval({ sigma, xbar, n, level = 0.95 }) {
  if (!(n > 0) || !(sigma > 0)) return null;
  const crit = dist.invN(1 - (1 - level) / 2);
  const me = crit * (sigma / Math.sqrt(n));
  return {
    type: "ZInterval",
    lines: [["bas", f(xbar - me)], ["haut", f(xbar + me)], ["x̄", f(xbar)], ["n", f(n)]],
  };
}

// Champs à saisir pour chaque test (menu STAT ▸ TESTS), préremplis avec L1/L2
export function statTestForm(index, lists) {
  const s1 = summary(lists.L1);
  const s2 = summary(lists.L2);
  const val = (v) => (Number.isFinite(v) ? String(Number(v.toPrecision(8))) : "");
  const blank = (v) => (Number.isFinite(v) ? String(Number(v.toPrecision(8))) : "1");
  switch (index) {
    case 0:
      return {
        title: "Z-Test",
        fields: [
          { label: "μ0", value: "0" },
          { label: "σ", value: blank(s1.s) },
          { label: "x̄", value: val(s1.mean) },
          { label: "n", value: val(s1.n) },
        ],
        compute: ([mu0, sigma, xbar, n]) => zTest({ mu0, sigma, xbar, n }),
      };
    case 1:
      return {
        title: "T-Test",
        fields: [
          { label: "μ0", value: "0" },
          { label: "x̄", value: val(s1.mean) },
          { label: "Sx", value: val(s1.s) },
          { label: "n", value: val(s1.n) },
        ],
        compute: ([mu0, xbar, sx, n]) => tTest({ mu0, xbar, sx, n }),
      };
    case 2:
      return {
        title: "2-SampTTest",
        fields: [
          { label: "x̄1", value: val(s1.mean) }, { label: "Sx1", value: val(s1.s) }, { label: "n1", value: val(s1.n) },
          { label: "x̄2", value: val(s2.mean) }, { label: "Sx2", value: val(s2.s) }, { label: "n2", value: val(s2.n) },
        ],
        compute: ([xbar1, sx1, n1, xbar2, sx2, n2]) => twoSampTTest({ xbar1, sx1, n1, xbar2, sx2, n2 }),
      };
    case 3:
      return {
        title: "1-PropZTest",
        fields: [
          { label: "p0", value: "0.5" },
          { label: "x", value: "" },
          { label: "n", value: val(s1.n) },
        ],
        compute: ([p0, x, n]) => onePropZTest({ p0, x, n }),
      };
    case 5:
      return {
        title: "ZInterval",
        fields: [
          { label: "σ", value: blank(s1.s) }, { label: "x̄", value: val(s1.mean) },
          { label: "n", value: val(s1.n) }, { label: "niveau", value: "0.95" },
        ],
        compute: ([sigma, xbar, n, level]) => zInterval({ sigma, xbar, n, level }),
      };
    default:
      return {
        title: "TInterval",
        fields: [
          { label: "Sx", value: val(s1.s) }, { label: "x̄", value: val(s1.mean) },
          { label: "n", value: val(s1.n) }, { label: "niveau", value: "0.95" },
        ],
        compute: ([sx, xbar, n, level]) => tInterval({ sx, xbar, n, level }),
      };
  }
}

export function tInterval({ sx, xbar, n, level = 0.95 }) {
  if (!(n > 1) || !(sx > 0)) return null;
  const crit = dist.invT(1 - (1 - level) / 2, n - 1);
  const me = crit * (sx / Math.sqrt(n));
  return {
    type: "TInterval",
    lines: [["bas", f(xbar - me)], ["haut", f(xbar + me)], ["x̄", f(xbar)], ["n", f(n)]],
  };
}