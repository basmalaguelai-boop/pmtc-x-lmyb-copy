import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, Pause, Play, Clock } from "lucide-react";

// Modal Pause & Reprise — affiche le Code de Reprise généré (mode "show")
// ou permet de reprendre à partir d'un code (mode "resume").
export default function PauseResumeModal({ open, mode = "show", resumeCode = "", savedCode = "", generating = false, onClose, onResume }) {
  const [copied, setCopied] = useState(false);
  const [editCode, setEditCode] = useState(resumeCode || savedCode || "");

  // Synchronise le champ d'édition quand le code change ou à l'ouverture
  useEffect(() => {
    if (open) setEditCode(resumeCode || savedCode || "");
  }, [open, resumeCode, savedCode]);

  function handleCopy() {
    const text = resumeCode || savedCode || "";
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  }

  function handleResume() {
    const code = (editCode || resumeCode || savedCode || "").trim();
    if (!code) return;
    onResume?.(code);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.92, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 24, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border-2 border-[#DCD6F7] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#DCD6F7] to-[#F5F0FF]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                  {mode === "show" ? <Pause className="w-5 h-5 text-[#A685E2]" /> : <Play className="w-5 h-5 text-[#A685E2]" />}
                </div>
                <div>
                  <p className="font-heading font-bold text-[#2A1F45] text-sm">
                    {mode === "show" ? "Session mise en pause" : "Reprendre la session"}
                  </p>
                  <p className="text-xs text-[#9575E8] font-body">
                    {mode === "show" ? "Code de Reprise — garde-le pour reprendre plus tard" : "Reprends exactement où tu t'es arrêté"}
                  </p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-white/60 transition">
                <X className="w-4 h-4 text-[#2A1F45]" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {mode === "show" ? (
                <>
                  {generating ? (
                    <div className="flex flex-col items-center justify-center gap-3 py-8">
                      <div className="w-8 h-8 border-4 border-[#DCD6F7] border-t-[#A685E2] rounded-full animate-spin" />
                      <p className="text-sm text-[#9575E8] font-body">Georgie prépare ton code de reprise…</p>
                    </div>
                  ) : (
                    <>
                      <div className="relative rounded-2xl bg-[#FDF2F4] border-2 border-[#DCD6F7] p-4">
                        <pre className="whitespace-pre-wrap text-sm text-[#2A1F45] font-body leading-relaxed">{resumeCode}</pre>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={handleCopy}
                          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#DCD6F7] text-[#2A1F45] text-sm font-bold hover:bg-[#A685E2]/40 active:scale-95 transition"
                        >
                          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          {copied ? "Copié !" : "Copier le code"}
                        </button>
                        <button
                          onClick={onClose}
                          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#2A1F45] text-white text-sm font-bold hover:bg-[#3a2f55] active:scale-95 transition"
                        >
                          <Clock className="w-4 h-4" /> J'ai noté, je pars
                        </button>
                      </div>
                      <p className="text-center text-xs text-[#9575E8] font-body">
                        💡 Tu pourras reprendre en collant ce code à ton retour.
                      </p>
                    </>
                  )}
                </>
              ) : (
                <>
                  <p className="text-sm text-[#2A1F45] font-body">
                    Colle ton Code de Reprise (ou utilise celui enregistré) pour reprendre exactement où la session s'est arrêtée.
                  </p>
                  <textarea
                    value={editCode}
                    onChange={(e) => setEditCode(e.target.value)}
                    placeholder="📌 Dernière notion validée: ...&#10;🗂️ Branche/Tableau en cours: ...&#10;▶ Prochaine étape prévue: ..."
                    rows={6}
                    className="w-full rounded-2xl bg-[#FDF2F4] border-2 border-[#DCD6F7] p-3 text-sm text-[#2A1F45] font-body resize-none focus:outline-none focus:border-[#A685E2]"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={onClose}
                      className="px-4 py-3 rounded-2xl bg-white border-2 border-[#DCD6F7] text-[#2A1F45] text-sm font-bold hover:bg-[#F5F0FF] active:scale-95 transition"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={handleResume}
                      disabled={!editCode.trim()}
                      className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-500 text-white text-sm font-bold hover:bg-emerald-600 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Play className="w-4 h-4" /> Reprendre ici
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}