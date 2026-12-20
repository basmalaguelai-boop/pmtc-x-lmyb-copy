import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCw, Check } from "lucide-react";

export default function ChatFlashcard({ flashcard, index }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="rounded-xl border-2 overflow-hidden"
      style={{ borderColor: flipped ? "#10B981" : "#E2E8F0", background: flipped ? "#10B98108" : "#fff" }}
    >
      <button onClick={() => setFlipped(!flipped)} className="w-full text-left p-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">Carte {index + 1}</span>
          <span className="text-[9px] font-bold flex items-center gap-0.5" style={{ color: flipped ? "#10B981" : "#7C3AED" }}>
            <RotateCw className="w-2.5 h-2.5" /> {flipped ? "Recto" : "Retourner"}
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={flipped ? "answer" : "question"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-xs font-body leading-relaxed"
            style={{ color: flipped ? "#10B981" : "#1F2937" }}
          >
            {flipped ? (
              <><Check className="w-3 h-3 inline mr-1" />{flashcard.answer}</>
            ) : (
              flashcard.question
            )}
          </motion.p>
        </AnimatePresence>
      </button>
    </motion.div>
  );
}