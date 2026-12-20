import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles, Coins, Trophy } from "lucide-react";
import { completeLevel } from "@/lib/campaignData";

function luminance(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const f = c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrastText(hex) { return luminance(hex) > 0.5 ? "#2A1F45" : "#ffffff"; }
function onLight(hex) { return contrastText(hex) === "#ffffff" ? hex : "#2A1F45"; }
import { useBrainState } from "@/hooks/useBrainState";
import StepByStepQuiz from "@/components/gaming/StepByStepQuiz";
import QuizMascotFeedback from "@/components/gaming/QuizMascotFeedback";
import { ConfettiBurst, EncouragementToast } from "@/components/gaming/MicroAnimations";

export default function CampaignLevel({ level, subject, onBack, onExit, gradeLevel }) {
  const [mode, setMode] = useState("ai");
  const [completed, setCompleted] = useState(false);
  const { addCoins } = useBrainState();

  function handleComplete() {
    if (completed) return;
    completeLevel(subject, level.id);
    addCoins(1);
    setCompleted(true);
  }

  if (completed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 relative">
        <EncouragementToast type="success" trigger={completed ? Date.now() : 0} />
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center max-w-sm relative">
          <ConfettiBurst trigger={completed ? Date.now() : 0} count={28} />
          <QuizMascotFeedback score={1} total={1} />
          <h2 className="font-heading font-bold text-2xl mb-2" style={{ color: onLight(level.color) }}>Niveau validé !</h2>
          <p className="text-sm text-muted-foreground font-body mb-4">{level.name} — Tu gagnes 10 points (1 point Boutique) !</p>
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="flex items-center gap-1.5 px-4 py-2 rounded-2xl font-bold text-sm" style={{ background: "#FEF3C7", color: "#92400E" }}>
              <Coins className="w-4 h-4" /> +1 Coin
            </div>
          </div>
          <div className="flex gap-3 justify-center">
            <button onClick={onBack} className="px-5 py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-105" style={{ background: level.color }}>
              Carte des niveaux
            </button>
            <button onClick={onExit} className="px-5 py-3 rounded-2xl font-bold text-sm bg-muted text-foreground transition hover:scale-105">
              Autre matière
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (mode === "ai") {
    return (
      <StepByStepQuiz
        level={level}
        subject={subject}
        mode="ai"
        gradeLevel={gradeLevel}
        onComplete={handleComplete}
        onBack={() => setMode(null)}
      />
    );
  }

  return (
    <div className="min-h-screen p-6 lg:p-10">
      <div className="max-w-xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-5 bg-card border-2 border-border hover:border-primary/40 text-foreground transition hover:scale-105">
          <ArrowLeft className="w-4 h-4" /> Carte des niveaux
        </button>

        <div className="text-center mb-8">
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="text-5xl mb-3">{level.emoji}</motion.div>
          <h2 className="font-heading font-bold text-2xl mb-1" style={{ color: onLight(level.color) }}>{level.name}</h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ background: level.color + "20", color: level.color }}>
              Difficulté : {level.difficulty}
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-1.5 mt-3">
            {level.topics.map(t => (
              <span key={t} className="px-2.5 py-1 rounded-lg text-[11px] font-body bg-card border border-border text-muted-foreground">{t}</span>
            ))}
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.04, y: -4 }} whileTap={{ scale: 0.98 }}
          onClick={() => setMode("ai")}
          className="w-full rounded-3xl p-6 shadow-lg text-left"
          style={{ background: `linear-gradient(135deg, ${level.color}, ${level.color}dd)`, color: contrastText(level.color) }}
        >
          <Sparkles className="w-8 h-8 mb-3" />
          <h3 className="font-heading font-bold text-base mb-1">Commencer la campagne IA</h3>
          <p className="text-xs opacity-90 font-body">Une série longue de questions générées pour ce chapitre. L'IA évalue ton raisonnement étape par étape. Si tu bloques, affiche le raisonnement intermédiaire.</p>
        </motion.button>

        <div className="mt-6 rounded-2xl p-4 text-center" style={{ background: "#FEF9C3", border: "2px solid #FDE68A" }}>
          <p className="text-xs font-body text-amber-800 flex items-center justify-center gap-1.5">
            <Trophy className="w-3.5 h-3.5" /> Niveau réussi (≥ 60%) = +10 points (1 point Boutique)
          </p>
        </div>
      </div>
    </div>
  );
}