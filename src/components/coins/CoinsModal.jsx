import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trophy, History, HelpCircle } from "lucide-react";
import { useCoins } from "@/lib/CoinsContext";

const COINS_GUIDE = [
  { action: "Consultation de fiche / carte mentale", amount: 10, icon: "📖" },
  { action: "Quiz parfait (100%)", amount: 40, icon: "🏆" },
  { action: "Quiz ≥ 80%", amount: 25, icon: "🥈" },
  { action: "Quiz ≥ 50%", amount: 15, icon: "🥉" },
  { action: "Quiz participé", amount: 5, icon: "📝" },
  { action: "Chrono Focus terminé", amount: 30, icon: "⏱️" },
  { action: "Connexion quotidienne", amount: 20, icon: "📅" },
  { action: "Export PDF", amount: 5, icon: "📄" },
];

export default function CoinsModal({ open, onClose }) {
  const { history } = useCoins();
  const [tab, setTab] = useState("guide");

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.85, y: 30 }}
            transition={{ type: "spring", stiffness: 250, damping: 22 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-card border-2 border-amber-200 shadow-2xl overflow-hidden"
          >
            <div className="relative px-6 py-5 text-center" style={{ background: "linear-gradient(135deg, #FBBF24, #F59E0B)" }}>
              <button onClick={onClose} className="absolute top-3 right-3 p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition">
                <X className="w-4 h-4 text-white" />
              </button>
              <div className="w-14 h-14 mx-auto mb-2 rounded-full bg-white/25 flex items-center justify-center">
                <span className="text-2xl">🪙</span>
              </div>
              <h2 className="font-heading text-xl font-bold text-white">Mes Coins</h2>
            </div>

            <div className="flex gap-1 p-2 bg-muted/50">
              <button onClick={() => setTab("guide")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${tab === "guide" ? "bg-amber-100 text-amber-700" : "text-muted-foreground hover:bg-muted"}`}>
                <HelpCircle className="w-3.5 h-3.5" /> Comment en gagner ?
              </button>
              <button onClick={() => setTab("history")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${tab === "history" ? "bg-amber-100 text-amber-700" : "text-muted-foreground hover:bg-muted"}`}>
                <History className="w-3.5 h-3.5" /> Mon Historique
              </button>
            </div>

            <div className="max-h-[50vh] overflow-y-auto">
              {tab === "guide" ? (
                <div className="p-4 space-y-2">
                  {COINS_GUIDE.map((g, i) => (
                    <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/40">
                      <span className="text-xl">{g.icon}</span>
                      <p className="flex-1 text-sm font-body text-foreground">{g.action}</p>
                      <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">+{g.amount}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 space-y-2">
                  {history.length === 0 ? (
                    <div className="text-center py-8">
                      <Trophy className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">Aucun gain pour le moment.</p>
                      <p className="text-xs text-muted-foreground/70 mt-1">Commence à étudier pour gagner des Coins !</p>
                    </div>
                  ) : (
                    history.map((h, i) => (
                      <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/40">
                        <span className="text-lg">🪙</span>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-foreground">+{h.amount} Coins</p>
                          <p className="text-[11px] text-muted-foreground">{h.reason}</p>
                        </div>
                        <p className="text-[10px] text-muted-foreground/70">
                          {new Date(h.timestamp).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}