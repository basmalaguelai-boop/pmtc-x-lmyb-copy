// StepLevel — round clickable cards for grade selection.
// System-aware: levels come from src/lib/schoolSystems.js (FR 6ème→Terminale / US Grade 6→12).

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { LEVELS_BY_SYSTEM } from "@/lib/schoolSystems";

const LEVEL_META = [
  { emoji: "🎒", color: "#60A5FA" },
  { emoji: "📚", color: "#818CF8" },
  { emoji: "✏️", color: "#A78BFA" },
  { emoji: "🎯", color: "#C084FC" },
  { emoji: "🔬", color: "#F472B6" },
  { emoji: "📖", color: "#FB7185" },
  { emoji: "🏆", color: "#FBBF24" },
];

const TEXTS = {
  french: { title: "Ton niveau scolaire", subtitle: "Sélectionne ta classe actuelle" },
  american: { title: "Your grade level", subtitle: "Select your current grade" },
};

export default function StepLevel({ value, onChange, system = "french" }) {
  const sys = system || "french";
  const LEVELS = LEVELS_BY_SYSTEM[sys];
  const L = TEXTS[sys];
  return (
    <div>
      <h2 className="font-heading text-xl font-bold text-foreground mb-1">{L.title}</h2>
      <p className="text-sm text-muted-foreground font-body mb-5">{L.subtitle}</p>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {LEVELS.map((id, i) => {
          const meta = LEVEL_META[i] || LEVEL_META[0];
          const active = value === id;
          return (
            <motion.button key={id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              whileHover={{ y: -4, scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => onChange(id)}
              className={`relative flex flex-col items-center gap-1.5 p-4 rounded-2xl border-2 transition-all ${active ? "border-primary shadow-lg" : "border-border bg-background hover:border-primary/40"}`}
              style={active ? { background: meta.color + "15" } : {}}>
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                style={{ background: active ? meta.color : meta.color + "20" }}>
                {meta.emoji}
              </div>
              <span className={`text-xs font-heading font-bold ${active ? "text-foreground" : "text-muted-foreground"}`}>{id}</span>
              {active && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}