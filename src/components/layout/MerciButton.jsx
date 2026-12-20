// MerciButton — cute "Merci" button with Baby Pink + Baby Yellow gradient,
// soft border, and a hearts/stars flying micro-animation on click.

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";

const FLY_EMOJIS = ["💖", "✨", "🌟", "💕", "⭐", "💗"];

export default function MerciButton({ onClick }) {
  const [bursts, setBursts] = useState([]);

  const handleClick = useCallback(() => {
    // Launch 6 hearts/stars from the button
    const newBursts = Array.from({ length: 6 }, (_, i) => ({
      id: `${Date.now()}_${i}`,
      emoji: FLY_EMOJIS[i % FLY_EMOJIS.length],
      x: (Math.random() - 0.5) * 120,
      delay: i * 0.04,
    }));
    setBursts((prev) => [...prev, ...newBursts]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => !newBursts.find((nb) => nb.id === b.id)));
    }, 1500);
    onClick?.();
  }, [onClick]);

  return (
    <div className="relative">
      <motion.button
        onClick={handleClick}
        whileHover={{ scale: 1.08, y: -1 }}
        whileTap={{ scale: 0.92 }}
        className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold shadow-md transition border-2"
        style={{
          background: "linear-gradient(135deg, #FFF0F5 0%, #FFE169 100%)",
          borderColor: "#FFC8DD",
          color: "#9D174D",
        }}
      >
        <motion.span
          animate={{ scale: [1, 1.25, 1] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        >
          <Heart className="w-3.5 h-3.5 fill-current" />
        </motion.span>
        Merci
      </motion.button>

      {/* Flying hearts/stars */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <AnimatePresence>
          {bursts.map((b) => (
            <motion.span
              key={b.id}
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.5 }}
              animate={{ opacity: 0, x: b.x, y: -70, scale: 1.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, delay: b.delay, ease: "easeOut" }}
              className="absolute text-sm"
            >
              {b.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}