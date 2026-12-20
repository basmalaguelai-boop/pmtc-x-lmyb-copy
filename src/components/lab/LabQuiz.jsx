// LabQuiz — Beautiful, animated end-of-lab quiz. Colorful + interactive.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Trophy, RotateCcw, ChevronRight, Sparkles } from "lucide-react";

export default function LabQuiz({ questions, dark, onComplete, subject = "svt" }) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const q = questions[current];
  const isCorrect = selected === q.correct;
  const progress = ((current + (answered ? 1 : 0)) / questions.length) * 100;
  const accent = subject === "svt" ? "#10b981" : subject === "physique" ? "#8b5cf6" : "#f59e0b";

  function answer(idx) {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === q.correct) setScore(s => s + 1);
  }

  function next() {
    if (current < questions.length - 1) {
      setCurrent(c => c + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      setShowResult(true);
      onComplete?.(score + (isCorrect ? 0 : 0));
    }
  }

  function restart() {
    setCurrent(0); setSelected(null); setAnswered(false); setScore(0); setShowResult(false);
  }

  if (showResult) {
    const pct = Math.round((score / questions.length) * 100);
    const passed = pct >= 60;
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className={`p-6 rounded-3xl border-2 ${dark ? "bg-slate-800/60 border-slate-700" : "bg-white border-slate-200"}`}
        style={{ borderColor: accent + "40" }}>
        <div className="text-center">
          <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-3"
            style={{ background: `linear-gradient(135deg, ${accent}, ${accent}dd)` }}>
            <Trophy className="w-10 h-10 text-white" />
          </motion.div>
          <h3 className={`text-xl font-bold ${dark ? "text-white" : "text-slate-900"}`}>{pct}%</h3>
          <p className={`text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}>{score}/{questions.length} correctes</p>
          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: 0.3, duration: 0.8 }}
            className="h-3 rounded-full mt-3 mx-auto max-w-xs" style={{ background: passed ? accent : "#ef4444" }} />
          <p className={`text-sm mt-3 font-bold ${passed ? "" : ""}`} style={{ color: passed ? accent : "#ef4444" }}>
            {passed ? "✨ Bravo! Tu maîtrises ce chapitre!" : "Continue à réviser, tu vas y arriver!"}
          </p>
          <button onClick={restart}
            className="mt-4 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-lg flex items-center gap-2 mx-auto transition hover:scale-105"
            style={{ background: `linear-gradient(135deg, ${accent}, ${accent}dd)` }}>
            <RotateCcw className="w-4 h-4" /> Recommencer
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={`p-5 rounded-3xl border-2 ${dark ? "bg-slate-800/60 border-slate-700" : "bg-white border-slate-200"}`}
      style={{ borderColor: accent + "40" }}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4" style={{ color: accent }} />
        <span className="text-xs font-bold uppercase tracking-wide" style={{ color: accent }}>Quiz de validation</span>
        <span className="text-xs text-slate-400 ml-auto">{current + 1}/{questions.length}</span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full mb-4 overflow-hidden" style={{ background: dark ? "#334155" : "#e2e8f0" }}>
        <motion.div className="h-full rounded-full" animate={{ width: `${progress}%` }} style={{ background: accent }} />
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div key={current}
          initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          <h3 className={`text-sm font-bold mb-4 ${dark ? "text-white" : "text-slate-900"}`}>{q.question}</h3>
          <div className="space-y-2">
            {q.options.map((opt, i) => {
              const showCorrect = answered && i === q.correct;
              const showWrong = answered && i === selected && i !== q.correct;
              return (
                <motion.button key={i}
                  whileHover={!answered ? { scale: 1.02, x: 4 } : {}}
                  whileTap={!answered ? { scale: 0.98 } : {}}
                  onClick={() => answer(i)} disabled={answered}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold border-2 transition text-left ${
                    showCorrect ? "border-emerald-500 bg-emerald-500/15 text-emerald-500" :
                    showWrong ? "border-red-500 bg-red-500/15 text-red-500" :
                    answered ? dark ? "border-slate-700 bg-slate-800/30 text-slate-500" : "border-slate-200 bg-slate-50 text-slate-400" :
                    dark ? "border-slate-700 bg-slate-800/40 text-slate-200 hover:border-slate-500" : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                  }`}>
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0 ${
                    showCorrect ? "bg-emerald-500 text-white" : showWrong ? "bg-red-500 text-white" : dark ? "bg-slate-700" : "bg-slate-100"
                  }`}>
                    {showCorrect ? <Check className="w-4 h-4" /> : showWrong ? <X className="w-4 h-4" /> : String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </motion.button>
              );
            })}
          </div>

          {/* Explanation */}
          <AnimatePresence>
            {answered && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={`mt-3 p-3 rounded-xl text-xs ${isCorrect ? "bg-emerald-500/10 text-emerald-600" : dark ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-600"}`}>
                {isCorrect ? "✅ " : "❌ "}{q.explanation}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next button */}
          {answered && (
            <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              onClick={next}
              className="mt-4 w-full px-4 py-3 rounded-xl text-sm font-bold text-white shadow-lg flex items-center justify-center gap-2 transition hover:scale-[1.02]"
              style={{ background: `linear-gradient(135deg, ${accent}, ${accent}dd)` }}>
              {current < questions.length - 1 ? "Question suivante" : "Voir mon score"}
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}