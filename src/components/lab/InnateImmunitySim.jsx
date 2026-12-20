// svt_innate_immunity — Innate immune response (inflammation).
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot, StepControls } from "./LabUI";
import LabQuiz from "./LabQuiz";

const STEPS = [
  { label: "Blessure", desc: "La peau est blessée. Les bactéries pénètrent dans la plaie. La barrière cutanée est rompue." },
  { label: "Détection", desc: "Les macrophages détectent les bactéries grâce à leurs récepteurs (PRR). Ils libèrent des cytokines." },
  { label: "Inflammation", desc: "Les cytokines dilatent les vaisseaux (rougeur, chaleur) et attirent les neutrophiles (chimiotactisme)." },
  { label: "Phagocytose", desc: "Les neutrophiles et macrophages engloutissent et détruisent les bactéries (phagocytose)." },
  { label: "Guérison", desc: "Les bactéries sont éliminées. La plaie se referme. L'inflammation disparaît." },
];

const QUIZ = [
  { question: "Qu'est-ce que l'immunité innée?", options: ["Spécifique à un pathogène", "Rapide et non-spécifique", "Lente et ciblée", "Seulement vaccinale"], correct: 1, explanation: "L'immunité innée est immédiate (minutes) et non-spécifique: elle attaque tous les pathogènes de la même façon." },
  { question: "Qu'est-ce que la phagocytose?", options: ["La production d'anticorps", "L'engloutissement d'un pathogène", "Une mutation", "La division cellulaire"], correct: 1, explanation: "La phagocytose = le macrophage engloutit et digère la bactérie." },
  { question: "Quels sont les signes de l'inflammation?", options: ["Rougeur, chaleur, douleur, gonflement", "Faim, soif, fatigue", "Sourire, rire", "Rien"], correct: 0, explanation: "Les 4 signes: rougeur (rubor), chaleur (calor), douleur (dolor), gonflement (tumor)." },
];

export default function InnateImmunitySim({ chapter, onBack }) {
  const [step, setStep] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="L'immunité innée (réaction inflammatoire)" description="Première ligne de défense" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="L'immunité innée" description="L'immunité innée est la première réponse, rapide et non-spécifique. Elle inclut les barrières (peau), la phagocytose et l'inflammation." color="#ef4444" dark={dark} />
                </div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Skin */}
                  <rect x="0" y="40" width="320" height="20" fill="#fbbf24" opacity="0.5" />
                  {step >= 0 && <line x1="160" y1="40" x2="160" y2="60" stroke="#ef4444" strokeWidth="2" />}
                  {/* Bacteria */}
                  {step >= 0 && [...Array(5)].map((_, i) => (
                    <motion.circle key={i} cx={140 + i * 10} cy={80 + Math.random() * 20} r="5" fill="#ef4444"
                      animate={{ y: [80, 100, 80] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} />
                  ))}
                  {/* Macrophage */}
                  {step >= 1 && (
                    <motion.g animate={{ x: step >= 3 ? [0, 30, 0] : 0 }}>
                      <circle cx="80" cy="120" r="18" fill="#8b5cf6" opacity="0.7" />
                      <text x="80" y="124" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">Macro</text>
                    </motion.g>
                  )}
                  {/* Neutrophils */}
                  {step >= 2 && [...Array(3)].map((_, i) => (
                    <motion.circle key={i} cx={250} cy={120 + i * 20} r="10" fill="#06b6d4" opacity="0.7"
                      animate={{ cx: [250, 160], cy: [120 + i * 20, 100] }} transition={{ repeat: Infinity, duration: 3, delay: i * 0.5 }} />
                  ))}
                  {/* Blood vessels (inflammation) */}
                  {step >= 2 && (
                    <motion.ellipse cx="160" cy="160" rx={step >= 2 ? [60, 80, 60] : 50} ry="15" fill="#ef4444" opacity="0.2"
                      animate={{ rx: [60, 80, 60] }} transition={{ repeat: Infinity, duration: 2 }} />
                  )}
                  {/* Phagocytosis */}
                  {step >= 3 && (
                    <motion.circle cx="100" cy="120" r="15" fill="#8b5cf6"
                      animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1 }} />
                  )}
                </svg>
              </div>

              {/* Step controls */}
              <Panel dark={dark} color="#ef4444">
                <StepControls step={step} totalSteps={STEPS.length} onPrev={() => setStep(Math.max(0, step - 1))} onNext={() => setStep(Math.min(STEPS.length - 1, step + 1))} labels={STEPS.map(s => s.label)} dark={dark} color="#ef4444" />
              </Panel>

              {/* Step info */}
              <div className={`p-4 rounded-2xl border-2 border-red-500/40 ${dark ? "bg-slate-800/50" : "bg-white"}`}>
                <h3 className="text-sm font-bold text-red-500 mb-1">{STEPS[step].label}</h3>
                <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{STEPS[step].desc}</p>
              </div>

              <Button label="📝 Quiz de validation" color="#ef4444" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}