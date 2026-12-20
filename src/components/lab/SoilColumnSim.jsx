// svt_soil_column — Soil structure and formation (horizons).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Quels sont les horizons du sol?", options: ["O, A, B, C", "1, 2, 3, 4", "A, B, C uniquement", "O, A uniquement"], correct: 0, explanation: "Les horizons sont O (litière), A (humus), B (accumulation), C (roche mère altérée)." },
  { question: "Qu'est-ce qui forme le sol?", options: ["Rien", "L'altération de la roche mère + matière organique", "La pluie seule", "Le vent"], correct: 1, explanation: "Le sol résulte de l'altération de la roche mère et de la décomposition de la matière organique." },
  { question: "L'horizon O contient:", options: ["De la roche", "De la litière et matière organique", "De l'eau", "Du sable"], correct: 1, explanation: "L'horizon O (organique) contient la litière en décomposition à la surface." },
];

export default function SoilColumnSim({ chapter, onBack }) {
  const [rain, setRain] = useState(50);
  const [time, setTime] = useState(100);
  const [showQuiz, setShowQuiz] = useState(false);

  const horizonThickness = {
    O: Math.min(20, 5 + time / 20),
    A: Math.min(40, 10 + time / 10),
    B: Math.min(50, 15 + time / 8),
    C: 60,
  };

  return (
    <LabShell title="Structure et formation des sols" description="Les horizons du sol" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les horizons du sol" description="Le sol est organisé en horizons: O (litière), A (humus), B (accumulation), C (roche mère)." color="#84cc16" dark={dark} /></div>
                <svg viewBox="0 0 320 240" className="w-full h-60">
                  {/* Rain */}
                  {rain > 0 && Array.from({ length: Math.round(rain / 10) }).map((_, i) => (
                    <motion.line key={i} x1={20 + i * 30} y1={0} x2={15 + i * 30} y2={20} stroke="#06b6d4" strokeWidth="1.5"
                      animate={{ y1: [0, 30], y2: [20, 50], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }} />
                  ))}
                  {/* Horizon O */}
                  <rect x="40" y="30" width="240" height={horizonThickness.O} fill="#78350f" opacity="0.7" />
                  <text x="280" y={30 + horizonThickness.O / 2 + 3} fill="#78350f" fontSize="9" fontWeight="bold">O</text>
                  {/* Horizon A */}
                  <rect x="40" y={30 + horizonThickness.O} width="240" height={horizonThickness.A} fill="#92400e" opacity="0.6" />
                  <text x="280" y={30 + horizonThickness.O + horizonThickness.A / 2 + 3} fill="#92400e" fontSize="9" fontWeight="bold">A</text>
                  {/* Horizon B */}
                  <rect x="40" y={30 + horizonThickness.O + horizonThickness.A} width="240" height={horizonThickness.B} fill="#a16207" opacity="0.5" />
                  <text x="280" y={30 + horizonThickness.O + horizonThickness.A + horizonThickness.B / 2 + 3} fill="#a16207" fontSize="9" fontWeight="bold">B</text>
                  {/* Horizon C */}
                  <rect x="40" y={30 + horizonThickness.O + horizonThickness.A + horizonThickness.B} width="240" height={horizonThickness.C} fill="#94a3b8" opacity="0.4" />
                  <text x="280" y={30 + horizonThickness.O + horizonThickness.A + horizonThickness.B + horizonThickness.C / 2 + 3} fill="#64748b" fontSize="9" fontWeight="bold">C</text>
                </svg>
              </div>
              <Slider label="Précipitations" value={rain} min={0} max={100} unit=" mm" onChange={setRain} color="#06b6d4" dark={dark} info="La pluie accélère l'altération et transporte les minéraux vers le bas." />
              <Slider label="Temps de formation" value={time} min={10} max={1000} unit=" ans" onChange={setTime} color="#84cc16" dark={dark} info="Un sol met des centaines à milliers d'années à se former." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Épaisseur horizon A" value={Math.round(horizonThickness.A)} unit=" cm" color="#92400e" dark={dark} info="L'horizon A (humus) est riche en matière organique et racines." />
                <Display label="Profondeur totale" value={Math.round(30 + horizonThickness.O + horizonThickness.A + horizonThickness.B + horizonThickness.C)} unit=" cm" color="#84cc16" dark={dark} />
              </div>
              <Button label="📝 Quiz de validation" color="#84cc16" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}