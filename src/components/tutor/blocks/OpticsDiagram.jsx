import React from "react";
import BlockShell from "./BlockShell";

const AXIS_Y = 190;
const W = 660;

// Extrait la coordonnée y d'une droite (p1 → p2) à l'abscisse xT.
const yAt = (p1, p2, xT) => p1.y + ((p2.y - p1.y) * (xT - p1.x)) / (p2.x - p1.x || 1);

// Lentille convergente : objet, foyers F et F', image A'B' et trajet des rayons.
// La position et la taille de l'image sont calculées par le registre, pas ici.
export default function OpticsDiagram({ data }) {
  const { f, dO, hO, v, hI, atFocus } = data || {};
  const leftNeed = Math.max(dO, f);
  const rightNeed = Math.max(v !== null && v > 0 ? v : Math.abs(v || 0), f);
  const px = Math.min(5.2, 520 / Math.max(leftNeed + rightNeed, 1));
  const Lx = 70 + leftNeed * px;
  const xO = Lx - dO * px;
  const hOp = Math.min(104, hO * px);
  const hIp = hI === null ? 0 : Math.max(-104, Math.min(104, hI * px));
  const xI = v === null ? null : Lx + v * px;
  const real = v !== null && v > 0;

  const objTip = { x: xO, y: AXIS_Y - hOp };
  const focus2 = { x: Lx + f * px, y: AXIS_Y };
  const parallelRay = [objTip, { x: Lx, y: objTip.y }];
  const centerRay = [objTip, { x: Lx, y: AXIS_Y }];
  const rayEndX = W - 16;

  const subtitle = atFocus
    ? "Objet au foyer : l'image part à l'infini"
    : `f' = ${f} cm · image ${real ? "réelle, renversée" : "virtuelle, droite"} · grandissement ${Math.abs(hI / hO).toFixed(2)}`;

  return (
    <BlockShell title="Lentille convergente" subtitle={subtitle}>
      <svg viewBox="0 0 660 300" className="w-full" style={{ minWidth: 380 }} role="img" aria-label="construction optique">
        <defs>
          <marker id="opt-axis" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8" fill="#94A3B8" />
          </marker>
          <marker id="opt-img" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8" fill="#EC4899" />
          </marker>
          <marker id="opt-obj" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8" fill="#7C3AED" />
          </marker>
        </defs>

        {/* Axe optique */}
        <line x1="16" y1={AXIS_Y} x2={W - 8} y2={AXIS_Y} stroke="#94A3B8" strokeWidth="1.4" markerEnd="url(#opt-axis)" />

        {/* Lentille */}
        <g stroke="#2A1F45" strokeWidth="2" fill="none">
          <line x1={Lx} y1={AXIS_Y - 100} x2={Lx} y2={AXIS_Y + 100} />
          <path d={`M${Lx - 8},${AXIS_Y - 100} L${Lx + 8},${AXIS_Y - 100} L${Lx},${AXIS_Y - 112} Z`} fill="#2A1F45" stroke="none" />
          <path d={`M${Lx - 8},${AXIS_Y + 100} L${Lx + 8},${AXIS_Y + 100} L${Lx},${AXIS_Y + 112} Z`} fill="#2A1F45" stroke="none" />
        </g>

        {/* Foyers */}
        {[
          { x: Lx - f * px, label: "F" },
          { x: Lx + f * px, label: "F'" },
        ].map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={AXIS_Y} r="3.4" fill="#7C3AED" />
            <text x={pt.x} y={AXIS_Y + 20} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#7C3AED">{pt.label}</text>
          </g>
        ))}

        {/* Objet AB */}
        <line x1={xO} y1={AXIS_Y} x2={objTip.x} y2={objTip.y} stroke="#7C3AED" strokeWidth="2.6" markerEnd="url(#opt-obj)" />
        <text x={xO} y={AXIS_Y + 18} textAnchor="middle" fontSize="11" fill="#7C3AED">A</text>
        <text x={xO - 10} y={objTip.y - 6} fontSize="11" fontWeight="700" fill="#7C3AED">B</text>

        {/* Image A'B' */}
        {xI !== null && !atFocus && (
          <g opacity={real ? 1 : 0.75}>
            <line
              x1={xI} y1={AXIS_Y} x2={xI} y2={AXIS_Y - hIp}
              stroke="#EC4899" strokeWidth="2.6"
              strokeDasharray={real ? "none" : "5 4"}
              markerEnd="url(#opt-img)"
            />
            <text x={xI} y={AXIS_Y + 18} textAnchor="middle" fontSize="11" fill="#EC4899">A'</text>
            <text x={xI + 10} y={AXIS_Y - hIp + (hIp < 0 ? 14 : -6)} fontSize="11" fontWeight="700" fill="#EC4899">B'</text>
          </g>
        )}

        {/* Rayons */}
        {!atFocus && v !== null && (
          <g stroke="#F59E0B" strokeWidth="1.7" fill="none">
            <line x1={parallelRay[0].x} y1={parallelRay[0].y} x2={Lx} y2={parallelRay[0].y} />
            <line
              x1={Lx} y1={parallelRay[0].y}
              x2={rayEndX}
              y2={yAt({ x: Lx, y: parallelRay[0].y }, focus2, rayEndX)}
            />
            <line x1={centerRay[0].x} y1={centerRay[0].y} x2={rayEndX} y2={yAt(centerRay[0], centerRay[1], rayEndX)} />
          </g>
        )}

        {atFocus && (
          <text x={Lx + 20} y={70} fontSize="11.5" fill="#B45309">
            Rayons émergents parallèles : aucune image observable sur un écran.
          </text>
        )}

        <text x={16} y={288} fontSize="10.5" fill="#94A3B8">
          Objet à {dO} cm de la lentille (hauteur {hO} cm){v !== null && v > 0 ? ` · image à ${v.toFixed(1)} cm` : ""}
        </text>
      </svg>
    </BlockShell>
  );
}