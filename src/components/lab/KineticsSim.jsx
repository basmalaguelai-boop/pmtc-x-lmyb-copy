// chim_kinetics — Chemical kinetics: temperature, concentration, catalyst.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, Panel, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Quels sont les facteurs cinétiques?", options: ["Température, concentration, catalyseur", "La couleur", "La pression visuelle", "Rien"], correct: 0, explanation: "Les 3 facteurs cinétiques: température, concentration des réactifs, catalyseur." },
  { question: "Un catalyseur:", options: ["Accélère la réaction sans être consommé", "Ralentit la réaction", "Est consommé", "Ne fait rien"], correct: 0, explanation: "Le catalyseur accélère la réaction en abaissant l'énergie d'activation. Il est régénéré." },
  { question: "Si on augmente la température:", options: ["La réaction ralentit", "La réaction accélère", "Pas de changement", "La réaction s'arrête"], correct: 1, explanation: "Plus de température = plus d'énergie = plus de collisions efficaces = réaction plus rapide." },
];

export default function KineticsSim({ chapter, onBack }) {
  const [temp, setTemp] = useState(25);
  const [concentration, setConcentration] = useState(50);
  const [catalyst, setCatalyst] = useState(false);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  // Rate ∝ concentration × exp(-Ea/RT) × (catalyst ? 10 : 1)
  const rate = (concentration / 50) * Math.exp((temp - 25) / 30) * (catalyst ? 5 : 1);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setProgress(p => {
        const np = p + rate * 0.5;
        if (np >= 100) { setRunning(false); return 100; }
        return np;
      });
    }, 50);
    return () => clearInterval(id);
  }, [running, rate]);

  const reset = () => { setProgress(0); setRunning(false); };
  const timeToComplete = progress < 100 ? Math.round((100 - progress) / (rate * 20)) : 0;

  return (
    <LabShell title="Facteurs cinétiques (cinétique chimique)" description="Température, concentration, catalyseur" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Reaction visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="La cinétique chimique" description="La cinétique étudie la vitesse des réactions. Trois facteurs l'influencent: température, concentration, catalyseur." color="#f59e0b" dark={dark} />
                </div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Reactants → Products */}
                  <text x="60" y="80" textAnchor="middle" fill="#ef4444" fontSize="10" fontWeight="bold">Réactifs</text>
                  <text x="260" y="80" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold">Produits</text>
                  {/* Molecules */}
                  {Array.from({ length: 10 }).map((_, i) => {
                    const isReacted = (i / 10) * 100 < progress;
                    return (
                      <motion.circle key={i}
                        cx={isReacted ? 260 : 60}
                        cy={40 + (i % 5) * 20}
                        r="6"
                        fill={isReacted ? "#10b981" : "#ef4444"}
                        animate={{ cx: isReacted ? 260 : [60, 260] }}
                        transition={{ duration: 2 / rate, repeat: !isReacted && running ? Infinity : 0 }}
                      />
                    );
                  })}
                  {/* Arrow */}
                  <motion.text x="160" y="85" textAnchor="middle" fill="#f59e0b" fontSize="14"
                    animate={{ x: [150, 170, 150] }} transition={{ repeat: Infinity, duration: 1 / rate }}>→</motion.text>
                  {catalyst && <text x="160" y="110" textAnchor="middle" fill="#8b5cf6" fontSize="8" fontWeight="bold">⚡ Catalyseur</text>}
                </svg>
              </div>

              {/* Progress bar */}
              <div className={`p-3 rounded-xl ${dark ? "bg-slate-800/50" : "bg-slate-50"}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold">Progression de la réaction</span>
                  <span className="text-sm font-bold text-amber-500">{Math.round(progress)}%</span>
                </div>
                <div className="h-3 rounded-full overflow-hidden" style={{ background: dark ? "#334155" : "#e2e8f0" }}>
                  <motion.div className="h-full rounded-full bg-gradient-to-r from-red-500 to-emerald-500" animate={{ width: `${progress}%` }} />
                </div>
              </div>

              {/* Controls */}
              <Slider label="Température" value={temp} min={0} max={100} unit="°C" onChange={(v) => { setTemp(v); reset(); }} color="#ef4444" dark={dark}
                info="Plus chaud = plus de collisions = réaction plus rapide." />
              <Slider label="Concentration des réactifs" value={concentration} min={10} max={100} unit="%" onChange={(v) => { setConcentration(v); reset(); }} color="#06b6d4" dark={dark}
                info="Plus concentré = plus de collisions = réaction plus rapide." />

              <Button label={catalyst ? "⚡ Catalyseur: ON" : "Catalyseur: OFF"} active={catalyst} color="#8b5cf6" dark={dark} onClick={() => { setCatalyst(!catalyst); reset(); }} />

              <div className="flex gap-2">
                <Button label={running ? "⏸" : "▶"} active={running} color="#f59e0b" dark={dark} onClick={() => setRunning(!running)} />
                <Button label="↺" color="#f59e0b" dark={dark} onClick={reset} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>

              {/* Data */}
              <div className="grid grid-cols-2 gap-3">
                <Display label="Vitesse relative" value={rate.toFixed(2)} unit="×" color="#f59e0b" dark={dark}
                  info="La vitesse dépend de tous les facteurs. Le catalyseur la multiplie par 5." />
                <Display label="Temps restant" value={timeToComplete} unit=" s" color="#06b6d4" dark={dark} />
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