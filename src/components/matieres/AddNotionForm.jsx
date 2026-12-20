import { useState } from "react";
import { motion } from "framer-motion";
import { X, Sparkles, Check } from "lucide-react";
import { BRANCHES } from "./SequenceMindMap";

const PASTEL_COLORS = [
  { name: "Teal", value: "#0D9488" },
  { name: "Rose", value: "#EC4899" },
  { name: "Ambre", value: "#F59E0B" },
  { name: "Bleu", value: "#3B82F6" },
  { name: "Violet", value: "#8B5CF6" },
  { name: "Émeraude", value: "#10B981" },
  { name: "Corail", value: "#FB7185" },
  { name: "Indigo", value: "#6366F1" },
];

export default function AddNotionForm({ onClose, onAdd }) {
  const [title, setTitle] = useState("");
  const [color, setColor] = useState(PASTEL_COLORS[0].value);

  function handleSubmit() {
    if (!title.trim()) return;
    onAdd({ title: title.trim(), color });
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.8, y: 30, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="bg-white rounded-3xl shadow-2xl p-5 max-w-sm w-full border-4 border-violet-400"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 transition">
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">📝</span>
          <h3 className="font-heading font-bold text-base text-slate-800">Ajouter ma notion</h3>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wide text-violet-600 mb-1.5">Titre de ta note</label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="Ex: Note de cours, exemple du prof…"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm outline-none focus:border-violet-400 transition"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wide text-violet-600 mb-1.5">Choisis ta couleur 🎨</label>
            <div className="flex flex-wrap gap-2">
              {PASTEL_COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  className="w-8 h-8 rounded-full transition flex items-center justify-center"
                  style={{
                    background: c.value,
                    border: color === c.value ? "3px solid #1F2937" : "2px solid transparent",
                    transform: color === c.value ? "scale(1.15)" : "scale(1)",
                    boxShadow: color === c.value ? `0 0 12px ${c.value}66` : "none",
                  }}
                >
                  {color === c.value && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[10px] text-slate-400 font-body italic">
            Ta case sera placée sur le canvas. Glisse-la où tu veux ! 🎯
          </p>
        </div>
        <button
          onClick={handleSubmit}
          disabled={!title.trim()}
          className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white font-heading font-bold text-sm shadow-lg disabled:opacity-40 transition"
          style={{ background: color }}
        >
          <Sparkles className="w-4 h-4" /> Ajouter sur le canvas
        </button>
      </motion.div>
    </motion.div>
  );
}