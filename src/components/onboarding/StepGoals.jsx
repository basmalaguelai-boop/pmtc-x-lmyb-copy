// StepGoals — objectifs de l'année, choix multiple et pertinent pour le niveau.

import { motion } from "framer-motion";
import { Check } from "lucide-react";

const TEXTS = {
  french: {
    title: "Ton objectif cette année 🎯",
    subtitle: "Choisis tout ce qui compte pour toi — je m'en servirai pour te proposer le bon travail.",
  },
  american: {
    title: "Your goal this year 🎯",
    subtitle: "Pick everything that matters to you — I'll use it to suggest the right work.",
  },
};

export default function StepGoals({ options = [], value = [], onChange, system = "french" }) {
  const L = TEXTS[system] || TEXTS.french;

  function toggle(label) {
    if (value.includes(label)) onChange(value.filter((v) => v !== label));
    else onChange([...value, label]);
  }

  return (
    <div>
      <h2 className="font-heading text-lg font-bold text-foreground mb-1">{L.title}</h2>
      <p className="text-xs text-muted-foreground font-body mb-3">{L.subtitle}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {options.map((label, i) => {
          const active = value.includes(label);
          return (
            <motion.button key={label} type="button"
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              whileTap={{ scale: 0.97 }} onClick={() => toggle(label)}
              aria-pressed={active}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-xs font-bold text-left transition ${
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40"
              }`}>
              <span className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${
                active ? "bg-primary text-primary-foreground" : "border-2 border-border"
              }`}>
                {active && <Check className="w-2.5 h-2.5" strokeWidth={3} />}
              </span>
              {label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}