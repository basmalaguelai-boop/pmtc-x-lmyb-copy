// SchemaDiagram — diagramme de flux SVG interactif pour les nœuds "schema".
// Blocs auto-adaptatifs (largeur + hauteur selon le texte), flèches verticales propres,
// bouton × au survol pour masquer une étape.

import { useState } from "react";
import RichMathText from "@/components/tutor/RichMathText";

const PALETTE = [
  { bg: "#EDE9FE", border: "#A685E2", text: "#2A1F45" },
  { bg: "#FFF8C9", border: "#F59E0B", text: "#78350F" },
  { bg: "#DCFCE7", border: "#16A34A", text: "#14532D" },
  { bg: "#DBEAFE", border: "#2563EB", text: "#1E3A5F" },
  { bg: "#FCE7F3", border: "#DB2777", text: "#831843" },
];

function stepColor(step, i) {
  const s = (step || "").toLowerCase();
  if (/oxydant|oxydation|s'oxyde/.test(s)) return { bg: "#FEE2E2", border: "#DC2626", text: "#7F1D1D" };
  if (/r[ée]duct|réduction|se r[ée]duit/.test(s)) return { bg: "#DBEAFE", border: "#2563EB", text: "#1E3A5F" };
  if (/produit/.test(s)) return { bg: "#DCFCE7", border: "#16A34A", text: "#14532D" };
  if (/r[ée]actif|d[ée]part/.test(s)) return { bg: "#FFF8C9", border: "#F59E0B", text: "#78350F" };
  if (/r[ée]sultat|fin|conclusion/.test(s)) return { bg: "#FCE7F3", border: "#DB2777", text: "#831843" };
  return PALETTE[i % PALETTE.length];
}

export default function SchemaDiagram({ schema }) {
  const steps = schema?.steps || schema?.flow || [];
  const [hidden, setHidden] = useState(() => new Set());
  if (!steps.length) return null;

  // Étapes visibles = toutes sauf celles masquées par l'élève
  const visible = steps.map((s, i) => ({ s, i })).filter(({ i }) => !hidden.has(i));
  if (!visible.length) return null;

  // Auto-sizing : largeur dynamique selon le texte le plus long (min 200, max 340)
  const maxChars = Math.max(...visible.map(({ s }) => (s || "").length), 10);
  const W = Math.min(340, Math.max(200, maxChars * 6.5 + 28));
  const padV = 12;
  const lineH = 15;
  const gap = 30;
  const charsPerLine = Math.floor((W - 24) / 6.2);
  const linesFor = (t) => Math.max(1, Math.ceil((t || "").length / charsPerLine));
  const heights = visible.map(({ s }) => padV * 2 + linesFor(s) * lineH);
  const totalH = heights.reduce((a, h) => a + h + gap, 0) - gap;

  let y = 0;
  const blocks = visible.map(({ s, i }, idx) => {
    const h = heights[idx];
    const block = { x: 0, y, w: W, h, color: stepColor(s, idx), text: s, origIdx: i };
    y += h + gap;
    return block;
  });

  return (
    <div className="mt-2 w-full overflow-x-auto">
      <style>{`
        .sd-block .sd-x { opacity: 0; transition: opacity 0.15s ease; }
        .sd-block:hover .sd-x { opacity: 1; }
      `}</style>
      <svg viewBox={`0 0 ${W} ${totalH}`} width="100%" style={{ maxWidth: W + 20 }}>
        {blocks.map((b, idx) => {
          const cx = b.x + b.w / 2;
          const nextTop = b.y + b.h + gap;
          return (
            <g key={b.origIdx} className="sd-block">
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="12"
                fill={b.color.bg} stroke={b.color.border} strokeWidth="2"
                style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.08))" }} />
              <foreignObject x={b.x + 10} y={b.y + 4} width={b.w - 20} height={b.h - 8}>
                <div style={{
                  fontFamily: "Montserrat, sans-serif", fontSize: 11, fontWeight: 700,
                  color: b.color.text, textAlign: "center", display: "flex",
                  alignItems: "center", justifyContent: "center", height: "100%", lineHeight: 1.3,
                  wordBreak: "break-word", overflowWrap: "break-word", padding: "0 4px",
                }}><RichMathText text={b.text} /></div>
              </foreignObject>
              {/* Bouton × — apparaît au survol, masque l'étape */}
              <g className="sd-x" style={{ cursor: "pointer" }}
                onClick={() => setHidden((prev) => new Set([...prev, b.origIdx]))}>
                <circle cx={b.x + b.w - 12} cy={b.y + 12} r="9"
                  fill="white" stroke={b.color.border} strokeWidth="1.5" />
                <text x={b.x + b.w - 12} y={b.y + 16} textAnchor="middle"
                  fontSize="13" fontWeight="bold" fill={b.color.text}>×</text>
              </g>
              {/* Flèche directionnelle vers le bloc suivant */}
              {idx < blocks.length - 1 && (
                <g>
                  <line x1={cx} y1={b.y + b.h} x2={cx} y2={nextTop - 9} stroke="#A78BFA" strokeWidth="2.5" />
                  <polygon points={`${cx},${nextTop} ${cx - 6},${nextTop - 10} ${cx + 6},${nextTop - 10}`} fill="#A78BFA" />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}