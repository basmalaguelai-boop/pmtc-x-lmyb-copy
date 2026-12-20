// LabSchema — Interactive labeled schema (for SVT). Click any part to learn.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Info, X, MousePointerClick } from "lucide-react";

export default function LabSchema({ title, parts, svgContent, dark, width = 320, height = 240, accent = "#10b981" }) {
  const [selected, setSelected] = useState(null);
  // parts: [{ id, label, description, x, y, color }]

  return (
    <div className={`p-4 rounded-3xl border-2 ${dark ? "bg-slate-800/60 border-slate-700" : "bg-white border-slate-200"}`}
      style={{ borderColor: accent + "40" }}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Info className="w-4 h-4" style={{ color: accent }} />
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: accent }}>{title || "Schéma à compléter"}</span>
        <span className={`text-[10px] flex items-center gap-1 ml-auto ${dark ? "text-slate-400" : "text-slate-500"}`}>
          <MousePointerClick className="w-3 h-3" /> Clique sur les parties
        </span>
      </div>

      {/* SVG schema */}
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
          {svgContent({ selected, setSelected, dark, accent })}
        </svg>
      </div>

      {/* Part labels */}
      <div className="flex flex-wrap gap-2 mt-3">
        {parts.map(p => (
          <button key={p.id} onClick={() => setSelected(p)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-bold border-2 transition ${
              selected?.id === p.id ? "text-white scale-105" : dark ? "border-slate-700 bg-slate-800/40 text-slate-300" : "border-slate-200 bg-white text-slate-600"
            }`}
            style={selected?.id === p.id ? { background: p.color, borderColor: p.color } : {}}>
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            {p.label}
          </button>
        ))}
      </div>

      {/* Info popup */}
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className={`mt-3 p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/60 border-slate-700" : "bg-white border-slate-200"}`}
            style={{ borderColor: selected.color + "40" }}>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-bold" style={{ color: selected.color }}>{selected.label}</h4>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{selected.description}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}