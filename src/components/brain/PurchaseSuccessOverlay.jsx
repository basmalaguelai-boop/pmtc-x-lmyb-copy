// Premium purchase success animation — confetti + item reveal.
// "Voir dans ma chambre" equips/places the item and navigates to the room.

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Check, Sparkles } from "lucide-react";

export default function PurchaseSuccessOverlay({ item, onClose, onGoToRoom }) {
  useEffect(() => {
    if (!item) return;
    // Fire confetti burst
    const end = Date.now() + 1200;
    const colors = ["#7C3AED", "#F59E0B", "#22C55E", "#EC4899", "#3B82F6"];
    (function frame() {
      confetti({ particleCount: 4, angle: 60, spread: 70, origin: { x: 0 }, colors });
      confetti({ particleCount: 4, angle: 120, spread: 70, origin: { x: 1 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
    // Center burst
    confetti({ particleCount: 80, spread: 100, origin: { y: 0.5 }, colors });

    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [item, onClose]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.5, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.5, y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="relative bg-white rounded-3xl shadow-2xl p-8 text-center max-w-xs"
            onClick={e => e.stopPropagation()}
          >
            {/* Sparkles decoration */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
              className="absolute -top-3 -right-3 text-amber-400"
            >
              <Sparkles className="w-6 h-6" />
            </motion.div>

            {/* Check badge */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
              className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4"
            >
              <Check className="w-7 h-7 text-emerald-600" />
            </motion.div>

            <h3 className="font-heading font-bold text-lg text-slate-800 mb-1">Achat réussi ! 🎉</h3>
            <p className="text-sm text-slate-500 font-body mb-4">{item.name} a été ajouté à ta collection.</p>

            {/* Item reveal — emoji with hue-rotate */}
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 12 }}
              className="mb-4 flex items-center justify-center h-20"
            >
              {item.imageUrl
                ? <img src={item.imageUrl} alt={item.name} className="h-20 w-20 object-contain" style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }} />
                : <span className="text-6xl" style={{ filter: item.hue ? `hue-rotate(${item.hue}deg)` : "none" }}>{item.emoji}</span>}
            </motion.div>

            <div className="flex gap-2 justify-center">
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2.5 rounded-2xl font-bold text-sm bg-slate-100 text-slate-600"
              >
                Continuer
              </motion.button>
              <motion.button
                onClick={() => onGoToRoom?.(item)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2.5 rounded-2xl font-bold text-sm text-white shadow-lg"
                style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}
              >
                Voir dans ma chambre →
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}