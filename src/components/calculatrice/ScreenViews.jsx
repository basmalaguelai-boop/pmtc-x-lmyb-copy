// Écrans secondaires de l'écran LCD : barre d'état, table de valeurs, fenêtre
import { MODE_ROWS } from "@/lib/ti84Mode";

const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_GRAY = "#888888";

export function StatusBar({ modeSel, secondActive, alphaActive }) {
  const opt = (key) => MODE_ROWS.find((r) => r.key === key).opts[modeSel[key]];
  const status = `${opt("notation")}  ${opt("float")}  ${opt("answers")}  ${opt("real").toUpperCase()}  ${opt("angle")}  ${modeSel.print === 0 ? "MP" : "CL"}`;
  return (
    <div className="flex items-center justify-between px-2 py-[3px] border-b" style={{ borderColor: "#B8C8B8", background: "#D5DFD5" }}>
      <span
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 7.5,
          fontWeight: 700,
          color: secondActive ? LCD_BLUE : alphaActive ? "#1B8A1B" : LCD_DARK,
          letterSpacing: 0.4,
        }}
      >
        <span style={{ whiteSpace: "pre" }}>{secondActive ? "2ND  " : alphaActive ? "ALPHA  " : ""}{status}</span>
      </span>
      <div className="flex items-center gap-[2px]">
        <div
          style={{
            width: 14,
            height: 7,
            borderRadius: 1.5,
            border: `1px solid ${LCD_DARK}`,
            background: "#FFF",
            position: "relative",
            display: "flex",
            alignItems: "center",
            padding: 1,
          }}
        >
          <div style={{ height: "100%", width: "75%", background: "#4CAF50", borderRadius: 0.5 }} />
        </div>
        <div style={{ width: 1.5, height: 3.5, background: LCD_DARK, borderRadius: "0 1px 1px 0" }} />
      </div>
    </div>
  );
}

export function TableView({ fns, xMin, selRow, selCol }) {
  const active = fns.filter((f) => f.fn);
  const cols = ["X", ...active.map((_, i) => `Y${i + 1}`)];
  const rows = [];
  for (let i = 0; i < 6; i++) {
    const x = xMin + i;
    const vals = active.map((f) => {
      try {
        const v = f.fn(x);
        return Number.isFinite(v) ? String(Number(v.toFixed(4))) : "ERR";
      } catch {
        return "ERR";
      }
    });
    rows.push([x, ...vals]);
  }
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 8, color: LCD_DARK }}>
      <div className="grid border-b" style={{ gridTemplateColumns: `1fr repeat(${active.length}, 1fr)`, borderColor: "#B8C8B8" }}>
        {cols.map((c, i) => (
          <div key={c} className="px-1 py-0.5 font-bold" style={i < cols.length - 1 ? { borderRight: "1px solid #B8C8B8" } : {}}>{c}</div>
        ))}
      </div>
      {rows.map((row, ri) => (
        <div key={ri} className="grid border-b" style={{ gridTemplateColumns: `1fr repeat(${active.length}, 1fr)`, borderColor: "#D0E0D0" }}>
          {row.map((v, ci) => (
            <div
              key={ci}
              className="px-1 py-0.5"
              style={{
                ...(ci < row.length - 1 ? { borderRight: "1px solid #D0E0D0" } : {}),
                ...(ri === selRow && ci === selCol ? { background: LCD_BLUE, color: "#FFF" } : {}),
              }}
            >
              {v}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function WindowView({ win, setWin, selField, editBuf }) {
  const fields = [
    { key: "xMin", label: "Xmin" },
    { key: "xMax", label: "Xmax" },
    { key: "yMin", label: "Ymin" },
    { key: "yMax", label: "Ymax" },
  ];
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, color: LCD_DARK, padding: "4px 6px" }}>
      <p style={{ fontSize: 8, fontWeight: 700, marginBottom: 4, color: LCD_GRAY }}>FENÊTRE</p>
      {fields.map((f, fi) => (
        <div
          key={f.key}
          className="flex items-center justify-between"
          style={{ marginBottom: 3, padding: "0 3px", borderRadius: 2, background: fi === selField ? "rgba(21,101,192,0.12)" : "transparent" }}
        >
          <span style={{ fontSize: 9, fontWeight: fi === selField ? 700 : 400, color: fi === selField ? LCD_BLUE : LCD_DARK }}>{f.label}=</span>
          <input
            type="text"
            readOnly
            value={fi === selField && editBuf !== null ? editBuf : win[f.key]}
            onChange={(e) => setWin((prev) => ({ ...prev, [f.key]: parseFloat(e.target.value) || 0 }))}
            style={{
              width: 56,
              fontFamily: "'Inter', sans-serif",
              fontSize: 10,
              textAlign: "right",
              border: "1px solid #B8C8B8",
              borderRadius: 2,
              padding: "1px 3px",
              background: "#FFF",
              color: LCD_DARK,
              outline: "none",
            }}
          />
        </div>
      ))}
    </div>
  );
}