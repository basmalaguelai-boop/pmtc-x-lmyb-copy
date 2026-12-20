import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Clock, Trophy, RefreshCw, Check, X, BookOpen } from "lucide-react";
import { useCoins } from "@/lib/CoinsContext";
import { buildVocabQuestions } from "@/lib/vocabBanks";

export default function VocabDuelGame({ onBack, chapter, language = null, level = "" }) {
  const { awardCoins } = useCoins();
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef(null);

  function startGame() {
    // Mots de la langue étudiée et du niveau de l'élève, tirés au sort à chaque
    // partie : plus de liste française figée pour toutes les langues.
    setQuestions(buildVocabQuestions({ language, chapter, level, count: 10 }));
    setCurrentIdx(0); setScore(0); setSelected(null); setFinished(false); setTimeLeft(20);
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { startGame(); }, [chapter?.id, language, level]);

  useEffect(() => {
    if (finished || !questions.length) return;
    if (timeLeft <= 0) { handleAnswer(-1); return; }
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [timeLeft, finished, questions.length]);

  function handleAnswer(idx) {
    if (selected !== null) return;
    setSelected(idx);
    const q = questions[currentIdx];
    if (idx >= 0 && q.options[idx] === q.correct) setScore(s => s + 1);
    setTimeout(() => {
      if (currentIdx + 1 >= questions.length) {
        setFinished(true);
      } else {
        setCurrentIdx(i => i + 1);
        setSelected(null);
        setTimeLeft(20);
      }
    }, 1200);
  }

  useEffect(() => {
    if (finished) {
      const coins = score >= 8 ? 40 : score >= 6 ? 25 : score >= 4 ? 15 : 5;
      awardCoins(coins, `Duel Vocabulaire: ${score}/10`);
    }
  }, [finished]);

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="p-6 max-w-md mx-auto text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-3xl bg-card border-2 border-border p-8 shadow-xl">
          <Trophy className="w-14 h-14 mx-auto mb-3 text-pink-500" />
          <h2 className="font-heading text-2xl font-bold text-foreground">{percentage >= 70 ? "Champion ! 🏆" : "Bien joué ! 💪"}</h2>
          <p className="text-3xl font-bold text-primary mt-2">{score}/{questions.length}</p>
          <p className="text-xs text-muted-foreground font-body">bonnes réponses</p>
          <div className="flex gap-2 mt-6">
            <button onClick={onBack} className="flex-1 px-4 py-2.5 rounded-xl bg-muted text-foreground text-sm font-bold hover:bg-muted/70 transition"><ArrowLeft className="w-4 h-4 inline mr-1" /> Retour</button>
            <button onClick={startGame} className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:scale-105 transition"><RefreshCw className="w-4 h-4 inline mr-1" /> Rejouer</button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!questions.length) return null;
  const q = questions[currentIdx];

  return (
    <div className="p-4 sm:p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="text-xs px-3 py-1.5 rounded-xl bg-muted text-foreground font-bold hover:bg-muted/70 transition"><ArrowLeft className="w-3.5 h-3.5 inline mr-1" /> Retour</button>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold ${timeLeft <= 5 ? "bg-red-100 text-red-600" : "bg-pink-100 text-pink-700"}`}>
            <Clock className="w-3.5 h-3.5" /> {timeLeft}s
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-700 text-xs font-bold">{currentIdx + 1}/{questions.length}</div>
        </div>
      </div>

      {/* Word card */}
      <motion.div key={currentIdx} initial={{ scale: 0.8, opacity: 0, rotateY: 90 }} animate={{ scale: 1, opacity: 1, rotateY: 0 }} className="rounded-3xl bg-gradient-to-br from-pink-500 to-rose-600 p-8 text-center shadow-xl mb-4">
        <BookOpen className="w-8 h-8 mx-auto mb-2 text-white/70" />
        <p className="text-3xl font-heading font-bold text-white">{q.word}</p>
        <p className="text-white/60 text-xs font-body mt-2">
          {language ? "Quelle est la bonne traduction ?" : "Quelle est la bonne définition ?"}
        </p>
      </motion.div>

      {/* Options */}
      <div className="space-y-2.5">
        {q.options.map((opt, i) => {
          const isCorrect = selected !== null && opt === q.correct;
          const isWrong = selected === i && opt !== q.correct;
          return (
            <motion.button key={i} whileTap={{ scale: 0.98 }} onClick={() => handleAnswer(i)} disabled={selected !== null}
              className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-body border-2 transition ${isCorrect ? "bg-emerald-50 border-emerald-400 text-emerald-700" : isWrong ? "bg-red-50 border-red-400 text-red-700" : "bg-card border-border hover:border-primary/40 text-foreground"}`}>
              <span className="font-bold mr-2">{String.fromCharCode(65 + i)}.</span> {opt}
              {isCorrect && <Check className="w-4 h-4 inline ml-2" />}
              {isWrong && <X className="w-4 h-4 inline ml-2" />}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}