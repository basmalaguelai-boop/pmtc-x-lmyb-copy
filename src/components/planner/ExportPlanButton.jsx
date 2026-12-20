import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

const SUBJECT_COLORS_PRINT = {
  "Mathématiques": "#EFF6FF",
  "Physique-Chimie": "#F5F3FF",
  "SVT": "#ECFDF5",
  "Histoire-Géographie": "#FFFBEB",
  "Français": "#FDF2F8",
  "Anglais": "#F0F9FF",
  "SES": "#F0FDFA",
  "Philosophie": "#FDF4FF",
  "default": "#EEF2FF",
};

export default function ExportPlanButton({ plan }) {
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    if (!plan?.days) return;
    setExporting(true);

    // Build a clean print-ready HTML document
    const rows = plan.days.map(day => {
      const sessions = (day.sessions || []).map(s => {
        const bg = SUBJECT_COLORS_PRINT[s.subject] || SUBJECT_COLORS_PRINT.default;
        return `
          <div style="background:${bg};border-radius:10px;padding:8px 10px;margin-bottom:6px;font-size:11px;">
            <div style="font-weight:700;color:#4C1D95;margin-bottom:2px;">${s.subject}</div>
            <div style="color:#374151;line-height:1.3;">${s.task}</div>
            <div style="color:#6B7280;margin-top:3px;font-size:10px;">${s.time} · ${s.duration}</div>
            ${s.library_resource ? `<div style="color:#7C3AED;font-size:10px;margin-top:2px;">📚 ${s.library_resource.title || "Fiche disponible"}</div>` : ""}
          </div>`;
      }).join("");

      return `
        <div style="flex:1;min-width:120px;border-right:1px solid #E5E7EB;padding:0 8px;">
          <div style="text-align:center;padding:8px 0;border-bottom:1px solid #E5E7EB;margin-bottom:8px;">
            <div style="font-weight:700;color:#5B21B6;font-size:13px;">${day.day_name}</div>
            <div style="color:#9CA3AF;font-size:10px;">${day.date || ""}</div>
          </div>
          ${sessions || '<div style="color:#D1D5DB;font-size:10px;text-align:center;padding:20px 0;">Libre 🌟</div>'}
        </div>`;
    }).join("");

    const html = `<!DOCTYPE html>
<html><head>
<meta charset="UTF-8">
<title>Planning de révision</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #111; padding: 24px; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;padding-bottom:16px;border-bottom:2px solid #7C3AED;">
    <div style="font-size:28px;">📅</div>
    <div>
      <h1 style="font-size:20px;font-weight:800;color:#4C1D95;">Mon Planning de Révision</h1>
      <p style="color:#6B7280;font-size:12px;">Généré par l'IA · ${new Date().toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
    </div>
  </div>
  <div style="display:flex;gap:0;">${rows}</div>
  ${plan.tips ? `<div style="margin-top:16px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;padding:10px 14px;font-size:11px;color:#92400E;"><strong>💡 Conseil IA : </strong>${plan.tips}</div>` : ""}
</body></html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank");
    if (win) {
      win.onload = () => {
        setTimeout(() => { win.print(); }, 500);
      };
    }
    setExporting(false);
  }

  return (
    <button
      onClick={handleExport}
      disabled={exporting || !plan?.days}
      className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border-2 border-violet-200 text-violet-700 text-sm font-bold hover:bg-violet-50 hover:border-violet-400 transition shadow-sm disabled:opacity-40"
    >
      {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
      Exporter le planning
    </button>
  );
}