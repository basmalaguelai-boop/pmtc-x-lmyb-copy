import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { X, Send } from "lucide-react";

// Popup compact — apparaît quand l'élève clique un mot du tableau.
// Input pré-rempli → l'élève pose sa question à Georgie.
export default function WordAskPopup({ word, onSubmit, onClose }) {
  const [question, setQuestion] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    setQuestion(`Peux-tu m'expliquer « ${word} » ?`);
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [word]);

  function handleSubmit(e) {
    e.preventDefault();
    if (question.trim()) {
      onSubmit(question.trim());
      onClose();
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: -5 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="bg-white rounded-2xl shadow-2xl border-2 border-purple-200 p-3 w-72"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-bold text-purple-700">💬 Demander à Georgie</p>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <p className="text-sm font-bold text-[#2A1F45] mb-2 bg-purple-50 px-2 py-1 rounded-lg">« {word} »</p>
      <form onSubmit={handleSubmit} className="flex gap-1.5">
        <input
          ref={inputRef}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}
          className="flex-1 px-3 py-2 text-xs rounded-xl bg-purple-50 border-2 border-purple-200 focus:border-purple-400 outline-none"
          placeholder="Ta question..."
        />
        <button type="submit" className="p-2 rounded-xl bg-purple-500 text-white hover:bg-purple-600 transition">
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </motion.div>
  );
}