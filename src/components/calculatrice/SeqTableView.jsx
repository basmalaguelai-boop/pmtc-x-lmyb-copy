import { computeSeqTable } from "@/lib/ti84Math";

const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_RED = "#C62828";
const LCD_GRAY = "#888888";

// Tableau de valeurs pour le mode SEQ — colonnes n, u(n), v(n), w(n)
export default function SeqTableView({ seqData, seqType, nMin, selRow, selCol, angleMode = "RADIAN" }) {
  // Construit les colonnes actives (seulement les suites définies)
  const seqs = [
    { name: "u", color: LCD_BLUE, expr: seqData.u_n },
    { name: "v", color: LCD_RED, expr: seqData.v_n },
    { name: "w", color: LCD_DARK, expr: seqData.w_n },
  ].filter(s => s.expr && s.expr.trim());

  const cols = ["n", ...seqs.map(s => `${s.name}(n)`)];
  const rowCount = 6;

  // Utilise le moteur partagé (ti84Math) pour le calcul — gère n, u(n-k), etc.
  const { ns, us, vs, ws } = computeSeqTable(seqData, seqType, nMin, angleMode, rowCount);
  const arrMap = { u: us, v: vs, w: ws };
  const rows = ns.map((n, i) => [n, ...seqs.map(s => {
    const v = arrMap[s.name][i];
    return v == null || !Number.isFinite(v) ? "ERR" : String(Number(v.toFixed(4)));
  })]);

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 8.5, color: LCD_DARK }}>
      <div className="grid border-b" style={{ gridTemplateColumns: `1fr repeat(${seqs.length}, 1fr)`, borderColor: "#B8C8B8" }}>
        {cols.map((c, i) => (
          <div key={c} className="px-1 py-0.5 font-bold" style={i < cols.length - 1 ? { borderRight: "1px solid #B8C8B8" } : {}}>
            <span style={{ color: i > 0 ? seqs[i - 1].color : LCD_DARK }}>{c}</span>
          </div>
        ))}
      </div>
      {rows.map((row, ri) => (
        <div key={ri} className="grid border-b" style={{ gridTemplateColumns: `1fr repeat(${seqs.length}, 1fr)`, borderColor: "#D0E0D0" }}>
          {row.map((v, ci) => (
            <div key={ci} className="px-1 py-0.5" style={{
              ...(ci < row.length - 1 ? { borderRight: "1px solid #D0E0D0" } : {}),
              ...(ri === selRow && ci === selCol ? { background: LCD_BLUE, color: "#FFF" } : {}),
            }}>{v}</div>
          ))}
        </div>
      ))}
    </div>
  );
}