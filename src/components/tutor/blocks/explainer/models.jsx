// ── Modèles de l'explication visuelle animée ────────────────────────────────────
// Chaque modèle dessine une situation réelle et calcule LUI-MÊME la courbe, les
// valeurs et leur évolution. L'IA choisit le modèle et donne les mots (titre,
// formule, libellés) : elle n'invente jamais les nombres affichés.
// t va de 0 à 1 : c'est l'avancement de la voix dans l'explication.

const INK = "#1F2937";
const ACCENT = "#7C3AED";
const GRID = "#E5E7EB";
const clamp01 = (v) => Math.min(1, Math.max(0, v));

// Points de courbe de 0 à t, échantillonnés (x et y normalisés de 0 à 1).
function sample(t, f, steps = 36) {
  const end = clamp01(t);
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const u = (end * i) / steps;
    pts.push({ x: u, y: clamp01(f(u)) });
  }
  return pts;
}

const CONE = {
  schema: (t) => {
    const APEX_Y = 16;
    const BASE_Y = 118;
    const CX = 104;
    const HALF = 50;
    const h = Math.cbrt(clamp01(t)); // cône : le volume monte plus vite que la hauteur
    const topY = BASE_Y - h * (BASE_Y - APEX_Y);
    const w = h * HALF;
    return (
      <g>
        <path d={`M${CX},${APEX_Y} L${CX - HALF},${BASE_Y} L${CX + HALF},${BASE_Y} Z`} fill="#FFFFFF" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        {h > 0.01 && (
          <path d={`M${CX - w},${topY} L${CX + w},${topY} L${CX + HALF},${BASE_Y} L${CX - HALF},${BASE_Y} Z`} fill="#BFDBFE" opacity="0.9" />
        )}
        <line x1={CX - w} y1={topY} x2={CX + w} y2={topY} stroke="#3B82F6" strokeWidth="2" />
        <line x1={CX} y1={APEX_Y - 12} x2={CX} y2={Math.max(APEX_Y + 2, topY - 3)} stroke="#60A5FA" strokeWidth="2" strokeDasharray="3 4" />
        <line x1={CX + HALF + 12} y1={BASE_Y} x2={CX + HALF + 12} y2={topY} stroke="#9CA3AF" strokeWidth="1.2" />
        <line x1={CX + HALF + 8} y1={BASE_Y} x2={CX + HALF + 16} y2={BASE_Y} stroke="#9CA3AF" strokeWidth="1.2" />
        <line x1={CX + HALF + 8} y1={topY} x2={CX + HALF + 16} y2={topY} stroke="#9CA3AF" strokeWidth="1.2" />
        <text x={CX + HALF + 20} y={(BASE_Y + topY) / 2 + 4} fontSize="11" fill={INK} fontStyle="italic">h</text>
      </g>
    );
  },
  curve: (t) => sample(t, (u) => Math.cbrt(u)),
  axis: { x: "temps", y: "hauteur" },
  factors: (t) => [Math.cbrt(clamp01(t)), clamp01(t)],
  defaults: [
    { label: "hauteur h", max: 30, unite: "cm" },
    { label: "volume V", max: 2, unite: "L" },
  ],
};

const PONT = {
  schema: (t) => {
    const Y = 92;
    const L = 140;
    const X0 = 36;
    const truckX = X0 + clamp01(t) * L;
    return (
      <g>
        <rect x={X0} y={Y} width={L} height="7" fill="#E5E7EB" stroke={INK} strokeWidth="1.2" />
        <path d={`M${X0},${Y + 7} l-9,16 h18 Z`} fill="#CBD5E1" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <path d={`M${X0 + L},${Y + 7} l-9,16 h18 Z`} fill="#CBD5E1" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <g transform={`translate(${truckX}, ${Y})`}>
          <rect x="-15" y="-13" width="30" height="13" rx="2" fill={ACCENT} />
          <circle cx="-8" cy="0" r="3.4" fill={INK} />
          <circle cx="8" cy="0" r="3.4" fill={INK} />
        </g>
        <line x1={truckX} y1={Y - 16} x2={truckX} y2={Y - 32} stroke="#EF4444" strokeWidth="2" />
        <text x={truckX} y={Y - 36} fontSize="11" fill="#EF4444" textAnchor="middle" fontStyle="italic">P</text>
        <text x={X0} y={Y + 34} fontSize="9" fill="#6B7280">A</text>
        <text x={X0 + L} y={Y + 34} fontSize="9" fill="#6B7280" textAnchor="end">B</text>
      </g>
    );
  },
  curve: (t) => sample(t, (u) => 4 * u * (1 - u)),
  axis: { x: "position", y: "moment" },
  factors: (t) => [1 - clamp01(t), clamp01(t)],
  defaults: [
    { label: "R1", max: 20, unite: "kN" },
    { label: "R2", max: 20, unite: "kN" },
  ],
};

