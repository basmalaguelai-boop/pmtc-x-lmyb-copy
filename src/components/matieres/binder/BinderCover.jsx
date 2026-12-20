import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { LEVELS } from "@/lib/matiereTreeData";
import { NOISE, LINEN, COVER_SHADOW } from "@/lib/binderTextures";

// Couverture rigide : plaque unie texturée — aucun anneau ni perforation visible.
export default function BinderCover({ isOpen, globalLevel, onLevelChange, onOpen }) {
  const [picker, setPicker] = useState(false);

  return (
    <motion.div
      className="absolute inset-0 cursor-pointer"
      animate={{ rotateY: isOpen ? -178 : 0 }}
      transition={{ duration: 0.8, ease: [0.45, 0, 0.2, 1] }}
      style={{
        transformOrigin: "left center",
        backfaceVisibility: "hidden",
        pointerEvents: isOpen ? "none" : "auto",
        zIndex: 30,
        borderRadius: "10px 22px 22px 10px",
        background: `${NOISE}, ${LINEN}, linear-gradient(140deg, #fbcfe8 0%, #f9c4dc 45%, #f5b8d2 100%)`,
        boxShadow: COVER_SHADOW,
      }}
      onClick={onOpen}
    >
      {/* Charnière (dos du classeur) */}
      <div className="absolute left-0 top-0 bottom-0 w-7 rounded-l-[10px]" style={{
        background: "linear-gradient(to right, rgba(120,50,80,0.16), rgba(255,255,255,0.18) 60%, rgba(120,50,80,0.08))",
      }} />

      {/* Étiquette de classe */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => onLevelChange && setPicker(!picker)}
          className="relative px-10 py-4 rounded-md text-center"
          style={{
            background: `${NOISE}, #fffdf8`,
            boxShadow: "0 1px 2px rgba(0,0,0,0.08), 0 4px 10px rgba(120,60,80,0.10), inset 0 0 0 1px rgba(0,0,0,0.05)",
            transform: "rotate(-1deg)",
          }}
        >
          <span className="font-patrick text-sm text-slate-400 block leading-none">Classe de</span>
          <span className="font-patrick text-3xl font-bold text-slate-700 flex items-center gap-1.5 mt-1">
            {globalLevel || "…"} {onLevelChange && <ChevronDown className="w-4 h-4 text-slate-300" />}
          </span>
          <span className="absolute left-4 right-4 bottom-2.5 border-b border-dashed border-slate-200" />
        </button>
        <AnimatePresence>
          {picker && (
            <motion.div
              initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              className="absolute z-50 top-full mt-2 left-1/2 -translate-x-1/2 bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 min-w-[130px]"
            >
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => { onLevelChange(lvl); setPicker(false); }}
                  className={`block w-full text-left px-3 py-1.5 rounded-lg font-patrick text-base transition ${lvl === globalLevel ? "bg-pink-100 text-pink-600" : "text-slate-600 hover:bg-slate-50"}`}
                >
                  {lvl}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Invite discrète à ouvrir */}
      <motion.span
        animate={{ opacity: [0.45, 0.85, 0.45] }}
        transition={{ repeat: Infinity, duration: 2.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 font-patrick text-base text-pink-900/50 whitespace-nowrap"
      >
        Ouvrir le classeur →
      </motion.span>
    </motion.div>
  );
}