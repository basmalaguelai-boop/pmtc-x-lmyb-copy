// StepSubjects — tap to cycle: À renforcer → Maîtrisée → off.
// System-aware: subjects come from src/lib/schoolSystems.js.

import { motion } from "framer-motion";
import { SUBJECTS_BY_SYSTEM } from "@/lib/schoolSystems";

const TEXTS = {
  french: {
    title: "Tes matières",
    hint: "1 tap = À renforcer · 2 taps = Maîtrisée · 3 taps = effacer",
    weak: "Renforcer",
    strong: "Maîtrisée",
    weakName: "À renforcer",
    strongName: "Maîtrisée",
  },
  american: {
    title: "Your subjects",
    hint: "1 tap = To improve · 2 taps = Mastered · 3 taps = clear",
    weak: "Improve",
    strong: "Mastered",
    weakName: "To improve",
    strongName: "Mastered",
  },
};

export default function StepSubjects({ value, onChange, system = "french", subjects, level }) {
  const sys = system || "french";
  const SUBJECTS = subjects?.length ? subjects : SUBJECTS_BY_SYSTEM[sys];
  const L = TEXTS[sys];

  function cycle(subject) {
    const copy = { ...value };
    const current = copy[subject];
    if (!current) copy[subject] = "weak";
    else if (current === "weak") copy[subject] = "strong";
    else delete copy[subject];
    onChange(copy);
  }

  return (
    <div>
      <h2 className="font-heading text-xl font-bold text-foreground mb-1">{L.title}</h2>
      {level && (
        <p className="text-xs font-bold text-primary mb-1">
          {sys === "french" ? `Matières de ${level}` : `${level} subjects`}
        </p>
      )}
      <p className="text-sm text-muted-foreground font-body mb-1">
        {sys === "french" ? "Tape une matière pour la marquer : " : "Tap a subject to mark it: "}
        <span className="text-amber-500 font-bold">{L.weakName}</span>
        {sys === "french" ? " ou " : " or "}
        <span className="text-green-500 font-bold">{L.strongName}</span>
      </p>
      <p className="text-[11px] text-muted-foreground font-body mb-4">{L.hint}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {SUBJECTS.map((subj, i) => {
          const state = value[subj];
          return (
            <motion.button key={subj}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }}
              whileTap={{ scale: 0.95 }} onClick={() => cycle(subj)}
              className={`relative flex items-center justify-between px-3 py-2.5 rounded-xl border-2 text-sm font-bold transition-all ${
                state === "weak" ? "border-amber-400 bg-amber-400/10 text-amber-600" :
                state === "strong" ? "border-green-400 bg-green-400/10 text-green-600" :
                "border-border bg-background text-muted-foreground hover:border-primary/40"
              }`}>
              <span>{subj}</span>
              {state === "weak" && <span className="text-[9px] uppercase font-bold tracking-wide">{L.weak}</span>}
              {state === "strong" && <span className="text-[9px] uppercase font-bold tracking-wide">{L.strong}</span>}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}