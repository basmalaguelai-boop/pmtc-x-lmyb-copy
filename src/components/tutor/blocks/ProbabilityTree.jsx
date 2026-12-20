import React from "react";
import BlockShell from "./BlockShell";
import { round6 } from "@/lib/sciMath";

const NODE_W = 108;
const NODE_H = 26;
const COL_W = 168;
const ROW_H = 44;
const LEFT = 26;
const TOP = 22;
const RIGHT_PAD = 88;

// Construit l'arbre développé : chaque chemin est un nœud, profondeur par profondeur.
function buildTree(levels) {
  const root = { id: 0, label: "Départ", p: 1, path: [], children: [], depth: 0 };
  const byDepth = [[root]];
  let counter = 0;
  let current = [root];

  levels.forEach((options, d) => {
    const next = [];
    current.forEach((parent) => {
      options.forEach((opt) => {
        const node = {
          id: ++counter,
          label: opt.label,
          p: round6(parent.p * opt.p),
          edgeP: opt.p,
          path: [...parent.path, opt.label],
          children: [],
          depth: d + 1,
        };
        parent.children.push(node);
        next.push(node);
      });
    });
    byDepth.push(next);
    current = next;
  });

  return byDepth;
}

// Positionne les feuilles régulièrement puis remonte la moyenne des enfants.
function layout(byDepth) {
  const leaves = byDepth[byDepth.length - 1];
  leaves.forEach((leaf, i) => { leaf.y = TOP + i * ROW_H; });
  for (let d = byDepth.length - 2; d >= 0; d--) {
    byDepth[d].forEach((n) => {
      const ys = n.children.map((c) => c.y);
      n.y = ys.reduce((a, b) => a + b, 0) / ys.length;
    });
  }
  byDepth.forEach((layer, d) => layer.forEach((n) => { n.x = LEFT + d * COL_W; }));
}

// Arbre de probabilités horizontal : probabilités sur les branches,
// probabilité de chaque chemin affichée à droite de la feuille.
export default function ProbabilityTree({ data }) {
  const byDepth = buildTree(data.levels);
  layout(byDepth);

  const depthCount = byDepth.length;
  const leaves = byDepth[depthCount - 1];
  const width = LEFT + (depthCount - 1) * COL_W + NODE_W / 2 + RIGHT_PAD;
  const height = TOP + leaves.length * ROW_H + 8;

  const nodes = byDepth.flat();

  return (
    <BlockShell
      title="Arbre de probabilités"
      subtitle={`${depthCount - 1} niveau${depthCount > 2 ? "x" : ""} — ${data.paths.length} chemin${data.paths.length > 1 ? "s" : ""}`}
      warning={data.valid ? null : data.warnings.join(" ; ")}
    >
      <svg width={width} height={height} className="block" style={{ maxWidth: "none" }}>
        {/* Branches */}
        {nodes.map((node) =>
          node.children.map((child) => {
            const x1 = node.depth === 0 ? node.x + 8 : node.x + NODE_W / 2;
            const x2 = child.x - NODE_W / 2;
            const mx = (x1 + x2) / 2;
            const my = (node.y + child.y) / 2;
            return (
              <g key={`e${node.id}-${child.id}`}>
                <line x1={x1} y1={node.y} x2={x2} y2={child.y} stroke="#C4B5FD" strokeWidth="1.5" />
                <text
                  x={mx}
                  y={my - 4}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#7C3AED"
                  fontWeight="600"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  paintOrder="stroke"
                >
                  {child.edgeP}
                </text>
              </g>
            );
          })
        )}

        {/* Nœuds */}
        {nodes.map((node) => {
          const label = node.depth === 0 ? node.label : node.path.join(" ∩ ");
          const isLeaf = node.children.length === 0;
          return (
            <g key={`n${node.id}`}>
              <rect
                x={node.x - NODE_W / 2}
                y={node.y - NODE_H / 2}
                width={NODE_W}
                height={NODE_H}
                rx={9}
                fill={isLeaf ? "#F5F3FF" : "#FFFFFF"}
                stroke="#8B5CF6"
                strokeWidth={node.depth === 0 ? 2 : 1.2}
              />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fontSize={label.length > 9 ? 9.5 : 11.5}
                fill="#2A1F45"
                fontWeight="600"
              >
                {label}
              </text>
              {isLeaf && (
                <text
                  x={node.x + NODE_W / 2 + 8}
                  y={node.y + 4}
                  textAnchor="start"
                  fontSize="12"
                  fontWeight="700"
                  fill="#DB2777"
                >
                  {node.p}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </BlockShell>
  );
}