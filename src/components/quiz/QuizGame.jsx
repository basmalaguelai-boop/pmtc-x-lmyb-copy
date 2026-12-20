import { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight, Check, X, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { useCoins } from "@/lib/CoinsContext";
import QuizMascotFeedback from "@/components/gaming/QuizMascotFeedback";
import MnemonicCard from "@/components/gaming/MnemonicCard";
import { base44 } from "@/api/base44Client";

export default function QuizGame({ quiz, onBack }) {
  const { awardCoins } = useCoins();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [mnemonic, setMnemonic] = useState(null);

  // Generate one visual mnemonic for the quiz topic when the quiz ends.
  useEffect(() => {
    if (!finished) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `Donne UN seul moyen mnémotechnique visuel, court et facile à retenir pour mémoriser : "${quiz.title || "cette notion"}"${quiz.chapter ? ` (chapitre : ${quiz.chapter})` : ""}. Une phrase frappante avec une image mentale mémorable. Réponds en JSON :`,
          response_json_schema: { type: "object", properties: { mnemonic: { type: "string" } } },
        });
        if (!cancelled) setMnemonic(res?.mnemonic || null);
      } catch { /* optional — card stays hidden */ }
    })();
    return () => { cancelled = true; };
  }, [finished]);

  const questions = quiz.questions || [];
  const current = questions[currentIndex];
  const total = questions.length;
  const progress = ((currentIndex + (showResult ? 1 : 0)) / total) * 100;

  function handleAnswer(index) {
    if (showResult) return;
    setSelectedAnswer(index);
    setShowResult(true);
    const isCorrect = index === current.correct_index;
    if (isCorrect) setScore(s => s + 1);
    setAnswers(prev => [...prev, { questionIndex: currentIndex, selected: index, correct: isCorrect }]);
  }

  function handleNext() {
    if (currentIndex + 1 >= total) {
      setFinished(true);
      const finalScore = score;
      const percentage = (finalScore / total) * 100;
      // Award coins based on score
      let coinsEarned = 5;
      if (percentage >= 100) coinsEarned = 40;
      else if (percentage >= 80) coinsEarned = 25;
      else if (percentage >= 50) coinsEarned = 15;
      else coinsEarned = 5;
      awardCoins(coinsEarned, `Quiz ${Math.round(percentage)}%`);

      if (percentage >= 70) {
        confetti({
          particleCount: 150,
          spread: 100,
          origin: { y: 0.6 },
          colors: ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b'],
        });
      }
    } else {
      setCurrentIndex(i => i + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    }
  }

  function handleRestart() {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setFinished(false);
    setAnswers([]);
  }

  if (finished) {
    const percentage = Math.round((score / total) * 100);
    const isGood = percentage >= 70;

    return (
      <div className="p-6 lg:p-10 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl bg-card border-2 border-[#DCD6F7] p-8 text-center shadow-lg"
        >
          <QuizMascotFeedback score={score} total={total} subject={quiz.subject} />
          <h2 className="font-heading text-2xl font-bold mb-2 mt-4" style={{ color: "#2A1F45" }}>
            {isGood ? "Bravo ! 🎉" : "Bon effort ! 💪"}
          </h2>
          <p className="text-muted-foreground mb-6" style={{ color: "#2A1F45" }}>
            Tu as obtenu <span className="font-bold" style={{ color: "#2A1F45" }}>{score}/{total}</span> ({percentage}%)
          </p>
          <div className="w-full max-w-xs mx-auto mb-6">
            <Progress value={percentage} className="h-3" />
          </div>
          <div className="max-w-md mx-auto mb-8 text-left">
            <MnemonicCard mnemonic={mnemonic} />
          </div>

          {/* Review answers */}
          <div className="text-left space-y-3 mb-8">
            {questions.map((q, i) => {
              const answer = answers[i];
              return (
                <div key={i} className={cn(
                  "p-3 rounded-xl border text-sm",
                  answer?.correct ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"
                )}>
                  <div className="flex items-start gap-2">
                    {answer?.correct ? <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" /> : <X className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />}
                    <div>
                      <p className="font-medium">{q.question}</p>
                      {!answer?.correct && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Réponse : {q.options[q.correct_index]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={onBack} className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Retour
            </Button>
            <Button onClick={handleRestart} className="gap-2">
              <RotateCcw className="w-4 h-4" /> Recommencer
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Retour
        </Button>
        <span className="text-sm font-medium text-muted-foreground">
          Question {currentIndex + 1}/{total}
        </span>
      </div>

      <Progress value={progress} className="h-2 mb-8" />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3 }}
          className="rounded-3xl bg-card border-2 border-[#DCD6F7] p-6 lg:p-8 shadow-sm"
        >
          <h2 className="font-heading text-xl font-bold mb-6">{current.question}</h2>

          <div className="space-y-3">
            {current.options?.map((option, i) => {
              const isSelected = selectedAnswer === i;
              const isCorrect = i === current.correct_index;
              let style = "border-border hover:border-primary/40 hover:bg-primary/5";
              if (showResult) {
                if (isCorrect) style = "border-emerald-400 bg-emerald-50 text-emerald-900";
                else if (isSelected && !isCorrect) style = "border-red-400 bg-red-50 text-red-900";
                else style = "border-border opacity-50";
              } else if (isSelected) {
                style = "border-primary bg-primary/5";
              }

              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={showResult}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-3",
                    style
                  )}
                >
                  <span className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0",
                    showResult && isCorrect ? "bg-emerald-500 text-white" :
                    showResult && isSelected ? "bg-red-500 text-white" :
                    "bg-muted text-muted-foreground"
                  )}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="font-medium text-sm">{option}</span>
                  {showResult && isCorrect && <Check className="w-5 h-5 text-emerald-600 ml-auto" />}
                  {showResult && isSelected && !isCorrect && <X className="w-5 h-5 text-red-600 ml-auto" />}
                </button>
              );
            })}
          </div>

          {showResult && current.explanation && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 rounded-xl bg-blue-50 border border-blue-200 text-sm text-blue-900"
            >
              💡 {current.explanation}
            </motion.div>
          )}

          {showResult && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 flex justify-end">
              <Button onClick={handleNext} className="gap-2">
                {currentIndex + 1 >= total ? "Voir les résultats" : "Question suivante"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}