import React from "react";
import BlockShell from "./BlockShell";

const L = 96;
const R = 564;
const T = 84;
const B = 226;

function Mask({ x, y, w = 74, h = 56 }) {
  return <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="#FFFFFF" />;
}

function Resistor({ x, y }) {
  const pts = [];
  for (let i = 0; i <= 6; i++) pts.push(`${x - 26 + i * 8.6},${y + (i % 2 ? -8 : 0)}`);
  return <polyline points={pts.join(" ")} fill="none" stroke="#2A1F45" strokeWidth="2.2" strokeLinejoin="round" />;
}

function Lamp({ x, y }) {
  return (
    <g stroke="#2A1F45" strokeWidth="2.2" fill="none">
      <circle cx={x} cy={y} r={15} fill="#FFF7D6" />
      <line x1={x - 10} y1={y - 10} x2={x + 10} y2={y + 10} />
      <line x1={x - 10} y1={y + 10} x2={x + 10} y2={y - 10} />
    </g>
  );
}

function Switch({ x, y }) {
  return (
    <g stroke="#2A1F45" strokeWidth="2.2" fill="none">
      <line x1={x - 26} y1={y} x2={x - 14} y2={y} />
      <line x1={x + 14} y1={y} x2={x + 26} y2={y} />
      <circle cx={x - 14} cy={y} r="2.6" fill="#2A1F45" />
      <circle cx={x + 14} cy={y} r="2.6" fill="#2A1F45" />
      <line x1={x - 13} y1={y - 2} x2={x + 12} y2={y - 16} />
    </g>
  );
}

function Motor({ x, y }) {
  return (
    <g>
      <circle cx={x} cy={y} r={15} fill="#F5F3FF" stroke="#2A1F45" strokeWidth="2.2" />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#2A1F45">M</text>
    </g>
  );
}

function Capacitor({ x, y }) {
  return (
    <g stroke="#2A1F45" strokeWidth="2.4" strokeLinecap="round">
      <line x1={x - 5} y1={y - 16} x2={x - 5} y2={y + 16} />
      <line x1={x + 5} y1={y - 16} x2={x + 5} y2={y + 16} />
    </g>
  );
}

function Battery({ x, y }) {
  return (
    <g stroke="#2A1F45" strokeLinecap="round">
      <line x1={x - 7} y1={y - 20} x2={x - 7} y2={y + 20} strokeWidth="2.4" />
      <line x1={x + 7} y1={y - 11} x2={x + 7} y2={y + 11} strokeWidth="4.4" />
      <text x={x + 16} y={y - 18} fontSize="12" fontWeight="700" fill="#7C3AED">+</text>
      <text x={x + 16} y={y + 24} fontSize="12" fontWeight="700" fill="#7C3AED">−</text>
    </g>
  );
}

const SYMBOLS = { resistance: Resistor, lampe: Lamp, interrupteur: Switch, moteur: Motor, condensateur: Capacitor };

// Schéma électrique : boucle rectangulaire, générateur sur le bord gauche,
// récepteurs répartis en haut et en bas, sens du courant indiqué par des flèches.
export default function CircuitDiagram({ data }) {
  const { titre, pile, elements, sens } = data || {};
  const half = Math.ceil(elements.length / 2);
  const top = elements.slice(0, half);
  const bottom = elements.slice(half);
  const horizontal = (list, y, from) => list.map((el, i) => {
    const x = L + ((R - L) * (i + 1)) / (list.length + 1);
    const Comp = SYMBOLS[el.type] || Resistor;
    return { el, x, y, from, Comp };
  });
  const placed = [...horizontal(top, T, "top"), ...horizontal(bottom, B, "bottom")];

  const right = sens !== "antihoraire";
  const arrow = (x, y, dir) => (
    <g>
      <line x1={x} y1={y} x2={x + dir * 34} y2={y} stroke="#7C3AED" strokeWidth="2.2" strokeLinecap="round" />
      <polygon
        points={dir > 0 ? `${x + 40},${y} ${x + 28},${y - 6} ${x + 28},${y + 6}` : `${x - 40},${y} ${x - 28},${y - 6} ${x - 28},${y + 6}`}
        fill="#7C3AED"
      />
      <text x={x + dir * 46} y={y + 4} fontSize="12" fontWeight="700" fill="#7C3AED">I</text>
    </g>
  );

  return (
    <BlockShell title={titre || "Schéma électrique"} subtitle={pile?.valeur ? `Générateur ${pile.valeur}` : ""}>
      <svg viewBox="0 0 660 300" className="w-full" style={{ minWidth: 380 }} role="img" aria-label={titre || "circuit électrique"}>
        <defs>
          <marker id="axis-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8" fill="#94A3B8" />
          </marker>
        </defs>

        {/* Fils de la boucle */}
        <g stroke="#2A1F45" strokeWidth="2.2" fill="none">
          <line x1={L} y1={T} x2={R} y2={T} />
          <line x1={L} y1={B} x2={R} y2={B} />
          <line x1={L} y1={T} x2={L} y2={B} />
          <line x1={R} y1={T} x2={R} y2={B} />
        </g>

        {/* Générateur (bord gauche) */}
        <Mask x={L} y={155} w={44} h={70} />
        <Battery x={L} y={155} />
        <text x={L - 26} y={196} fontSize="11" fontWeight="700" fill="#6D28D9">{pile?.label || "G"}</text>

        {/* Récepteurs */}
        {placed.map((p, i) => (
          <g key={i}>
            <Mask x={p.x} y={p.y} />
            <p.Comp x={p.x} y={p.y} />
            <text
              x={p.x}
              y={p.from === "top" ? p.y - 32 : p.y + 44}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill="#2A1F45"
            >
              {p.el.label}
              {p.el.valeur ? <tspan fill="#7C3AED" fontWeight="600"> {p.el.valeur}</tspan> : null}
            </text>
          </g>
        ))}

        {/* Sens du courant */}
        {arrow(L + 40, T, right ? 1 : -1)}
        {arrow(R - 80, B, right ? -1 : 1)}

        <text x={20} y={288} fontSize="10.5" fill="#94A3B8">
          Circuit {sens === "antihoraire" ? "parcouru dans le sens antihoraire" : "parcouru dans le sens horaire"}
        </text>
      </svg>
    </BlockShell>
  );
}