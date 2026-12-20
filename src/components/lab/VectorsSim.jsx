// phys_vectors — Position, velocity, acceleration vectors.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le vecteur position OG:", options: ["Est nul", "Va de l'origine au point G", "Est vertical", "Est la vitesse"], correct: 1, explanation: "Le vecteur position OG va de l'origine du repère au point G." },
  { question: "Le vecteur vitesse est:", options: ["La dérivée du vecteur position", "L'intégrale", "Constant", "Nul"], correct: 0, explanation: "v = dOG/dt. Le vecteur vitesse est la dérivée du vecteur position par rapport au temps." },
  { question: "Le vecteur accélération est:", options: ["Constant", "La dérivée de la vitesse", "La position", "Nul"], correct: 1, explanation: "a = dv/dt. L'accélération est la dérivée de la vitesse." },
];

export default function VectorsSim({ chapter, onBack }) {
  const [t, setT] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  // Projectile motion
  const x = 50 + t * 30;
  const y = 150 - (t * 50 - t * t * 5);
  const vx = 30;
  const vy = 50 - t * 10;
  const ax = 0;
  const ay = -10;

  return (
    <LabShell title="Vecteurs position, vitesse, accélération" description="Cinématique vectorielle" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les vecteurs cinématiques" description="Position (OG), vitesse (v = dOG/dt), accélération (a = dv/dt). Tous exprimés en vecteurs." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Axes */}
                  <line x1="20" y1="180" x2="300" y2="180" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
                  <line x1="20" y1="180" x2="20" y2="20" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
                  <text x="300" y="195" fill={dark ? "#94a3b8" : "#64748b"} fontSize="7" fontWeight="bold">x</text>
                  <text x="10" y="20" fill={dark ? "#94a3b8" : "#64748b"} fontSize="7" fontWeight="bold">y</text>
                  {/* Trajectory */}
                  <path d={Array.from({ length: 100 }).map((_, i) => {
                    const ti = i / 10;
                    const xi = 50 + ti * 30;
                    const yi = 150 - (ti * 50 - ti * ti * 5);
                    return `${i === 0 ? "M" : "L"} ${xi} ${yi}`;
                  }).join(" ")} fill="none" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" strokeDasharray="3 3" />
                  {/* Object */}
                  <circle cx={x} cy={y} r="6" fill="#8b5cf6" />
                  {/* Position vector (OG) */}
                  <line x1="20" y1="180" x2={x} y2={y} stroke="#10b981" strokeWidth="1.5" markerEnd="url(#arrow)" />
                  <text x={(20 + x) / 2} y={(180 + y) / 2} fill="#10b981" fontSize="7" fontWeight="bold">OG</text>
                  {/* Velocity vector */}
                  <line x1={x} y1={y} x2={x + vx} y2={y - vy} stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrow)" />
                  <text x={x + vx + 5} y={y - vy} fill="#ef4444" fontSize="7" fontWeight="bold">v</text>
                  {/* Acceleration vector */}
                  <line x1={x} y1={y} x2={x + ax * 3} y2={y - ay * 2} stroke="#fbbf24" strokeWidth="2" markerEnd="url(#arrow)" />
                  <text x={x + 5} y={y + 15} fill="#fbbf24" fontSize="7" fontWeight="bold">a</text>
                </svg>
              </div>
              <div className="flex gap-2">
                <Button label="◀" color="#8b5cf6" dark={dark} onClick={() => setT(Math.max(0, t - 0.2))} />
                <Button label="▶" color="#8b5cf6" dark={dark} onClick={() => setT(Math.min(5, t + 0.2))} />
                <Button label="↺" color="#64748b" dark={dark} onClick={() => setT(0)} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Display label="Position (OG)" value={`(${Math.round(x)}, ${Math.round(180 - y)})`} color="#10b981" dark={dark} info="Le vecteur position va de l'origine au point G." />
                <Display label="Vitesse (v)" value={`(${vx}, ${vy.toFixed(0)})`} color="#ef4444" dark={dark} info="v = dOG/dt. Le vecteur vitesse est tangent à la trajectoire." />
                <Display label="Accélération (a)" value={`(${ax}, ${ay})`} color="#fbbf24" dark={dark} info="a = dv/dt. Ici, seule la composante y est non nulle (gravité)." />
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