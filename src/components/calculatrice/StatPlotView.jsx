// STAT PLOT — configuration du tracé statistique (nuage, ligne, boîte, histogramme)
import { motion } from "framer-motion";

const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_GRAY = "#888888";

export const PLOT_TYPES = ["Nuage", "Ligne", "Boîte", "Histogramme"];
const LISTS = ["L1", "L2", "L3", "L4", "L5", "L6"];

export default function StatPlotView({ plot, sel }) {
  const rows = [
    ["Plot1", plot.on ? "On" : "Off"],
    ["Type", PLOT_TYPES[plot.type]],
    ["Xlist", LISTS[plot.x]],
    ["Ylist", LISTS[plot.y]],
  ];
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 9, color: LCD_DARK }}>
      <div style={{ fontWeight: 700, color: LCD_BLUE, borderBottom: "1px solid #B8C8B8", paddingBottom: 2, marginBottom: 3 }}>
        STAT PLOTS
      </div>
      {rows.map(([label, value], i) => (
        <motion.div
          key={label}
          animate={i === sel ? { backgroundColor: LCD_BLUE, color: "#FFF" } : {}}
          className="flex items-center justify-between"
          style={{ padding: "1.5px 4px", borderRadius: 2, marginBottom: 1 }}
        >
          <span style={{ fontWeight: 600 }}>{label}</span>
          <span style={{ fontWeight: 700 }}>{value}</span>
        </motion.div>
      ))}
      <p style={{ fontSize: 6.5, color: LCD_GRAY, marginTop: 4 }}>entrer = modifier · graph = tracer</p>
    </div>
  );
}