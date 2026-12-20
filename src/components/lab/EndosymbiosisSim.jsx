// svt_endosymbiosis — Endosymbiosis theory (mitochondria/chloroplasts).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot, StepControls } from "./LabUI";
import LabQuiz from "./LabQuiz";

const STEPS = [
  { label: "Cellule primitive", desc: "Il y a ~2 milliards d'années, une grande cellule archée absorbe par endocytose une petite bactérie aérobie." },
  { label: "Endocytose", desc: "La bactérie est internalisée dans une vacuole mais n'est pas digérée. Elle survit à l'intérieur." },
  { label: "Symbiose", desc: "La bactérie produit de l'ATP (énergie) pour la cellule hôte. En échange, la cellule lui offre un environnement protégé." },
  { label: "Mitochondrie", desc: "Au fil des générations, la bactérie perd son autonomie et devient la mitochondrie. Elle garde son propre ADN." },
  { label: "Chloroplastes", desc: "De même, une cyanobactérie photosynthétique est absorbée et devient le chloroplaste des végétaux." },
];

const QUIZ = [
  { question: "La théorie de l'endosymbiose explique:", options: ["L'origine du virus", "L'origine des mitochondries et chloroplastes", "L'origine de l'ADN", "L'origine du noyau"], correct: 1, explanation: "Mitochondries et chloroplastes viennent de bactéries absorbées par endocytose il y a ~2 milliards d'années." },
  { question: "Quel ADN possèdent les mitochondries?", options: ["Aucun", "Leur propre ADN circulaire", "L'ADN du noyau", "De l'ARN"], correct: 1, explanation: "Les mitochondries ont leur propre ADN circulaire (comme les bactéries), preuve de leur origine." },
  { question: "Le chloroplaste vient d'une:", options: ["Archée", "Cyanobactérie photosynthétique", "Virus", "Protéine"], correct: 1, explanation: "Le chloroplaste vient d'une cyanobactérie photosynthétique absorbée par endosymbiose." },
];

export default function EndosymbiosisSim({ chapter, onBack }) {
  const [step, setStep] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Transferts horizontaux et endosymbioses" description="Origine des mitochondries et chloroplastes" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'endosymbiose" description="Les mitochondries et chloroplastes proviennent de bactéries absorbées par des cellules primitives. C'est l'endosymbiose." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Host cell */}
                  <ellipse cx="160" cy="100" rx="100" ry="70" fill={dark ? "#1e293b" : "#f8fafc"} stroke="#8b5cf6" strokeWidth="2" />
                  {/* Bacterium approaching */}
                  {step === 0 && <motion.circle cx="50" cy="100" r="12" fill="#f59e0b" animate={{ cx: [50, 80], opacity: [1, 0.5] }} transition={{ repeat: Infinity, duration: 2 }} />}
                  {/* Being absorbed */}
                  {step >= 1 && <motion.circle cx="90" cy="100" r="12" fill="#f59e0b" animate={{ cx: step >= 2 ? [90, 160] : 90 }} />}
                  {/* Inside as mitochondrion */}
                  {step >= 3 && (
                    <motion.ellipse cx="160" cy="80" rx="20" ry="12" fill="#f59e0b" opacity="0.5"
                      animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1 }} />
                  )}
                  {step >= 3 && <text x="160" y="84" textAnchor="middle" fill="#f59e0b" fontSize="7" fontWeight="bold">Mito</text>}
                  {/* Chloroplast */}
                  {step >= 4 && (
                    <motion.ellipse cx="160" cy="130" rx="25" ry="14" fill="#10b981" opacity="0.5"
                      animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1 }} />
                  )}
                  {step >= 4 && <text x="160" y="134" textAnchor="middle" fill="#10b981" fontSize="7" fontWeight="bold">Chloro</text>}
                  {/* ATP output */}
                  {step >= 3 && [...Array(3)].map((_, i) => (
                    <motion.circle key={i} r="3" fill="#fbbf24"
                      initial={{ cx: 160, cy: 80 }}
                      animate={{ cx: [160, 220 + i * 20], cy: [80, 60] }}
                      transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }} />
                  ))}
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