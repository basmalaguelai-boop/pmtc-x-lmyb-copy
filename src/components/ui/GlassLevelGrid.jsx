import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";

/**
 * Glassmorphism level picker — Baby Pink / Baby Yellow alternating accents.
 * Reusable across Quiz, Games, and any chapter directory.
 */
export default function GlassLevelGrid({ levels, onSelect, columns = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" }) {
  return (
    <div className={`grid ${columns} gap-3`}>
      {levels.map((lvl, i) => {
        const isPink = i % 2 === 0;
        const label = typeof lvl === "string" ? lvl : lvl.label;
        const value = typeof lvl === "string" ? lvl : lvl.value;
        const sub = typeof lvl === "object" ? lvl.sub : null;
        return (
          <motion.button
            key={value}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, type: "spring", stiffness: 280, damping: 22 }}
            whileHover={{ y: -6, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(value)}
            className="relative flex flex-col items-center gap-2.5 p-5 rounded-2xl border transition-all overflow-hidden"
            style={{
              background: isPink
                ? "linear-gradient(145deg, rgba(255,255,255,0.7), rgba(251,207,232,0.2))"
                : "linear-gradient(145deg, rgba(255,255,255,0.7), rgba(254,243,199,0.2))",
              borderColor: isPink ? "rgba(251,207,232,0.5)" : "rgba(254,243,199,0.5)",
              backdropFilter: "blur(12px)",
              boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
            }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
              style={{ background: isPink ? "rgba(251,207,232,0.3)" : "rgba(254,243,199,0.3)" }}
            >
              <GraduationCap className="w-5 h-5" style={{ color: isPink ? "#BE185D" : "#B45309" }} />
            </div>
            <span className="font-heading font-bold text-sm text-slate-800">{label}</span>
            {sub && <span className="text-[10px] text-slate-400 font-body">{sub}</span>}
          </motion.button>
        );
      })}
    </div>
  );
}