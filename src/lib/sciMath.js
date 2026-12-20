// sciMath — fonctions de calcul PURES pour les blocs scientifiques du tableau
// (tableau de variations, tableau de signes, discriminant, arbre de probabilités,
// tableau d'avancement).
//
// Aucune dépendance React/UI. Les paramètres viennent souvent de l'IA et peuvent
// donc être de type incertain (nombres en chaîne, champs manquants...) : chaque
// fonction valide ses entrées et lève une erreur explicite si elles sont
// invalides. L'appelant (SciBlock) attrape l'erreur et affiche un message discret
// plutôt que de casser l'écran.

const EPS = 1e-9;

function toNum(v, name) {
  const n = typeof v === "string" ? Number(v.trim()) : v;
  if (typeof n !== "number" || !Number.isFinite(n)) {
    throw new Error(`${name} invalide`);
  }
  return n;
}

// Arrondi d'affichage : supprime le bruit flottant (0.30000000000000004 → 0.3).
export function round6(v) {
  const r = Math.round(v * 1e6) / 1e6;
  return Object.is(r, -0) ? 0 : r;
}

/**
 * Discriminant d'un trinôme ax² + bx + c.
 * @returns {{ a:number, b:number, c:number, delta:number, roots:number[], nature:string }}
 */
export function discriminant(a, b, c) {
  const A = toNum(a, "a");
  const B = toNum(b, "b");
  const C = toNum(c, "c");
  if (Math.abs(A) < EPS) throw new Error("a doit être non nul");

  const delta = B * B - 4 * A * C;
  let roots;
  let nature;

  if (delta > EPS) {
    const s = Math.sqrt(delta);
    roots = [round6((-B - s) / (2 * A)), round6((-B + s) / (2 * A))].sort((x, y) => x - y);
    nature = "deux racines distinctes";
  } else if (Math.abs(delta) <= EPS) {
    roots = [round6(-B / (2 * A))];
    nature = "une racine double";
  } else {
    roots = [];
    nature = "aucune racine réelle";
  }

  return { a: A, b: B, c: C, delta: round6(delta), roots, nature };
}

/**
 * Tableau de signes de ax² + bx + c selon les racines.
 * points = [−∞, ...racines, +∞] ; signs[i] est le signe sur l'intervalle ]points[i], points[i+1][.
 * @returns {{ a:number, b:number, c:number, delta:number, roots:number[], nature:string,
 *             points:number[], signs:string[] }}
 */
export function signTable(a, b, c) {
  const d = discriminant(a, b, c);
  const { a: A, b: B, c: C, roots } = d;

  const poly = (x) => A * x * x + B * x + C;
  const points = [-Infinity, ...roots, Infinity];
  const signs = [];

  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i];
    const to = points[i + 1];
    let mid;
    if (!Number.isFinite(from) && !Number.isFinite(to)) mid = 0;
    else if (!Number.isFinite(from)) mid = to - 1;
    else if (!Number.isFinite(to)) mid = from + 1;
    else mid = (from + to) / 2;

    const v = poly(mid);
    if (v > EPS) signs.push("+");
    else if (v < -EPS) signs.push("-");
    else signs.push(A > 0 ? "+" : "-");
  }

  return { ...d, points, signs };
}

/**
 * Tableau de variations de la fonction x ↦ ax² + bx + c.
 * @returns {{ a:number, b:number, c:number, delta:number, roots:number[], nature:string,
 *             direction:"up"|"down", vertex:{x:number,y:number},
 *             extremum:{kind:"minimum"|"maximum", x:number, y:number},
 *             limitLeft:string, limitRight:string, fPrimeSign:string[] }}
 */
export function variationTable(a, b, c) {
  const d = discriminant(a, b, c);
  const { a: A, b: B, c: C } = d;

  const xv = -B / (2 * A);
  const yv = C - (B * B) / (4 * A);
  const up = A > 0;

  return {
    ...d,
    direction: up ? "up" : "down",
    vertex: { x: round6(xv), y: round6(yv) },
    extremum: up
      ? { kind: "minimum", x: round6(xv), y: round6(yv) }
      : { kind: "maximum", x: round6(xv), y: round6(yv) },
    // Limite du trinôme en ±∞ (signe de a).
    limitLeft: up ? "+∞" : "-∞",
    limitRight: up ? "+∞" : "-∞",
    // Signe de f'(x) de part et d'autre du sommet.
    fPrimeSign: up ? ["-", "+"] : ["+", "-"],
  };
}

/**
 * Tableau d'avancement d'une réaction chimique.
 * @param {string[]} reactifs   noms des réactifs, ex. ["H2","O2"]
 * @param {string[]} produits   noms des produits, ex. ["H2O"]
 * @param {number[]|object} n0  quantités initiales (même ordre que reactifs+produits, ou objet par espèce)
 * @param {number[]} coefficients coefficients stœchiométriques (même ordre)
 */
