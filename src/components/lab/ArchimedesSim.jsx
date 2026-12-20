// ArchimedesSim — Buoyancy. Ball falling in fluid, reaches terminal velocity.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La poussée d'Archimède est:", options: ["Vers le haut", "Vers le bas", "Nulle", "Horizontale"], correct: 0, explanation: "La poussée d'Archimède est dirigée vers le haut. Elle s'oppose au poids." },
  { question: "La formule est:", options: ["F = ρ×V×g", "F = m×g", "F = ρ×V", "F = V×g"], correct: 0, explanation: "F = ρ_fluide × V_immergé × g. La poussée = poids du fluide déplacé." },
  { question: "Si ρ_objet < ρ_fluide:", options: ["L'objet coule", "L'objet flotte", "Rien", "L'objet explose"], correct: 1, explanation: "Si l'objet est moins dense que le fluide, il flotte (poussée > poids)." },
];

export default function ArchimedesSim({ chapter, onBack }) {
  const [density, setDensity] = useState(50);
  const [ballY, setBallY] = useState(20);
  const [velocity, setVelocity] = useState(0);
  const [running, setRunning] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setBallY(y => {
        const gravity = 0.3;
        const buoyancy = (density / 100) * 0.4;
        const drag = velocity * 0.02;
        const accel = gravity - buoyancy - drag;
        setVelocity(v => v + accel);
        const newY = y + velocity;
        if (newY > 220) { setRunning(false); return 220; }
        return newY;
      });
    }, 30);
    return () => clearInterval(id);
  }, [running, density, velocity]);

  const floats = density > 50;

  return (
    <LabShell title="Poussée d'Archimède" description="Flottaison et densité" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La poussée d'Archimède" description="F = ρ×V×g. Tout objet immergé subit une poussée vers le haut = poids du fluide déplacé." color="#3b82f6" dark={dark} /></div>
                <svg viewBox="0 0 200 280" className="w-full max-w-xs mx-auto h-64">
                  <rect x="40" y="60" width="120" height="200" rx="5" fill="none" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="2" />
                  <rect x="42" y="62" width="116" height="196" fill="#3b82f6" opacity={density / 200} />
                  <motion.circle cx="100" cy={ballY} r="12" fill="#ef4444" stroke="#fff" strokeWidth="1"
                    animate={{ cy: ballY }} transition={{ duration: 0.03 }} />
                  {running && velocity > 0.5 && (
                    <line x1="100" y1={ballY + 12} x2="100" y2={ballY + 12 + velocity * 10} stroke="#fbbf24" strokeWidth="2" markerEnd="url(#archArrow)" />
                  )}
                  <defs><marker id="archArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#fbbf24" /></marker></defs>
                </svg>
              </div>
              <Slider label="Densité du fluide" value={density} min={0} max={100} unit="%" onChange={setDensity} color="#3b82f6" dark={dark} info="Plus le fluide est dense, plus la poussée est grande (eau > huile > air)." />
              <div className="flex gap-2">
                <Button label="▶ Lâcher la balle" active={running} color="#3b82f6" dark={dark} onClick={() => setRunning(true)} />
                <Button label="↺ Reset" color="#64748b" dark={dark} onClick={() => { setRunning(false); setBallY(20); setVelocity(0); }} />
                <Button label="📝 Quiz" color="#fbbf24" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="État" value={floats ? "Flotte" : "Coule"} color={floats ? "#10b981" : "#ef4444"} dark={dark} info="Si poussée > poids: flotte. Sinon: coule (vitesse limite)." />
                <Display label="Vitesse" value={velocity.toFixed(2)} color="#fbbf24" dark={dark} info="La vitesse limite est atteinte quand poussée + frottement = poids." />
              </div>
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}