import { motion } from "framer-motion";

const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_GRAY = "#888888";

/**
 * YRowsView — éditeur Y= de l'écran : 5 lignes visibles qui suivent le curseur
 * (fonctions Y1…Y10, paires paramétriques XnT/YnT ou fonctions polaires r1…r6).
 */
export default function YRowsView({ rows, labels, activeIndex, cursor }) {
  const start = Math.max(0, Math.min(activeIndex - 2, rows.length - 5));
  const visible = rows.slice(start, start + 5);
  return (
    <>
      {visible.map((value, idx) => {
        const i = start + idx;
        const active = i === activeIndex;
        return (
          <div
            key={i}
            className="flex items-center gap-1"
            style={{ marginBottom: 4, padding: "2px 4px", borderRadius: 3, background: active ? "rgba(21,101,192,0.08)" : "transparent" }}
          >
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 700, color: LCD_DARK, whiteSpace: "nowrap" }}>
              {labels[i]}
            </span>
            <span
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 11,
                color: active ? LCD_BLUE : LCD_GRAY,
                wordBreak: "break-all",
                flex: 1,
              }}
            >
              {active ? value.slice(0, cursor) : value}
              {active && (
                <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.7 }} style={{ display: "inline-block" }}>
                  ▏
                </motion.span>
              )}
              {active ? value.slice(cursor) : ""}
            </span>
          </div>
        );
      })}
      <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 7, marginTop: 4, color: LCD_GRAY }}>
        ↑↓ ligne ({start + 1}-{Math.min(start + 5, rows.length)}/{rows.length}) · entrer pour valider
      </p>
    </>
  );
}