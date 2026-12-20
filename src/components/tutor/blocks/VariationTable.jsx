import React from "react";
import BlockShell from "./BlockShell";
import { polyLatex } from "./formatMath";

const BORDER = "1px solid #DDD6FE";

const cell = {
  padding: "6px 12px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 14,
  color: "#2A1F45",
  minHeight: 42,
};

// Flèche diagonale du tableau de variations (montante ou descendante).
function SlopeArrow({ dir }) {
  const down = dir === "down";
  return (
    <svg width="30" height="34" viewBox="0 0 30 34" className="block">
      {down ? (
        <>
          <line x1="5" y1="5" x2="25" y2="29" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />
          <polygon points="25,29 16.8,25.4 23,20.3" fill="#7C3AED" />
        </>
      ) : (
        <>
          <line x1="5" y1="29" x2="25" y2="5" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />
          <polygon points="25,5 23,13.7 16.8,8.6" fill="#7C3AED" />
        </>
      )}
    </svg>
  );
}

const labelCell = { ...cell, alignItems: "flex-start", justifyContent: "center", fontWeight: 700, color: "#6D28D9" };
const limitColor = { color: "#7C3AED", fontSize: 13 };

// Tableau de variations : ligne x (bornes ±∞), ligne f'(x) (signes), ligne f(x)
// (flèches et valeurs aux extrema).
export default function VariationTable({ data }) {
  const { a, b, c, vertex, extremum, fPrimeSign, limitLeft, limitRight } = data;

  return (
    <BlockShell
      title="Tableau de variations"
      subtitle={`de ${polyLatex(a, b, c)} — ${extremum.kind} en x = ${vertex.x}`}
    >
      <table className="w-full border-collapse" style={{ minWidth: 340 }}>
        <tbody>
          <tr>
            <td style={{ ...labelCell, borderBottom: BORDER, width: 64 }}>x</td>
            <td style={{ ...cell, borderBottom: BORDER, alignItems: "flex-start" }}>
              <span style={limitColor}>−∞</span>
            </td>
            <td style={{ ...cell, borderBottom: BORDER, borderLeft: "2px solid #C4B5FD" }}>
              <span style={{ fontWeight: 600 }}>{vertex.x}</span>
            </td>
            <td style={{ ...cell, borderBottom: BORDER, alignItems: "flex-end" }}>
              <span style={limitColor}>+∞</span>
            </td>
          </tr>

          <tr>
            <td style={{ ...labelCell, borderBottom: BORDER }}>f'(x)</td>
            <td style={{ ...cell, borderBottom: BORDER, fontWeight: 700, color: fPrimeSign[0] === "+" ? "#059669" : "#DC2626" }}>
              {fPrimeSign[0]}
            </td>
            <td style={{ ...cell, borderBottom: BORDER, borderLeft: "2px solid #C4B5FD", fontWeight: 600 }}>0</td>
            <td style={{ ...cell, borderBottom: BORDER, fontWeight: 700, color: fPrimeSign[1] === "+" ? "#059669" : "#DC2626" }}>
              {fPrimeSign[1]}
            </td>
          </tr>

          <tr>
            <td style={labelCell}>f(x)</td>
            <td style={cell}>
              <span style={limitColor}>{limitLeft}</span>
              <SlopeArrow dir={data.direction === "up" ? "down" : "up"} />
            </td>
            <td style={{ ...cell, borderLeft: "2px solid #C4B5FD" }}>
              <span style={{ fontWeight: 700, color: "#DB2777" }}>{extremum.y}</span>
              <span className="text-[10px] font-hand text-violet-400">{extremum.kind}</span>
            </td>
            <td style={cell}>
              <SlopeArrow dir={data.direction === "up" ? "up" : "down"} />
              <span style={limitColor}>{limitRight}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </BlockShell>
  );
}