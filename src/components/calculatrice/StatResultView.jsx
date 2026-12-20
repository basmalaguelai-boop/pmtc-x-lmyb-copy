const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";

export default function StatResultView({ result }) {
  if (!result) return null;
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 9, color: LCD_DARK }}>
      <div style={{ fontWeight: 700, marginBottom: 4, color: LCD_BLUE, borderBottom: "1px solid #B8C8B8", paddingBottom: 2 }}>
        {result.type}
      </div>
      {result.lines.map(([label, val]) => (
        <div key={label} className="flex justify-between" style={{ padding: "1.5px 2px" }}>
          <span>{label}</span>
          <span style={{ fontWeight: 600 }}>{val}</span>
        </div>
      ))}
      <p style={{ fontSize: 6.5, color: "#888", marginTop: 4 }}>entrer pour revenir</p>
    </div>
  );
}