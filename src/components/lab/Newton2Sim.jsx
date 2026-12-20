// phys_newton2 — Newton's second law: F = m×a
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Quelle est la deuxième loi de Newton?", options: ["F = m + a", "F = m × a", "F = m / a", "F = a / m"], correct: 1, explanation: "F = m×a. La force est égale à la masse fois l'accélération." },
  { question: "Si on double la masse, l'accélération:", options: ["Double", "Reste identique", "Divise par 2", "Divise par 4"], correct: 2, explanation: "a = F/m. Si la masse double (à force constante), l'accélération est divisée par 2." },
  { question: "Quelle est l'unité de force?", options: ["kg", "m/s", "Newton (N)", "Joule"], correct: 2, explanation: "1 N = 1 kg × 1 m/s². Le Newton est l'unité de force." },
];

export default function Newton2Sim({ chapter, onBack }) {
  const [mass, setMass] = useState(10);
  const [force, setForce] = useState(50);
  const [running, setRunning] = useState(false);
  const [position, setPosition] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  const acceleration = force / mass;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setVelocity(v => v + acceleration * 0.1);
      setPosition(p => {
        const np = p + velocity * 0.1;
        if (np > 260) { setRunning(false); return 260; }
        return np;
      });
    }, 50);
    return () => clearInterval(id);
  }, [running, acceleration, velocity]);

  const reset = () => { setPosition(0); setVelocity(0); setRunning(false); };

  return (
    <LabShell title="2ème loi de Newton (F = ma)" description="Principe fondamental de la dynamique" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="La 2ème loi de Newton" description="L'accélération d'un objet est proportionnelle à la force appliquée et inversement proportionnelle à sa masse." color="#8b5cf6" dark={dark} />
                </div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Ground */}
                  <line x1="10" y1="120" x2="310" y2="120" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="2" />
                  {/* Friction surface */}
                  {[20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300].map(x => (
                    <line key={x} x1={x} y1="120" x2={x - 5} y2="128" stroke={dark ? "#334155" : "#e2e8f0"} strokeWidth="1" />
                  ))}
                  {/* Box */}
                  <motion.g animate={{ x: position }}>
                    <rect x="30" y="80" width="40" height="40" fill="#8b5cf6" opacity="0.7" rx="4" />
                    <text x="50" y="105" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">{mass}kg</text>
                  </motion.g>
                  {/* Force arrow */}
                  <motion.line x1="70" y1="100" x2={70 + force / 2} y2="100" stroke="#ef4444" strokeWidth="3" markerEnd="url(#arrow)" />
                  <text x={70 + force / 4} y="90" textAnchor="middle" fill="#ef4444" fontSize="8" fontWeight="bold">F={force}N</text>
                  {/* Velocity indicator */}
                  {velocity > 0 && (
                    <motion.text x="30" y="70" fill="#06b6d4" fontSize="8" fontWeight="bold"
      animate={{ x: position }}>v={velocity.toFixed(1)} m/s</motion.text>
                  )}
                </svg>
              </div>

              {/* Controls */}
              <Slider label="Masse (m)" value={mass} min={1} max={50} unit=" kg" onChange={(v) => { setMass(v); reset(); }} color="#8b5cf6" dark={dark}
                info="Plus la masse est grande, plus il faut de force pour accélérer." />
              <Slider label="Force (F)" value={force} min={0} max={200} step={5} unit=" N" onChange={setForce} color="#ef4444" dark={dark}
                info="Plus la force est grande, plus l'accélération est grande." />

              <div className="flex gap-2">
                <Button label={running ? "⏸" : "▶"} active={running} color="#8b5cf6" dark={dark} onClick={() => setRunning(!running)} />
                <Button label="↺" color="#8b5cf6" dark={dark} onClick={reset} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>

              {/* Data */}
              <div className="grid grid-cols-3 gap-2">
                <Display label="Accélération (a)" value={acceleration.toFixed(2)} unit=" m/s²" color="#f59e0b" dark={dark}
                  info="a = F/m. L'accélération = force divisée par masse." />
                <Display label="Vitesse (v)" value={velocity.toFixed(1)} unit=" m/s" color="#06b6d4" dark={dark}
                  info="La vitesse augmente avec le temps: v = a×t." />
                <Display label="Position" value={Math.round(position)} unit=" m" color="#8b5cf6" dark={dark} />
              </div>

              {/* Formula */}
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-2xl font-bold font-code text-violet-500">F = m × a</p>
                <p className={`text-xs mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>
                  {force} = {mass} × {acceleration.toFixed(2)}
                </p>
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