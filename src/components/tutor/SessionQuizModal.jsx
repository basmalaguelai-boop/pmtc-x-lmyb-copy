// SessionQuizModal — end-of-session knowledge check.
// Generates 3 MCQ questions from the conversation to validate understanding.

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2, Check, Trophy, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import MathText from "@/components/matieres/MathText";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export default function SessionQuizModal({ open, onClose, messages }) {
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [validated, setValidated] = useState(false);

  useEffect(() => {
    if (open && messages?.length >= 2 && !questions) {
      generateQuiz();
    }
    if (!open) {
      setQuestions(null);
      setAnswers({});
      setValidated(false);
    }
  }, [open]);

  async function generateQuiz() {
    setLoading(true);
    try {
      const conversationText = messages
        .filter(m => m.role === "assistant" || m.role === "user")
        .map(m => `${m.role === "user" ? "Élève" : "Georgie"}: ${m.content}`)
        .join("\n\n")
        .slice(0, 4000);

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Voici une conversation de tutorat. Crée 3 questions de vérification de compréhension basées sur les notions abordées.

Conversation:
${conversationText}

Règles:
- 3 questions à choix multiples (4 options chacune)
- Questions qui testent la COMPRÉHENSION, pas la mémorisation
- Une seule réponse correcte par question
- Adapte la difficulté au niveau de la conversation
- Utilise du LaTeX pour les formules si nécessaire ($...$)

Réponds en JSON:`,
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
      });
      setQuestions(result?.questions || []);
    } catch {
      setQuestions([]);
    }
    setLoading(false);
  }

  const score = questions ? questions.filter((q, i) => validated && answers[i] === q.correct_index).length : 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-violet-800">🎯 Vérifie ce que tu as retenu</DialogTitle>
        </DialogHeader>
        <div className="mt-2">
          {loading ? (
            <div className="flex flex-col items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-violet-500 mb-3" />
              <p className="text-sm text-slate-500 font-body">Création de ton quiz…</p>
            </div>
          ) : !questions || questions.length === 0 ? (
            <p className="text-center text-sm text-slate-400 py-8">Impossible de générer le quiz.</p>
          ) : (
            <div className="space-y-4">
              {questions.map((q, qIdx) => (
                <div key={qIdx} className="rounded-2xl border-2 border-slate-200 p-4">
                  <p className="font-bold text-sm text-slate-800 mb-3">
                    <span className="text-violet-500">{qIdx + 1}.</span> <MathText>{q.question}</MathText>
                  </p>
                  <div className="space-y-2">
                    {q.options?.map((opt, optIdx) => {
                      const selected = answers[qIdx] === optIdx;
                      const isCorrect = validated && optIdx === q.correct_index;
                      const isWrong = validated && selected && optIdx !== q.correct_index;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => !validated && setAnswers(prev => ({ ...prev, [qIdx]: optIdx }))}
                          disabled={validated}
                          className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-left text-sm font-body transition border-2 ${
                            isCorrect ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                            : isWrong ? "bg-red-50 border-red-300 text-red-700"
                            : selected ? "bg-violet-50 border-violet-300 text-violet-700"
                            : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                            isCorrect ? "bg-emerald-500 text-white"
                            : isWrong ? "bg-red-500 text-white"
                            : selected ? "bg-violet-500 text-white"
                            : "bg-slate-200 text-slate-500"
                          }`}>
                            {isCorrect ? <Check className="w-3 h-3" /> : isWrong ? "✕" : String.fromCharCode(65 + optIdx)}
                          </span>
                          <MathText>{opt}</MathText>
                        </button>
                      );
                    })}
                  </div>
                  {validated && (
                    <p className="mt-2 text-xs text-slate-500 font-body italic">
                      💡 <MathText>{q.explanation}</MathText>
                    </p>
                  )}
                </div>
              ))}
              {!validated ? (
                <button
                  onClick={() => setValidated(true)}
                  disabled={Object.keys(answers).length < questions.length}
                  className="w-full py-3 rounded-xl bg-violet-500 text-white text-sm font-bold hover:bg-violet-600 transition disabled:opacity-50"
                >
                  Valider mes réponses
                </button>
              ) : (
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="space-y-3">
                  <div className={`flex items-center justify-center gap-3 py-4 rounded-xl border-2 ${
                    score === questions.length ? "bg-emerald-50 border-emerald-200"
                    : score >= questions.length / 2 ? "bg-amber-50 border-amber-200"
                    : "bg-red-50 border-red-200"
                  }`}>
                    <Trophy className={`w-6 h-6 ${score === questions.length ? "text-emerald-500" : score >= questions.length / 2 ? "text-amber-500" : "text-red-500"}`} />
                    <span className="font-bold text-sm text-slate-700">
                      Score : {score}/{questions.length}
                      {score === questions.length ? " — Parfait ! 🎉" : score >= questions.length / 2 ? " — Bien ! 👍" : " — À revoir 📚"}
                    </span>
                  </div>
                  <button
                    onClick={() => { setAnswers({}); setValidated(false); generateQuiz(); }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-sm font-bold hover:bg-slate-200 transition"
                  >
                    <RefreshCw className="w-4 h-4" /> Nouveau quiz
                  </button>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}