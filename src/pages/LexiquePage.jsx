import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { BookMarked, X, Lightbulb } from "lucide-react";
import { VOCAB_BY_OBJET, CONNECTOR_BOOSTER } from "@/lib/lexiconData";

function VocabPopup({ entry, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.7, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.7, y: 30, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="relative bg-white rounded-3xl shadow-2xl p-5 max-w-md w-full border-4"
        style={{ borderColor: entry.color || "#7C3AED" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 transition"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2 mb-3">
          <motion.span
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-2xl"
          >
            💡
          </motion.span>
          <h4 className="font-heading font-bold text-lg" style={{ color: entry.color || "#7C3AED" }}>
            {entry.word}
          </h4>
        </div>
        <p className="text-sm text-slate-600 font-body leading-relaxed mb-3">{entry.definition}</p>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {entry.themes?.map((t, i) => (
            <span key={i} className="text-[10px] px-2.5 py-1 rounded-full font-bold" style={{ background: (entry.color || "#7C3AED") + "15", color: entry.color || "#7C3AED" }}>
              # {t}
            </span>
          ))}
        </div>
        {entry.linkedBookId && (
          <Link
            to={`/oeuvres/${entry.linkedBookId}`}
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition hover:scale-105"
            style={{ background: (entry.color || "#7C3AED") + "15", color: entry.color || "#7C3AED" }}
          >
            <BookMarked className="w-4 h-4" /> Voir l'œuvre associée dans la bibliothèque →
          </Link>
        )}
      </motion.div>
    </motion.div>
  );
}

function ConnectorCategory({ cat, index }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl overflow-hidden border-2" style={{ borderColor: cat.color + "33" }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3 transition hover:opacity-90"
        style={{ background: cat.color + "12" }}
      >
        <span className="text-xl">{cat.emoji}</span>
        <span className="font-heading font-bold text-sm flex-1 text-left" style={{ color: cat.color }}>
          {cat.category}
        </span>
        <span className="text-xs font-body text-slate-400">{cat.connectors.length} connecteurs</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="text-slate-400 text-xs">▼</motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3 space-y-2 bg-white">
              {cat.connectors.map((c, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-xl p-3"
                  style={{ background: cat.color + "08", border: `1px solid ${cat.color}22` }}
                >
                  <p className="font-heading font-bold text-sm mb-1" style={{ color: cat.color }}>
                    {c.word}
                  </p>
                  <p className="text-xs text-slate-600 font-body italic leading-relaxed">{c.example}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LexiquePage() {
  const [activeWord, setActiveWord] = useState(null);

  return (
    <div className="p-6 lg:p-10 min-h-screen bg-gradient-to-br from-rose-50 via-violet-50 to-sky-50">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <motion.span
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
          className="text-5xl block mb-3"
        >
          📖
        </motion.span>
        <h1 className="font-heading text-3xl lg:text-4xl font-bold text-slate-800">Lexique & Enrichissement</h1>
        <p className="text-slate-500 font-body text-sm mt-2 max-w-lg mx-auto">
          Vocabulaire littéraire par objet d'étude et connecteurs logiques avancés pour enrichir tes rédactions ✨
        </p>
      </motion.div>

      <div className="max-w-3xl mx-auto space-y-10">
        {/* ── VOCABULARY BY OBJET D'ÉTUDE ── */}
        <section>
          <h2 className="font-heading font-bold text-xl text-slate-800 mb-2 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" /> Vocabulaire par Objet d'Étude
          </h2>
          <p className="text-xs text-slate-500 font-body mb-5">
            Clique sur un mot pour voir sa définition et l'œuvre associée 📚
          </p>

          <div className="space-y-5">
            {VOCAB_BY_OBJET.map((section, si) => (
              <motion.div
                key={si}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: si * 0.08 }}
                className="rounded-2xl p-4 bg-white border-2"
                style={{ borderColor: section.color + "22" }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: section.color + "15", color: section.color }}>
                    {section.level}
                  </span>
                  <h3 className="font-heading font-bold text-sm text-slate-800">{section.objet}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {section.words.map((entry, wi) => (
                    <motion.button
                      key={wi}
                      whileHover={{ scale: 1.08, y: -3 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setActiveWord({ ...entry, color: section.color })}
                      className="px-3 py-2 rounded-xl text-xs font-bold transition shadow-sm"
                      style={{ background: section.color + "12", color: section.color, border: `1px solid ${section.color}33` }}
                    >
                      💡 {entry.word}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── CONNECTOR BOOSTER ── */}
        <section>
          <h2 className="font-heading font-bold text-xl text-slate-800 mb-2 flex items-center gap-2">
            <span className="text-xl">🔗</span> Synonyme-Booster des Connecteurs
          </h2>
          <p className="text-xs text-slate-500 font-body mb-5">
            Diversifie ton style — clique sur une catégorie pour découvrir des connecteurs avancés et leurs exemples ✨
          </p>

          <div className="space-y-3">
            {CONNECTOR_BOOSTER.map((cat, i) => (
              <ConnectorCategory key={i} cat={cat} index={i} />
            ))}
          </div>
        </section>
      </div>

      {/* Vocab popup */}
      <AnimatePresence>
        {activeWord && <VocabPopup entry={activeWord} onClose={() => setActiveWord(null)} />}
      </AnimatePresence>
    </div>
  );
}