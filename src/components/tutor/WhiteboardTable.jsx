// WhiteboardTable — colorful structured table rendered on the whiteboard canvas.
// Pastel header, alternating row colors, clean typography for maximum readability.

export default function WhiteboardTable({ table }) {
  const { headers = [], rows = [], title } = table;

  return (
    <div data-note className="absolute select-text" style={{ left: table.x, top: table.y, width: 480 }}>
      {title && (
        <div className="font-chalk text-2xl text-slate-800 mb-3 pb-1 inline-block leading-tight" style={{ borderBottom: "3px solid #FBBF24" }}>
          {title}
        </div>
      )}
      <div className="rounded-xl overflow-hidden shadow-lg" style={{ border: "2px solid #e2e8f0" }}>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={i} className="px-4 py-3 text-left font-heading font-bold whitespace-nowrap" style={{ background: "#7C3AED", color: "#ffffff" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} style={{ background: ri % 2 === 0 ? "#F5F3FF" : "#ffffff" }}>
                {(Array.isArray(row) ? row : []).map((cell, ci) => (
                  <td key={ci} className="px-4 py-2.5 font-body text-slate-700 leading-relaxed" style={{ borderTop: "1px solid #ede9fe" }}>
                    {String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}