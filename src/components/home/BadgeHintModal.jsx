// BadgeHintModal — shows what to do to unlock a locked badge.

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import BadgeIcon from "@/components/home/BadgeIcon";

export default function BadgeHintModal({ badge, count, onClose }) {
  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="bg-card rounded-3xl border-2 shadow-2xl p-6 max-w-xs w-full text-center relative"
            style={{ borderColor: "hsl(var(--primary) / 0.3)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={onClose} className="absolute top-3 right-3 p-1.5 rounded-xl hover:bg-muted text-muted-foreground">
              <X className="w-4 h-4" />
            </button>
            <div className="mb-3 flex justify-center">
              <BadgeIcon badgeId={badge.id} emoji={badge.emoji} size="w-16 h-16" animated={false} className="grayscale opacity-60" />
            </div>
            <p className="font-heading font-bold text-lg mb-1">{badge.label}</p>
            <p className="text-sm text-muted-foreground font-body mb-4">
              Continue comme ça ! Il te reste <strong style={{ color: "hsl(var(--primary))" }}>{badge.threshold - count}</strong> activité{badge.threshold - count > 1 ? "s" : ""} pour débloquer ce badge.
            </p>
            <div className="h-3 rounded-full bg-muted overflow-hidden mb-2">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, Math.round((count / badge.threshold) * 100))}%`, background: "hsl(var(--primary))" }} />
            </div>
            <p className="text-xs font-bold tabular-nums" style={{ color: "hsl(var(--primary))" }}>{count}/{badge.threshold}</p>
            <button onClick={onClose} className="mt-4 px-6 py-2.5 rounded-2xl text-white text-sm font-bold transition" style={{ background: "hsl(var(--primary))" }}>
              Je m'y mets ! 💪
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}