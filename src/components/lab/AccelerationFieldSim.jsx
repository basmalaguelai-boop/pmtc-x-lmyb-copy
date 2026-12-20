// phys_acceleration_field — Acceleration in uniform gravitational field.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Dans un champ de pesanteur, l'accélération est:", options: ["Variable", "Constante (g = 9.81)", "Nulle", "Infinie"], correct: 1, explanation: "Dans un champ uniforme, a = g = 9.81 m/s², constant et dirigé vers le bas." },
  { question: "Les équations horaires sont:", options: ["x = v₀t, y = -½gt²", "x = t, y = t", "x = 0, y = 0", "x = gt"], correct: 0, explanation: "x = v₀×cos(α)×t, y = -½g×t² + v₀×sin(α)×t. Mouvement parabolique." },
  { question: "La trajectoire est:", options: ["Droite", "Parabolique", "Circulaire", "Aléatoire"], correct: 1, explanation: "Dans un champ uniforme, la trajectoire est une parabole." },
];

export default function AccelerationFieldSim({ chapter, onBack }) {
  const [angle, setAngle] = useState(45);
  const [v0, setV0] = useState(30);
  const [showQuiz, setShowQuiz] = useState(false);

  const g = 9.81;
  const rad = angle * Math.PI / 180;
  const vx = v0 * Math.cos(rad);
  const vy = v0 * Math.sin(rad);
  const tFlight = (2 * vy) / g;
  const range = vx * tFlight;
  const maxHeight = (vy * vy) / (2 * g);

  // Trajectory points
  const points = Array.from({ length: 50 }).map((_, i) => {
    const t = (i / 50) * tFlight;
    const x = vx * t;
    const y = vy * t - 0.5 * g * t * t;
    return { x, y };
  });

  return (
    <LabShell title="Mouvement dans un champ uniforme" description="Champ de pesanteur et parabole" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le champ de pesanteur" description="Dans un champ uniforme, l'accélération est constante (g=9.81). La trajectoire est parabolique." color="#3b82f6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Ground */}
                  <line x1="10" y1="180" x2="310" y2="180" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="2" />
                  {/* Trajectory */}
                  <path d={points.map((p, i) => `${i === 0 ? "M" : "L"} ${20 + p.x * 5} ${180 - p.y * 5}`).join(" ")} fill="none" stroke="#3b82f6" strokeWidth="2" />
                  {/* Object */}
                  <motion.circle r="5" fill="#ef4444"
                    animate={{ cx: points.map(p => 20 + p.x * 5), cy: points.map(p => 180 - p.y * 5) }}
                    transition={{ repeat: Infinity, duration: tFlight, ease: "linear" }} />
                  {/* Initial velocity vector */}
                  <line x1="20" y1="180" x2={20 + vx * 2} y2={180 - vy * 2} stroke="#fbbf24" strokeWidth="2" markerEnd="url(#arrow)" />
                  <text x={20 + vx * 2 + 5} y={180 - vy * 2} fill="#fbbf24" fontSize="7" fontWeight="bold">v₀</text>
                  {/* g vector */}
                  <line x1="20" y1="170" x2="20" y2="185" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrow)" />
                  <text x="25" y="180" fill="#10b981" fontSize="7" fontWeight="bold">g</text>
                </svg>
              </div>
              <Slider label="Angle de tir (α)" value={angle} min={0} max={90} unit="°" onChange={setAngle} color="#fbbf24" dark={dark} info="L'angle optimal pour la portée maximale est 45°." />
              <Slider label="Vitesse initiale (v₀)" value={v0} min={10} max={50} unit=" m/s" onChange={setV0} color="#ef4444" dark={dark} info="Plus v₀ est grand, plus la portée et la hauteur sont grandes." />
              <div className="grid grid-cols-3 gap-2">
                <Display label="Portée" value={range.toFixed(1)} unit=" m" color="#3b82f6" dark={dark} info="Distance horizontale maximale. Max à α=45°." />
                <Display label="Hauteur max" value={maxHeight.toFixed(1)} unit=" m" color="#10b981" dark={dark} info="Hauteur maximale atteinte. Max à α=90°." />
                <Display label="Temps de vol" value={tFlight.toFixed(2)} unit=" s" color="#f59e0b" dark={dark} info="t = 2v₀sin(α)/g. Temps total du vol." />
              </div>
              <Button label="📝 Quiz de validation" color="#3b82f6" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}