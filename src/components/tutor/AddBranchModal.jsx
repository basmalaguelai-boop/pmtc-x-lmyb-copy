import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Sparkles, PenLine, Lightbulb } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function AddBranchModal({ parentNodeLabel, existingLabels, courseText, onClose, onAdd }) {
  const [mode, setMode] = useState(null);
  const [customTitle, setCustomTitle] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchSuggestions() {
    setMode("suggested");
    setLoading(true);
    const context = existingLabels.join(", ");
    const courseContext = courseText ? `\n\nContexte du cours de l'élève :\n${courseText.slice(0, 2000)}` : "";
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Voici la carte mentale actuelle : ${context}.${courseContext}\n\nL'élève veut ajouter une sous-notion sous "${parentNodeLabel}". Propose 3 sous-notions logiques, pertinentes et DIRECTEMENT liées au sujet. Pas de notions hors-sujet. Réponds UNIQUEMENT en JSON :`,
        response_json_schema: {
          type: "object",
          properties: {
            suggestions: { type: "array", items: { type: "string" } }
          }
        }
      });
      setSuggestions(result.suggestions || []);
    } catch {
      setSuggestions([]);
    }
    setLoading(false);
  }

  function handleCustomAdd() {
    if (!customTitle.trim()) return;
    onAdd(customTitle.trim());
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-violet-500 to-indigo-500">
            <div>
              <p className="font-heading font-bold text-white text-sm">Ajouter une branche</p>
              <p className="text-violet-100 text-xs">Sous : {parentNodeLabel}</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5">
            {!mode && (
              <div className="space-y-3">
                <button
                  onClick={() => setMode("custom")}
                  className="w-full flex items-start gap-3 p-4 rounded-xl border-2 border-violet-200 hover:border-violet-400 hover:bg-violet-50 transition text-left"
                >
                  <PenLine className="w-5 h-5 text-violet-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-sm text-slate-800">Saisie personnalisée</p>
                    <p className="text-xs text-slate-500 mt-0.5">Écris le titre, l'IA génère le contenu</p>
                  </div>
                </button>
                <button
                  onClick={fetchSuggestions}
                  className="w-full flex items-start gap-3 p-4 rounded-xl border-2 border-amber-200 hover:border-amber-400 hover:bg-amber-50 transition text-left"
                >
                  <Lightbulb className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-sm text-slate-800">Suggestion IA</p>
                    <p className="text-xs text-slate-500 mt-0.5">L'IA propose 3 sous-notions en 1 clic</p>
                  </div>
                </button>
              </div>
            )}

            {mode === "custom" && (
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-600">Titre de la branche</label>
                <input
                  autoFocus
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleCustomAdd(); }}
                  placeholder="Ex: Théorème de Thalès"
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none text-sm"
                />
                <div className="flex gap-2">
                  <button onClick={() => setMode(null)} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-bold transition">
                    Retour
                  </button>
                  <button
                    onClick={handleCustomAdd}
                    disabled={!customTitle.trim()}
                    className="flex-1 py-2.5 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-sm font-bold transition disabled:opacity-40"
                  >
                    Créer ✨
                  </button>
                </div>
              </div>
            )}

            {mode === "suggested" && (
              <div className="space-y-3">
                {loading ? (
                  <div className="flex items-center justify-center gap-2 py-8 text-violet-500">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span className="text-sm">Georgie réfléchit…</span>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-slate-500 mb-2">Clique sur une suggestion pour l'ajouter :</p>
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => onAdd(s)}
                        className="w-full flex items-center gap-2 p-3 rounded-xl border-2 border-amber-200 hover:border-amber-400 hover:bg-amber-50 transition text-left"
                      >
                        <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
                        <span className="text-sm font-medium text-slate-700">{s}</span>
                      </button>
                    ))}
                    <button onClick={() => setMode(null)} className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-bold transition">
                      Retour
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}