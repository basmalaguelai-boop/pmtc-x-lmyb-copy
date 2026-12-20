// svt_radioactive_decay — Radioactive decay curve for dating.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot, Slider } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La demi-vie radioactive est:", options: ["La moitié de la durée", "Le temps pour que la moitié des atomes se désintègrent", "La vie entière", "0"], correct: 1, explanation: "La demi-vie (T½) = temps pour que la moitié des atomes radioactifs se désintègrent." },
  { question: "Le Carbone 14 sert à dater:", options: ["Les roches", "La matière organique (jusqu'à ~50 000 ans)", "L'eau", "L'air"], correct: 1, explanation: "Le C-14 (T½=5730 ans) date la matière organique récente (os, charbon, bois)." },
  { question: "Après 2 demi-vies, il reste:", options: ["50%", "25%", "10%", "0%"], correct: 1, explanation: "Après n demi-vies, il reste (1/2)ⁿ. Après 2 T½: (1/2)² = 25%." },
];

const ISOTOPES = [
  { id: "c14", name: "Carbone 14", halfLife: 5730, color: "#10b981", unit: "ans", desc: "Used for dating organic matter up to ~50,000 years." },
  { id: "rb87", name: "Rb-87 / Sr-87", halfLife: 48800000000, color: "#8b5cf6", unit: "ans", desc: "Used for dating rocks billions of years old. Very long half-life." },
  { id: "u238", name: "Uranium 238", halfLife: 4468000000, color: "#f59e0b", unit: "ans", desc: "Used for dating very old rocks (billions of years)." },
];

export default function RadioactiveDecaySim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [isotope, setIsotope] = useState("c14");
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const current = ISOTOPES.find(i => i.id === isotope);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setTime(t => {
        const next = t + current.halfLife * 0.05;
        if (next >= current.halfLife * 3) { setRunning(false); return current.halfLife * 3; }
        return next;
      });
    }, 200);
    return () => clearInterval(interval);
  }, [running, current]);

  const remaining = 100 * Math.pow(0.5, time / current.halfLife);
  const halfLivesPassed = (time / current.halfLife).toFixed(2);

  const reset = () => { setTime(0); setRunning(false); };

  return (
    <LabShell title="Radiochronologie et datation absolue" description="Décroissance radioactive et demi-vie" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Decay curve */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="La décroissance radioactive" description="Les éléments radioactifs se désintègrent avec le temps. La demi-vie est le temps pour que la moitié des atomes se désintègrent." color={current.color} dark={dark} />
            </div>
            <svg viewBox="0 0 320 180" className="w-full h-44">
              <line x1="30" y1="150" x2="310" y2="150" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              <line x1="30" y1="20" x2="30" y2="150" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              {/* Curve */}
              {Array.from({ length: 100 }).map((_, i) => {
                const x = 30 + i * 2.8;
                const y = 150 - (100 * Math.pow(0.5, (i / 100) * 3)) * 1.3;
                return <circle key={i} cx={x} cy={y} r={1.5} fill={current.color} />;
              })}
              {/* Current position */}
              <motion.circle cx={30 + (time / (current.halfLife * 3)) * 280} cy={150 - remaining * 1.3} r={5} fill={current.color}
                animate={{ cx: 30 + (time / (current.halfLife * 3)) * 280, cy: 150 - remaining * 1.3 }} />
              {/* Half-life markers */}
              {[1, 2].map(n => (
                <g key={n}>
                  <line x1={30 + (n / 3) * 280} y1="20" x2={30 + (n / 3) * 280} y2="150" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="0.5" strokeDasharray="2 2" />
                  <text x={30 + (n / 3) * 280} y={170} fill={dark ? "#64748b" : "#94a3b8"} fontSize="7" textAnchor="middle">{n}T½</text>
                </g>
              ))}
              <text x="170" y="170" fill={dark ? "#64748b" : "#94a3b8"} fontSize="7" textAnchor="middle">Temps →</text>
            </svg>
          </div>

          {/* Isotope selection */}
          <Panel title="Isotope radioactif" dark={dark} color={current.color}>
            <div className="flex flex-wrap gap-2">
              {ISOTOPES.map(i => (
                <Button key={i.id} label={i.name} active={isotope === i.id} color={i.color} dark={dark} onClick={() => { setIsotope(i.id); reset(); }} />
              ))}
            </div>
          </Panel>

          {/* Controls */}
          <div className="flex gap-2">
            <Button label={running ? "⏸" : "▶"} active={running} color={current.color} dark={dark} onClick={() => setRunning(!running)} />
            <Button label="↺" color={current.color} dark={dark} onClick={reset} />
          </div>

          {/* Data */}
          <div className="grid grid-cols-2 gap-3">
            <Display label="Atomes restants" value={remaining.toFixed(1)} unit=" %" color={current.color} dark={dark} info="Pourcentage d'atomes radioactifs non encore désintégrés." />
            <Display label="Demi-vies écoulées" value={halfLivesPassed} unit=" T½" color={current.color} dark={dark} info="Nombre de demi-vies passées. 1 T½ = 50% désintégré, 2 T½ = 75% désintégré." />
          </div>

          <div className={`p-3 rounded-xl text-xs ${dark ? "bg-slate-800/50 text-slate-300" : "bg-slate-50 text-slate-600"}`}>
            <span className="font-bold" style={{ color: current.color }}>{current.name}</span> — Demi-vie: {current.halfLife.toLocaleString()} {current.unit}. {current.desc}
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color={current.color} dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}