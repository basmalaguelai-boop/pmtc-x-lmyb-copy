// Réglages du sujet que l'élève veut : type d'évaluation (formative ou
// sommative), difficulté, et formats d'exercices à reprendre — ceux que le
// professeur pose réellement dans les évaluations de la matière.

import { defaultExerciseTypes, evalBlueprint } from "@/lib/evalFormats";
import CourseSourceInput from "@/components/tutor/evaluation/CourseSourceInput";

export const EVAL_TYPES = [
  { id: "formative", label: "Formative", hint: "On consolide, progressif" },
  { id: "sommative", label: "Sommative", hint: "Type contrôle noté" },
];

export const DIFFICULTIES = [
  { id: "facile", label: "Facile", hint: "Application directe" },
  { id: "moyen", label: "Moyen", hint: "Niveau contrôle" },
  { id: "difficile", label: "Difficile", hint: "Plusieurs étapes" },
];

export const EXERCISE_TYPES = [
  "QCM",
  "Réponse courte",
  "Calcul",
  "Rédaction",
  "Étude de document",
  "Analyse de texte",
  "Schéma / croquis",
];

export { defaultExerciseTypes } from "@/lib/evalFormats";

const chip = (on) =>
  `rounded-xl border-2 px-2.5 py-1.5 text-[11px] font-semibold font-body transition ${
    on
      ? "border-[#7C3AED] bg-[#F2EDFF] text-[#4C1D95] shadow-sm"
      : "border-[#EDE9F7] bg-white text-[#4B4560] hover:border-[#D3C5F3] hover:bg-[#FAF8FF]"
  }`;

export default function EvalSettings({
  subject = "",
  level = "",
  schoolSystem = "french",
  evalType,
  onEvalType,
  difficulty,
  onDifficulty,
  exerciseTypes = [],
  onExerciseTypes,
  course = "",
  onCourse,
}) {
  function pickEvalType(id) {
    onEvalType(id);
    // Changer de type change aussi les formats attendus : une sommative ne
    // propose pas les mêmes exercices qu'une formative.
    onExerciseTypes(defaultExerciseTypes(subject, { level, evalType: id, schoolSystem }));
  }

  function toggleType(t) {
    onExerciseTypes(exerciseTypes.includes(t) ? exerciseTypes.filter((x) => x !== t) : [...exerciseTypes, t]);
  }

  const bp = evalBlueprint({ subject, level, evalType, difficulty, exerciseTypes, schoolSystem });

  return (
    <div className="space-y-3 rounded-2xl bg-[#F8F5FF] p-3.5">
      <div>
        <p className="font-heading text-sm font-bold text-[#2A1F45]">Le sujet que je prépare</p>
        <p className="mt-0.5 font-body text-[11px] leading-snug text-[#6C5C8A]">
          <strong>{bp.label}</strong> · {bp.plan.length} exercices · {bp.bareme} points · {bp.duree_minutes} min
        </p>
      </div>

      <div>
        <p className="font-body text-[10px] font-bold uppercase tracking-[0.12em] text-[#7C6FA0]">Type d'évaluation</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {EVAL_TYPES.map((t) => (
            <button key={t.id} type="button" onClick={() => pickEvalType(t.id)} className={`${chip(evalType === t.id)} text-left`}>
              {t.label}
              <span className="block text-[9px] font-normal opacity-70">{t.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="font-body text-[10px] font-bold uppercase tracking-[0.12em] text-[#7C6FA0]">Difficulté</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {DIFFICULTIES.map((d) => (
            <button key={d.id} type="button" onClick={() => onDifficulty(d.id)} className={`${chip(difficulty === d.id)} text-left`}>
              {d.label}
              <span className="block text-[9px] font-normal opacity-70">{d.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="font-body text-[10px] font-bold uppercase tracking-[0.12em] text-[#7C6FA0]">Types d'exercices</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {EXERCISE_TYPES.map((t) => (
            <button key={t} type="button" onClick={() => toggleType(t)} className={chip(exerciseTypes.includes(t))}>
              {t}
            </button>
          ))}
        </div>
        <p className="mt-1 text-[10px] leading-snug text-[#8B7FA8] font-body">
          Chaque type coché devient un exercice du sujet.
        </p>
      </div>

      {onCourse && <CourseSourceInput value={course} onChange={onCourse} />}
    </div>
  );
}