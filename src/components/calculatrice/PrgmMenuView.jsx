import { motion } from "framer-motion";

const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_GRAY = "#888888";

// Menu PRGM — onglets EXEC / EDIT / NEW, liste de programmes
export default function PrgmMenuView({ tab, sel, programs }) {
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 8.5, color: LCD_DARK }}>
      <div className="flex gap-1 mb-1.5" style={{ borderBottom: "1px solid #B8C8B8", paddingBottom: 2 }}>
        {["EXEC", "EDIT", "NEW"].map((t, i) => (
          <span key={t} style={{
            fontWeight: 700, color: tab === i ? LCD_BLUE : LCD_GRAY, fontSize: 8,
            borderBottom: tab === i ? "2px solid #1565C0" : "none", paddingBottom: 1,
          }}>{t}</span>
        ))}
      </div>
      {tab === 2 ? (
        <div style={{ padding: "4px 2px" }}>
          <p style={{ fontSize: 8, color: LCD_GRAY }}>Nom du programme:</p>
          <p style={{ fontSize: 11, fontWeight: 700, color: LCD_BLUE }}>
            <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.7 }} style={{ display: "inline-block" }}>▏</motion.span>
          </p>
          <p style={{ fontSize: 7, color: LCD_GRAY, marginTop: 4 }}>Tapez le nom (A-Z, 0-9) puis ENTRER</p>
        </div>
      ) : programs.length === 0 ? (
        <div style={{ padding: "8px 2px", color: LCD_GRAY, fontSize: 8 }}>
          Aucun programme.<br />Aller dans NEW pour en créer un.
        </div>
      ) : (
        <div>
          {programs.map((p, i) => (
            <div key={i} style={{
              padding: "1px 3px", fontWeight: sel === i ? 700 : 400,
              background: sel === i ? LCD_DARK : "transparent",
              color: sel === i ? "#FFF" : LCD_DARK,
              fontSize: 9, borderRadius: 1,
            }}>
              {sel === i ? <motion.span animate={{ opacity: [1, 0.35] }} transition={{ repeat: Infinity, duration: 0.6, repeatType: "reverse" }}>{p.name}</motion.span> : p.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}