export function reactionProgress(reactifs, produits, n0, coefficients) {
  const R = Array.isArray(reactifs) ? reactifs.map(String) : [];
  const P = Array.isArray(produits) ? produits.map(String) : [];
  if (R.length === 0 || P.length === 0) throw new Error("réactifs ou produits manquants");

  const species = [...R, ...P];
  const coef = toNumArray(coefficients, "coefficients");
  if (coef.length !== species.length) throw new Error("coefficients incomplets");

  let initial;
  if (Array.isArray(n0)) {
    initial = toNumArray(n0, "quantités initiales");
  } else if (n0 && typeof n0 === "object") {
    initial = species.map((s) => toNum(n0[s] ?? 0, `n0(${s})`));
  } else {
    initial = species.map(() => 0);
  }
  if (initial.length !== species.length) throw new Error("quantités initiales incomplètes");

  // xmax = plus petite valeur n0(i)/coef(i) sur les réactifs consommés.
  let xmax = Infinity;
  R.forEach((_, i) => {
    if (coef[i] > 0) xmax = Math.min(xmax, initial[i] / coef[i]);
  });
  if (!Number.isFinite(xmax)) throw new Error("coefficients de réactifs invalides");

  const limitingIndices = R.map((_, i) => i).filter(
    (i) => coef[i] > 0 && Math.abs(initial[i] / coef[i] - xmax) < 1e-9
  );

  const signed = (i, amount) => (i < R.length ? -1 : 1) * coef[i] * amount;

  const rows = [
    {
      label: "État initial",
      avancement: "0",
      cells: initial.map((n) => String(round6(n))),
      final: false,
    },
    {
      label: "État en cours",
      avancement: "x",
      cells: species.map((_, i) => symExpr(round6(initial[i]), coef[i], i < R.length)),
      final: false,
    },
    {
      label: "État final",
      avancement: `x_max = ${round6(xmax)}`,
      cells: initial.map((n, i) => String(round6(n + signed(i, xmax)))),
      final: true,
    },
  ];

  return {
    species,
    coefficients: coef,
    reactantCount: R.length,
    rows,
    xmax: round6(xmax),
    limitingIndices,
    limiting: limitingIndices.map((i) => species[i]),
    // Réaction en proportions stœchiométriques : plusieurs réactifs limitants.
    stoichiometric: limitingIndices.length > 1,
  };
}

function toNumArray(arr, name) {
  if (!Array.isArray(arr)) throw new Error(`${name} invalides`);
  return arr.map((v) => toNum(v, name));
}

// Expression symbolique d'une espèce : "2 - 2x" (réactif) ou "3x" (produit).
function symExpr(n0, k, isReactant) {
  if (!Number.isFinite(n0) || !Number.isFinite(k)) throw new Error("avancement invalide");
  if (k === 0) return String(n0);
  const kStr = Math.abs(k) === 1 ? "" : String(Math.abs(k));
  const xPart = `${kStr}x`;
  if (n0 === 0) return isReactant ? `-${xPart}` : xPart;
  return `${n0} ${isReactant ? "-" : "+"} ${xPart}`;
}

/**
 * Arbre de probabilités à niveaux (chaque niveau est une distribution qui somme à 1).
 * @param {Array<Array<{label:string,p:number}>>} branches
 * @returns {{ levels:Array, levelSums:number[], valid:boolean,
 *             paths:Array<{labels:string[],p:number}>, warnings:string[] }}
 */
export function probabilityTree(branches) {
  if (!Array.isArray(branches) || branches.length === 0) {
    throw new Error("branches invalides");
  }

  const levels = branches.map((level, li) => {
    if (!Array.isArray(level) || level.length === 0) {
      throw new Error(`niveau ${li + 1} vide`);
    }
    return level.map((node, ni) => {
      const p = toNum(node?.p, `probabilité (niveau ${li + 1})`);
      if (p < -EPS || p > 1 + EPS) throw new Error(`probabilité hors de [0,1] (niveau ${li + 1})`);
      return { label: String(node?.label ?? `B${ni + 1}`), p: round6(p) };
    });
  });

  const levelSums = levels.map((l) => round6(l.reduce((s, n) => s + n.p, 0)));
  const warnings = [];
  levelSums.forEach((s, i) => {
    if (Math.abs(s - 1) > 1e-6) warnings.push(`la somme du niveau ${i + 1} vaut ${s} (≠ 1)`);
  });

  // Produit cartésien des niveaux → probabilité de chaque chemin.
  let paths = [{ labels: [], p: 1 }];
  for (const level of levels) {
    const next = [];
    for (const path of paths) {
      for (const node of level) {
        next.push({ labels: [...path.labels, node.label], p: round6(path.p * node.p) });
      }
    }
    paths = next;
  }

  return { levels, levelSums, valid: warnings.length === 0, paths, warnings };
}