import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Download, Loader2, FileText, Lightbulb, CheckSquare, BookOpen, ImageIcon } from "lucide-react";
import { base44 } from "@/api/base44Client";

const TYPE_COLORS = {
  topic:      { bg: "#FEF9C3", border: "#F59E0B", text: "#78350F", emoji: "🧠" },
  concept:    { bg: "#EDE9FE", border: "#7C3AED", text: "#3B0764", emoji: "💡" },
  example:    { bg: "#DCFCE7", border: "#16A34A", text: "#14532D", emoji: "📌" },
  formula:    { bg: "#DBEAFE", border: "#2563EB", text: "#1E3A5F", emoji: "📐" },
  application:{ bg: "#FEE2E2", border: "#DC2626", text: "#7F1D1D", emoji: "⚙️" },
  definition: { bg: "#E0F2FE", border: "#0284C7", text: "#0C4A6E", emoji: "📖" },
  question:   { bg: "#FCE7F3", border: "#DB2777", text: "#831843", emoji: "❓" },
};

export default function PDFSummaryModal({ open, onClose, messages, sessionTitle, nodes }) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [diagrams, setDiagrams] = useState({}); // nodeId -> imageUrl
  const [generatingDiagrams, setGeneratingDiagrams] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    if (open && messages?.length > 0) {
      setSummary(null);
      setError(null);
      setDiagrams({});
      generate();
    }
  }, [open]);

  async function generateDiagramsForConcepts(keyConcepts) {
    if (!keyConcepts?.length) return;
    setGeneratingDiagrams(true);
    // Generate diagrams for top 3 concepts in parallel
    const top3 = keyConcepts.slice(0, 3);
    const results = await Promise.allSettled(
      top3.map(c => base44.integrations.Core.GenerateImage({
        prompt: `Professional educational infographic for "${c.concept}" (${c.type || "concept"}): richly illustrated, color-coded sections, labeled diagrams, icons, visual hierarchy, modern clean design, suitable for students. No watermark.`
      }))
    );
    const newDiagrams = {};
    results.forEach((r, i) => {
      if (r.status === "fulfilled" && r.value?.url) {
        newDiagrams[top3[i].concept] = r.value.url;
      }
    });
    setDiagrams(newDiagrams);
    setGeneratingDiagrams(false);
  }

  async function generate() {
    setLoading(true);
    setError(null);
    setDiagrams({});
    try {
      const res = await base44.functions.invoke("generatePDFSummary", {
        messages,
        sessionTitle,
        nodes: nodes || [],
      });
      const s = res.data?.summary;
      setSummary(s);
      // Generate diagrams asynchronously after summary loads
      if (s?.key_concepts?.length) generateDiagramsForConcepts(s.key_concepts);
    } catch (e) {
      setError("Impossible de générer le résumé. Réessaie !");
    }
    setLoading(false);
  }

  async function handleDownload() {
    if (!summary) return;
    setDownloading(true);
    try {
      const htmlContent = buildHTMLForPDF(summary, nodes, diagrams);
      const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(summary.title || "session").replace(/[^a-z0-9]/gi, "_").toLowerCase()}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Download error", e);
    }
    setDownloading(false);
  }

  function buildHTMLForPDF(s, nodes, diagramImages = {}) {
    const today = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    const conceptsHTML = (s.key_concepts || []).map(c => {
      const cfg = TYPE_COLORS[c.type] || TYPE_COLORS.concept;
      return `<div style="background:${cfg.bg};border-left:4px solid ${cfg.border};padding:12px 16px;border-radius:8px;margin-bottom:10px;">
        <div style="font-weight:700;color:${cfg.text};font-size:14px;">${cfg.emoji} ${c.concept}</div>
        <div style="color:${cfg.text};font-size:13px;margin-top:4px;">${c.explanation}</div>
      </div>`;
    }).join("");

    const summaryHTML = (s.discussion_summary || []).map(d =>
      `<div style="margin-bottom:14px;"><div style="font-weight:700;color:#3B0764;font-size:14px;">📍 ${d.topic}</div>
      <div style="color:#4B5563;font-size:13px;margin-top:4px;">${d.content}</div></div>`
    ).join("");

    const takeawaysHTML = (s.key_takeaways || []).map(t =>
      `<li style="color:#1E3A5F;font-size:13px;margin-bottom:6px;">✅ ${t}</li>`
    ).join("");

    const actionsHTML = (s.action_points || []).map(a =>
      `<li style="color:#7F1D1D;font-size:13px;margin-bottom:6px;">🎯 ${a}</li>`
    ).join("");

    const diagramsHTML = Object.entries(diagramImages).map(([concept, url]) =>
      `<div style="margin-bottom:20px;border-radius:16px;overflow:hidden;border:2px solid #EDE9FE;box-shadow:0 4px 16px rgba(124,58,237,0.1);">
        <div style="background:linear-gradient(135deg,#7C3AED,#4F46E5);padding:10px 16px;display:flex;align-items:center;gap:8px;">
          <span style="color:white;font-weight:700;font-size:13px;">🖼️ ${concept}</span>
        </div>
        <img src="${url}" alt="${concept}" style="width:100%;display:block;max-height:350px;object-fit:cover;" />
      </div>`
    ).join("");

    const mindmapHTML = (nodes || []).length > 0
      ? `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">${(nodes || []).map(n => {
          const cfg = TYPE_COLORS[n.data?.type] || TYPE_COLORS.concept;
          return `<span style="background:${cfg.bg};border:2px solid ${cfg.border};color:${cfg.text};padding:4px 10px;border-radius:20px;font-size:11px;font-weight:600;">${cfg.emoji} ${n.data?.label}</span>`;
        }).join("")}</div>`
      : "";

    return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${s.title || "Récapitulatif Session"}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #F8F7FF; color: #1F2937; }
    .header { background: linear-gradient(135deg, #7C3AED, #4F46E5); padding: 40px; color: white; }
    .header h1 { font-size: 28px; font-weight: 800; margin-bottom: 6px; }
    .header .subtitle { font-size: 14px; opacity: 0.85; margin-bottom: 4px; }
    .header .date { font-size: 12px; opacity: 0.65; }
    .badge { display:inline-block; background:rgba(255,255,255,0.2); padding:4px 12px; border-radius:20px; font-size:11px; font-weight:600; margin-right:8px; }
    .container { max-width: 800px; margin: 0 auto; padding: 32px 24px; }
    .section { background: white; border-radius: 16px; padding: 24px; margin-bottom: 20px; box-shadow: 0 2px 12px rgba(124,58,237,0.07); }
    .section-title { font-size: 16px; font-weight: 800; color: #3B0764; margin-bottom: 14px; display:flex; align-items:center; gap:8px; border-bottom: 2px solid #EDE9FE; padding-bottom: 10px; }
    .overview { font-size: 14px; color: #4B5563; line-height: 1.7; }
    ul { padding-left: 0; list-style: none; }
    .conclusion { background: linear-gradient(135deg, #EDE9FE, #DBEAFE); border-radius:12px; padding:18px; font-size:14px; color:#3B0764; line-height:1.7; font-style:italic; }
    .footer { text-align:center; padding:24px; font-size:11px; color:#9CA3AF; }
    @media print { body { background: white; } .section { box-shadow: none; border: 1px solid #E5E7EB; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="badge">🐪 Georgie — Tuteur IA</div>
    <div class="badge">📅 ${today}</div>
    <h1>${s.title || "Récapitulatif de Session"}</h1>
    <p class="subtitle">${s.subtitle || ""}</p>
    <p class="date">Lycée Français International Georges Pompidou • Dubaï</p>
  </div>

  <div class="container">
    ${s.overview ? `<div class="section">
      <div class="section-title">📋 Vue d'ensemble</div>
      <p class="overview">${s.overview}</p>
    </div>` : ""}

    ${(nodes || []).length > 0 ? `<div class="section">
      <div class="section-title">🗺️ Concepts de la carte mentale</div>
      ${mindmapHTML}
    </div>` : ""}

    ${(s.key_concepts || []).length > 0 ? `<div class="section">
      <div class="section-title">💡 Concepts clés</div>
      ${conceptsHTML}
    </div>` : ""}

    ${(s.discussion_summary || []).length > 0 ? `<div class="section">
      <div class="section-title">💬 Résumé de la discussion</div>
      ${summaryHTML}
    </div>` : ""}

    ${Object.keys(diagramImages).length > 0 ? `<div class="section">
      <div class="section-title">🖼️ Diagrammes éducatifs IA</div>
      ${diagramsHTML}
    </div>` : ""}

    ${(s.key_takeaways || []).length > 0 ? `<div class="section">
      <div class="section-title">✅ Points clés à retenir</div>
      <ul>${takeawaysHTML}</ul>
    </div>` : ""}

    ${(s.action_points || []).length > 0 ? `<div class="section">
      <div class="section-title">🎯 Points d'action</div>
      <ul>${actionsHTML}</ul>
    </div>` : ""}

    ${s.conclusion ? `<div class="section">
      <div class="section-title">🌟 Conclusion</div>
      <div class="conclusion">${s.conclusion}</div>
    </div>` : ""}

    <div class="footer">
      Généré par Georgie — Prête-moi ton Cerveau • Lycée Français International Georges Pompidou, Dubaï
    </div>
  </div>
</body>
</html>`;
  }

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.95 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-heading font-bold text-white text-base">Récapitulatif PDF</p>
                <p className="text-violet-200 text-xs">{sessionTitle || "Session Georgie"}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto" ref={contentRef}>
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-4 py-20">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                >
                  <Loader2 className="w-10 h-10 text-violet-500" />
                </motion.div>
                <p className="font-heading font-bold text-violet-700">Georgie génère ton récapitulatif…</p>
                <p className="text-sm text-slate-500 font-body">Analyse de la conversation en cours ✨</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center gap-4 py-16 px-6 text-center">
                <span className="text-5xl">😢</span>
                <p className="font-bold text-slate-700">{error}</p>
                <button
                  onClick={generate}
                  className="px-6 py-2.5 rounded-xl bg-violet-500 text-white font-bold text-sm hover:bg-violet-600 transition"
                >
                  Réessayer
                </button>
              </div>
            ) : summary ? (
              <div className="p-6 space-y-5">
                {/* Title block */}
                <div className="bg-gradient-to-r from-violet-50 to-indigo-50 rounded-2xl p-5 border border-violet-100">
                  <h2 className="font-heading font-bold text-xl text-violet-900">{summary.title}</h2>
                  {summary.subtitle && <p className="text-sm text-violet-600 mt-1 font-body">{summary.subtitle}</p>}
                  {summary.overview && <p className="text-sm text-slate-600 mt-3 leading-relaxed font-body">{summary.overview}</p>}
                </div>

                {/* Mind map nodes */}
                {(nodes || []).length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                      <ImageIcon className="w-4 h-4 text-violet-500" /> Carte mentale
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {nodes.map((n, i) => {
                        const cfg = TYPE_COLORS[n.data?.type] || TYPE_COLORS.concept;
                        return (
                          <span key={i} className="text-xs font-semibold px-3 py-1.5 rounded-full border-2"
                            style={{ background: cfg.bg, borderColor: cfg.border, color: cfg.text }}>
                            {cfg.emoji} {n.data?.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Key concepts */}
                {(summary.key_concepts || []).length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                      <Lightbulb className="w-4 h-4 text-amber-500" /> Concepts clés
                    </div>
                    {summary.key_concepts.map((c, i) => {
                      const cfg = TYPE_COLORS[c.type] || TYPE_COLORS.concept;
                      return (
                        <div key={i} className="rounded-xl p-3 border-l-4 text-sm"
                          style={{ background: cfg.bg, borderColor: cfg.border }}>
                          <p className="font-bold" style={{ color: cfg.text }}>{cfg.emoji} {c.concept}</p>
                          <p className="mt-1 font-body" style={{ color: cfg.text, opacity: 0.85 }}>{c.explanation}</p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* AI-Generated Diagrams */}
                {(Object.keys(diagrams).length > 0 || generatingDiagrams) && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                      <ImageIcon className="w-4 h-4 text-indigo-500" /> Diagrammes éducatifs IA
                    </div>
                    {generatingDiagrams && Object.keys(diagrams).length === 0 && (
                      <div className="flex items-center gap-3 bg-indigo-50 border border-indigo-100 rounded-xl p-4">
                        <Loader2 className="w-5 h-5 text-indigo-500 animate-spin flex-shrink-0" />
                        <p className="text-sm text-indigo-700 font-body">Génération des diagrammes visuels en cours…</p>
                      </div>
                    )}
                    {Object.entries(diagrams).map(([concept, url]) => (
                      <div key={concept} className="rounded-2xl overflow-hidden border border-violet-100 shadow-md">
                        <div className="px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 flex items-center gap-2">
                          <ImageIcon className="w-3.5 h-3.5 text-white" />
                          <p className="text-white font-heading font-bold text-xs">{concept}</p>
                        </div>
                        <img src={url} alt={`Diagramme : ${concept}`} className="w-full object-cover" style={{ maxHeight: 300 }} />
                      </div>
                    ))}
                  </div>
                )}

                {/* Discussion summary */}
                {(summary.discussion_summary || []).length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                      <BookOpen className="w-4 h-4 text-sky-500" /> Résumé de la discussion
                    </div>
                    {summary.discussion_summary.map((d, i) => (
                      <div key={i} className="bg-sky-50 border border-sky-100 rounded-xl p-3">
                        <p className="font-bold text-sky-800 text-sm">📍 {d.topic}</p>
                        <p className="text-sky-700 text-sm mt-1 font-body">{d.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Takeaways */}
                {(summary.key_takeaways || []).length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                      <CheckSquare className="w-4 h-4 text-emerald-500" /> Points clés
                    </div>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 space-y-1.5">
                      {summary.key_takeaways.map((t, i) => (
                        <p key={i} className="text-sm text-emerald-800 font-body flex items-start gap-2">
                          <span className="text-emerald-500 mt-0.5">✅</span> {t}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action points */}
                {(summary.action_points || []).length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                      🎯 Points d'action
                    </div>
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 space-y-1.5">
                      {summary.action_points.map((a, i) => (
                        <p key={i} className="text-sm text-amber-800 font-body flex items-start gap-2">
                          <span className="text-amber-500 mt-0.5">🎯</span> {a}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Conclusion */}
                {summary.conclusion && (
                  <div className="bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-100 rounded-2xl p-4">
                    <p className="text-sm font-bold text-violet-700 mb-1">🌟 Conclusion</p>
                    <p className="text-sm text-violet-800 italic font-body leading-relaxed">{summary.conclusion}</p>
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* Footer */}
          {summary && (
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between flex-shrink-0 bg-white">
              <p className="text-xs text-slate-400 font-body">Généré par Georgie ✨</p>
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-bold text-sm shadow-lg hover:shadow-violet-200 transition disabled:opacity-60"
              >
                {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Télécharger le récapitulatif
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}