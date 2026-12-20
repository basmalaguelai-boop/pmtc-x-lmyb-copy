// ComicProgress — Comic book progression with BD unlocks connected to LabProgress entity.
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, X, BookOpen } from "lucide-react";
import { COMIC_PANELS } from "@/lib/comicData";
import { base44 } from "@/api/base44Client";

export default function ComicProgress({ open, onClose }) {
  const [activePanel, setActivePanel] = useState(null);
  const [unlockedPanels, setUnlockedPanels] = useState(new Set(["S1_P01"]));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;
    async function loadProgress() {
      try {
        const progress = await base44.entities.LabProgress.list("-created_date", 200);
        const unlocked = new Set(["S1_P01"]); // S1_P01 always unlocked (onboarding)
        progress.forEach(p => {
          if (p.status === "completed" && p.bd_panel_unlocked) {
            unlocked.add(p.bd_panel_unlocked);
          }
        });
        // Also check streak for S1_P04
        try {
          const stats = JSON.parse(localStorage.getItem("brain_stats") || "{}");
          const sessions = stats.sessions || [];
          if (sessions.length >= 5) unlocked.add("S1_P04");
        } catch {}
        // Check quiz results for S1_P02
        try {
          const quizzes = await base44.entities.QuizResult.list("-created_date", 50);
          if (quizzes.some(q => q.score === 100)) unlocked.add("S1_P02");
        } catch {}
        setUnlockedPanels(unlocked);
      } catch {
        // Keep default (S1_P01 only)
      }
      setLoading(false);
    }
    loadProgress();
  }, [open]);

  const s1Panels = COMIC_PANELS.filter(p => p.saison === 1);
  const s2Panels = COMIC_PANELS.filter(p => p.saison === 2);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-3xl max-h-[90vh] overflow-auto rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl"
        onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-slate-900/95 backdrop-blur border-b border-slate-700">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h2 className="font-heading font-bold text-lg text-white">BD de Progression — Les Archives Interdites</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-400 text-xs font-bold">SAISON 1</span>
            <h3 className="font-heading font-bold text-sm text-slate-300">Les Archives Interdites</h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {s1Panels.map((panel, i) => {
              const isUnlocked = unlockedPanels.has(panel.id);
              return (
                <motion.button key={panel.id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  onClick={() => isUnlocked && setActivePanel(panel)}
                  disabled={!isUnlocked}
                  className={`relative aspect-square rounded-2xl border-2 overflow-hidden transition ${isUnlocked ? "border-amber-400/40 hover:border-amber-400 hover:scale-105 cursor-pointer" : "border-slate-700 opacity-50 cursor-not-allowed"}`}
                  style={{ background: isUnlocked ? "linear-gradient(135deg, rgba(251,191,36,0.15), rgba(168,85,247,0.1))" : "rgba(30,41,59,0.5)" }}>
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-3">
                    <span className="text-4xl mb-2">{isUnlocked ? panel.emoji : "🔒"}</span>
                    <p className={`text-[10px] font-bold text-center ${isUnlocked ? "text-white" : "text-slate-500"}`}>{panel.title}</p>
                    {isUnlocked && <p className="text-[8px] text-amber-400 mt-1">Case {i + 1}</p>}
                  </div>
                  {!isUnlocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/60">
                      <Lock className="w-5 h-5 text-slate-500 mb-1" />
                      <p className="text-[8px] text-slate-400 text-center px-2">{panel.unlock_label}</p>
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 mt-6 mb-4">
            <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-bold">SAISON 2 — A VENIR</span>
            <h3 className="font-heading font-bold text-sm text-slate-400">L Equation a Deux Inconnues</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {s2Panels.map((panel, i) => (
              <div key={panel.id}
                className="relative aspect-square rounded-2xl border-2 border-purple-500/20 overflow-hidden opacity-40"
                style={{ background: "linear-gradient(135deg, rgba(168,85,247,0.1), rgba(30,41,59,0.5))" }}>
                <div className="absolute inset-0 flex flex-col items-center justify-center p-3">
                  <span className="text-4xl mb-2 opacity-50">{panel.emoji}</span>
                  <p className="text-[10px] font-bold text-center text-slate-400">{panel.title}</p>
                  <p className="text-[8px] text-purple-400 mt-1">Bientot</p>
                </div>
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40">
                  <Lock className="w-5 h-5 text-purple-500/50" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {activePanel && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4" onClick={() => setActivePanel(null)}>
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
              className="w-full max-w-lg rounded-3xl bg-slate-800 border-2 border-amber-400/40 shadow-2xl overflow-hidden"
              onClick={e => e.stopPropagation()}>
              <div className="aspect-video bg-gradient-to-br from-amber-400/20 via-purple-500/10 to-slate-800 flex items-center justify-center relative">
                <span className="text-7xl">{activePanel.emoji}</span>
                <div className="absolute top-3 left-3 px-2 py-1 rounded-lg bg-amber-400 text-slate-900 text-[10px] font-bold">
                  {activePanel.id}
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-heading font-bold text-lg text-white mb-2">{activePanel.title}</h3>
                <p className="text-xs text-slate-400 mb-3">{activePanel.scene}</p>
                <div className="relative bg-white text-slate-800 rounded-2xl p-4 shadow-lg">
                  <div className="absolute -top-2 left-6 w-4 h-4 bg-white rotate-45" />
                  <p className="text-xs font-body italic">{activePanel.dialogue}</p>
                </div>
              </div>
              <button onClick={() => setActivePanel(null)} className="absolute top-3 right-3 text-white/60 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}