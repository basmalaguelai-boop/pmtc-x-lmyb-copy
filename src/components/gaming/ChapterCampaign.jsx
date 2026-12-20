import { useState } from "react";
import { ArrowLeft, Check, Lock, ChevronRight, Coins } from "lucide-react";
import { motion } from "framer-motion";
import { STAGES, campaignChapterKey, isStageDone, stageUnlocked, markStageDone, readChapterProgress } from "@/lib/chapterCampaign";
import CampaignComprehension from "@/components/gaming/CampaignComprehension";
import CampaignExercises from "@/components/gaming/CampaignExercises";
import CampaignChallenge from "@/components/gaming/CampaignChallenge";
import { useBrainState } from "@/hooks/useBrainState";

// Parcours progressif d'UN chapitre : Compréhension → Exercices → Défi.
export default function ChapterCampaign({ subject, level, chapter, language = "", onBack, onExit, initialStage = null }) {
  const key = campaignChapterKey(subject, level, chapter, language);
  const [active, setActive] = useState(initialStage);
  const [, setTick] = useState(0);
  const { addCoins } = useBrainState();
  const progress = readChapterProgress(key);
  const allDone = STAGES.every((s) => isStageDone(key, s.id));

  function closeStage(stageId, score) {
    const failedExercises = stageId === "exercices" && typeof score === "number" && score < 60;
    const alreadyDone = isStageDone(key, stageId);
    if (!failedExercises) markStageDone(key, stageId, score);
    if (stageId === "defi" && !alreadyDone) addCoins(1);
    setTick((t) => t + 1);
    setActive(null);
  }

  if (active === "comprehension") {
    return (
      <CampaignComprehension
        subject={subject} level={level} chapter={chapter} language={language}
        onBack={() => setActive(null)}
        onDone={() => closeStage("comprehension")}
      />
    );
  }
  if (active === "exercices") {
    return (
      <CampaignExercises
        subject={subject} level={level} chapter={chapter} language={language}
        onBack={() => setActive(null)}
        onDone={(score) => closeStage("exercices", score)}
      />
    );
  }
  if (active === "defi") {
    return (
      <CampaignChallenge
        subject={subject} level={level} chapter={chapter} language={language}
        onBack={() => setActive(null)}
        onDone={() => closeStage("defi")}
      />
    );
  }

  return (
    <div className="mx-auto h-full max-w-xl overflow-y-auto px-4 py-4 merci-scroll">
      <div className="mb-4 flex items-center gap-2">
        <button onClick={onBack} className="flex items-center gap-1.5 rounded-xl border-2 border-border bg-card px-3 py-2 text-xs font-bold text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Carte
        </button>
        <button onClick={onExit} className="rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground hover:text-foreground">
          Autre matière
        </button>
      </div>

      <div className="mb-5 rounded-2xl border-2 border-[#DCD6F7] bg-card p-4">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#7C3AED]">Campagne IA du chapitre</p>
        <h2 className="font-heading text-lg font-bold text-foreground">{chapter?.title}</h2>
        <p className="mt-1 text-xs font-body text-muted-foreground">Trois étapes dans l'ordre : comprendre, s'entraîner, se dépasser.</p>
      </div>

      <div className="space-y-3">
        {STAGES.map((stage, i) => {
          const done = isStageDone(key, stage.id);
          const unlocked = stageUnlocked(key, i);
          const score = progress[stage.id]?.score;
          return (
            <motion.button
              key={stage.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => unlocked && setActive(stage.id)}
              disabled={!unlocked}
              className={`flex w-full items-center gap-3 rounded-3xl border-2 p-4 text-left transition ${
                unlocked ? "border-border bg-card hover:border-[#A685E2] hover:shadow-sm" : "border-dashed border-border bg-muted/40 opacity-70"
              }`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl" style={{ background: `${stage.color}33` }}>
                {unlocked ? stage.emoji : <Lock className="h-4 w-4 text-muted-foreground" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-muted-foreground">{i + 1}</span>
                  <span className="font-heading text-sm font-bold text-foreground">{stage.name}</span>
                  {done ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : null}
                </span>
                <span className="block truncate text-xs font-body text-muted-foreground">
                  {done && typeof score === "number" ? `${score} % de réussite` : unlocked ? stage.subtitle : `Termine « ${STAGES[i - 1].name} » d'abord`}
                </span>
              </span>
              {unlocked ? <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" /> : null}
            </motion.button>
          );
        })}
      </div>

      {allDone ? (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border-2 border-[#FDE68A] bg-[#FEFCE8] p-3 text-xs font-bold text-amber-800">
          <Coins className="h-4 w-4" /> Chapitre terminé : tu as gagné 1 point Boutique.
        </div>
      ) : null}
    </div>
  );
}