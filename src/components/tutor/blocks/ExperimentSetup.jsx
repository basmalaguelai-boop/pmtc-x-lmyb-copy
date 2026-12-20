import React, { useState } from "react";
import BlockShell from "./BlockShell";
import SchemaFrame from "./SchemaFrame";
import TitrageSchema, { TITRAGE_PARTS } from "./experiments/TitrageSchema";
import { MARKER_MONTAGES, MARKER_LABELS } from "./experiments/MarkerSchemas";

const TITLES = { titrage: "Montage de titrage", distillation: "Montage de distillation", filtration: "Montage de filtration" };

// Légende cliquable commune : survol ou clic sur une ligne met l'élément en évidence.
function Legend({ rows, selected, onSelect }) {
  return (
    <div className="mt-2 space-y-1">
      {rows.map((row) => {
        const active = selected === row.n;
        return (
          <button
            key={row.key}
            type="button"
            onMouseEnter={() => onSelect(row.n)}
            onFocus={() => onSelect(row.n)}
            onClick={() => onSelect(row.n)}
            className="w-full flex items-start gap-2 text-left rounded-lg px-2 py-1 transition"
            style={{ background: active ? "#F5F3FF" : "transparent" }}
          >
            <span
              className="mt-[1px] w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0"
              style={{ background: active ? "#7C3AED" : "#EDE9FE", color: active ? "#FFFFFF" : "#7C3AED" }}
            >
              {row.n || "•"}
            </span>
            <span className="text-[12px] font-body leading-snug" style={{ color: "#2A1F45" }}>
              {row.label}
              {active && row.detail && (
                <span className="block text-[11px] mt-0.5" style={{ color: "#6D28D9" }}>{row.detail}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Montage expérimental : vrai schéma vectoriel (matériel dessiné) + étiquettes
// pastel reliées par des flèches, légende cliquable, carte zoomable et export PDF.
export default function ExperimentSetup({ data }) {
  const { type = "titrage", titre, etiquettes = [] } = data || {};
  const [selected, setSelected] = useState(1);
  const title = titre || TITLES[type] || "Montage expérimental";
  const fileName = `montage-${String(type)}`;

  if (type === "titrage") {
    // L'étiquette de l'IA remplace celle du dessin quand elle désigne le même
    // matériel (mots-clés) : un libellé ne peut donc jamais pointer le mauvais élément.
    const used = new Set();
    const parts = TITRAGE_PARTS.map((p) => {
      const idx = etiquettes.findIndex((e, i) => !used.has(i) && p.match.test(e.label));
      if (idx >= 0) used.add(idx);
      const hit = idx >= 0 ? etiquettes[idx] : null;
      return { ...p, label: hit?.label || p.label, detail: hit?.detail || "" };
    });
    const extras = etiquettes.filter((e, i) => !used.has(i));

    return (
      <BlockShell title={title}>
        <SchemaFrame viewBox="0 0 430 400" title={title} fileName={fileName}>
          <TitrageSchema parts={parts} selected={selected} onSelect={setSelected} />
        </SchemaFrame>

        <Legend
          rows={[
            ...parts.map((p) => ({ key: p.n, n: p.n, label: p.label, detail: p.detail })),
            ...extras.map((e, i) => ({ key: `x${i}`, n: 0, label: e.label, detail: e.detail })),
          ]}
          selected={selected}
          onSelect={setSelected}
        />
      </BlockShell>
    );
  }

  const Drawing = MARKER_MONTAGES[type] || MARKER_MONTAGES.distillation;
  const defauts = MARKER_LABELS[type] || MARKER_LABELS.distillation;
  const labels = Array.from({ length: Math.max(defauts.length, etiquettes.length) }, (_, i) =>
    etiquettes[i] || { label: defauts[i] || `Repère ${i + 1}`, detail: "" }
  );

  return (
    <BlockShell title={title}>
      <SchemaFrame viewBox="0 0 420 320" title={title} fileName={fileName}>
        <Drawing active={selected} />
      </SchemaFrame>

      <Legend
        rows={labels.map((item, i) => ({ key: i, n: i + 1, label: item.label, detail: item.detail }))}
        selected={selected}
        onSelect={setSelected}
      />
    </BlockShell>
  );
}