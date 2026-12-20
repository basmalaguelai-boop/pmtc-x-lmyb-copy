import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, ListChecks, ChevronLeft } from "lucide-react";

// Step 2 left panel — current exercise instructions + manual hints.
export default function ExercisePanel({ exercise, index, total, level, hints, onHint, onBack }) {
  return (
    <div className="flex flex-col h-full overflow-y-auto p-5 space-y-4">
      <button
        onClick={onBack}
        className="self-start flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-primary transition"
      >
        <ChevronLeft className="w-3.5 h-3.5" /> Retour au cours
      </button>

      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-primary">
          {level.emoji} {level.title}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/15 text-primary">
            Sous-niveau {index + 1} / {total}
          </span>
        </div>
      </div>

      <section className="space-y-2">
        <p className="text-xs font-bold text-muted-foreground flex items-center gap-1">
          <ListChecks className="w-3.5 h-3.5" /> Consigne de l'exercice
        </p>
        <ul className="space-y-2.5">
          {exercise.instructions.map((ins, i) => (
            <li key={i} className="text-sm text-foreground flex gap-2.5 leading-relaxed">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/15 text-primary text-[10px] font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span>{ins}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <button
          onClick={onHint}
          disabled={hints >= exercise.hints.length}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-warning/15 hover:bg-warning/25 text-foreground text-xs font-bold transition disabled:opacity-40 border border-warning/30"
        >
          <Lightbulb className="w-3.5 h-3.5" /> Indice{hints > 0 ? ` (${hints}/${exercise.hints.length})` : ""}
        </button>
        <AnimatePresence>
          {hints > 0 && (
            <motion.ul
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-2 space-y-1.5 overflow-hidden"
            >
              {exercise.hints.slice(0, hints).map((h, i) => (
                <li key={i} className="text-xs text-foreground bg-warning/10 border border-warning/30 rounded-lg p-2.5">
                  💡 {h}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}