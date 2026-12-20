import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, RefreshCw, ChevronRight, Trophy, Lightbulb } from "lucide-react";
import { NATURES, FONCTIONS, NATURES_QUIZ, FONCTIONS_QUIZ } from "@/lib/frenchLangueData";

function CategoryCard({ cat, onClick, color }) {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
      transition={{ y: { repeat: Infinity, duration: 3, ease: "easeInOut", delay: Math.random() * 0.5 } }}
      whileHover={{ scale: 1.06, y: -10, transition: { type: "spring", stiffness: 400, damping: 12 } }}
      whileTap={{ scale: 0.96 }}
      onClick={() => onClick(cat)}
      className="rounded-2xl p-4 shadow-md text-left border-2 transition"
      style={{ background: `${color}10`, borderColor: `${color}33` }}
    >
      <span className="text-2xl block mb-1">{cat.emoji}</span>
      <h4 className="font-heading font-bold text-sm" style={{ color }}>{cat.name}</h4>
      <p className="text-[10px] text-slate-400 font-body mt-1 line-clamp-2">{cat.definition}</p>
    </motion.button>
  );
}

function DetailPopup({ cat, onClose, color }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40" onClick={onClose}>
      <motion.div initial={{ scale: 0.7, y: 30, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.7, y: 30, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="relative bg-white rounded-3xl shadow-2xl p-5 max-w-md w-full border-4" style={{ borderColor: color }} onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 transition"><X className="w-4 h-4" /></button>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-3xl">{cat.emoji}</span>
          <h4 className="font-heading font-bold text-lg" style={{ color }}>{cat.name}</h4>
        </div>
        <p className="text-sm text-slate-600 font-body leading-relaxed mb-3">{cat.definition}</p>
        <div className="rounded-xl p-3" style={{ background: `${color}08`, border: `1px solid ${color}22` }}>
          <p className="text-xs font-bold mb-1" style={{ color }}>Exemples :</p>
          <p className="text-xs text-slate-600 font-body">{cat.examples.join(" · ")}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

function QuizMode({ questions, color, onExit }) {
  const [qIdx, setQIdx] = useState(0);
  const [selectedAns, setSelectedAns] = useState(null);
  const [graded, setGraded] = useState(false);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);

  const ex = questions[qIdx];

  function handleSelect(i) { if (graded) return; setSelectedAns(i); setGraded(true); if (i === ex.correct) setScore((s) => s + 1); }
  function next() { if (qIdx + 1 >= questions.length) { setShowScore(true); return; } setQIdx((i) => i + 1); setSelectedAns(null); setGraded(false); }
  function restart() { setQIdx(0); setSelectedAns(null); setGraded(false); setScore(0); setShowScore(false); }

  if (showScore) {
    return (
      <div className="rounded-2xl p-5 bg-white border-2 border-slate-200 text-center">
        <motion.div animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 0.6 }} className="text-5xl mb-2">
          {score >= questions.length * 0.7 ? "🏆" : "💪"}
        </motion.div>
        <h3 className="font-heading font-bold text-xl text-slate-800">{score} / {questions.length}</h3>
        <p className="text-xs text-slate-500 font-body mt-1 mb-4">{score >= questions.length * 0.7 ? "Excellent ! Tu maîtrises ces notions" : "Continue de t'entraîner !"}</p>
        <div className="flex gap-2 justify-center">
          <button onClick={restart} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg text-white transition" style={{ background: color }}>
            <RefreshCw className="w-3.5 h-3.5" /> Recommencer
          </button>
          <button onClick={onExit} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition">
            ← Retour
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl p-4 bg-white border-2 border-slate-200">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold text-slate-400">🎯 Quiz progressif</p>
        <span className="text-xs font-bold" style={{ color }}>{qIdx + 1} / {questions.length}</span>
      </div>
      <div className="w-full h-1.5 bg-slate-100 rounded-full mb-3 overflow-hidden">
        <motion.div className="h-full rounded-full" style={{ background: color }} animate={{ width: `${((qIdx + (graded ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>
      <p className="text-sm font-heading font-bold text-slate-800 mb-3">{ex.question}</p>
      <div className="space-y-2">
        {ex.options.map((opt, i) => {
          let style = "bg-white border-2 border-slate-200 text-slate-700 hover:border-slate-300";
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
            <div className={`rounded-xl p-3 text-xs font-body flex items-start gap-2 ${selectedAns === ex.correct ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
              <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
              <div>{ex.explanation}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex items-center justify-between mt-4">
        <span className="text-xs text-slate-400 font-body">Score : {score}</span>
        {graded ? (
          <button onClick={next} className="flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-bold text-white transition" style={{ background: color }}>
            {qIdx + 1 >= questions.length ? "Voir mon score 🏆" : "Suivant"} <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span className="text-xs text-slate-300 font-body">Réponds pour continuer →</span>
        )}
      </div>
    </div>
  );
}

export default function SyntaxeExplorer() {
  const [tab, setTab] = useState("natures");
  const [activeCat, setActiveCat] = useState(null);
  const [quizMode, setQuizMode] = useState(false);

  const list = tab === "natures" ? NATURES : FONCTIONS;
  const quiz = tab === "natures" ? NATURES_QUIZ : FONCTIONS_QUIZ;
  const color = tab === "natures" ? "#14B8A6" : "#F59E0B";

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-2">
        <button onClick={() => { setTab("natures"); setActiveCat(null); setQuizMode(false); }}
          className={`flex-1 py-3 rounded-2xl text-sm font-heading font-bold transition ${tab === "natures" ? "bg-teal-500 text-white shadow-lg" : "bg-white border-2 border-teal-200 text-teal-600 hover:bg-teal-50"}`}>
          🏷️ Natures
        </button>
        <button onClick={() => { setTab("fonctions"); setActiveCat(null); setQuizMode(false); }}
          className={`flex-1 py-3 rounded-2xl text-sm font-heading font-bold transition ${tab === "fonctions" ? "bg-amber-500 text-white shadow-lg" : "bg-white border-2 border-amber-200 text-amber-600 hover:bg-amber-50"}`}>
          🎯 Fonctions
        </button>
      </div>

      <AnimatePresence mode="wait">
        {quizMode ? (
          <motion.div key="quiz" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <button onClick={() => setQuizMode(false)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold mb-3 transition hover:scale-105" style={{ background: `${color}15`, color }}>
              ← Retour aux fiches
            </button>
            <QuizMode questions={quiz} color={color} onExit={() => setQuizMode(false)} />
          </motion.div>
        ) : (
          <motion.div key="browse" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <p className="text-xs text-slate-500 font-body mb-3">
              {tab === "natures" ? "Les natures = classes grammaticales des mots (ce qu'ils SONT)." : "Les fonctions = rôles des mots dans la phrase (ce qu'ils FONT)."}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-4">
              {list.map((cat) => <CategoryCard key={cat.id} cat={cat} onClick={setActiveCat} color={color} />)}
            </div>
            <button onClick={() => setQuizMode(true)} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg text-white transition hover:scale-[1.01]" style={{ background: color }}>
              <Trophy className="w-4 h-4" /> S'entraîner — {quiz.length} questions
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeCat && <DetailPopup cat={activeCat} onClose={() => setActiveCat(null)} color={color} />}
      </AnimatePresence>
    </div>
  );
}