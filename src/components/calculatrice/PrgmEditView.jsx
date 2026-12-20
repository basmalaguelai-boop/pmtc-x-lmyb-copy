import { motion } from "framer-motion";

const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_GRAY = "#888888";

// Éditeur de programme — affiche les lignes avec curseur, ligne active surlignée
export default function PrgmEditView({ name, lines, curLine, curCol, lineBuf }) {
  const visibleLines = lines.length === 0 ? [""] : lines;
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 8.5, color: LCD_DARK }}>
      <div style={{ borderBottom: "1px solid #B8C8B8", paddingBottom: 2, marginBottom: 3, color: LCD_BLUE, fontWeight: 700, fontSize: 8 }}>
        PRGM: {name}
      </div>
      <div style={{ maxHeight: 100, overflow: "hidden" }}>
        {visibleLines.map((ln, i) => {
          const isCur = i === curLine;
          const display = isCur && lineBuf !== null ? lineBuf : ln;
          return (
            <div key={i} style={{
              padding: "0 2px", minHeight: 11,
              background: isCur ? "rgba(21,101,192,0.08)" : "transparent",
              color: isCur ? LCD_BLUE : LCD_DARK,
              fontSize: 9, whiteSpace: "pre", wordBreak: "break-all",
            }}>
              <span style={{ color: LCD_GRAY, fontSize: 7, marginRight: 2 }}>{i + 1}:</span>
              {isCur ? (
                <>
                  {display.slice(0, curCol)}
                  <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.7 }} style={{ display: "inline-block" }}>▏</motion.span>
                  {display.slice(curCol)}
                </>
              ) : display}
            </div>
          );
        })}
      </div>
      <p style={{ fontSize: 7, color: LCD_GRAY, marginTop: 2 }}>↑↓ lignes · ENTRER = nouvelle ligne · 2nd+mode = QUIT</p>
    </div>
  );
}