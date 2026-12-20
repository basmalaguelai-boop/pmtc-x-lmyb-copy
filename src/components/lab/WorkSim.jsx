// phys_work — Work of a force: W = F × d × cos(α)
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le travail d'une force est:", options: ["W = F×d×cos(α)", "W = F+d", "W = F/d", "W = F-d"], correct: 0, explanation: "W = F×d×cos(α). F = force, d = distance, α = angle entre F et le déplacement." },
  { question: "Si α = 90°, le travail est:", options: ["Maximum", "Nul (moteur nul)", "Négatif", "Infini"], correct: 1, explanation: "Si α = 90°, cos(90°) = 0 → W = 0. La force ne travaille pas (ex: force perpendiculaire)." },
  { question: "Si α < 90°, le travail est:", options: ["Nul", "Moteur (positif)", "Résistant (négatif)", "Nul"], correct: 1, explanation: "Si α < 90°, cos(α) > 0 → W > 0. Le travail est moteur (la force aide le mouvement)." },
];

export default function WorkSim({ chapter, onBack }) {
  const [force, setForce] = useState(50);
  const [distance, setDistance] = useState(10);
  const [angle, setAngle] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  const work = force * distance * Math.cos(angle * Math.PI / 180);
  const workType = angle < 90 ? "Moteur" : angle > 90 ? "Résistant" : "Nul";

  return (
    <LabShell title="Travail d'une force" description="W = F × d × cos(α)" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le travail d'une force" description="W = F×d×cos(α). Moteur (α<90°), nul (α=90°), résistant (α>90°)." color="#f59e0b" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Ground */}
                  <line x1="20" y1="150" x2="300" y2="150" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="2" />
                  {/* Box */}
                  <rect x="60" y="120" width="40" height="30" fill="#8b5cf6" opacity="0.7" rx="4" />
                  {/* Displacement */}
                  <line x1="80" y1="150" x2="250" y2="150" stroke="#06b6d4" strokeWidth="2" markerEnd="url(#arrow)" />
                  <text x="160" y="170" textAnchor="middle" fill="#06b6d4" fontSize="8" fontWeight="bold">d = {distance}m</text>
                  {/* Force vector */}
                  <line x1="80" y1="120" x2={80 + force * Math.cos(angle * Math.PI / 180) * 1.5} y2={120 - force * Math.sin(angle * Math.PI / 180) * 1.5} stroke="#ef4444" strokeWidth="2.5" markerEnd="url(#arrow)" />
                  <text x={80 + force * Math.cos(angle * Math.PI / 180) * 1.5 + 5} y={120 - force * Math.sin(angle * Math.PI / 180) * 1.5} fill="#ef4444" fontSize="8" fontWeight="bold">F</text>
                  {/* Angle */}
                  <path d="M 100 120 A 20 20 0 0 0 105 110" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
                  <text x="110" y="115" fill="#fbbf24" fontSize="7" fontWeight="bold">α={angle}°</text>
                </svg>
              </div>
              <Slider label="Force (F)" value={force} min={0} max={100} unit=" N" onChange={setForce} color="#ef4444" dark={dark} info="La force appliquée à l'objet." />
              <Slider label="Distance (d)" value={distance} min={0} max={20} unit=" m" onChange={setDistance} color="#06b6d4" dark={dark} info="La distance parcourue par l'objet." />
              <Slider label="Angle (α)" value={angle} min={0} max={180} unit="°" onChange={setAngle} color="#fbbf24" dark={dark} info="Angle entre la force et le déplacement. 0° = moteur, 90° = nul, 180° = résistant." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Travail (W)" value={work.toFixed(0)} unit=" J" color={work > 0 ? "#10b981" : work < 0 ? "#ef4444" : "#94a3b8"} dark={dark} info="W = F×d×cos(α). En Joules (J)." />
                <Display label="Type" value={workType} color={work > 0 ? "#10b981" : work < 0 ? "#ef4444" : "#94a3b8"} dark={dark} info="Moteur: la force aide. Résistant: la force s'oppose. Nul: aucune influence." />
              </div>
              <Button label="📝 Quiz de validation" color="#f59e0b" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}