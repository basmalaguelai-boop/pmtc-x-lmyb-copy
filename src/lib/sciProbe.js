import { signTable, variationTable } from "@/lib/sciMath";

// ── Modèles des contrôles interactifs ────────────────────────────────────────
// L'IA choisit un modèle et pose la question ; les valeurs affichées et le
// résultat révélé sont TOUJOURS calculés ici, par le code — jamais écrits par
// le modèle dans son texte.

const toNum = (v, fallback = 0) => {
  const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
};

export const fmtNum = (n, digits = 2) => {
  if (!Number.isFinite(n)) return "—";
  const r = Math.round(n * 10 ** digits) / 10 ** digits;
  return String(r).replace(".", ",");
};

export const PROBE_MODELS = {
  quadratic: {
    label: "Second degré — signe et variations",
    controls: [
      { id: "a", label: "a", min: -3, max: 3, step: 1, value: 1 },
      { id: "b", label: "b", min: -6, max: 6, step: 1, value: -2 },
      { id: "c", label: "c", min: -6, max: 6, step: 1, value: -3 },
    ],
    compute: (v) => {
      const a = toNum(v.a, 1);
      const b = toNum(v.b, 0);
      const c = toNum(v.c, 0);
      // a = 0 : ce n'est plus du second degré — on le dit au lieu de forcer un
      // coefficient que l'élève n'a pas choisi.
      if (a === 0) {
        return {
          blocks: [],
          summary: "a = 0 : ce n'est plus une fonction du second degré, la courbe devient une droite. Choisis une autre valeur de a.",
          numeric: null,
          extra: "",
        };
      }
      const delta = b * b - 4 * a * c;
      const sens = a > 0 ? "croissante puis décroissante" : "décroissante puis croissante";
      const branches = a > 0 ? "vers le haut" : "vers le bas";
      const summary =
        delta < 0
          ? `Δ = ${fmtNum(delta)} < 0 : aucun changement de signe, f garde le signe de a (${a > 0 ? "positif" : "négatif"}) sur ℝ. Parabole ${branches}.`
          : delta === 0
            ? `Δ = 0 : une racine double x = ${fmtNum(-b / (2 * a))}. f garde le signe de a en dehors de cette valeur. Parabole ${branches}.`
            : `Δ = ${fmtNum(delta)} > 0 : deux racines x₁ = ${fmtNum((-b - Math.sqrt(delta)) / (2 * a))} et x₂ = ${fmtNum((-b + Math.sqrt(delta)) / (2 * a))}. f est du signe de a à l'extérieur des racines, du signe opposé entre elles. Parabole ${branches}.`;
      return {
        blocks: [
          { type: "sign_table", data: signTable(a, b, c) },
          { type: "variation_table", data: variationTable(a, b, c) },
        ],
        summary,
        numeric: null,
        extra: `f est ${sens} (a = ${fmtNum(a)}).`,
      };
    },
  },

  affine: {
    label: "Fonction affine — signe",
    controls: [
      { id: "a", label: "a", min: -4, max: 4, step: 1, value: 2 },
      { id: "b", label: "b", min: -6, max: 6, step: 1, value: -3 },
    ],
    compute: (v) => {
      const a = toNum(v.a, 1);
      const b = toNum(v.b, 0);
      const zero = a === 0 ? null : -b / a;
      const signe = a > 0 ? "négatif puis positif" : a < 0 ? "positif puis négatif" : `constant (${b >= 0 ? "positif" : "négatif"})`;
      return {
        blocks: [
          {
            type: "calc_steps",
            data: {
              titre: `Signe de ${fmtNum(a)}x ${b >= 0 ? "+" : "−"} ${fmtNum(Math.abs(b))}`,
              etapes: [
                { texte: "Je résous f(x) = 0", formule: a === 0 ? "\\text{pas de solution}" : `x = -\\frac{b}{a} = ${fmtNum(zero)}` },
                { texte: "Le signe suit celui de a, qui vaut", formule: `a = ${fmtNum(a)}` },
                { texte: "Donc f est", formule: signe },
              ],
            },
          },
        ],
        summary:
          a === 0
            ? `a = 0 : la fonction est constante, de signe ${b >= 0 ? "positif" : "négatif"}.`
            : `f s'annule en x = ${fmtNum(zero)} et change de signe là : ${signe}.`,
        numeric: null,
        extra: `Droite ${a > 0 ? "croissante" : a < 0 ? "décroissante" : "horizontale"}.`,
      };
    },
  },

  ohm: {
    label: "Loi d'Ohm — intensité",
    controls: [
      { id: "U", label: "Tension U", min: 0, max: 24, step: 1, value: 6, unit: "V" },
      { id: "R", label: "Résistance R", min: 1, max: 50, step: 1, value: 12, unit: "Ω" },
    ],
    compute: (v) => {
      const U = toNum(v.U, 0);
      const R = toNum(v.R, 1) || 1;
      const I = U / R;
      return {
        blocks: [
          {
            type: "calc_steps",
            data: {
              titre: "Intensité du courant",
              etapes: [
                { texte: "Je pose la loi d'Ohm", formule: "U = R \\times I" },
                { texte: "J'isole l'intensité", formule: "I = \\frac{U}{R}" },
                { texte: "Je remplace par les valeurs", formule: `I = \\frac{${fmtNum(U, 2)}}{${fmtNum(R, 2)}}` },
                { texte: "Résultat", formule: `I = ${fmtNum(I, 3)}\\ \\text{A}` },
              ],
            },
          },
        ],
        summary: `Pour U = ${fmtNum(U, 2)} V et R = ${fmtNum(R, 2)} Ω, l'intensité vaut I = ${fmtNum(I, 3)} A.`,
        numeric: I,
        unit: "A",
        extra: R <= 0 ? "Résistance nulle : cas non physique." : "",
      };
    },
  },

  dilution: {
    label: "Dilution — concentration finale",
    controls: [
      { id: "C0", label: "Concentration mère C₀", min: 0.1, max: 2, step: 0.1, value: 1, unit: "mol/L" },
      { id: "V0", label: "Volume prélevé V₀", min: 1, max: 50, step: 1, value: 10, unit: "mL" },
      { id: "V", label: "Volume final V", min: 10, max: 250, step: 10, value: 100, unit: "mL" },
    ],
    compute: (v) => {
      const C0 = toNum(v.C0, 1);
      const V0 = toNum(v.V0, 1);
      const V = toNum(v.V, 10) || 10;
      const C = (C0 * V0) / V;
      const facteur = V / V0;
      return {
        blocks: [
          {
            type: "calc_steps",
            data: {
              titre: "Concentration après dilution",
              etapes: [
                { texte: "La quantité de matière prélevée est conservée", formule: "C_0 \\times V_0 = C \\times V" },
                { texte: "J'isole la concentration finale", formule: "C = \\frac{C_0 \\times V_0}{V}" },
                { texte: "Je remplace par les valeurs", formule: `C = \\frac{${fmtNum(C0, 2)} \\times ${fmtNum(V0, 2)}}{${fmtNum(V, 2)}}` },
                { texte: "Résultat", formule: `C = ${fmtNum(C, 4)}\\ \\text{mol/L}` },
              ],
            },
          },
        ],
        summary: `Diluer ${fmtNum(V0, 2)} mL à ${fmtNum(V, 2)} mL divise la concentration par ${fmtNum(facteur, 2)} : C = ${fmtNum(C, 4)} mol/L.`,
        numeric: C,
        unit: "mol/L",
        extra: "",
      };
    },
  },
};

