import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, Palette } from "lucide-react";

// Minibar contextuelle de sélection — 2 actions (Expliquer / Schéma).
// Réutilisable sur n'importe quel contenu (carte, tableau, cellules).
export default function SelectionMinibar({ onWordClick, children, className = "" }) {
  const ref = useRef(null);
  const [selectedText, setSelectedText] = useState("");
  const [buttonPos, setButtonPos] = useState(null);

  function handleMouseUp() {
    setTimeout(() => {
      const sel = window.getSelection();
      const text = sel?.toString()?.trim() || "";
      if (text.length > 1 && ref.current?.contains(sel.anchorNode)) {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const containerRect = ref.current.getBoundingClientRect();
        setSelectedText(text);
        setButtonPos({
          x: rect.left - containerRect.left + rect.width / 2,
          y: rect.top - containerRect.top - 8,
        });
      } else {
        clearSelection();
      }
    }, 10);
  }

  function clearSelection() {
    setSelectedText("");
    setButtonPos(null);
    window.getSelection()?.removeAllRanges();
  }

  function handleExplain(e) {
    e.stopPropagation();
    onWordClick?.(selectedText, "explain");
    clearSelection();
  }

  function handleSchema(e) {
    e.stopPropagation();
    onWordClick?.(selectedText, "schema");
    clearSelection();
  }

  return (
    <div ref={ref} onMouseUp={handleMouseUp} className={`relative ${className}`}>
      {children}
      <AnimatePresence>
        {selectedText && buttonPos && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 6 }}
            style={{ position: "absolute", left: buttonPos.x, top: buttonPos.y, transform: "translate(-50%, -100%)" }}
            onMouseUp={(e) => e.stopPropagation()}
            className="z-50 flex items-center gap-1.5 bg-white rounded-2xl shadow-xl border-2 border-[#E9D5FF] px-1.5 py-1"
          >
            <button onClick={handleExplain} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#2A1F45] bg-[#FFF59D] hover:bg-[#FFF176] transition whitespace-nowrap">
              <Lightbulb className="w-3.5 h-3.5" /> Expliquer ce que j'ai sélectionné
            </button>
            <button onClick={handleSchema} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#2A1F45] bg-[#B2EBF2] hover:bg-[#80DEEA] transition whitespace-nowrap">
              <Palette className="w-3.5 h-3.5" /> Faire un schéma de ce que j'ai sélectionné
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}