// Écran de saisie numérique générique (CALC ▸ ∫f(x)dx, STAT ▸ TESTS).
// Les valeurs se saisissent au clavier de la calculatrice ; entrer valide le champ.
const LCD_DARK = "#1A1A1A";
const LCD_BLUE = "#1565C0";
const LCD_GRAY = "#888888";

export default function FormView({ title, fields, sel, buf }) {
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 9, color: LCD_DARK }}>
      <div style={{ fontWeight: 700, color: LCD_BLUE, borderBottom: "1px solid #B8C8B8", paddingBottom: 2, marginBottom: 3 }}>
        {title}
      </div>
      {fields.map((f, i) => {
        const active = i === sel;
        const shown = active && buf !== null ? buf : f.value;
        return (
          <div
            key={f.label}
            className="flex items-center justify-between"
            style={{
              padding: "1.5px 3px",
              borderRadius: 2,
              background: active ? "rgba(21,101,192,0.12)" : "transparent",
            }}
          >
            <span style={{ fontWeight: active ? 700 : 400, color: active ? LCD_BLUE : LCD_DARK }}>{f.label}</span>
            <span style={{ fontWeight: 600, minWidth: 42, textAlign: "right" }}>
              {shown}
              {active && <span style={{ color: LCD_BLUE }}>▏</span>}
            </span>
          </div>
        );
      })}
      <p style={{ fontSize: 6.5, color: LCD_GRAY, marginTop: 4 }}>↑↓ champ · entrer = valider / calculer</p>
    </div>
  );
}