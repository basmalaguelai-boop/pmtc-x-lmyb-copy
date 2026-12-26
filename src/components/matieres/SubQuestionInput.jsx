// SubQuestionInput — interactive input for problem_set sub-questions.
// Student must submit an answer (or click "Se déclarer bloqué") before the animated correction unlocks.

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Lock, PenLine } from "lucide-react";
import AnimatedCorrectionViewer from "@/components/matieres/AnimatedCorrectionViewer";
import MathText from "@/components/matieres/MathText";

export default function SubQuestionInput({ sub, subject, level, chapter, accentColor, onAnswer }) {
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);

  return (
    <div className="rounded-xl border-2 border-slate-100 p-3 bg-slate-50/50">
      <p className="font-bold text-sm text-slate-700 mb-2">
        <span className="text-blue-500">{sub.id})</span> <MathText>{sub.question}</MathText>
      </p>

      {!showCorrection && (
        <>
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Écris ta réponse ou ton raisonnement ici…"
            disabled={submitted}
            className="w-full min-h-[60px] p-2.5 rounded-lg border border-slate-200 bg-white text-sm font-body text-slate-700 resize-y focus:outline-none focus:border-blue-400 disabled:bg-slate-50"
          />
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <button
              onClick={() => { setSubmitted(true); onAnswer?.(answer); }}
              disabled={!answer.trim() || submitted}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-xs font-bold transition hover:scale-105 disabled:opacity-40"
              style={{ background: accentColor }}
            >
              <Check className="w-3.5 h-3.5" /> Valider ma réponse
            </button>
            <button
              onClick={() => { setShowCorrection(true); onAnswer?.(answer); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition hover:scale-105"
              style={{ background: `${accentColor}10`, color: accentColor, border: `1px solid ${accentColor}30` }}
            >
              <Lock className="w-3.5 h-3.5" /> Se déclarer bloqué / Voir la solution
            </button>
          </div>
          {submitted && !showCorrection && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 flex items-center gap-2 flex-wrap">
              <p className="text-xs text-slate-500 font-body">✓ Réponse enregistrée !</p>
              <button
                onClick={() => setShowCorrection(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition hover:scale-105"
                style={{ background: `${accentColor}10`, color: accentColor, border: `1px solid ${accentColor}30` }}
              >
                <PenLine className="w-3.5 h-3.5" /> Voir la correction animée
              </button>
            </motion.div>
          )}
        </>
      )}

      {showCorrection && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
          {submitted && answer.trim() && (
            <div className="mb-2 p-2.5 rounded-lg bg-blue-50 border border-blue-200">
              <p className="text-[10px] font-bold text-blue-500 mb-0.5">Ta réponse:</p>
              <p className="text-xs text-blue-700 font-body"><MathText>{answer}</MathText></p>
            </div>
          )}
          {sub.answer && (
            <div className="mb-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
              <p className="text-[10px] font-bold text-emerald-500 mb-0.5">Réponse attendue:</p>
              <p className="text-xs text-emerald-700 font-body"><MathText>{sub.answer}</MathText></p>
            </div>
          )}
          <AnimatedCorrectionViewer
            steps={sub.solutionSteps || []}
            subject={subject}
            level={level}
            chapter={chapter}
            explanation={sub.answer ? `Réponse: ${sub.answer}` : ""}
            accentColor={accentColor}
          />
        </motion.div>
      )}
    </div>
  );
}