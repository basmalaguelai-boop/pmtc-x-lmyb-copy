import { motion } from "framer-motion";

const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_RED = "#C62828";
const LCD_GRAY = "#888888";

// Éditeur de suites (mode SEQ) — u(n), v(n), w(n) + valeurs initiales + nMin
export default function SequenceEditorView({
  seqType, nMin, seqData, selField, editBuf,
}) {
  const typeLabels = ["SEQ(n)", "SEQ(n+1)", "SEQ(n+2)"];
  const seqs = [
    { name: "u", color: LCD_BLUE },
    { name: "v", color: LCD_RED },
    { name: "w", color: LCD_DARK },
  ];

  // Construit la liste ordonnée des champs affichés
  const fields = [];
  fields.push({ key: "type", kind: "type" });
  fields.push({ key: "nMin", kind: "num" });
  seqs.forEach((s) => {
    fields.push({ key: `${s.name}_n`, kind: "expr", color: s.color, name: s.name, label: `${s.name}(n)=` });
    if (seqType >= 1) fields.push({ key: `${s.name}_init1`, kind: "expr", label: `${s.name}(${nMin})=` });
    if (seqType >= 2) fields.push({ key: `${s.name}_init2`, kind: "expr", label: `${s.name}(${nMin + 1})=` });
  });

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 9, color: LCD_DARK, lineHeight: 1.5 }}>
      {/* Plot1 Plot2 Plot3 */}
      <div style={{ fontSize: 8, marginBottom: 2 }}>Plot1  Plot2  Plot3</div>

      {/* TYPE selector */}
      <div className="flex items-center gap-1" style={{
        marginBottom: 3, padding: "1px 3px", borderRadius: 2,
        background: selField === 0 ? "rgba(21,101,192,0.12)" : "transparent",
      }}>
        <span style={{ fontSize: 8, fontWeight: 700, color: LCD_GRAY }}>TYPE:</span>
        {typeLabels.map((t, i) => (
          <span key={t} style={{
            fontSize: 8, fontWeight: seqType === i ? 700 : 400,
            color: seqType === i ? LCD_DARK : LCD_GRAY,
            background: seqType === i && selField === 0 ? LCD_BLUE : "transparent",
            ...(seqType === i && selField === 0 ? { color: "#FFF", padding: "0 2px", borderRadius: 1 } : {}),
          }}>{t}</span>
        ))}
      </div>

      {/* nMin */}
      <div className="flex items-center justify-between" style={{
        marginBottom: 2, padding: "0 3px", borderRadius: 2,
        background: selField === 1 ? "rgba(21,101,192,0.12)" : "transparent",
      }}>
        <span style={{ fontSize: 9, fontWeight: selField === 1 ? 700 : 400, color: selField === 1 ? LCD_BLUE : LCD_DARK }}>nMin=</span>
        <span style={{ fontSize: 9, textAlign: "right" }}>
          {selField === 1 && editBuf !== null ? editBuf : String(nMin)}
          {selField === 1 && <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.7 }} style={{ display: "inline-block" }}>▏</motion.span>}
        </span>
      </div>

      {/* u/v/w fields */}
      {fields.slice(2).map((f, i) => {
        const fieldIdx = i + 2;
        const val = seqData[f.key] || "";
        const buf = selField === fieldIdx && editBuf !== null ? editBuf : val;
        const isSel = selField === fieldIdx;
        return (
          <div key={f.key} className="flex items-center" style={{
            marginBottom: 1, padding: "0 3px", borderRadius: 2,
            background: isSel ? "rgba(21,101,192,0.08)" : "transparent",
          }}>
            {f.color && (
              <span style={{ display: "inline-block", width: 7, height: 7, background: f.color, marginRight: 4, flexShrink: 0 }} />
            )}
            <span style={{ fontSize: 9, fontWeight: isSel ? 700 : 400, color: isSel ? LCD_BLUE : LCD_DARK, whiteSpace: "nowrap", marginRight: 2 }}>
              {f.label}
            </span>
            <span style={{ fontSize: 9, wordBreak: "break-all", flex: 1 }}>
              {buf}
              {isSel && <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.7 }} style={{ display: "inline-block" }}>▏</motion.span>}
            </span>
          </div>
        );
      })}

      <p style={{ fontSize: 7, marginTop: 3, color: LCD_GRAY }}>↑↓ naviguer · ←→ curseur/type · entrer valider</p>
    </div>
  );
}