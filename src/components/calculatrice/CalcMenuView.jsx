import { motion } from "framer-motion";

// Menu générique TI-84 — titre en haut, items numérotés, ligne choisie inversée
export default function CalcMenuView({ menu }) {
  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 8, lineHeight: 1.4, color: "#1A1A1A", fontWeight: 700 }}>
      <div style={{ borderBottom: "1px solid #B8C8B8", paddingBottom: 2, marginBottom: 3, color: "#1565C0" }}>
        {menu.title}
      </div>
      {menu.items.map((it, i) => {
        const sel = i === menu.sel;
        return sel ? (
          <motion.div key={i} animate={{ opacity: [1, 0.35] }} transition={{ repeat: Infinity, duration: 0.6, repeatType: "reverse" }}
            style={{ background: "#1A1A1A", color: "#FFF", padding: "0 2px", borderRadius: 1 }}>{it.label}</motion.div>
        ) : (
          <div key={i} style={{ padding: "0 2px" }}>{it.label}</div>
        );
      })}
    </div>
  );
}