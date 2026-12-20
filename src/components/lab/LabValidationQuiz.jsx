// LabValidationQuiz — 3-question quiz generated from the lab topic, shown after simulation.
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Award, CheckCircle2, XCircle, Loader2, RefreshCw, Trophy } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function LabValidationQuiz({ title, chapter, subject, onClose }) {
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const subjectColor = subject === "svt" ? "#10b981" : subject === "physique" ? "#8b5cf6" : "#f59e0b";

  useEffect(() => {
    generateQuiz();
  }, []);

  async function generateQuiz() {
    setLoading(true);
    setError(null);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un professeur de sciences. Génère 3 questions de validation (QCM) pour vérifier qu'un élève a compris le labo interactif sur le chapitre "${chapter}" (${subject}).
Les questions doivent porter sur ce que l'élève a pu observer dans la simulation.
Réponds en JSON avec ce schéma exact.`,
        response_json_schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  options: { type: "array", items: { type: "string" } },
                  correct_index: { type: "number" },
                  explanation: { type: "string" },
                },
              },
            },
          },
        },
        model: "gemini_3_flash",
      });
      setQuestions(res?.questions || []);
    } catch {
      setError("Impossible de générer le quiz.");
    }
    setLoading(false);
  }

  function handleAnswer(idx) {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === questions[currentQ].correct_index) {
      setScore((s) => s + 1);
    }
  }

  function nextQuestion() {
    if (currentQ < questions.length - 1) {
      setCurrentQ((q) => q + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      setShowResults(true);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <Loader2 className="w-7 h-7 animate-spin" style={{ color: subjectColor }} />
        <p className="text-xs text-slate-500 font-body">Génération du quiz de validation…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-xs text-red-500 mb-3">{error}</p>
        <button onClick={generateQuiz} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white" style={{ background: subjectColor }}>
          Réessayer
        </button>
      </div>
    );
  }

  if (showResults) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="text-center py-6">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }} className="mb-3">
          <Trophy className="w-12 h-12 mx-auto" style={{ color: pct >= 67 ? "#F59E0B" : "#94A3B8" }} />
        </motion.div>
        <h3 className="font-heading font-bold text-lg text-slate-800 mb-1">Quiz terminé !</h3>
        <p className="text-sm text-slate-500 mb-4">Tu as obtenu {score}/{questions.length} ({pct}%)</p>
        <div className="flex gap-2 justify-center">
          <button onClick={generateQuiz} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition" style={{ background: subjectColor + "15", color: subjectColor }}>
            <RefreshCw className="w-3.5 h-3.5" /> Refaire
          </button>
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-bold text-white" style={{ background: subjectColor }}>
            Voir le récap
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentQ];
  if (!q) return null;

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <Award className="w-4 h-4" style={{ color: subjectColor }} />
          <span className="text-xs font-bold text-slate-700">Quiz de validation</span>
        </div>
        <span className="text-[10px] font-bold text-slate-400">Question {currentQ + 1}/{questions.length}</span>
      </div>

      <div className="w-full h-1.5 rounded-full mb-4" style={{ background: "#E2E8F0" }}>
        <motion.div className="h-full rounded-full" style={{ background: subjectColor }} animate={{ width: `${((currentQ + (answered ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      <p className="text-sm font-heading font-bold text-slate-800 mb-3">{q.question}</p>

      <div className="space-y-2 mb-4">
        {q.options.map((opt, i) => {
          const isCorrect = i === q.correct_index;
          const isSelected = i === selected;
          let style = { background: "#F8FAFC", border: "1px solid #E2E8F0", color: "#334155" };
          if (answered && isCorrect) style = { background: "#D1FAE5", border: "2px solid #10B981", color: "#065F46" };
          else if (answered && isSelected && !isCorrect) style = { background: "#FEE2E2", border: "2px solid #EF4444", color: "#991B1B" };
          else if (answered) style = { background: "#F8FAFC", border: "1px solid #E2E8F0", color: "#94A3B8", opacity: 0.6 };

          return (
            <button
              key={i}
              onClick={() => handleAnswer(i)}
              disabled={answered}
              className="w-full text-left p-3 rounded-xl text-xs font-body transition flex items-center gap-2"
              style={style}
            >
              {answered && isCorrect && <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-green-600" />}
              {answered && isSelected && !isCorrect && <XCircle className="w-4 h-4 flex-shrink-0 text-red-500" />}
              {!answered && <span className="w-4 h-4 rounded-full border-2 flex-shrink-0" style={{ borderColor: subjectColor }} />}
              {opt}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {answered && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-4">
            <div className="rounded-xl p-3 text-xs font-body" style={{ background: "#F1F5F9", color: "#475569" }}>
              <strong>💡 Explication:</strong> {q.explanation}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {answered && (
        <motion.button
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          onClick={nextQuestion}
          className="w-full py-2.5 rounded-xl text-xs font-bold text-white transition"
          style={{ background: subjectColor }}
        >
          {currentQ < questions.length - 1 ? "Question suivante →" : "Voir mon score 🏆"}
        </motion.button>
      )}
    </div>
  );
}