// phys_inertia — Inertia and Newton's first law.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot, Slider } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le principe d'inertie (1ère loi de Newton) dit:", options: ["Tout objet bouge", "Sans force, un objet garde sa vitesse (ou reste immobile)", "La force est nulle", "Rien"], correct: 1, explanation: "Sans force (ou forces compensées), un objet garde son état: immobile ou mouvement rectiligne uniforme." },
  { question: "L'inertie dépend de:", options: ["La couleur", "La masse (plus lourd = plus d'inertie)", "La taille", "Rien"], correct: 1, explanation: "Plus la masse est grande, plus l'inertie est grande: difficile de modifier le mouvement." },
  { question: "La distance de freinage augmente avec:", options: ["La masse uniquement", "Le carré de la vitesse (v²)", "La couleur", "Rien"], correct: 1, explanation: "d = v²/(2a). La distance de freinage augmente avec le carré de la vitesse. Doubler la vitesse ×4 la distance." },
];

const SCENARIOS = [
  { id: "car", name: "Voiture", emoji: "🚗", mass: 1000, color: "#3b82f6", desc: "Quand la voiture freine brusquement, les passagers sont projetés vers l'avant (inertie)." },
  { id: "truck", name: "Camion", emoji: "🚛", mass: 5000, color: "#f59e0b", desc: "Le camion est plus lourd → plus d'inertie → plus difficile à arrêter." },
  { id: "bike", name: "Vélo", emoji: "🚲", mass: 15, color: "#10b981", desc: "Le vélo est léger → peu d'inertie → facile à arrêter." },
];

export default function InertiaSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [scenario, setScenario] = useState("car");
  const [speed, setSpeed] = useState(50);
  const [braking, setBraking] = useState(false);
  const [position, setPosition] = useState(0);
  const current = SCENARIOS.find(s => s.id === scenario);

  // Stopping distance ∝ v² / (2 × deceleration). Heavier = longer (simplified)
  const stoppingDist = Math.round((speed * speed) / (2 * 6) * (current.mass / 1000));

  return (
    <LabShell title="Principe d'inertie (1ère loi de Newton)" description="Comment la masse affecte le mouvement" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le principe d'inertie" description="Tout objet conserve son état de repos ou de mouvement uniforme, à moins qu'une force ne s'exerce sur lui. Plus la masse est grande, plus l'inertie est grande." color={current.color} dark={dark} />
            </div>
            <svg viewBox="0 0 320 180" className="w-full h-44">
              {/* Road */}
              <line x1="20" y1="140" x2="300" y2="140" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="2" />
              {/* Dashes */}
              {[40, 80, 120, 160, 200, 240, 280].map(x => (
                <line key={x} x1={x} y1="140" x2={x + 15} y2="140" stroke={dark ? "#334155" : "#e2e8f0"} strokeWidth="1.5" strokeDasharray="8 6" />
              ))}
              {/* Object */}
              <motion.g animate={{ x: braking ? [position, position + 40] : [0, 0] }} transition={{ duration: 1 }}>
                <text x="60" y="125" fontSize="36" textAnchor="middle">{current.emoji}</text>
              </motion.g>
              {/* Speed lines */}
              {speed > 0 && !braking && [...Array(3)].map((_, i) => (
                <motion.line key={i} x1="40" y1={100 + i * 10} x2="20" y2={100 + i * 10} stroke={current.color} strokeWidth="2"
                  animate={{ x1: [40, 20], opacity: [0.8, 0] }} transition={{ repeat: Infinity, duration: 0.3, delay: i * 0.1 }} />
              ))}
              {/* Person flying forward (braking) */}
              {braking && (
                <motion.text x="60" y="80" fontSize="20" animate={{ x: [60, 100], opacity: [1, 0] }} transition={{ duration: 1 }}>
                  😮
                </motion.text>
              )}
            </svg>
          </div>

          {/* Scenario */}
          <Panel title="Véhicule" dark={dark} color={current.color}>
            <div className="flex flex-wrap gap-2">
              {SCENARIOS.map(s => (
                <Button key={s.id} label={`${s.emoji} ${s.name}`} active={scenario === s.id} color={s.color} dark={dark} onClick={() => setScenario(s.id)} />
              ))}
            </div>
          </Panel>

          {/* Speed */}
          <Slider label="Vitesse" value={speed} min={0} max={130} unit=" km/h" onChange={setSpeed} color={current.color} dark={dark}
            info="Plus la vitesse est élevée, plus la distance de freinage augmente (proportionnelle au carré de la vitesse)." />

          {/* Brake button */}
          <Button label="🛑 Freiner!" active={braking} color="#ef4444" dark={dark} onClick={() => { setBraking(true); setTimeout(() => setBraking(false), 2000); }} />

          {/* Data */}
          <div className="grid grid-cols-2 gap-3">
            <Display label="Masse" value={current.mass} unit=" kg" color={current.color} dark={dark}
              info="La masse détermine l'inertie. Plus c'est lourd, plus c'est difficile à arrêter ou à mettre en mouvement." />
            <Display label="Distance de freinage" value={stoppingDist} unit=" m" color="#ef4444" dark={dark}
              info="d = v² / (2×a). La distance de freinage augmente avec le carré de la vitesse et avec la masse." />
          </div>

          <div className={`p-3 rounded-xl text-xs ${dark ? "bg-slate-800/50 text-slate-300" : "bg-slate-50 text-slate-600"}`}>
            {current.desc}
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color={current.color} dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}