const TRIGO = {
  schema: (t) => {
    const CX = 108;
    const CY = 70;
    const R = 46;
    const a = 2 * Math.PI * clamp01(t);
    const px = CX + R * Math.cos(a);
    const py = CY - R * Math.sin(a);
    return (
      <g>
        <line x1={CX - R - 14} y1={CY} x2={CX + R + 14} y2={CY} stroke={GRID} strokeWidth="1.5" />
        <line x1={CX} y1={CY - R - 14} x2={CX} y2={CY + R + 14} stroke={GRID} strokeWidth="1.5" />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke={INK} strokeWidth="1.6" />
        <line x1={CX} y1={CY} x2={px} y2={py} stroke={ACCENT} strokeWidth="2" />
        <line x1={px} y1={py} x2={px} y2={CY} stroke="#3B82F6" strokeWidth="1.8" strokeDasharray="3 3" />
        <line x1={px} y1={py} x2={CX} y2={py} stroke="#10B981" strokeWidth="1.8" strokeDasharray="3 3" />
        <circle cx={px} cy={py} r="4.2" fill={ACCENT} />
        <circle cx={CX} cy={CY} r="2.4" fill={INK} />
        <text x={CX + R + 6} y={CY - 4} fontSize="9" fill="#3B82F6">cos</text>
        <text x={CX + 6} y={CY - R - 4} fontSize="9" fill="#10B981">sin</text>
      </g>
    );
  },
  curve: (t) => sample(t, (u) => 0.5 + 0.45 * Math.sin(2 * Math.PI * u), 48),
  axis: { x: "angle", y: "sin" },
  values: (t) => {
    const a = 2 * Math.PI * clamp01(t);
    return [
      { label: "angle θ", valeur: `${Math.round(360 * clamp01(t))}°` },
      { label: "cos θ", valeur: Math.cos(a).toFixed(2).replace(".", ",") },
      { label: "sin θ", valeur: Math.sin(a).toFixed(2).replace(".", ",") },
    ];
  },
};

const BALLE = {
  schema: (t) => {
    const X0 = 34;
    const L = 146;
    const BASE = 112;
    const H = 70;
    const u = clamp01(t);
    const bx = X0 + u * L;
    const by = BASE - 4 * H * u * (1 - u);
    return (
      <g>
        <line x1="22" y1={BASE} x2="204" y2={BASE} stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        <path d={`M${X0},${BASE} Q${X0 + L / 2},${BASE - 2 * H} ${X0 + L},${BASE}`} fill="none" stroke={GRID} strokeWidth="1.6" strokeDasharray="4 4" />
        <line x1={bx} y1={by} x2={bx} y2={BASE} stroke="#9CA3AF" strokeWidth="1" strokeDasharray="2 3" />
        <circle cx={bx} cy={by} r="6" fill={ACCENT} />
        <text x={X0 - 6} y={BASE + 14} fontSize="9" fill="#6B7280">0</text>
        <text x={X0 + L} y={BASE + 14} fontSize="9" fill="#6B7280" textAnchor="middle">portée</text>
      </g>
    );
  },
  curve: (t) => sample(t, (u) => 4 * u * (1 - u)),
  axis: { x: "distance", y: "hauteur" },
  factors: (t) => [clamp01(t), 4 * clamp01(t) * (1 - clamp01(t))],
  defaults: [
    { label: "distance x", max: 20, unite: "m" },
    { label: "hauteur y", max: 5, unite: "m" },
  ],
};

const GENERIQUE = {
  schema: null,
  curve: (t) => sample(t, (u) => u * u * (3 - 2 * u)),
  axis: { x: "x", y: "y" },
  factors: (t) => [clamp01(t)],
  defaults: [{ label: "valeur", max: 10, unite: "" }],
};

export const MODELS = {
  cone_eau: CONE,
  camion_pont: PONT,
  cercle_trigo: TRIGO,
  balle: BALLE,
  generique: GENERIQUE,
};

export const MODEL_KEYS = Object.keys(MODELS);

export function getModel(key) {
  const k = String(key || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z_]/g, "");
  return MODELS[k] || GENERIQUE;
}