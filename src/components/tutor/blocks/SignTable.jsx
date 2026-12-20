import React from "react";
import BlockShell from "./BlockShell";
import { polyLatex } from "./formatMath";

const BORDER = "1px solid #DDD6FE";

const baseCell = {
  padding: "7px 10px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 14,
  color: "#2A1F45",
};

// Tableau de signes : ligne « x » (bornes −∞ / +∞ et racines) puis ligne du signe,
// traits verticaux aux racines, « 0 » sous chaque racine.
export default function SignTable({ data }) {
  const roots = data.roots;
  const n = roots.length;

  const columns = ["minmax(64px, auto)"];
  const xRow = [<div key="lx" style={{ ...baseCell, borderBottom: BORDER, justifyContent: "flex-start", fontWeight: 700, color: "#6D28D9" }}>x</div>];
  const signRow = [<div key="ls" style={{ ...baseCell, justifyContent: "flex-start", fontWeight: 700, color: "#6D28D9" }}>Signe</div>];

  for (let i = 0; i <= n; i++) {
    columns.push("minmax(56px, 1fr)");

    const bounds = i === 0 && i === n ? "−∞   +∞" : i === 0 ? "−∞" : i === n ? "+∞" : "";
    xRow.push(
      <div
        key={`xi${i}`}
        style={{
          ...baseCell,
          borderBottom: BORDER,
          justifyContent: i === 0 && i === n ? "space-between" : i === 0 ? "flex-start" : i === n ? "flex-end" : "center",
          color: "#7C3AED",
          fontSize: 13,
        }}
      >
        {bounds}
      </div>
    );

    const s = data.signs[i];
    signRow.push(
      <div key={`si${i}`} style={{ ...baseCell, fontWeight: 700, color: s === "+" ? "#059669" : "#DC2626" }}>
        {s}
      </div>
    );

    if (i < n) {
      columns.push("30px");
      const bar = { ...baseCell, borderLeft: "2px solid #C4B5FD", fontWeight: 600 };
      xRow.push(<div key={`xr${i}`} style={{ ...bar, borderBottom: BORDER }}>{roots[i]}</div>);
      signRow.push(<div key={`sr${i}`} style={bar}>0</div>);
    }
  }

  return (
    <BlockShell
      title="Tableau de signes"
      subtitle={`de ${polyLatex(data.a, data.b, data.c)}`}
    >
      <div style={{ display: "grid", gridTemplateColumns: columns.join(" "), border: BORDER, borderRadius: 12, overflow: "hidden", minWidth: 320 }}>
        {xRow}
        {signRow}
      </div>
    </BlockShell>
  );
}