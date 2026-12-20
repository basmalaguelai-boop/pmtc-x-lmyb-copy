// svt_meiosis — Meiosis cell division with crossing over.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { StepControls, Panel, InfoDot, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La méiose produit:", options: ["2 cellules diploïdes", "4 cellules haploïdes (n)", "1 cellule", "8 cellules"], correct: 1, explanation: "La méiose produit 4 cellules haploïdes (n chromosomes) à partir d'une cellule diploïde (2n)." },
  { question: "Le crossing-over se produit:", options: ["En méiose I (prophase)", "En méiose II", "Avant la méiose", "Après"], correct: 0, explanation: "Le crossing-over (échange de fragments entre chromosomes homologues) se produit en prophase I." },
  { question: "Le brassage intrachromosomique est dû:", options: ["Au crossing-over", "À la séparation aléatoire", "À la mutation", "Rien"], correct: 0, explanation: "Le brassage intrachromosomique = crossing-over (échange de fragments entre homologues)." },
];

const STEPS = [
  { label: "Cellule mère (2n)", desc: "La cellule mère a 2 paires de chromosomes homologues (2n=4). Chaque chromosome est dupliqué en 2 chromatides." },
  { label: "Appariement des homologues", desc: "Les chromosomes homologues s'apparient (synapse) pour former des bivalents." },
  { label: "Brassage interchromosomique", desc: "Les chromosomes homologues s'échangent des fragments (crossing-over) → brassage intrachromosomique." },
  { label: "Méiose I (séparation)", desc: "Les chromosomes homologues se séparent. Les cellules filles ont 2 chromosomes (n=2)." },
  { label: "Méiose II (chromatides)", desc: "Les chromatides se séparent. Résultat: 4 cellules haploïdes (n=2) génétiquement différentes." },
];

export default function MeiosisSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [step, setStep] = useState(0);

  return (
    <LabShell title="La méiose et le brassage génétique" description="Division cellulaire créant la diversité" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Visualization */}
          <div className={`relative rounded-2xl border-2 p-6 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="La méiose" description="La méiose produit des gamètes (spermatozoïdes, ovules) avec la moitié des chromosomes. C'est la source de la diversité génétique." color="#ec4899" dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              {/* Cell membrane */}
              <motion.ellipse cx="160" cy="100" rx={step >= 3 ? (step >= 4 ? 60 : 80) : 120} ry={step >= 3 ? 80 : 90}
                fill="none" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1.5" strokeDasharray="4 4"
                animate={{ rx: step === 3 ? [120, 80] : undefined }} transition={{ duration: 1 }}
              />
              {/* Chromosomes pair 1 (red/blue) */}
              {[0, 1].map(pair => {
                const colors = [["#ef4444", "#3b82f6"], ["#10b981", "#f59e0b"]][pair];
                const baseX = 100 + pair * 80;
                const sep = step >= 1 ? 20 : 0;
                const split = step >= 3 ? (step >= 4 ? 80 : 40) : 0;
                const crossOver = step >= 2;
                return (
                  <g key={pair}>
                    {/* Chromosome 1 */}
                    <motion.g animate={{ x: step >= 3 ? -split : 0, y: step >= 1 ? -sep : 0 }} transition={{ duration: 1 }}>
                      <line x1={baseX} y1={70} x2={baseX} y2={130} stroke={colors[0]} strokeWidth="6" strokeLinecap="round" />
                      {crossOver && <motion.line x1={baseX} y1={90} x2={baseX + 20} y2={95} stroke={colors[1]} strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />}
                    </motion.g>
                    {/* Chromosome 2 */}
                    <motion.g animate={{ x: step >= 3 ? split : 0, y: step >= 1 ? sep : 0 }} transition={{ duration: 1 }}>
                      <line x1={baseX + 30} y1={70} x2={baseX + 30} y2={130} stroke={colors[1]} strokeWidth="6" strokeLinecap="round" />
                      {crossOver && <motion.line x1={baseX + 30} y1={95} x2={baseX + 10} y2={90} stroke={colors[0]} strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />}
                    </motion.g>
                  </g>
                );
              })}
              {/* Labels */}
              {step >= 4 && (
                <>
                  <text x="40" y="100" fill="#94a3b8" fontSize="8">n=2</text>
                  <text x="260" y="100" fill="#94a3b8" fontSize="8">n=2</text>
                  <text x="40" y="180" fill="#94a3b8" fontSize="8">n=2</text>
                  <text x="260" y="180" fill="#94a3b8" fontSize="8">n=2</text>
                </>
              )}
            </svg>
          </div>

          {/* Step controls */}
          <Panel dark={dark} color="#ec4899">
            <StepControls step={step} totalSteps={STEPS.length} onPrev={() => setStep(Math.max(0, step - 1))} onNext={() => setStep(Math.min(STEPS.length - 1, step + 1))} labels={STEPS.map(s => s.label)} dark={dark} color="#ec4899" />
          </Panel>

          {/* Info */}
          <div className={`p-4 rounded-2xl border-2 border-pink-500/40 ${dark ? "bg-slate-800/50" : "bg-white"}`}>
            <h3 className="text-sm font-bold text-pink-500 mb-1">{STEPS[step].label}</h3>
            <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{STEPS[step].desc}</p>
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color="#ec4899" dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}