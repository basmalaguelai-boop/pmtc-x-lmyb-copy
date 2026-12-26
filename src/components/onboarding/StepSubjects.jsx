// StepSubjects — deux boutons par matière : « À renforcer » ou « Maîtrisée ».
// Un seul clic suffit ; un clic sur le choix actif l'efface.
// Les matières proposées dépendent du niveau et des spécialités choisies.

import { motion } from "framer-motion";
import { SUBJECTS_BY_SYSTEM } from "@/lib/schoolSystems";

const TEXTS = {
  french: {
    title: "Tes matières",
    subtitle: "Marque les matières à renforcer et celles que tu maîtrises.",
    weak: "À renforcer",
    strong: "Maîtrisée",
    hint: "Une matière sans réponse reste neutre — tu pourras la préciser plus tard.",
  },
  american: {
    title: "Your subjects",
    subtitle: "Mark the subjects to improve and the ones you master.",
    weak: "To improve",
    strong: "Mastered",
    hint: "A subject without an answer stays neutral — you can refine it later.",
  },
};

export default function StepSubjects({ value, onChange, system = "french", subjects }) {
  const sys = system || "french";
  const LIST = subjects?.length ? subjects : SUBJECTS_BY_SYSTEM[sys];
  const L = TEXTS[sys];

  function setState(subject, next) {
    const copy = { ...value };
    if (copy[subject] === next) delete copy[subject];
    else copy[subject] = next;
    onChange(copy);
  }

  return (
    <div>
      <h2 className="font-heading text-lg font-bold text-foreground mb-1">{L.title}</h2>
      <p className="text-xs text-muted-foreground font-body mb-3">{L.subtitle}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {LIST.map((subj, i) => {
          const state = value[subj];
          return (
            <motion.div key={subj}
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
              className="flex items-center justify-between gap-2 rounded-xl border-2 border-border bg-background pl-3 pr-1.5 py-1.5">
              <span className="text-xs font-bold text-foreground truncate">{subj}</span>
              <div className="flex gap-1 flex-shrink-0">
                <button type="button" onClick={() => setState(subj, "weak")}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold border-2 transition ${
                    state === "weak"
                      ? "bg-amber-400 border-amber-400 text-white"
                      : "border-transparent text-muted-foreground hover:border-amber-300 hover:text-amber-600"
                  }`}>
                  {L.weak}
                </button>
                <button type="button" onClick={() => setState(subj, "strong")}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold border-2 transition ${
                    state === "strong"
                      ? "bg-green-500 border-green-500 text-white"
                      : "border-transparent text-muted-foreground hover:border-green-300 hover:text-green-600"
                  }`}>
                  {L.strong}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
      <p className="text-[11px] text-muted-foreground font-body mt-3">{L.hint}</p>
    </div>
  );
}