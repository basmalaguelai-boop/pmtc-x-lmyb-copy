import React from "react";
import BlockShell from "./BlockShell";
import MarkdownMath from "@/components/tutor/MarkdownMath";
import { reactionLatex } from "./formatMath";

const BORDER = "1px solid #EDE9FE";

const th = {
  padding: "7px 12px",
  fontSize: 12.5,
  fontWeight: 700,
  textAlign: "center",
  whiteSpace: "nowrap",
  color: "#2A1F45",
};

const td = {
  padding: "7px 12px",
  fontSize: 14,
  textAlign: "center",
  color: "#2A1F45",
  whiteSpace: "nowrap",
};

// Nom d'espèce avec indices : "H2O" → H₂O.
function Chem({ formula }) {
  const parts = String(formula).split(/(\d+)/).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        /^\d+$/.test(p) ? <sub key={i}>{p}</sub> : <span key={i}>{p}</span>
      )}
    </>
  );
}

// Tableau d'avancement : équation en en-tête, colonnes avancement + espèces,
// lignes état initial / en cours / final, réactif limitant surligné.
export default function ReactionProgressTable({ data }) {
  const { species, coefficients, reactantCount, rows, xmax, limitingIndices } = data;
  const isLimiting = (i) => limitingIndices.includes(i);

  return (
    <BlockShell
      title="Tableau d'avancement"
      subtitle={
        limitingIndices.length
          ? `Avancement maximal x_max = ${xmax} — réactif${limitingIndices.length > 1 ? "s" : ""} limitant${limitingIndices.length > 1 ? "s" : ""} : ${limitingIndices.map((i) => species[i]).join(", ")}`
          : null
      }
    >
      <div className="inline-block rounded-xl overflow-hidden" style={{ border: "1px solid #DDD6FE" }}>
        {/* Équation en en-tête */}
        <div className="px-4 py-2.5 bg-[#F5F7FF] text-[#1E3A8A] font-bold text-base overflow-x-auto">
          <MarkdownMath>{`$$${reactionLatex(species, coefficients, reactantCount)}$$`}</MarkdownMath>
        </div>

        <table className="border-collapse" style={{ minWidth: 360 }}>
          <thead>
            <tr className="bg-[#8B5CF6] text-white">
              <th style={{ ...th, color: "#fff", textAlign: "left" }}>État</th>
              <th style={{ ...th, color: "#fff" }}>Avancement</th>
              {species.map((s, i) => (
                <th
                  key={i}
                  style={{
                    ...th,
                    color: "#fff",
                    background: isLimiting(i) ? "#F59E0B" : undefined,
                  }}
                >
                  {i === reactantCount && i > 0 ? "→ " : ""}
                  {coefficients[i] === 1 ? "" : coefficients[i]}
                  <Chem formula={s} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx} style={{ background: rIdx % 2 === 0 ? "#FFFFFF" : "#F5F3FF" }}>
                <td style={{ ...td, textAlign: "left", fontWeight: 700, color: "#6D28D9", borderTop: BORDER }}>
                  {row.label}
                </td>
                <td style={{ ...td, color: "#7C3AED", borderTop: BORDER, fontStyle: "italic" }}>
                  {row.avancement}
                </td>
                {row.cells.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    style={{
                      ...td,
                      borderTop: BORDER,
                      fontWeight: row.final ? 700 : 400,
                      background: isLimiting(cIdx) ? "rgba(245,158,11,0.12)" : undefined,
                    }}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-2 text-[11px] font-hand text-violet-500">
        Colonnes surlignées : réactif{limitingIndices.length > 1 ? "s" : ""} limitant
        {limitingIndices.length > 1 ? "s" : ""} (épuisé{limitingIndices.length > 1 ? "s" : ""} à l'état final).
      </p>
    </BlockShell>
  );
}