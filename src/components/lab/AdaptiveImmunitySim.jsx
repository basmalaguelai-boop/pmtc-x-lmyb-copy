// svt_adaptive_immunity — Adaptive immunity (B and T lymphocytes).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot, StepControls } from "./LabUI";
import LabQuiz from "./LabQuiz";

const STEPS = [
  { label: "Présentation", desc: "La cellule présentatrice d'antigène (CPA) présente l'antigène au lymphocyte T auxiliaire (CD4)." },
  { label: "Activation T", desc: "Le lymphocyte T helper s'active, se multiplie et libère des cytokines." },
  { label: "Activation B", desc: "Les lymphocytes B reconnaissent l'antigène et sont activés par les lymphocytes T helper." },
  { label: "Production AC", desc: "Les B se transforment en plasmocytes et produisent des anticorps spécifiques de l'antigène." },
  { label: "Mémoire", desc: "Des lymphocytes B et T mémoire restent. En cas de nouvelle infection, la réponse sera plus rapide." },
];

const QUIZ = [
  { question: "Les lymphocytes B produisent:", options: ["Des anticorps", "Des cytokines", "Des antigènes", "Des virus"], correct: 0, explanation: "Les lymphocytes B se transforment en plasmocytes qui produisent des anticorps spécifiques." },
  { question: "Les lymphocytes T helper:", options: ["Produisent des anticorps", "Aident à activer les B", "Tuent les cellules infectées", "Ne font rien"], correct: 1, explanation: "Les lymphocytes T helper (CD4+) coordonnent la réponse en activant les lymphocytes B." },
  { question: "L'immunité adaptative est:", options: ["Rapide et non-spécifique", "Lente mais spécifique", "Innée", "Sans mémoire"], correct: 1, explanation: "L'immunité adaptative est lente (jours) mais spécifique et dotée de mémoire (vaccination)." },
];

export default function AdaptiveImmunitySim({ chapter, onBack }) {
  const [step, setStep] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="L'immunité adaptative" description="Lymphocytes B et T, anticorps" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'immunité adaptative" description="Réponse spécifique: lymphocytes B (anticorps) et T (cytotoxiques et helper). Elle garde mémoire (vaccins)." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Pathogen */}
                  {step >= 0 && <motion.circle cx="40" cy="100" r="12" fill="#ef4444" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} />}
                  {step >= 0 && <text x="40" y="104" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">Ag</text>}
                  {/* CPA */}
                  {step >= 0 && <motion.circle cx="100" cy="60" r="14" fill="#f59e0b" opacity="0.7" animate={{ scale: step >= 1 ? [1, 1.2, 1] : 1 }} />}
                  {step >= 0 && <text x="100" y="64" textAnchor="middle" fill="white" fontSize="6" fontWeight="bold">CPA</text>}
                  {/* T helper */}
                  {step >= 1 && <motion.circle cx="160" cy="100" r="12" fill="#06b6d4" opacity="0.7" animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1 }} />}
                  {step >= 1 && <text x="160" y="104" textAnchor="middle" fill="white" fontSize="6" fontWeight="bold">T</text>}
                  {/* B cell */}
                  {step >= 2 && <motion.circle cx="220" cy="60" r="12" fill="#8b5cf6" opacity="0.7" animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1 }} />}
                  {step >= 2 && <text x="220" y="64" textAnchor="middle" fill="white" fontSize="6" fontWeight="bold">B</text>}
                  {/* Plasma cells → antibodies */}
                  {step >= 3 && [...Array(5)].map((_, i) => (
                    <motion.g key={i}>
                      <circle cx="260" cy={50 + i * 20} r="6" fill="#10b981" opacity="0.6" />
                      <text x="260" y={54 + i * 20} textAnchor="middle" fill="white" fontSize="5" fontWeight="bold">Y</text>
                    </motion.g>
                  ))}
                  {/* Arrows */}
                  {step >= 1 && <line x1="100" y1="72" x2="148" y2="92" stroke="#f59e0b" strokeWidth="1.5" markerEnd="url(#arrow)" />}
                  {step >= 2 && <line x1="172" y1="92" x2="208" y2="72" stroke="#06b6d4" strokeWidth="1.5" markerEnd="url(#arrow)" />}
                  {step >= 3 && <line x1="232" y1="60" x2="252" y2="60" stroke="#8b5cf6" strokeWidth="1.5" markerEnd="url(#arrow)" />}
                  {/* Memory cells */}
                  {step >= 4 && (
                    <>
                      <circle cx="100" cy="160" r="8" fill="#06b6d4" opacity="0.4" />
                      <text x="100" y="164" textAnchor="middle" fill="white" fontSize="5" fontWeight="bold">Tm</text>
                      <circle cx="160" cy="160" r="8" fill="#8b5cf6" opacity="0.4" />
                      <text x="160" y="164" textAnchor="middle" fill="white" fontSize="5" fontWeight="bold">Bm</text>
                      <text x="130" y="185" textAnchor="middle" fill="#10b981" fontSize="7" fontWeight="bold">Mémoire immunologique</text>
                    </>
                  )}
                </svg>
              </div>
              <Panel dark={dark} color="#8b5cf6">
                <StepControls step={step} totalSteps={STEPS.length} onPrev={() => setStep(Math.max(0, step - 1))} onNext={() => setStep(Math.min(STEPS.length - 1, step + 1))} labels={STEPS.map(s => s.label)} dark={dark} color="#8b5cf6" />
              </Panel>
              <div className={`p-4 rounded-2xl border-2 border-violet-500/40 ${dark ? "bg-slate-800/50" : "bg-white"}`}>
                <h3 className="text-sm font-bold text-violet-500 mb-1">{STEPS[step].label}</h3>
                <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{STEPS[step].desc}</p>
              </div>
              <Button label="📝 Quiz de validation" color="#8b5cf6" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}