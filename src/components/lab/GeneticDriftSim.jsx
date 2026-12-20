// svt_genetic_drift — Genetic drift simulation with population bottlenecks.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, Panel, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Qu'est-ce que la dérive génétique?", options: ["Une mutation volontaire", "La variation aléatoire des fréquences alléliques", "Une sélection naturelle", "Un croisement"], correct: 1, explanation: "La dérive génétique est la modification aléatoire des fréquences des allèles, surtout dans les petites populations." },
  { question: "Quand la dérive génétique est-elle la plus forte?", options: ["Dans les grandes populations", "Dans les petites populations", "Peu importe la taille", "Seulement avec des mutations"], correct: 1, explanation: "Plus la population est petite, plus l'effet du hasard est important (effet fondateur, goulot d'étranglement)." },
  { question: "Le goulot d'étranglement est lié à:", options: ["Une augmentation de population", "Une réduction brutale de population", "Une mutation", "La sélection"], correct: 1, explanation: "Le goulot d'étranglement réduit la diversité génétique après une catastrophe (épidémie, catastrophe naturelle)." },
];

export default function GeneticDriftSim({ chapter, onBack }) {
  const [popSize, setPopSize] = useState(100);
  const [gen, setGen] = useState(0);
  const [freqA, setFreqA] = useState(0.5);
  const [running, setRunning] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [history, setHistory] = useState([0.5]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setFreqA(f => {
        const newA = Math.max(0, Math.min(1, f + (Math.random() - 0.5) * (1 / Math.sqrt(popSize))));
        setHistory(h => [...h, newA]);
        if (newA <= 0.01 || newA >= 0.99) setRunning(false);
        return newA;
      });
      setGen(g => g + 1);
    }, 300);
    return () => clearInterval(id);
  }, [running, popSize]);

  const reset = () => { setFreqA(0.5); setGen(0); setHistory([0.5]); setRunning(false); };

  return (
    <LabShell title="Dérive génétique et sélection naturelle" description="Variation aléatoire des allèles" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Population visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="La dérive génétique" description="Dans une petite population, le hasard modifie les fréquences des allèles. Un allèle peut disparaître ou se fixer." color="#10b981" dark={dark} />
                </div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Individuals */}
                  {Array.from({ length: Math.min(40, popSize / 3) }).map((_, i) => {
                    const isA = Math.random() < freqA;
                    return (
                      <motion.circle key={i}
                        cx={20 + (i % 10) * 30} cy={20 + Math.floor(i / 10) * 30}
                        r="8" fill={isA ? "#ef4444" : "#3b82f6"} opacity="0.7"
                        animate={{ fill: Math.random() < freqA ? "#ef4444" : "#3b82f6" }}
                      />
                    );
                  })}
                </svg>
                <div className="flex justify-center gap-4 mt-1">
                  <span className="text-xs font-bold text-red-500">● Allèle A: {Math.round(freqA * 100)}%</span>
                  <span className="text-xs font-bold text-blue-500">● Allèle B: {Math.round((1 - freqA) * 100)}%</span>
                </div>
              </div>

              {/* Frequency graph */}
              <div className={`rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <svg viewBox="0 0 320 100" className="w-full h-24">
                  <line x1="10" y1="50" x2="310" y2="50" stroke={dark ? "#475569" : "#e2e8f0"} strokeWidth="1" strokeDasharray="3 3" />
                  <polyline points={history.map((f, i) => `${10 + (i / Math.max(history.length, 1)) * 300},${100 - f * 100}`).join(" ")}
                    fill="none" stroke="#10b981" strokeWidth="2" />
                </svg>
                <p className="text-center text-[10px] text-slate-400">Fréquence de l'allèle A au fil des générations</p>
              </div>

              {/* Controls */}
              <Slider label="Taille de la population" value={popSize} min={10} max={500} step={10} unit="" onChange={(v) => { setPopSize(v); reset(); }} color="#10b981" dark={dark}
                info="Plus la population est petite, plus la dérive génétique est forte." />

              <div className="flex gap-2">
                <Button label={running ? "⏸" : "▶"} active={running} color="#10b981" dark={dark} onClick={() => setRunning(!running)} />
                <Button label="↺" color="#10b981" dark={dark} onClick={reset} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Display label="Génération" value={gen} color="#10b981" dark={dark} />
                <Display label="Fréquence allèle A" value={`${Math.round(freqA * 100)}%`} color="#ef4444" dark={dark}
                  info="Si la fréquence atteint 0% ou 100%, l'allèle est perdu ou fixé (dérive génétique)." />
              </div>
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}