// ComboBadge — floating "Combo x2 / x3" badge that appears on consecutive correct answers.

import { AnimatePresence, motion } from "framer-motion";
import { Flame } from "lucide-react";
import { useCelebration } from "@/lib/CelebrationContext";

export default function ComboBadge() {
  const { comboFlash } = useCelebration();

  return (
    <AnimatePresence>
      {comboFlash && comboFlash.level >= 2 && (
        <motion.div
          key={comboFlash.id}
          initial={{ scale: 0, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0, y: -30, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 15 }}
          className="fixed top-1/3 left-1/2 -translate-x-1/2 z-[200] pointer-events-none"
        >
          <div className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-2xl border-2 border-white/40">
            <Flame className="w-6 h-6" />
            <span className="font-heading font-bold text-xl drop-shadow">Combo x{comboFlash.level}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}