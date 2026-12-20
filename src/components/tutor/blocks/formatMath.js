// Petits utilitaires de mise en forme LaTeX/chimie pour les blocs scientifiques.

// Convertit une formule chimique en LaTeX avec indices : "2H2O" → "2H_{2}O".
export function chemSub(formula) {
  return String(formula).replace(/([A-Za-z)\]])(\d+)/g, "$1_{$2}");
}

// Équation chimique complète en LaTeX : "2H_{2} + O_{2} \rightarrow 2H_{2}O".
export function reactionLatex(species, coefficients, reactantCount) {
  const side = (from, to) =>
    species
      .slice(from, to)
      .map((name, i) => {
        const k = coefficients[from + i];
        const kStr = Math.abs(k) === 1 ? "" : String(k);
        return `${kStr}${chemSub(name)}`;
      })
      .join(" + ");
  return `${side(0, reactantCount)} \\rightarrow ${side(reactantCount, species.length)}`;
}

// Écriture d'un nombre : entier sans décimale, sinon valeur arrondie telle quelle.
export function num(v) {
  return String(v);
}

// Trinôme ax² + bx + c en LaTeX (termes nuls omis).
export function polyLatex(a, b, c) {
  const term = (v, sym) => {
    if (v === 0) return null;
    const av = Math.abs(v);
    const coef = sym && av === 1 ? "" : String(av);
    return `${v < 0 ? "-" : "+"}${coef}${sym}`;
  };
  const parts = [term(a, "x^2"), term(b, "x"), term(c, "")].filter(Boolean);
  if (parts.length === 0) return "0";
  return parts
    .map((p, i) => (i === 0 && p.startsWith("+") ? p.slice(1) : p))
    .join(" ");
}

// Nombre signé mis entre parenthèses s'il est négatif : -3 → "(-3)", 2 → "2".
export function paren(v) {
  return v < 0 ? `(${v})` : String(v);
}