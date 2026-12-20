// svt_dna_replication — Semi-conservative DNA replication animation.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, StepControls, Panel, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La réplication de l'ADN est:", options: ["Conservative", "Semi-conservative (un ancien + un nouveau brin)", "Dispersive", "Aléatoire"], correct: 1, explanation: "Semi-conservative: chaque nouvelle molécule d'ADN a un brin ancien et un brin nouveau." },
  { question: "L'appariement des bases suit:", options: ["A-G, T-C", "A-T, G-C", "A-C, G-T", "Aléatoire"], correct: 1, explanation: "A s'apparie avec T (2 liaisons H), G s'apparie avec C (3 liaisons H)." },
  { question: "L'hélicase sert à:", options: ["Ajouter des bases", "Séparer les deux brins", "Créer l'ADN", "Rien"], correct: 1, explanation: "L'hélicase casse les liaisons hydrogène et sépare les deux brins d'ADN." },
];

const STEPS = [
  { label: "ADN original", desc: "La double hélice d'ADN est composée de deux brins complémentaires liés par des paires de bases (A-T, G-C)." },
  { label: "Séparation des brins", desc: "L'enzyme hélicase casse les liaisons hydrogène et sépare les deux brins. Chaque brin sert de modèle." },
  { label: "Appariement des bases", desc: "L'ADN polymérase ajoute des nucléotides complémentaires sur chaque brin: A avec T, G avec C." },
  { label: "Deux molécules filles", desc: "Résultat: 2 molécules d'ADN identiques, chacune avec un brin ancien et un brin nouveau (réplication semi-conservative)." },
];

const BASES = { A: "#ef4444", T: "#3b82f6", G: "#10b981", C: "#f59e0b" };
const PAIR = { A: "T", T: "A", G: "C", C: "G" };

export default function DnaReplicationSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [step, setStep] = useState(0);
  const [sequence] = useState(["A", "T", "G", "C", "A", "G"]);

  return (
    <LabShell title="Réplication semi-conservative de l'ADN" description="Copie de l'ADN avant la division cellulaire" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* DNA visualization */}
          <div className={`relative rounded-2xl border-2 p-6 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="La réplication" description="Chaque cellule copie son ADN avant de se diviser. Ce processus garantit que chaque cellule fille reçoit une copie identique." color="#10b981" dark={dark} />
            </div>
            <svg viewBox="0 0 320 240" className="w-full h-56">
              {/* Original strand 1 */}
              {sequence.map((base, i) => {
                const x = 60 + i * 35;
                const sep = step >= 1 ? 40 : 0;
                return (
                  <g key={i}>
                    {/* Left strand base */}
                    <motion.g animate={{ y: step >= 1 ? -sep : 0 }} transition={{ delay: i * 0.1 }}>
                      <circle cx={x} cy={100} r={12} fill={BASES[base]} />
                      <text x={x} y={104} textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">{base}</text>
                    </motion.g>
                    {/* Right strand base */}
                    <motion.g animate={{ y: step >= 1 ? sep : 0 }} transition={{ delay: i * 0.1 }}>
                      <circle cx={x} cy={120} r={12} fill={BASES[PAIR[base]]} />
                      <text x={x} y={124} textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">{PAIR[base]}</text>
                    </motion.g>
                    {/* H-bonds */}
                    {step === 0 && <line x1={x} y1={112} x2={x} y2={108} stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 2" />}
                    {/* New strand (step 2+) */}
                    {step >= 2 && (
                      <motion.g initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.1 }}>
                        <circle cx={x - 25} cy={100 - sep} r={10} fill={BASES[base]} opacity={0.5} />
                        <text x={x - 25} y={103 - sep} textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">{base}</text>
                      </motion.g>
                    )}
                    {step >= 2 && (
                      <motion.g initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.1 }}>
                        <circle cx={x + 25} cy={120 + sep} r={10} fill={BASES[PAIR[base]]} opacity={0.5} />
                        <text x={x + 25} y={123 + sep} textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">{PAIR[base]}</text>
                      </motion.g>
                    )}
                  </g>
                );
              })}
              {/* Helicase */}
              {step >= 1 && step < 3 && (
                <motion.text x="30" y="110" fill="#06b6d4" fontSize="10" fontWeight="bold"
                  animate={{ x: [30, 230] }} transition={{ repeat: Infinity, duration: 3 }}>
                  🧬 Hélicase
                </motion.text>
              )}
              {/* DNA polymerase */}
              {step >= 2 && (
                <motion.text x="30" y="180" fill="#f59e0b" fontSize="10" fontWeight="bold"
                  animate={{ x: [30, 230] }} transition={{ repeat: Infinity, duration: 3 }}>
                  ⚡ ADN Polymérase
                </motion.text>
              )}
            </svg>
          </div>

          {/* Step controls */}
          <Panel dark={dark} color="#10b981">
            <StepControls step={step} totalSteps={STEPS.length} onPrev={() => setStep(Math.max(0, step - 1))} onNext={() => setStep(Math.min(STEPS.length - 1, step + 1))} labels={STEPS.map(s => s.label)} dark={dark} color="#10b981" />
          </Panel>

          {/* Step info */}
          <div className={`p-4 rounded-2xl border-2 border-emerald-500/40 ${dark ? "bg-slate-800/50" : "bg-white"}`}>
            <h3 className="text-sm font-bold text-emerald-500 mb-1">{STEPS[step].label}</h3>
            <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{STEPS[step].desc}</p>
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}