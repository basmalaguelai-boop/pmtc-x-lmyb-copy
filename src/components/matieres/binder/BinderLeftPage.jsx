import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { NOISE, PAPER } from "@/lib/binderTextures";

// Page gauche : emoji d'origine de la matière, titre et résumé du programme.
export default function BinderLeftPage({ subject, totalChapters, onClose }) {
  return (
    <div className="hidden sm:flex flex-1 relative flex-col items-center justify-center px-10 rounded-l-[14px]"
      style={{
        background: `${NOISE}, linear-gradient(to left, rgba(120,80,60,0.08), transparent 40px), ${PAPER}`,
      }}>
      <button
        onClick={onClose}
        className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full font-patrick text-sm text-slate-500 hover:text-slate-700 hover:bg-white/70 transition"
      >
        <RotateCcw className="w-3.5 h-3.5" /> Refermer
      </button>

      <AnimatePresence mode="wait">
        <motion.div
          key={subject.id}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center text-center"
        >
          <div className="relative mb-6">
            <span className="absolute -top-3 left-1/2 w-16 h-5 z-10" style={{
              background: `${subject.color}55`,
              transform: "translateX(-50%) rotate(-4deg)",
              backgroundImage: "repeating-linear-gradient(45deg, transparent 0 4px, rgba(255,255,255,0.35) 4px 8px)",
            }} />
            <div className="w-32 h-32 rounded-2xl flex items-center justify-center text-7xl"
              style={{
                background: `${NOISE}, ${subject.color}14`,
                backgroundColor: "#fff",
                boxShadow: "0 2px 4px rgba(0,0,0,0.05), 0 8px 18px rgba(80,50,60,0.08)",
                transform: "rotate(2deg)",
              }}>
              {subject.emoji}
            </div>
          </div>
          <h2 className="font-patrick text-4xl leading-tight" style={{ color: subject.color }}>{subject.name}</h2>
          <svg width="140" height="8" viewBox="0 0 140 8" className="mt-1 mb-4">
            <path d="M2 5 Q 35 1, 70 4 T 138 4" stroke={subject.color} strokeOpacity="0.6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </svg>
          <p className="font-patrick text-lg text-slate-500 max-w-[260px] leading-snug">{subject.description}</p>
          {totalChapters > 0 && (
            <p className="mt-6 font-patrick text-base text-slate-400">{totalChapters} chapitres au programme</p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}