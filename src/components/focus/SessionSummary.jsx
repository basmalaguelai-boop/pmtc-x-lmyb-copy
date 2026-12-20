// SessionSummary — post-session summary. Theme-aware (uses global CSS variables).

import { motion } from "framer-motion";
import { Coins, CheckCircle2, RotateCcw, X } from "lucide-react";
import { MOOD_CONFIG } from "@/lib/brainShopData";
import FocusMascot from "@/components/focus/FocusMascot";

export default function SessionSummary({ duration, selectedTask, mood, onComplete, onNewSession, onClose }) {
  const coinsEarned = Math.max(1, Math.floor(duration / 600));
  const mc = MOOD_CONFIG[mood] || MOOD_CONFIG.neutral;
  const minutes = Math.round(duration / 60);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-background">
      <motion.div initial={{ scale: 0.8, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="max-w-sm w-full mx-6 rounded-3xl p-6 text-center bg-card border border-border shadow-2xl">

        <div className="flex justify-center mb-3">
          <FocusMascot state="done" size={96} />
        </div>
        <h2 className="font-heading font-bold text-2xl text-foreground mb-1">Session terminée !</h2>
        <p className="text-sm font-body mb-5 text-primary">{minutes} min de concentration 🎯</p>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="rounded-2xl p-3 bg-muted">
            <Coins className="w-5 h-5 mx-auto mb-1" style={{ color: "#FCD34D" }} />
            <p className="font-heading font-bold text-lg text-foreground">+{coinsEarned}</p>
            <p className="text-[10px] text-muted-foreground font-body">Coins Boutique</p>
          </div>
          <div className="rounded-2xl p-3 bg-muted">
            <span className="text-2xl block mb-1">{mc.emoji}</span>
            <p className="font-heading font-bold text-sm text-foreground">{mc.label}</p>
            <p className="text-[10px] text-muted-foreground font-body">Humeur du cerveau</p>
          </div>
        </div>

        <div className="rounded-2xl p-3 mb-5" style={{ background: mc.color + "20", border: `1px solid ${mc.color}40` }}>
          <p className="text-xs font-body leading-relaxed" style={{ color: mc.color }}>{mc.msg}</p>
        </div>

        {selectedTask && (
          <button onClick={onComplete} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl font-bold text-sm text-white mb-3 transition hover:scale-[1.02]"
            style={{ background: "#22C55E" }}>
            <CheckCircle2 className="w-4 h-4" /> Marquer « {selectedTask.title} » terminé
          </button>
        )}

        <div className="flex gap-2">
          <button onClick={onNewSession} className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl font-bold text-sm text-primary-foreground transition hover:scale-[1.02] bg-primary">
            <RotateCcw className="w-4 h-4" /> Nouvelle session
          </button>
          <button onClick={onClose} className="px-4 py-3 rounded-2xl font-bold text-sm text-muted-foreground transition hover:bg-muted bg-muted">
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}