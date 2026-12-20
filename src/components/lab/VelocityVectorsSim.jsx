// phys_velocity_vectors — Velocity vectors and variation.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le vecteur vitesse est:", options: ["Toujours constant", "Tangent à la trajectoire", "Toujours vertical", "Nul"], correct: 1, explanation: "Le vecteur vitesse est toujours tangent à la trajectoire au point considéré." },
  { question: "Si la vitesse augmente, le mouvement est:", options: ["Uniforme", "Accéléré", "Ralenti", "Circulaire"], correct: 1, explanation: "Si |v| augmente: mouvement accéléré. Si |v| diminue: ralenti. Si |v| constant: uniforme." },
  { question: "Le vecteur variation de vitesse Δv:", options: ["= v", "= v₂ - v₁", "= 0", "= v₁ + v₂"], correct: 1, explanation: "Δv = v₂ - v₁. La variation de vitesse = différence entre les vecteurs vitesse." },
];

export default function VelocityVectorsSim({ chapter, onBack }) {
  const [speed, setSpeed] = useState(50);
  const [accelerating, setAccelerating] = useState(true);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Vecteur vitesse et variation" description="Cinématique du point" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le vecteur vitesse" description="Le vecteur vitesse est tangent à la trajectoire. Sa norme = la valeur de la vitesse." color="#3b82f6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Trajectory */}
                  <path d="M 20 160 Q 160 40 300 160" fill="none" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1.5" strokeDasharray="4 4" />
                  {/* Object */}
                  <motion.circle cx="20" cy="160" r="8" fill="#3b82f6"
                    animate={{ cx: [20, 300], cy: [160, 160], opacity: [1, 0.5, 1] }}
                    transition={{ repeat: Infinity, duration: 4 / (speed / 50), ease: accelerating ? "easeIn" : "easeOut" }} />
                  {/* Velocity vectors at different points */}
                  {[
                    { x: 60, y: 100, angle: -45 },
                    { x: 160, y: 50, angle: 0 },
                    { x: 260, y: 100, angle: 45 },
                  ].map((p, i) => {
                    const vLen = accelerating ? 20 + i * 15 : 50 - i * 10;
                    return (
                      <g key={i}>
                        <line x1={p.x} y1={p.y} x2={p.x + vLen * Math.cos(p.angle * Math.PI / 180)} y2={p.y + vLen * Math.sin(p.angle * Math.PI / 180)} stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrow)" />
                        <text x={p.x + vLen * Math.cos(p.angle * Math.PI / 180) + 5} y={p.y + vLen * Math.sin(p.angle * Math.PI / 180)} fill="#ef4444" fontSize="7" fontWeight="bold">v{i+1}</text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <Slider label="Vitesse" value={speed} min={10} max={100} unit="" onChange={setSpeed} color="#3b82f6" dark={dark} info="La vitesse est la norme du vecteur vitesse. Plus elle est grande, plus le mouvement est rapide." />
              <Button label={accelerating ? "Accéléré" : "Ralenti"} active={accelerating} color={accelerating ? "#ef4444" : "#10b981"} dark={dark} onClick={() => setAccelerating(!accelerating)} />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Type de mouvement" value={accelerating ? "Accéléré" : "Ralenti"} color={accelerating ? "#ef4444" : "#10b981"} dark={dark} info="Accéléré: |v| augmente. Uniforme: |v| constant. Ralenti: |v| diminue." />
                <Display label="Δv" value={accelerating ? "> 0" : "< 0"} color="#f59e0b" dark={dark} info="Δv = v₂ - v₁. Si Δv > 0: accélération. Si Δv < 0: décélération." />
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