// StepSpecialties — spécialités du bac (Première / Terminale) ou cours AP
// (Grade 11 / Grade 12). Affiché uniquement quand le niveau en propose.

import { motion } from "framer-motion";
import { Check } from "lucide-react";

const TEXTS = {
  french: {
    title: "Tes spécialités",
    subtitle: "Choisis les spécialités que tu suis cette année.",
  },
  american: {
    title: "Your AP courses",
    subtitle: "Pick the AP courses you are taking this year.",
  },
};

export default function StepSpecialties({ options, value = [], onChange, system = "french" }) {
  const L = TEXTS[system] || TEXTS.french;

  function toggle(option) {
    onChange(value.includes(option) ? value.filter((s) => s !== option) : [...value, option]);
  }

  return (
    <div>
      <h2 className="font-heading text-xl font-bold text-foreground mb-1">{L.title}</h2>
      <p className="text-sm text-muted-foreground font-body mb-4">{L.subtitle}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option, i) => {
          const active = value.includes(option);
          return (
            <motion.button key={option}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.02 }}
              whileTap={{ scale: 0.95 }} onClick={() => toggle(option)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-xs font-bold transition-all ${
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40"
              }`}>
              {active && <Check className="w-3 h-3" strokeWidth={3} />}
              {option}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}