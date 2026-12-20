import React, { useMemo } from "react";
import {
  LineChart, Line, BarChart, Bar, ScatterChart, Scatter,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts";
import BlockShell from "./BlockShell";

const COLORS = ["#A685E2", "#7C3AED", "#F59E0B", "#10B981", "#EC4899", "#3B82F6"];
const HEIGHT = 260;

// Courbe / histogramme / nuage de points / camembert générique (courbe
// expérimentale, fonction tracée, statistiques…). Les points viennent de l'IA,
// aucun calcul n'est fait ici : uniquement la mise en forme.
export default function GenericGraph({ data }) {
  const { type = "line", series = [], axes = {}, unites = {} } = data || {};

  // Fusionne les séries sur l'axe x : une ligne par abscisse, une colonne par série.
  const rows = useMemo(() => {
    const map = new Map();
    series.forEach((s) => {
      s.points.forEach((pt) => {
        const key = String(pt.x);
        if (!map.has(key)) map.set(key, { x: pt.x });
        map.get(key)[s.nom] = pt.y;
      });
    });
    return Array.from(map.values());
  }, [series]);

  const axisLabel = (axis) => {
    const nom = axes[axis] || "";
    const unite = unites[axis] || "";
    if (nom && unite) return `${nom} (${unite})`;
    return nom || (unite ? `(${unite})` : "");
  };

  if (type === "pie") {
    const parts = (series[0]?.points || []).map((pt) => ({ name: String(pt.x), value: pt.y }));
    return (
      <BlockShell title={axes.y || "Répartition"}>
        <div style={{ height: HEIGHT }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={parts} dataKey="value" nameKey="name" outerRadius="80%" label={{ fontSize: 11 }} />
              {parts.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </BlockShell>
    );
  }

  const Chart = type === "bar" ? BarChart : type === "scatter" ? ScatterChart : LineChart;
  const numericX = type !== "bar";

  return (
    <BlockShell title={axes.y ? axisLabel("y") : "Courbe"}>
      <div style={{ height: HEIGHT }}>
        <ResponsiveContainer width="100%" height="100%">
          <Chart data={rows} margin={{ top: 6, right: 14, bottom: 6, left: 0 }}>
            <CartesianGrid stroke="#F1EEFB" />
            <XAxis
              dataKey="x"
              type={numericX ? "number" : "category"}
              fontSize={11}
              tick={{ fontSize: 11 }}
              label={axisLabel("x") ? { value: axisLabel("x"), position: "insideBottom", offset: -4, fontSize: 11 } : undefined}
            />
            <YAxis fontSize={11} width={48} tick={{ fontSize: 11 }} />
            <Tooltip />
            {series.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
            {type === "bar" && series.map((s, i) => (
              <Bar key={s.nom} dataKey={s.nom} fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />
            ))}
            {type === "scatter" && series.map((s, i) => (
              <Scatter key={s.nom} dataKey={s.nom} fill={COLORS[i % COLORS.length]} />
            ))}
            {type === "line" && series.map((s, i) => (
              <Line key={s.nom} type="monotone" dataKey={s.nom} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 3 }} connectNulls />
            ))}
          </Chart>
        </ResponsiveContainer>
      </div>
    </BlockShell>
  );
}