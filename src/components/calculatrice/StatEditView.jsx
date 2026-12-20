const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_GRAY = "#888888";
const COLS = ["L1", "L2", "L3", "L4", "L5", "L6"];

export default function StatEditView({ lists, selCol, selRow, editBuf }) {
  const maxLen = Math.max(3, ...COLS.map((c) => lists[c]?.length || 0), 1);
  const rows = [];
  for (let r = 0; r < maxLen + 1; r++) rows.push(r);
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 8.5, color: LCD_DARK }}>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${COLS.length}, 1fr)`, borderBottom: "1px solid #B8C8B8" }}>
        {COLS.map((c, i) => (
          <div key={c} style={{ textAlign: "center", fontWeight: 700, color: i === selCol ? LCD_BLUE : LCD_DARK, padding: "1px 0" }}>
            {c}
          </div>
        ))}
      </div>
      {rows.map((r) => (
        <div key={r} className="grid" style={{ gridTemplateColumns: `repeat(${COLS.length}, 1fr)`, borderTop: "1px solid #E8E8E8" }}>
          {COLS.map((c, ci) => {
            const val = lists[c]?.[r];
            const isSel = ci === selCol && r === selRow;
            const display = isSel && editBuf !== null ? editBuf : val !== undefined ? val : "";
            return (
              <div key={ci} style={{ textAlign: "center", padding: "1.5px 0", background: isSel ? LCD_BLUE : "transparent", color: isSel ? "#FFF" : LCD_DARK }}>
                {display}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}