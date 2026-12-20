// GreenhouseSim — Greenhouse effect and climate change.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "L'effet de serre est causé par:", options: ["L'oxygène", "Les gaz à effet de serre (CO₂, CH₄)", "L'azote", "L'eau"], correct: 1, explanation: "Les gaz à effet de serre (CO₂, méthane, vapeur d'eau) piègent la chaleur dans l'atmosphère." },
  { question: "L'effet de serre est:", options: ["Toujours nocif", "Naturel et nécessaire (sans lui: -18°C)", "Artificiel", "Inexistant"], correct: 1, explanation: "L'effet de serre est naturel. Sans lui, la Terre serait à -18°C. L'excès (activité humaine) est le problème." },
  { question: "Le CO₂ provient surtout de:", options: ["La respiration seule", "Combustion d'énergies fossiles", "La photosynthèse", "Le vent"], correct: 1, explanation: "La combustion du pétrole, charbon et gaz libère du CO₂, amplifiant l'effet de serre." },
];

export default function GreenhouseSim({ chapter, onBack }) {
  const [co2, setCO2] = useState(420);
  const [showQuiz, setShowQuiz] = useState(false);
  const tempIncrease = ((co2 - 280) / 280 * 3).toFixed(1);

  return (
    <LabShell title="Effet de serre et climat" description="Gaz à effet de serre et réchauffement" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-gradient-to-b from-indigo-900/30 to-amber-900/20 border-slate-700" : "bg-gradient-to-b from-sky-50 to-amber-50 border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'effet de serre" description="Les gaz à effet de serre piègent la chaleur. Plus de CO₂ = plus chaud. Naturel mais amplifié par l'homme." color="#f59e0b" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  <circle cx="50" cy="30" r="15" fill="#fbbf24" opacity="0.9" />
                  {[0, 1, 2].map(i => (
                    <motion.line key={i} x1="60" y1="30" x2="280" y2={60 + i * 40} stroke="#fbbf24" strokeWidth="1.5" opacity="0.5"
                      animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }} />
                  ))}
                  <rect x="0" y="160" width="320" height="40" fill="#10b981" opacity="0.3" />
                  {Array.from({ length: Math.round(co2 / 80) }).map((_, i) => (
                    <motion.circle key={i} cx={30 + i * 25} cy={100 + (i % 3) * 15} r="4" fill="#ef4444" opacity="0.4"
                      animate={{ y: [100 + (i % 3) * 15, 80, 100 + (i % 3) * 15] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }} />
                  ))}
                  <text x="160" y="195" textAnchor="middle" fill={dark ? "#94a3b8" : "#475569"} fontSize="7" fontWeight="bold">Surface terrestre</text>
                </svg>
              </div>
              <Slider label="Concentration CO₂" value={co2} min={280} max={800} step={10} unit=" ppm" onChange={setCO2} color="#ef4444" dark={dark} info="280 ppm = pré-industriel. 420 ppm = aujourd'hui. 800 ppm = scénario pessimiste." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Augmentation de T°" value={`+${tempIncrease}`} unit="°C" color={parseFloat(tempIncrease) > 2 ? "#ef4444" : "#f59e0b"} dark={dark} info="L'objectif de l'accord de Paris: limiter à +1.5°C." />
                <Display label="Niveau CO₂" value={co2 < 350 ? "Pré-industriel" : co2 < 450 ? "Actuel" : "Élevé"} color={co2 < 350 ? "#10b981" : co2 < 450 ? "#f59e0b" : "#ef4444"} dark={dark} />
              </div>
              <Button label="📝 Quiz de validation" color="#f59e0b" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}