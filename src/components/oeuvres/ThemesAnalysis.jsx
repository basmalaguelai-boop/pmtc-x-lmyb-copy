import { motion } from "framer-motion";
import { Sparkles, Loader2, AlertCircle, RefreshCw } from "lucide-react";

export default function ThemesAnalysis({ themes = [], accent, loading, onRegenerate }) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
        <p className="text-sm font-body" style={{ color: "#5B6470" }}>Analyse thématique en cours…</p>
      </div>
    );
  }

  if (!themes || themes.length === 0) {
    return (
      <div className="rounded-2xl p-6 text-center" style={{ background: "#FEF2F2", border: "1px solid #FECACA" }}>
        <AlertCircle className="w-6 h-6 text-red-500 mx-auto mb-2" />
        <p className="text-sm text-red-700 mb-3">Analyse thématique indisponible.</p>
        <button onClick={onRegenerate} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-500 transition hover:scale-105 mx-auto">
          <RefreshCw className="w-3.5 h-3.5" /> Régénérer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-xs font-body mb-4 flex items-center gap-1.5" style={{ color: "#5B6470" }}>
        <Sparkles className="w-3.5 h-3.5" style={{ color: accent }} />
        Analyse approfondie des grands thèmes de l'œuvre
      </p>
      {themes.map((theme, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="rounded-2xl p-5"
          style={{ background: "#FFFFFF", border: `1px solid ${accent}22`, borderLeft: `4px solid ${accent}` }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-heading font-bold text-sm"
              style={{ background: accent + "15", color: accent }}>
              {i + 1}
            </span>
            <h3 className="font-heading font-bold text-base" style={{ color: "#1A2332" }}>{theme.title}</h3>
          </div>
          <p className="text-sm font-body leading-relaxed ml-10" style={{ color: "#334155" }}>{theme.analysis}</p>
        </motion.div>
      ))}
    </div>
  );
}