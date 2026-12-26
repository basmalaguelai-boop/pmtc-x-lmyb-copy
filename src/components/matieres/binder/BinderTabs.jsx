import { motion } from "framer-motion";
import { NOISE } from "@/lib/binderTextures";

// Intercalaires qui sortent de sous le classeur, empilés ; l'onglet actif passe au premier plan.
export default function BinderTabs({ subjects, activeIndex, isOpen, onSelect, essayActive, onSelectEssay }) {
  return (
    <div className="flex flex-row sm:flex-col gap-2 sm:gap-0 overflow-x-auto sm:overflow-y-auto merci-scroll pb-2 sm:pb-0 sm:-ml-4 sm:pt-8 sm:w-[172px] sm:max-h-[560px] shrink-0 relative z-0 order-first sm:order-none">
      {subjects.map((subject, i) => {
        const active = isOpen && !essayActive && i === activeIndex;
        return (
          <motion.button
            key={subject.id}
            onClick={() => onSelect(i)}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: active ? 10 : 0 }}
            whileHover={{ x: active ? 10 : 6 }}
            transition={{ delay: i * 0.03, type: "spring", stiffness: 320, damping: 26 }}
            className={`relative flex items-center gap-2 pl-6 pr-3 py-2.5 text-left rounded-2xl sm:rounded-l-none shrink-0 sm:shrink ${i > 0 ? "sm:-mt-1.5" : ""}`}
            style={{
              zIndex: active ? 50 : subjects.length - i,
              background: `${NOISE}, linear-gradient(to right, ${subject.color}55, ${subject.color}30)`,
              backgroundColor: "#fff",
              boxShadow: active
                ? `2px 3px 8px ${subject.color}40, inset 0 1px 0 rgba(255,255,255,0.7)`
                : "1px 2px 4px rgba(80,50,60,0.10), inset 0 1px 0 rgba(255,255,255,0.6)",
            }}
          >
            <span className="text-xl shrink-0 leading-none">{subject.emoji}</span>
            <span className="font-patrick text-[15px] leading-[1.1] text-slate-700">{subject.name}</span>
          </motion.button>
        );
      })}

      {/* Intercalaire de l'Essay Studio — il fait partie du classeur */}
      <motion.button
        onClick={onSelectEssay}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: essayActive ? 10 : 0 }}
        whileHover={{ x: essayActive ? 10 : 6 }}
        transition={{ delay: subjects.length * 0.03, type: "spring", stiffness: 320, damping: 26 }}
        className={`relative flex items-center gap-2 pl-6 pr-3 py-2.5 text-left rounded-2xl sm:rounded-l-none shrink-0 sm:shrink ${subjects.length > 0 ? "sm:-mt-1.5" : ""}`}
        style={{
          zIndex: essayActive ? 50 : 1,
          background: `${NOISE}, linear-gradient(to right, #2563EB55, #2563EB30)`,
          backgroundColor: "#fff",
          boxShadow: essayActive
            ? "2px 3px 8px #2563EB40, inset 0 1px 0 rgba(255,255,255,0.7)"
            : "1px 2px 4px rgba(80,50,60,0.10), inset 0 1px 0 rgba(255,255,255,0.6)",
        }}
      >
        <span className="text-xl shrink-0 leading-none">✍️</span>
        <span className="font-patrick text-[15px] leading-[1.1] text-slate-700">Essay Studio</span>
      </motion.button>
    </div>
  );
}