export function probeDefaults(model) {
  const values = {};
  (model?.controls || []).forEach((c) => { values[c.id] = c.value; });
  return values;
}

export function probeIsNumeric(modelId) {
  const model = PROBE_MODELS[modelId];
  if (!model) return false;
  return model.compute(probeDefaults(model)).numeric != null;
}

export function probeVerdict({ modelId, values, choice, options, bonneReponse, numberInput }) {
  const model = PROBE_MODELS[modelId];
  if (!model) return null;
  const result = model.compute(values);
  if (result.numeric != null) {
    const given = toNum(numberInput, NaN);
    const tolerance = Math.max(0.01, Math.abs(result.numeric) * 0.03);
    return {
      result,
      correct: Number.isFinite(given) && Math.abs(given - result.numeric) <= tolerance,
      expected: `${fmtNum(result.numeric, 4)} ${result.unit || ""}`.trim(),
    };
  }
  const picked = Array.isArray(options) ? options[choice] : "";
  const norm = (s) => String(s || "").trim().toLowerCase();
  // Sans options ni réponse de référence, le contrôle révèle le résultat sans
  // juger la prédiction (l'élève compare lui-même).
  if (!picked || !bonneReponse) {
    return { result, correct: null, expected: "" };
  }
  return {
    result,
    correct: norm(picked) === norm(bonneReponse),
    expected: bonneReponse,
  };
}