// phys_joule — Joule effect and electrical energy (P = R×I²).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "L'effet Joule est:", options: ["L'échauffement d'un conducteur", "Un refroidissement", "Une lumière", "Rien"], correct: 0, explanation: "L'effet Joule = échauffement d'un conducteur parcouru par un courant (P = R×I²)." },
  { question: "La puissance dissipée par effet Joule est:", options: ["P = R×I²", "P = R/I", "P = R+I", "P = R-I"], correct: 0, explanation: "P = R × I². La puissance dissipée en chaleur est proportionnelle au carré de l'intensité." },
  { question: "L'effet Joule est:", options: ["Toujours utile", "Parfois utile (chauffage), parfois perte", "Toujours une perte", "Nul"], correct: 1, explanation: "Utile dans un radiateur ou grille-pain. Perte dans les câbles électriques." },
];

export default function JouleSim({ chapter, onBack }) {
  const [resistance, setResistance] = useState(10);
  const [intensity, setIntensity] = useState(5);
  const [showQuiz, setShowQuiz] = useState(false);

  const power = resistance * intensity * intensity;
  const heat = power * 0.1;

  return (
    <LabShell title="Effet Joule et énergie électrique" description="P = R × I² · E = P × t" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'effet Joule" description="Un courant qui traverse une résistance produit de la chaleur. P = R×I². Utile (radiateur) ou perte (câbles)." color="#ef4444" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Wire */}
                  <line x1="20" y1="100" x2="120" y2="100" stroke="#94a3b8" strokeWidth="3" />
                  {/* Resistor */}
                  <path d="M 120 100 L 125 90 L 135 110 L 145 90 L 155 110 L 165 90 L 175 110 L 180 100" fill="none" stroke="#ef4444" strokeWidth="3" />
                  {/* Wire */}
                  <line x1="180" y1="100" x2="300" y2="100" stroke="#94a3b8" strokeWidth="3" />
                  {/* Heat waves */}
                  {heat > 5 && [...Array(5)].map((_, i) => (
                    <motion.circle key={i} cx={150} cy={100} r="3" fill="none" stroke="#f59e0b" strokeWidth="2"
                      animate={{ r: [3, 30 + heat], opacity: [0.8, 0] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} />
                  ))}
                  {/* Current flow */}
                  {[0, 1, 2].map(i => (
                    <motion.circle key={i} r="3" fill="#06b6d4"
                      animate={{ cx: [20, 300] }} transition={{ repeat: Infinity, duration: 3 / intensity, delay: i * 0.5, ease: "linear" }} cy="100" />
                  ))}
                  {/* Temperature indicator */}
                  <rect x="260" y="130" width="40" height="40" rx="4" fill="none" stroke="#f59e0b" strokeWidth="2" />
                  <text x="280" y="155" textAnchor="middle" fill="#f59e0b" fontSize="9" fontWeight="bold">{Math.round(heat)}°</text>
                </svg>
              </div>
              <Slider label="Résistance (R)" value={resistance} min={1} max={50} unit=" Ω" onChange={setResistance} color="#ef4444" dark={dark} info="Plus la résistance est grande, plus il y a de chaleur dissipée." />
              <Slider label="Intensité (I)" value={intensity} min={0} max={10} step={0.5} unit=" A" onChange={setIntensity} color="#06b6d4" dark={dark} info="L'effet Joule est proportionnel au CARRÉ de l'intensité (I²)." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Puissance (P)" value={power.toFixed(0)} unit=" W" color="#f59e0b" dark={dark} info="P = R × I². La puissance dissipée en chaleur." />
                <Display label="Chaleur" value={Math.round(heat)} unit="°" color="#ef4444" dark={dark} info="La résistance s'échauffe proportionnellement à la puissance dissipée." />
              </div>
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-lg font-bold font-code text-red-500">P = R × I²</p>
                <p className={`text-xs mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>{power.toFixed(0)} = {resistance} × {intensity}²</p>
              </div>
              <Button label="📝 Quiz de validation" color="#ef4444" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}