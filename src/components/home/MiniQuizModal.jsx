// MiniQuizModal — inline 3-question quiz that "wakes up" a memory bubble.
// No navigation. Generates questions via LLM, shows score + mascot, reviews bubble to 100%.

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Loader2, Check, X as XIcon, RotateCcw, ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import BrainMascot from "@/components/brain/BrainMascot";
import { useCelebration } from "@/lib/CelebrationContext";

const QUIZ_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["qcm", "fill_blank", "true_false"] },
          question: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          correct_index: { type: "number" },
          correct_answer: { type: "string" },
          explanation: { type: "string" },
        },
      },
    },
  },
};

function normalize(s) {
  return (s || "")
    .trim()
    .toLowerCase()
    .replace(/[éèêë]/g, "e")
    .replace(/[àâä]/g, "a")
    .replace(/[îï]/g, "i")
    .replace(/[ôö]/g, "o")
    .replace(/[ûü]/g, "u")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9 ]/g, "");
}

export default function MiniQuizModal({ bubble, onClose, onReview }) {
  const { registerCorrect, registerWrong, celebrate } = useCelebration();
  const [phase, setPhase] = useState("loading");
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [textInput, setTextInput] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  async function generateQuiz() {
    setPhase("loading");
    setError(null);
    setCurrentQ(0);
    setSelectedAnswer(null);
    setTextInput("");
    setShowFeedback(false);
    setScore(0);
    setResults([]);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Génère un mini-quiz de révision rapide en 3 questions sur la notion suivante:
Matière: ${bubble.subject}
Notion: ${bubble.name}

Format strict:
- Question 1 (type "qcm"): QCM à choix unique avec 4 options. Fournis "options" (4 propositions) et "correct_index" (0 à 3).
- Question 2 (type "fill_blank"): Texte à trous. Mets "___" dans la "question" et fournis "correct_answer" (un seul mot court).
- Question 3 (type "true_false"): Vrai ou Faux. Fournis "options": ["Vrai", "Faux"] et "correct_index" (0 ou 1).

Pour chaque question, fournis une courte "explanation" (1 phrase pédagogique).
Adapte le niveau au collège/lycée. Sois clair et bienveillant.`,
        response_json_schema: QUIZ_SCHEMA,
      });
      setQuestions(res.questions || []);
      setPhase("playing");
    } catch (e) {
      setError(e.message || "Erreur de génération");
    }
  }

  useEffect(() => {
    if (bubble) generateQuiz();
  }, [bubble]);

  const q = questions[currentQ];

  function checkAnswer() {
    let isCorrect = false;
    if (q.type === "qcm" || q.type === "true_false") {
      isCorrect = selectedAnswer === q.correct_index;
    } else if (q.type === "fill_blank") {
      isCorrect = normalize(textInput) === normalize(q.correct_answer);
    }
    setResults([...results, { correct: isCorrect, explanation: q.explanation }]);
    if (isCorrect) {
      setScore((s) => s + 1);
      registerCorrect();
    } else {
      registerWrong();
    }
    setShowFeedback(true);
  }

  function nextQuestion() {
    if (currentQ < questions.length - 1) {
      setCurrentQ((c) => c + 1);
      setSelectedAnswer(null);
      setTextInput("");
      setShowFeedback(false);
    } else {
      if (onReview) onReview(bubble.id);
      setPhase("done");
      if (score >= 2) celebrate("medium");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.85, y: 20, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Réviser</p>
            <h3 className="font-heading font-bold text-base text-slate-800">
              {bubble.subject} — {bubble.name}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 transition">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 min-h-[280px]">
          {/* Loading */}
          {phase === "loading" && (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
              <p className="text-sm text-slate-500 font-body">Préparation de ton mini-quiz…</p>
            </div>
          )}

          {/* Playing */}
          {phase === "playing" && q && (
            <div>
              {/* Progress dots */}
              <div className="flex gap-1.5 mb-4">
                {questions.map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 h-1.5 rounded-full transition-colors"
                    style={{
                      background: i < currentQ ? "#10B981" : i === currentQ ? "#8B5CF6" : "#E2E8F0",
                    }}
                  />
                ))}
              </div>

              {/* Question type badge */}
              <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full mb-3 bg-violet-100 text-violet-600">
                {q.type === "qcm" ? "QCM" : q.type === "fill_blank" ? "Texte à trous" : "Vrai / Faux"}
              </span>

              {/* Question */}
              <p className="text-sm font-heading font-bold text-slate-800 mb-4 leading-relaxed">
                {q.question}
              </p>

              {/* Answer area — QCM / True-False */}
              {!showFeedback && (q.type === "qcm" || q.type === "true_false") && (
                <div className="space-y-2">
                  {q.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedAnswer(i)}
                      className="w-full text-left px-4 py-3 rounded-xl border-2 transition text-sm font-body"
                      style={{
                        borderColor: selectedAnswer === i ? "#8B5CF6" : "#E2E8F0",
                        background: selectedAnswer === i ? "#F5F3FF" : "white",
                        color: selectedAnswer === i ? "#5B21B6" : "#334155",
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                  <button
                    onClick={checkAnswer}
                    disabled={selectedAnswer === null}
                    className="w-full mt-3 py-3 rounded-xl bg-violet-500 text-white font-bold text-sm transition hover:scale-[1.02] disabled:opacity-40"
                  >
                    Valider
                  </button>
                </div>
              )}

              {/* Answer area — Fill in the blank */}
              {!showFeedback && q.type === "fill_blank" && (
                <div>
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && textInput.trim() && checkAnswer()}
                    placeholder="Ta réponse…"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 outline-none focus:border-violet-400 text-sm font-body transition"
                    autoFocus
                  />
                  <button
                    onClick={checkAnswer}
                    disabled={!textInput.trim()}
                    className="w-full mt-3 py-3 rounded-xl bg-violet-500 text-white font-bold text-sm transition hover:scale-[1.02] disabled:opacity-40"
                  >
                    Valider
                  </button>
                </div>
              )}

              {/* Feedback */}
              {showFeedback && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <div
                    className="rounded-2xl p-4 mb-3"
                    style={{ background: results[currentQ]?.correct ? "#D1FAE5" : "#FEE2E2" }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {results[currentQ]?.correct ? (
                        <Check className="w-5 h-5 text-green-600" />
                      ) : (
                        <XIcon className="w-5 h-5 text-red-600" />
                      )}
                      <span
                        className="font-bold text-sm"
                        style={{ color: results[currentQ]?.correct ? "#059669" : "#DC2626" }}
                      >
                        {results[currentQ]?.correct ? "Correct !" : "Pas tout à fait…"}
                      </span>
                    </div>
                    {q.explanation && (
                      <p className="text-xs text-slate-600 font-body leading-relaxed">{q.explanation}</p>
                    )}
                  </div>
                  <button
                    onClick={nextQuestion}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 text-white font-bold text-sm transition hover:scale-[1.02]"
                  >
                    {currentQ < questions.length - 1 ? "Continuer" : "Voir mon score"}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </div>
          )}

          {/* Done — results */}
          {phase === "done" && (
            <div className="flex flex-col items-center text-center py-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
              >
                <BrainMascot mood={score >= 2 ? "victoire" : "content"} size={120} />
              </motion.div>
              <h3 className="font-heading font-bold text-2xl text-slate-800 mt-3">
                {score}/{questions.length}
              </h3>
              <p className="text-sm text-slate-500 font-body mt-1">
                {score === 3
                  ? "Parfait ! 🎉"
                  : score >= 2
                  ? "Bien joué ! 👍"
                  : score >= 1
                  ? "Continue tes efforts ! 💪"
                  : "Pas de panique, réessaie ! 🧠"}
              </p>
              <div className="rounded-2xl px-4 py-3 mt-4 bg-green-50 border border-green-200">
                <p className="text-sm font-bold text-green-600">🫧 Bulle réveillée ! Force remise à 100%</p>
              </div>
              <button
                onClick={onClose}
                className="w-full mt-5 py-3 rounded-xl bg-violet-500 text-white font-bold text-sm transition hover:scale-[1.02]"
              >
                Terminé
              </button>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex flex-col items-center py-8 gap-3">
              <p className="text-sm text-red-500 text-center">{error}</p>
              <button
                onClick={generateQuiz}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-sm font-bold transition hover:bg-slate-200"
              >
                <RotateCcw className="w-4 h-4" /> Réessayer
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}