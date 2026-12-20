import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check, X, ChevronRight, RefreshCw, ArrowLeft, Trophy } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function MethodoQuiz({ methodTitle, steps, color, onBack }) {
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [graded, setGraded] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    generateQuiz();
  }, []);

  async function generateQuiz() {
    setLoading(true);
    try {
      const stepsText = steps.map((s, i) => `Étape ${i + 1}: ${s.title} — ${s.description}`).join("\n");
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un professeur. Génère un quiz d'entraînement de 10 questions progressives (de facile à difficile) sur la méthode "${methodTitle}" en français. Voici les étapes de la méthode :\n${stepsText}\n\nGénère 10 questions avec 4 options chacune, une bonne réponse et une explication pédagogique. Réponds en JSON.`,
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
      setQuestions(result.questions || []);
    } catch {
      setQuestions([]);
    }
    setLoading(false);
  }

  function handleAnswer(i) {
    if (graded) return;
    setSelected(i);
    setGraded(true);
    if (i === questions[idx].correct_index) setScore((s) => s + 1);
  }

  function next() {
    if (idx + 1 >= questions.length) { setFinished(true); return; }
    setIdx((i) => i + 1); setSelected(null); setGraded(false);
  }

  function restart() {
    setIdx(0); setSelected(null); setGraded(false); setScore(0); setFinished(false);
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" style={{ color }} />
        <p className="text-sm font-heading font-bold text-slate-700">Génération de ton quiz…</p>
        <p className="text-xs text-slate-400 font-body mt-1">L'IA crée 10 questions sur « {methodTitle} »</p>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-slate-500 font-body">Impossible de générer le quiz. Réessaie.</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 rounded-xl text-xs font-bold" style={{ background: `${color}15`, color }}>← Retour</button>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="text-center py-6">
        <motion.div animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 0.6 }} className="text-5xl mb-2">
          {pct >= 70 ? "🏆" : "💪"}
        </motion.div>
        <h3 className="font-heading font-bold text-xl text-slate-800">{score} / {questions.length}</h3>
        <p className="text-xs text-slate-500 font-body mt-1 mb-4">{pct >= 70 ? "Excellent ! Tu maîtrises cette méthode" : "Continue de t'entraîner !"}</p>
        <div className="flex gap-2 justify-center">
          <button onClick={restart} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg text-white transition" style={{ background: color }}>
            <RefreshCw className="w-3.5 h-3.5" /> Recommencer
          </button>
          <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 transition hover:bg-slate-200">
            <ArrowLeft className="w-3.5 h-3.5" /> Retour à la fiche
          </button>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition" style={{ background: `${color}15`, color }}>
          <ArrowLeft className="w-3 h-3" /> Fiche
        </button>
        <span className="text-xs font-bold" style={{ color }}>{idx + 1} / {questions.length}</span>
      </div>
      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div className="h-full rounded-full" style={{ background: color }} animate={{ width: `${((idx + (graded ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>
      <div className="rounded-2xl p-4 bg-white border-2 border-slate-200">
        <p className="text-sm font-heading font-bold text-slate-800 mb-3">{q.question}</p>
        <div className="space-y-2">
          {q.options.map((opt, i) => {
            let styleCls = "bg-white border-2 border-slate-200 text-slate-700";
            if (graded) {
              if (i === q.correct_index) styleCls = "bg-green-50 border-2 border-green-400 text-green-700";
              else if (i === selected) styleCls = "bg-red-50 border-2 border-red-400 text-red-700";
              else styleCls = "bg-white border-2 border-slate-200 text-slate-400 opacity-50";
            }
            return (
              <motion.button key={i} whileHover={!graded ? { scale: 1.02 } : {}} whileTap={!graded ? { scale: 0.98 } : {}} onClick={() => handleAnswer(i)} disabled={graded} className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-body transition ${styleCls}`}>
                {graded && i === q.correct_index && <Check className="w-4 h-4 text-green-500 shrink-0" />}
                {graded && i === selected && i !== q.correct_index && <X className="w-4 h-4 text-red-500 shrink-0" />}
                {!graded && <span className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0" />}
                {opt}
              </motion.button>
            );
          })}
        </div>
        <AnimatePresence>
          {graded && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-3 overflow-hidden">
              <div className={`rounded-xl p-3 text-xs font-body ${selected === q.correct_index ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                {selected === q.correct_index ? "✅ Bravo ! " : "💡 "}{q.explanation}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {graded && (
        <div className="flex justify-end">
          <button onClick={next} className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold text-white transition" style={{ background: color }}>
            {idx + 1 >= questions.length ? "Voir mon score 🏆" : "Suivant"} <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}