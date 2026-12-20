import React, { useMemo } from "react";
import BlockShell from "./BlockShell";

const W = 520;
const H = 300;
const R = 19;

const ELEMENTS = {
  C: { fill: "#2A1F45", text: "#FFFFFF" },
  H: { fill: "#F1F5F9", text: "#2A1F45" },
  O: { fill: "#EF4444", text: "#FFFFFF" },
  N: { fill: "#3B82F6", text: "#FFFFFF" },
  S: { fill: "#EAB308", text: "#2A1F45" },
  P: { fill: "#F97316", text: "#FFFFFF" },
  Cl: { fill: "#22C55E", text: "#FFFFFF" },
  F: { fill: "#14B8A6", text: "#FFFFFF" },
  Br: { fill: "#A855F7", text: "#FFFFFF" },
};

const style = (symbole) => ELEMENTS[symbole] || { fill: "#A685E2", text: "#FFFFFF" };

// Place les atomes : coordonnées fournies par l'IA si présentes, sinon chaîne
// zigzag (molécules linéaires) ou cercle (molécules cycliques / ramifiées).
function placeAtoms(atomes, liaisons) {
  const explicit = atomes.every((a) => Number.isFinite(a.x) && Number.isFinite(a.y));
  if (explicit) {
    return atomes.map((a) => ({
      ...a,
      px: 60 + (a.x / 100) * (W - 120),
      py: 45 + (a.y / 100) * (H - 90),
    }));
  }

  const degree = {};
  atomes.forEach((a) => { degree[a.id] = 0; });
  liaisons.forEach((l) => { degree[l.de] = (degree[l.de] || 0) + 1; degree[l.vers] = (degree[l.vers] || 0) + 1; });

  const isChain = Object.values(degree).every((d) => d <= 2) && liaisons.length === atomes.length - 1;

  if (isChain) {
    const start = atomes.find((a) => degree[a.id] === 1) || atomes[0];
    const order = [start.id];
    const seen = new Set([start.id]);
    for (let i = 0; i < atomes.length - 1; i++) {
      const current = order[order.length - 1];
      const next = liaisons
        .filter((l) => (l.de === current || l.vers === current))
        .map((l) => (l.de === current ? l.vers : l.de))
        .find((id) => !seen.has(id));
      if (!next) break;
      order.push(next);
      seen.add(next);
    }
    atomes.forEach((a) => { if (!seen.has(a.id)) order.push(a.id); });
    const n = order.length;
    return order.map((id, i) => {
      const atome = atomes.find((a) => a.id === id);
      const step = n > 1 ? (W - 170) / (n - 1) : 0;
      return { ...atome, px: 85 + i * step, py: H / 2 + (i % 2 ? -34 : 34) };
    });
  }

  const n = atomes.length;
  return atomes.map((a, i) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { ...a, px: W / 2 + Math.cos(angle) * 108, py: H / 2 + Math.sin(angle) * 92 };
  });
}

// Molécule / formule topologique : atomes et liaisons fournis par l'IA, mise en
// page et rendu calculés par le code (double et triple liaison dessinées).
export default function MoleculeDiagram({ data }) {
  const { nom, atomes = [], liaisons = [] } = data || {};

  const placed = useMemo(() => placeAtoms(atomes, liaisons), [atomes, liaisons]);
  const byId = useMemo(() => Object.fromEntries(placed.map((a) => [a.id, a])), [placed]);

  return (
    <BlockShell title={nom || "Molécule"} subtitle={`${atomes.length} atomes · ${liaisons.length} liaisons`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 300 }} role="img" aria-label={nom || "molécule"}>
        {liaisons.map((l, i) => {
          const a = byId[l.de];
          const b = byId[l.vers];
          if (!a || !b) return null;
          const dx = b.px - a.px;
          const dy = b.py - a.py;
          const len = Math.hypot(dx, dy) || 1;
          const nx = (-dy / len) * 3.4;
          const ny = (dx / len) * 3.4;
          const offs = l.ordre === 3 ? [-2, 0, 2] : l.ordre === 2 ? [-1, 1] : [0];
          return (
            <g key={i} stroke="#2A1F45" strokeWidth={l.ordre === 1 ? 2.4 : 1.8} strokeLinecap="round">
              {offs.map((o, k) => (
                <line
                  key={k}
                  x1={a.px + nx * o}
                  y1={a.py + ny * o}
                  x2={b.px + nx * o}
                  y2={b.py + ny * o}
                />
              ))}
            </g>
          );
        })}

        {placed.map((a) => {
          const c = style(a.symbole);
          return (
            <g key={a.id}>
              <circle cx={a.px} cy={a.py} r={R} fill={c.fill} stroke="#FFFFFF" strokeWidth="2" />
              <text x={a.px} y={a.py + 5} textAnchor="middle" fontSize={a.symbole.length > 1 ? 11 : 13} fontWeight="700" fill={c.text}>
                {a.symbole}
              </text>
            </g>
          );
        })}
      </svg>
    </BlockShell>
  );
}