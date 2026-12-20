import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, ChevronRight, ChevronLeft, BookOpen, RefreshCw } from "lucide-react";
import { GRAMMAIRE_NOTIONS } from "@/lib/frenchLangueData";

export default function GrammaireExplorer() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [selectedAns, setSelectedAns] = useState(null);
  const [graded, setGraded] = useState(false);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);

  const notion = GRAMMAIRE_NOTIONS[selectedIdx];
  const exercises = notion.exercises;
  const ex = exercises[qIdx];

  function handleSelect(i) {
    if (graded) return;
    setSelectedAns(i);
    setGraded(true);
    if (i === ex.correct) setScore((s) => s + 1);
  }

  function next() {
    if (qIdx + 1 >= exercises.length) { setShowScore(true); return; }
    setQIdx((i) => i + 1); setSelectedAns(null); setGraded(false);
  }

  function restart() {
    setQIdx(0); setSelectedAns(null); setGraded(false); setScore(0); setShowScore(false);
  }

  function selectNotion(i) {
    setSelectedIdx(i); setQIdx(0); setSelectedAns(null); setGraded(false); setScore(0); setShowScore(false);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-4">
      {/* Notion list */}
      <div className="lg:max-h-[520px] lg:overflow-y-auto space-y-1 lg:pr-2">
        <p className="text-xs font-bold text-slate-400 mb-2 px-2">Notions ({GRAMMAIRE_NOTIONS.length})</p>
        {GRAMMAIRE_NOTIONS.map((n, i) => (
          <button key={n.id} onClick={() => selectNotion(i)}
            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-body transition ${i === selectedIdx ? "bg-teal-500 text-white font-bold shadow-md" : "bg-white border border-slate-200 text-slate-600 hover:bg-teal-50"}`}>
            {n.id}. {n.title}
          </button>
        ))}
      </div>

      {/* Detail */}
      <div>
        <AnimatePresence mode="wait">
          <motion.div key={notion.id + (showScore ? "-score" : qIdx)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
            {/* Explanation */}
            <div className="rounded-2xl p-4 bg-gradient-to-br from-teal-50 to-cyan-50 border-2 border-teal-100">
              <h3 className="font-heading font-bold text-sm text-teal-700 mb-2 flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Notion {notion.id} : {notion.title}
              </h3>
              <p className="text-xs text-slate-600 font-body leading-relaxed">{notion.explanation}</p>
              <div className="mt-2 px-3 py-2 bg-white rounded-xl border border-teal-100">
                <p className="text-xs text-slate-500 font-body"><strong>Exemple :</strong> {notion.example}</p>
              </div>
            </div>

            {/* Score screen */}
            {showScore ? (
              <div className="rounded-2xl p-5 bg-white border-2 border-slate-200 text-center">
                <motion.div animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 0.6 }} className="text-5xl mb-2">
                  {score >= exercises.length * 0.7 ? "🏆" : "💪"}
                </motion.div>
                <h3 className="font-heading font-bold text-xl text-slate-800">{score} / {exercises.length}</h3>
                <p className="text-xs text-slate-500 font-body mt-1 mb-4">{score >= exercises.length * 0.7 ? "Excellent ! Tu maîtrises cette notion" : "Continue de t'entraîner !"}</p>
                <div className="flex gap-2 justify-center">
                  <button onClick={restart} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-lg transition">
                    <RefreshCw className="w-3.5 h-3.5" /> Recommencer
                  </button>
                  {selectedIdx < GRAMMAIRE_NOTIONS.length - 1 && (
                    <button onClick={() => selectNotion(selectedIdx + 1)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold shadow-lg transition">
                      Notion suivante <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* Exercise */}
                <div className="rounded-2xl p-4 bg-white border-2 border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-bold text-slate-400">🎯 Exercice</p>
                    <span className="text-xs font-bold text-teal-600">{qIdx + 1} / {exercises.length}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full mb-3 overflow-hidden">
                    <motion.div className="h-full bg-teal-400 rounded-full" animate={{ width: `${((qIdx + (graded ? 1 : 0)) / exercises.length) * 100}%` }} />
                  </div>
                  <p className="text-sm font-heading font-bold text-slate-800 mb-3">{ex.question}</p>
                  <div className="space-y-2">
                    {ex.options.map((opt, i) => {
                      let style = "bg-white border-2 border-slate-200 text-slate-700 hover:border-teal-300";
                      if (graded) {
                        if (i === ex.correct) style = "bg-green-50 border-2 border-green-400 text-green-700";
                        else if (i === selectedAns) style = "bg-red-50 border-2 border-red-400 text-red-700";
                        else style = "bg-white border-2 border-slate-200 text-slate-400 opacity-50";
                      }
                      return (
                        <motion.button key={i} whileHover={!graded ? { scale: 1.02 } : {}} whileTap={!graded ? { scale: 0.98 } : {}} onClick={() => handleSelect(i)} disabled={graded}
                          className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-body transition ${style}`}>
                          {graded && i === ex.correct && <Check className="w-4 h-4 text-green-500 shrink-0" />}
                          {graded && i === selectedAns && i !== ex.correct && <X className="w-4 h-4 text-red-500 shrink-0" />}
                          {!graded && <span className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0" />}
                          {opt}
                        </motion.button>
                      );
                    })}
                  </div>
                  <AnimatePresence>
                    {graded && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-3 overflow-hidden">
                        <div className={`rounded-xl p-3 text-xs font-body ${selectedAns === ex.correct ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                          {selectedAns === ex.correct ? "✅ Bravo ! " : "💡 "}{ex.explanation}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between">
                  <button onClick={() => selectNotion(Math.max(0, selectedIdx - 1))} disabled={selectedIdx === 0} className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-30 transition">
                    <ChevronLeft className="w-3.5 h-3.5" /> Notion
                  </button>
                  <span className="text-xs text-slate-400 font-body">Score : {score}</span>
                  {graded ? (
                    <button onClick={next} className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-600 text-white transition">
                      {qIdx + 1 >= exercises.length ? "Voir mon score 🏆" : "Suivant"} <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-xs text-slate-300 font-body">Réponds pour continuer →</span>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}