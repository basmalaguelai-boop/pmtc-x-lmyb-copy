// StepSpecialties — spécialités du bac (Première : 3 max, Terminale : 2 max)
// ou cours AP (Grade 11 / 12). Affiché uniquement quand le niveau en propose.

import { motion } from "framer-motion";
import { Check } from "lucide-react";

const TEXTS = {
  french: {
    title: "Tes spécialités",
    subtitle: "Choisis les spécialités que tu suis cette année.",
    counter: (n, max) => `${n}/${max} choisies`,
    full: "Maximum atteint — décoche une spécialité pour en choisir une autre (les autres restent visibles ci-dessus).",
    unlimited: (n) => `${n} choisie${n > 1 ? "s" : ""}`,
  },
  american: {
    title: "Your AP courses",
    subtitle: "Pick the AP courses you are taking this year.",
    counter: (n, max) => `${n}/${max} selected`,
    full: "Maximum reached — unselect one to change.",
    unlimited: (n) => `${n} selected`,
  },
};

export default function StepSpecialties({ options, value = [], onChange, system = "french", max = 0 }) {
  const L = TEXTS[system] || TEXTS.french;
  const full = max > 0 && value.length >= max;

  function toggle(option) {
    if (value.includes(option)) onChange(value.filter((s) => s !== option));
    else if (!full) onChange([...value, option]);
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-3 mb-1">
        <h2 className="font-heading text-lg font-bold text-foreground">{L.title}</h2>
        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
          full ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
        }`}>
          {max > 0 ? L.counter(value.length, max) : L.unlimited(value.length)}
        </span>
      </div>
      <p className="text-xs text-muted-foreground font-body mb-3">
        {L.subtitle}{max > 0 ? ` (${max} maximum)` : ""}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((option, i) => {
          const active = value.includes(option);
          const disabled = !active && full;
          return (
            <motion.button key={option} type="button"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.02 }}
              whileTap={disabled ? {} : { scale: 0.95 }} onClick={() => toggle(option)}
              aria-pressed={active}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-xs font-bold transition-all ${
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : disabled
                    ? "border-dashed border-border bg-background text-muted-foreground opacity-75 cursor-not-allowed"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40"
              }`}>
              {active && <Check className="w-3 h-3" strokeWidth={3} />}
              {option}
            </motion.button>
          );
        })}
      </div>
      {full && <p className="text-[11px] text-muted-foreground font-body mt-3">{L.full}</p>}
    </div>
  );
}