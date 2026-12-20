import React from "react";
import BlockShell from "./BlockShell";
import RichMathText from "@/components/tutor/RichMathText";

const BORDER = "1px solid #DDD6FE";
const ACCENT = "#A685E2";

// Boîte d'une étape (chaîne, frise, cycle, arbre)
function Node({ label }) {
  return (
    <div
      className="rounded-xl px-3 py-2 text-[12.5px] font-hand text-[#2A1F45] text-center break-words"
      style={{ background: "#F5F3FF", border: BORDER, minWidth: 92 }}
    >
      <RichMathText text={label} />
    </div>
  );
}

// Chaîne : éléments à la suite, flèches entre eux (retour à la ligne automatique).
function Chaine({ elements }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {elements.map((el, i) => (
        <React.Fragment key={i}>
          <Node label={el.label} />
          {i < elements.length - 1 && <span style={{ color: ACCENT }}>→</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

// Cycle : éléments disposés en cercle, avec la boucle dessinée derrière.
function Cycle({ elements }) {
  const size = 300;
  const center = size / 2;
  const radius = elements.length > 4 ? 108 : 96;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 w-full h-full" aria-hidden="true">
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#DDD6FE" strokeWidth="2" strokeDasharray="6 6" />
        <text x={center} y={center + 5} textAnchor="middle" fontSize="18" fill={ACCENT}>↻</text>
      </svg>
      {elements.map((el, i) => {
        const angle = (2 * Math.PI * i) / elements.length - Math.PI / 2;
        return (
          <div
            key={i}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: center + radius * Math.cos(angle), top: center + radius * Math.sin(angle), maxWidth: 124 }}
          >
            <Node label={el.label} />
          </div>
        );
      })}
    </div>
  );
}

// Frise chronologique : ligne de temps, libellés alternés au-dessus et en dessous.
function Frise({ elements }) {
  const columns = `repeat(${elements.length}, minmax(104px, 1fr))`;
  return (
    <div className="overflow-x-auto pb-1">
      <div style={{ display: "grid", gridTemplateColumns: columns, alignItems: "center", justifyItems: "center", rowGap: 4 }}>
        {elements.map((el, i) => (i % 2 === 0 ? <Node key={`t${i}`} label={el.label} /> : <span key={`t${i}`} />))}
        {elements.map((el, i) => (
          <span key={`d${i}`} className="flex items-center w-full">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: ACCENT }} />
            {i < elements.length - 1 && <span className="flex-1 h-0.5" style={{ background: "#DDD6FE" }} />}
          </span>
        ))}
        {elements.map((el, i) => (i % 2 === 1 ? <Node key={`b${i}`} label={el.label} /> : <span key={`b${i}`} />))}
      </div>
    </div>
  );
}

// Arbre : éléments indentés selon leur "parent" (garde anti-boucle incluse).
function Arbre({ elements }) {
  const depthOf = (el) => {
    let depth = 0;
    let cur = el;
    const seen = new Set([el.label]);
    while (cur?.parent && depth < 8) {
      const parent = elements.find((x) => x.label === cur.parent);
      if (!parent || seen.has(parent.label)) break;
      seen.add(parent.label);
      depth++;
      cur = parent;
    }
    return depth;
  };
  return (
    <div className="space-y-1.5">
      {elements.map((el, i) => (
        <div key={i} className="flex items-center gap-2" style={{ paddingLeft: depthOf(el) * 20 }}>
          {el.parent && <span style={{ color: ACCENT }}>↳</span>}
          <Node label={el.label} />
        </div>
      ))}
    </div>
  );
}

// Cycle de l'eau, chaîne alimentaire, arbre généalogique, frise, processus…
export default function FlowDiagram({ data }) {
  const { type = "chaine", elements = [], liens = [] } = data || {};
  const title = type === "cycle" ? "Cycle" : type === "arbre" ? "Arbre" : type === "frise" ? "Frise chronologique" : "Enchaînement";

  return (
    <BlockShell title={title}>
      {type === "cycle" ? <Cycle elements={elements} />
        : type === "frise" ? <Frise elements={elements} />
        : type === "arbre" ? <Arbre elements={elements} />
        : <Chaine elements={elements} />}

      {liens.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {liens.map((l, i) => (
            <span key={i} className="px-2 py-0.5 rounded-lg text-[11px] font-hand text-[#2A1F45]" style={{ background: "#F5F3FF", border: BORDER }}>
              {l.de} → {l.vers}
            </span>
          ))}
        </div>
      )}
    </BlockShell>
  );
}