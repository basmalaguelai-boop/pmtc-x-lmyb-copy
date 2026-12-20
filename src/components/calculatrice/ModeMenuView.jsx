import { motion } from "framer-motion";
import { MODE_ROWS } from "@/lib/ti84Mode";

// Écran MODE — option choisie en noir, curseur clignotant sur l'option survolée
export default function ModeMenuView({ sel, row, col }) {
  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 7, lineHeight: 1.35, color: "#1A1A1A", fontWeight: 700 }}>
      {MODE_ROWS.map((r, ri) => (
        <div key={r.key} className="flex flex-wrap items-center gap-x-[5px]">
          {r.label && <span style={{ color: "#1565C0" }}>{r.label}</span>}
          {r.opts.map((o, oi) => {
            const chosen = sel[r.key] === oi;
            const cursor = ri === row && oi === col;
            const style = {
              padding: "0 1px",
              background: chosen ? "#1A1A1A" : "transparent",
              color: chosen ? "#FFF" : "#1A1A1A",
            };
            return cursor ? (
              <motion.span key={o} animate={{ opacity: [1, 0.25] }} transition={{ repeat: Infinity, duration: 0.6, repeatType: "reverse" }}
                style={{ ...style, outline: "1px solid #1565C0" }}>{o}</motion.span>
            ) : (
              <span key={o} style={style}>{o}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
}