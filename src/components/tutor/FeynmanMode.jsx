// FeynmanMode — "Enseigne à ta Mascotte" — the student explains a notion
// to the brain companion to prove mastery and recharge memory bubbles.
// Voice (Web Speech API) + text input, LLM evaluation on 3 criteria, mascot reacts.

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { X, Mic, MicOff, Send, RotateCcw, Loader2, Coins, Sparkles, Trophy, ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useMemoryBubbles } from "@/hooks/useMemoryBubbles";
import { useCoins } from "@/lib/CoinsContext";
import { useCelebration } from "@/lib/CelebrationContext";
import BrainMascot from "@/components/brain/BrainMascot";

const EVAL_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "number" },
    completude: { type: "number" },
    justesse: { type: "number" },
    clarte: { type: "number" },
    feedback: { type: "string" },
    missing_elements: { type: "array", items: { type: "string" } },
    mascot_mood: { type: "string", enum: ["victoire", "content", "reflechit", "inquiet"] },
  },
};

function getScoreColor(score) {
  if (score > 80) return "#10B981";
  if (score >= 50) return "#F59E0B";
  return "#EF4444";
}

function ScoreBar({ label, value }) {
  const color = getScoreColor(value);
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-bold text-slate-600">{label}</span>
        <span className="text-xs font-bold tabular-nums" style={{ color }}>{value}/100</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

export default function FeynmanMode({ onClose }) {
  const { bubbles, reviewBubble } = useMemoryBubbles();
  const { awardCoins } = useCoins();
  const { celebrate } = useCelebration();

  const fragileBubbles = bubbles.filter((b) => b.state === "fragile" || b.state === "critical");
  const [currentBubble, setCurrentBubble] = useState(null);
  const [phase, setPhase] = useState("intro"); // intro | answering | evaluating | result
  const [studentAnswer, setStudentAnswer] = useState("");
  const [evaluation, setEvaluation] = useState(null);
  const [firstAttempt, setFirstAttempt] = useState(true);
  const [coinsAwarded, setCoinsAwarded] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  // Pick the weakest fragile/critical bubble on mount
  useEffect(() => {
    if (fragileBubbles.length > 0 && !currentBubble) {
      const weakest = [...fragileBubbles].sort((a, b) => a.liveStrength - b.liveStrength)[0];
      setCurrentBubble(weakest);
    }
  }, [bubbles]);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []);

  async function evaluateAnswer() {
    if (!studentAnswer.trim() || !currentBubble) return;
    setPhase("evaluating");
    setError(null);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un tuteur bienveillant qui évalue la technique Feynman d'un élève de collège/lycée.
L'élève devait expliquer la notion "${currentBubble.name}" (matière: ${currentBubble.subject}) comme s'il l'expliquait à un enfant de 10 ans.

Voici son explication:
"""
${studentAnswer}
"""

Évalue cette explication sur 3 critères (score de 0 à 100 pour chacun):
1. completude: L'élève a-t-il oublié un élément clé de la notion?
2. justesse: L'explication est-elle exacte scientifiquement/pédagogiquement?
3. clarte: L'explication est-elle simple et compréhensible pour un enfant de 10 ans?

Calcule un "score" global (moyenne des 3 critères, arrondi à l'entier).

Selon le score global:
- Si > 80: mascot_mood = "victoire", feedback enthousiaste ("Incroyable ! Tu as tout compris !")
- Si 50-80: mascot_mood = "reflechit", feedback encourageant qui pointe les éléments manquants ("Presque ! Tu as oublié de me parler de X... Peux-tu préciser ?")
- Si < 50: mascot_mood = "inquiet", feedback doux ("Hmm, je n'ai pas très bien compris. Viens, je t'explique à nouveau !")

Liste les "missing_elements" (éléments clés manquants dans l'explication), ou tableau vide si tout est là.

Sois bienveillant, encourageant et pédagogue. Le feedback doit être en français, court (2-3 phrases max).`,
        response_json_schema: EVAL_SCHEMA,
      });
      setEvaluation(res);

      // If success (>80), review the bubble. Award coins only on first attempt.
      if (res.score > 80) {
        reviewBubble(currentBubble.id);
        if (firstAttempt) {
          awardCoins(50, "Score Feynman — 1er essai réussi");
          setCoinsAwarded(true);
        }
        celebrate("big");
      } else if (res.score >= 50) {
        celebrate("medium");
      }
      setFirstAttempt(false);
      setPhase("result");
    } catch (e) {
      setError(e.message || "Erreur d'évaluation");
      setPhase("answering");
    }
  }

  function retry() {
    setStudentAnswer("");
    setEvaluation(null);
    setPhase("answering");
  }

  function nextBubble() {
    const remaining = fragileBubbles.filter((b) => b.id !== currentBubble?.id);
    if (remaining.length > 0) {
      const weakest = [...remaining].sort((a, b) => a.liveStrength - b.liveStrength)[0];
      setCurrentBubble(weakest);
      setStudentAnswer("");
      setEvaluation(null);
      setFirstAttempt(true);
      setCoinsAwarded(false);
      setPhase("intro");
    } else {
      onClose();
    }
  }

  // Voice input via Web Speech API
  function toggleMic() {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  }

  function startListening() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("La reconnaissance vocale n'est pas supportée par ton navigateur. Utilise Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "fr-FR";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalText = "";
      for (let i = 0; i < event.results.length; i++) {
        finalText += event.results[i][0].transcript;
      }
      setStudentAnswer(finalText);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  }

  function stopListening() {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
    setListening(false);
  }

  // No fragile bubbles — all good
  if (fragileBubbles.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.85, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.85, y: 20, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 text-center"
          onClick={(e) => e.stopPropagation()}
        >
          <BrainMascot mood="content" size={120} />
          <h3 className="font-heading font-bold text-lg text-slate-800 mt-3">
            Toutes tes bulles sont au top ! 🎉
          </h3>
          <p className="text-sm text-slate-500 font-body mt-1 mb-4">
            Aucune notion fragile à réviser pour le moment. Reviens plus tard !
          </p>
          <button onClick={onClose}
            className="w-full py-3 rounded-xl bg-violet-500 text-white font-bold text-sm transition hover:scale-[1.02]">
            Fermer
          </button>
        </motion.div>
      </motion.div>
    );
  }

  const mood = phase === "result" && evaluation
    ? (evaluation.score > 80 ? "victoire" : evaluation.score >= 50 ? "content" : (evaluation.mascot_mood || "inquiet"))
    : phase === "intro" ? "reflechit" : "neutre";
  const scoreColor = evaluation ? getScoreColor(evaluation.score) : "#F59E0B";

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.85, y: 20, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="relative bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto merci-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-white/95 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-500" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Mode Feynman</p>
              <h3 className="font-heading font-bold text-base text-slate-800">Enseigne à ta mascotte</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 transition">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {/* Mascot */}
          <div className="flex flex-col items-center mb-4">
            <motion.div
              key={mood}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
            >
              <BrainMascot mood={mood} size={140} />
            </motion.div>
          </div>

          {/* Intro phase */}
          {phase === "intro" && currentBubble && (
            <div className="text-center">
              <div className="rounded-2xl p-4 mb-4" style={{ background: "linear-gradient(135deg, #FCE7F3 0%, #FDF2F8 100%)" }}>
                <p className="text-[10px] font-bold uppercase tracking-wide text-rose-400 mb-1">Notion à expliquer</p>
                <p className="font-heading font-bold text-lg text-slate-800">{currentBubble.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{currentBubble.subject} · Force: {currentBubble.liveStrength}%</p>
              </div>
              <div className="rounded-2xl bg-violet-50 border-2 border-violet-200 p-4 mb-4">
                <p className="text-sm font-body text-slate-700">
                  "Explique-moi <strong>{currentBubble.name}</strong> comme si j'avais <strong>10 ans</strong> !"
                </p>
              </div>
              <button onClick={() => setPhase("answering")}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-500 text-white font-bold text-sm shadow-lg transition hover:scale-[1.02]">
                Je suis prêt ! <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Answering phase */}
          {phase === "answering" && currentBubble && (
            <div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 mb-3">
                <p className="text-xs font-body text-slate-600">
                  Explique <strong>{currentBubble.name}</strong> ({currentBubble.subject}) avec tes propres mots, simplement :
                </p>
              </div>
              <textarea
                value={studentAnswer}
                onChange={(e) => setStudentAnswer(e.target.value)}
                placeholder="Écris ton explication ici, ou utilise le micro pour parler…"
                rows={5}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 outline-none focus:border-violet-400 text-sm font-body resize-none transition"
                autoFocus
              />
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={toggleMic}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition hover:scale-[1.02] ${
                    listening ? "bg-red-500 text-white animate-pulse" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  {listening ? "Stop" : "Parler"}
                </button>
                <button
                  onClick={evaluateAnswer}
                  disabled={!studentAnswer.trim()}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-500 text-white font-bold text-sm transition hover:scale-[1.02] disabled:opacity-40"
                >
                  <Send className="w-4 h-4" /> Évalue mon explication
                </button>
              </div>
              {error && <p className="text-xs text-red-500 mt-2 text-center">{error}</p>}
            </div>
          )}

          {/* Evaluating phase */}
          {phase === "evaluating" && (
            <div className="flex flex-col items-center py-8 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
              <p className="text-sm text-slate-500 font-body">J'écoute ton explication…</p>
            </div>
          )}

          {/* Result phase */}
          {phase === "result" && evaluation && (
            <div>
              {/* Score Feynman */}
              <div className="text-center mb-4">
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">Score Feynman</p>
                <motion.div
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.1 }}
                  className="inline-flex items-center justify-center w-20 h-20 rounded-full font-heading font-bold text-2xl text-white shadow-lg"
                  style={{ background: scoreColor }}
                >
                  {evaluation.score}
                </motion.div>
                <p className="text-xs text-slate-400 mt-1">/ 100</p>
              </div>

              {/* Feedback */}
              <div className="rounded-2xl p-4 mb-4" style={{ background: scoreColor + "11" }}>
                <p className="text-sm font-body text-slate-700 leading-relaxed">{evaluation.feedback}</p>
              </div>

              {/* Criteria bars */}
              <div className="space-y-3 mb-4">
                <ScoreBar label="Complétude" value={evaluation.completude} />
                <ScoreBar label="Justesse" value={evaluation.justesse} />
                <ScoreBar label="Clarté" value={evaluation.clarte} />
              </div>

              {/* Missing elements */}
              {evaluation.missing_elements?.length > 0 && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 mb-4">
                  <p className="text-xs font-bold text-amber-600 mb-1.5">Éléments à approfondir :</p>
                  <ul className="space-y-1">
                    {evaluation.missing_elements.map((el, i) => (
                      <li key={i} className="text-xs text-amber-700 font-body flex items-start gap-1.5">
                        <span>•</span> {el}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Success badge */}
              {evaluation.score > 80 && (
                <motion.div
                  initial={{ scale: 0, y: 10 }} animate={{ scale: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.3 }}
                  className="rounded-2xl bg-green-50 border border-green-200 p-4 mb-4 text-center"
                >
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Trophy className="w-5 h-5 text-green-600" />
                    <p className="font-bold text-green-600 text-sm">Bravo ! Tu as expliqué ça comme un chef ! 🧠✨</p>
                  </div>
                  <p className="text-xs text-green-500 font-body mb-2">Bulle réveillée → Force 100% 💪</p>
                  {coinsAwarded && (
                    <div className="flex items-center justify-center gap-1.5 mt-1">
                      <Coins className="w-4 h-4 text-amber-500" />
                      <p className="text-xs font-bold text-amber-600">+50 pièces bonus (1er essai) !</p>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                {evaluation.score > 80 ? (
                  <button onClick={nextBubble}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-500 text-white font-bold text-sm transition hover:scale-[1.02]">
                    Prochaine notion <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <>
                    <button onClick={retry}
                      className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm transition hover:scale-[1.02]">
                      <RotateCcw className="w-4 h-4" /> Réessayer
                    </button>
                    <button onClick={nextBubble}
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-200 text-slate-600 font-bold text-sm transition hover:scale-[1.02]">
                      Passer
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}