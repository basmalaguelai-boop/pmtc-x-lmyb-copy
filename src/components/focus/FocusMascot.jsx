import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import BrainMascot from "@/components/brain/BrainMascot";

// Mascotte Cerveau du Mode Focus.
// - state="running" : méditation sereine (respiration lente) qui patiente pendant le décompte.
// - state="done"    : victoire festive alternant émerveillé (surpris) ↔ pouce en l'air (content).
export default function FocusMascot({ state = "running", size = 96 }) {
  const [victoryMood, setVictoryMood] = useState("surpris");

  useEffect(() => {
    if (state !== "done") return;
    const moods = ["surpris", "content"];
    let i = 0;
    const id = setInterval(() => { i = (i + 1) % moods.length; setVictoryMood(moods[i]); }, 2200);
    return () => clearInterval(id);
  }, [state]);

  if (state === "done") {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={victoryMood}
          initial={{ scale: 0.6, opacity: 0, y: 8 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.6, opacity: 0, y: -8 }}
          transition={{ type: "spring", stiffness: 220, damping: 16 }}
        >
          <BrainMascot mood={victoryMood} size={size} />
        </motion.div>
      </AnimatePresence>
    );
  }

  // running — méditation avec respiration lente
  return (
    <motion.div
      animate={{ scale: [1, 1.07, 1] }}
      transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
    >
      <BrainMascot mood="endormi" size={size} />
    </motion.div>
  );
}