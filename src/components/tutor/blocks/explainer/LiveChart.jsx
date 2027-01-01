// Graphique qui se trace en direct à côté du schéma : la courbe avance avec la
// voix, le point du bout marque la position actuelle. Aucune animation en boucle.
const W = 160;
const H = 118;
const PAD_L = 16;
const PAD_B = 16;
const PAD_T = 10;
const PAD_R = 10;

export default function LiveChart({ points, axis }) {
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_B - PAD_T;
  const px = (x) => PAD_L + x * plotW;
  const py = (y) => H - PAD_B - y * plotH;
  const path = (points || [])
    .map((p, i) => `${i ? "L" : "M"}${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`)
    .join(" ");
  const last = points?.[points.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" role="img" aria-label="Graphique">
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1={PAD_L} y1={py(g)} x2={W - PAD_R} y2={py(g)} stroke="#F1F5F9" strokeWidth="1" />
      ))}
      <line x1={PAD_L} y1={py(0)} x2={W - PAD_R} y2={py(0)} stroke="#9CA3AF" strokeWidth="1.2" />
      <line x1={PAD_L} y1={py(1)} x2={PAD_L} y2={py(0)} stroke="#9CA3AF" strokeWidth="1.2" />
      {path && <path d={path} fill="none" stroke="#7C3AED" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
      {last && <circle cx={px(last.x)} cy={py(last.y)} r="3.4" fill="#7C3AED" />}
      {axis?.x ? (
        <text x={W - PAD_R} y={H - 3} fontSize="8" fill="#6B7280" textAnchor="end">{axis.x}</text>
      ) : null}
      {axis?.y ? (
        <text x={2} y={PAD_T - 1} fontSize="8" fill="#6B7280">{axis.y}</text>
      ) : null}
    </svg>
  );
}