// phys_electric_field — Electric field between capacitor plates.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le champ électrique E entre les plaques est:", options: ["Nul", "Uniforme et perpendiculaire aux plaques", "Aléatoire", "Parallèle aux plaques"], correct: 1, explanation: "Entre deux plaques chargées, E est uniforme et perpendiculaire aux plaques." },
  { question: "La formule du champ E est:", options: ["E = U/d", "E = U×d", "E = d/U", "E = U+d"], correct: 0, explanation: "E = U/d. Le champ = tension divisée par la distance entre plaques." },
  { question: "Une charge q subit la force:", options: ["F = q/E", "F = q×E", "F = E/q", "F = q+E"], correct: 1, explanation: "F = q×E. La force électrique = charge × champ électrique." },
];

export default function ElectricFieldSim({ chapter, onBack }) {
  const [voltage, setVoltage] = useState(100);
  const [distance, setDistance] = useState(50);
  const [charge, setCharge] = useState(1);
  const [showQuiz, setShowQuiz] = useState(false);

  const E = voltage / (distance / 100); // V/m
  const F = charge * E; // N

  return (
    <LabShell title="Champ électrostatique" description="Condensateur à plaques planes" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le champ électrique" description="Entre deux plaques, E = U/d. Uniforme et perpendiculaire. Une charge subit F = q×E." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Top plate (+) */}
                  <rect x="60" y="30" width="200" height="8" fill="#ef4444" opacity="0.7" />
                  <text x="270" y="36" fill="#ef4444" fontSize="9" fontWeight="bold">+</text>
                  <text x="50" y="36" textAnchor="end" fill="#ef4444" fontSize="8" fontWeight="bold">+U</text>
                  {/* Bottom plate (−) */}
                  <rect x="60" y="162" width="200" height="8" fill="#3b82f6" opacity="0.7" />
                  <text x="270" y="168" fill="#3b82f6" fontSize="9" fontWeight="bold">−</text>
                  <text x="50" y="168" textAnchor="end" fill="#3b82f6" fontSize="8" fontWeight="bold">−U</text>
                  {/* Field lines */}
                  {Array.from({ length: 6 }).map((_, i) => (
                    <motion.line key={i} x1={80 + i * 30} y1="38" x2={80 + i * 30} y2="162" stroke="#8b5cf6" strokeWidth="1.5"
                      animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }} />
                  ))}
                  {/* Arrows on field lines */}
                  {Array.from({ length: 6 }).map((_, i) => (
                    <text key={i} x={80 + i * 30} y="105" textAnchor="middle" fill="#8b5cf6" fontSize="8">↓</text>
                  ))}
                  {/* Charge */}
                  <motion.circle cx="160" cy={100 - (F * 0.5)} r="8" fill={charge > 0 ? "#fbbf24" : "#06b6d4"}
                    animate={{ cy: [100, 100 - F * 0.5, 100] }} transition={{ repeat: Infinity, duration: 1 }} />
                  <text x="160" y="104" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">{charge > 0 ? "+" : "−"}</text>
                </svg>
              </div>
              <Slider label="Tension (U)" value={voltage} min={0} max={500} unit=" V" onChange={setVoltage} color="#8b5cf6" dark={dark} info="Plus la tension est grande, plus le champ E est intense." />
              <Slider label="Distance (d)" value={distance} min={10} max={100} unit=" mm" onChange={setDistance} color="#06b6d4" dark={dark} info="Plus les plaques sont proches, plus le champ est intense (E = U/d)." />
              <Slider label="Charge (q)" value={charge} min={-5} max={5} step={1} unit=" nC" onChange={setCharge} color="#fbbf24" dark={dark} info="Une charge positive va vers la plaque négative, et inversement." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Champ E" value={E.toFixed(0)} unit=" V/m" color="#8b5cf6" dark={dark} info="E = U/d. Le champ est uniforme entre les plaques." />
                <Display label="Force F" value={F.toFixed(0)} unit=" nN" color="#ef4444" dark={dark} info="F = q×E. La force subie par la charge." />
              </div>
              <Button label="📝 Quiz de validation" color="#8b5cf6" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}