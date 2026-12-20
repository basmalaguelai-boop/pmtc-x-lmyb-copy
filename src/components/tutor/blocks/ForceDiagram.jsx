import React from "react";
import BlockShell from "./BlockShell";

const CX = 300;
const CY = 196;
const COLORS = ["#7C3AED", "#F59E0B", "#10B981", "#EC4899", "#3B82F6", "#EF4444"];
const R_OBJ = 34;

const rad = (deg) => (deg * Math.PI) / 180;

// Bilan des forces : un objet au centre, une flèche par force orientée selon
// l'angle calculé (0° = droite, 90° = haut), longueur proportionnelle à "norme".
export default function ForceDiagram({ data }) {
  const { objet, forces, repere } = data || {};
  const maxNorm = Math.max(1, ...forces.map((f) => f.norme));
  const lengthOf = (n) => 54 + 96 * (n / maxNorm);

  return (
    <BlockShell title="Bilan des forces" subtitle={objet ? `Objet étudié : ${objet}` : ""}>
      <svg viewBox="0 0 620 330" className="w-full" style={{ minWidth: 360 }} role="img" aria-label="bilan des forces">
        <defs>
          {forces.map((f, i) => (
            <marker key={i} id={`force-${i}`} markerWidth="10" markerHeight="10" refX="7" refY="4" orient="auto">
              <path d="M0,0 L9,4 L0,8 L2,4 Z" fill={COLORS[i % COLORS.length]} />
            </marker>
          ))}
        </defs>

        {/* Repère */}
        {repere && (
          <g stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="4 4">
            <line x1={40} y1={CY} x2={560} y2={CY} />
            <line x1={CX} y1={40} x2={CX} y2={318} />
            <text x={566} y={CY + 4} fontSize="11" fill="#94A3B8">x</text>
            <text x={CX + 8} y={44} fontSize="11" fill="#94A3B8">y</text>
            <text x={CX - 20} y={CY + 16} fontSize="11" fill="#94A3B8">O</text>
          </g>
        )}

        {/* Objet */}
        <circle cx={CX} cy={CY} r={R_OBJ} fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="2" />
        <text x={CX} y={CY + 5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#4C1D95">
          {(objet || "objet").slice(0, 9)}
        </text>

        {/* Vecteurs */}
        {forces.map((f, i) => {
          const color = COLORS[i % COLORS.length];
          const a = rad(f.angle);
          const ux = Math.cos(a);
          const uy = -Math.sin(a);
          const x1 = CX + ux * (R_OBJ + 2);
          const y1 = CY + uy * (R_OBJ + 2);
          const x2 = CX + ux * (R_OBJ + 2 + lengthOf(f.norme));
          const y2 = CY + uy * (R_OBJ + 2 + lengthOf(f.norme));
          const lx = CX + ux * (R_OBJ + 30 + lengthOf(f.norme));
          const ly = CY + uy * (R_OBJ + 30 + lengthOf(f.norme));
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2.6" strokeLinecap="round" markerEnd={`url(#force-${i})`} />
              <text x={lx} y={ly + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill={color}>
                {f.symbole || f.nom}
              </text>
              {f.valeur && (
                <text x={lx} y={ly + 18} textAnchor="middle" fontSize="10.5" fill={color} opacity="0.85">
                  {f.valeur}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap gap-1.5 mt-1">
        {forces.map((f, i) => (
          <span
            key={i}
            className="text-[11px] font-body px-2 py-1 rounded-full"
            style={{ background: `${COLORS[i % COLORS.length]}18`, color: COLORS[i % COLORS.length] }}
          >
            <b>{f.symbole || f.nom}</b>{f.nom && f.symbole ? ` — ${f.nom}` : ""}
          </span>
        ))}
      </div>
    </BlockShell>
  );
}