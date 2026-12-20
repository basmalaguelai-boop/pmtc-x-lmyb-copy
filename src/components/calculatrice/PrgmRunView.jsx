import { motion } from "framer-motion";

const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_GRAY = "#888888";

// Affichage d'exécution — output du programme, ou attente d'input/pause
export default function PrgmRunView({ output, waiting, waitType, inputBuf, inputPrompt, done, name }) {
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 9, color: LCD_DARK }}>
      <div style={{ borderBottom: "1px solid #B8C8B8", paddingBottom: 2, marginBottom: 3, color: LCD_BLUE, fontWeight: 700, fontSize: 8 }}>
        {name || "PRGM"}
      </div>
      <div style={{ minHeight: 80, maxHeight: 90, overflow: "hidden" }}>
        {output.length === 0 && !waiting ? (
          <p style={{ fontSize: 8, color: LCD_GRAY }}>
            {done ? "Done." : <motion.span animate={{ opacity: [1, 0.3] }} transition={{ repeat: Infinity, duration: 0.6, repeatType: "reverse" }}>Exécution…</motion.span>}
          </p>
        ) : (
          output.map((line, i) => {
            if (line.startsWith("__OUTPUT__")) {
              const [, , ...rest] = line.split("|");
              return <div key={i} style={{ fontSize: 9 }}>{rest.join("|")}</div>;
            }
            return <div key={i} style={{ fontSize: 9, whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{line}</div>;
          })
        )}
        {waiting && waitType === "input" && (
          <div style={{ marginTop: 2 }}>
            <span style={{ fontSize: 9, color: LCD_DARK }}>{inputPrompt}</span>
            <span style={{ fontSize: 9, color: LCD_BLUE }}>
              {inputBuf}
              <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.7 }} style={{ display: "inline-block" }}>▏</motion.span>
            </span>
          </div>
        )}
        {waiting && waitType === "pause" && (
          <div style={{ marginTop: 2, fontSize: 8, color: LCD_GRAY }}>
            <motion.span animate={{ opacity: [1, 0.3] }} transition={{ repeat: Infinity, duration: 0.6, repeatType: "reverse" }}>— PAUSE — ENTRER pour continuer</motion.span>
          </div>
        )}
      </div>
    </div>
  );
}