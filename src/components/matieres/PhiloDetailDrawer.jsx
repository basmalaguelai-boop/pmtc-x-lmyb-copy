import { motion, AnimatePresence } from "framer-motion";
import { X, Volume2, Brain, Sparkles } from "lucide-react";
import RoughNotation from "@/components/library/fiche/RoughNotation";
import { DoodleUnderline } from "@/components/library/fiche/FicheDecor";

// Tiroir latéral droit (mode lecture) pour les textes longs de la Mind Map Philo.
export default function PhiloDetailDrawer({ item, onClose, onSpeak, onExplore }) {
  return (
    <AnimatePresence>
      {item && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[65] bg-slate-900/10"
          />
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className="fixed top-0 right-0 bottom-0 z-[70] w-[420px] max-w-[92vw] bg-white shadow-2xl flex flex-col"
            style={{ borderLeft: `3px solid ${item.branch.color}` }}
          >
            <div className="px-5 py-4 flex items-center gap-2 border-b" style={{ background: `${item.branch.color}12` }}>
              <span className="text-xs font-bold uppercase tracking-wide" style={{ color: item.branch.color }}>{item.branch.label}</span>
              {item.isBridge && <Sparkles className="w-4 h-4" style={{ color: item.branch.color }} />}
              <button onClick={onClose} className="ml-auto p-1.5 rounded-full hover:bg-slate-100 text-slate-500 transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto merci-scroll px-6 py-5">
              <RoughNotation type="underline" color={item.branch.color} strokeWidth={2.5}>
                <h2 className="font-patrick text-2xl text-slate-800 leading-tight break-words">{item.title}</h2>
              </RoughNotation>
              <DoodleUnderline color={`${item.branch.color}40`} className="my-4" />
              <div className="dyslexia-text text-slate-700 text-base leading-relaxed whitespace-pre-line break-words">{item.detail}</div>
            </div>

            <div className="px-5 py-4 border-t border-slate-100 flex items-center gap-2">
              <button
                onClick={() => onSpeak(item.detail)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition hover:scale-105"
                style={{ background: `${item.branch.color}15`, color: item.branch.color }}
              >
                <Volume2 className="w-4 h-4" /> Réécouter
              </button>
              {item.isBridge && (
                <button
                  onClick={() => onExplore(item.targetNotion)}
                  className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold text-white transition hover:scale-105"
                  style={{ background: item.branch.color }}
                >
                  <Brain className="w-4 h-4" /> Explorer la carte
                </button>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}