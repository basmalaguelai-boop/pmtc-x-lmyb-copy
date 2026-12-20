// phys_doppler — Doppler effect simulation.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, InfoDot, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "L'effet Doppler est:", options: ["Un changement de couleur", "Un changement de fréquence selon le mouvement", "Un son", "Rien"], correct: 1, explanation: "L'effet Doppler = la fréquence change quand la source et l'observateur sont en mouvement relatif." },
  { question: "Si la source s'approche:", options: ["La fréquence diminue (plus grave)", "La fréquence augmente (plus aigu)", "Pas de changement", "Le son s'arrête"], correct: 1, explanation: "Quand la source s'approche, les ondes sont compressées → fréquence plus haute (plus aigu)." },
  { question: "L'effet Doppler est utilisé en:", options: ["Cuisine", "Astronomie et radar (vitesse)", "Jardinage", "Rien"], correct: 1, explanation: "L'effet Doppler est utilisé en astronomie (vitesse des galaxies), radar (vitesse des voitures), échographie." },
];

export default function DopplerSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [sourceSpeed, setSourceSpeed] = useState(0); // as fraction of c
  const [observerPos, setObserverPos] = useState(50); // 0-100
  const [waveCount, setWaveCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setWaveCount(c => c + 1), 500);
    return () => clearInterval(id);
  }, []);

  const waves = Array.from({ length: 8 }).map((_, i) => {
    const t = (waveCount - i) * 0.5;
    const sourceX = 50 + sourceSpeed * t * 20;
    return { cx: sourceX, cy: 100, r: t * 30, opacity: Math.max(0, 1 - t * 0.15) };
  }).filter(w => w.r > 0 && w.opacity > 0);

  // Observed frequency
  const baseFreq = 440; // Hz
  const c = 340; // m/s (speed of sound)
  const sourceV = sourceSpeed * 100; // m/s
  const observedFreq = baseFreq * c / (c - sourceV);

  return (
    <LabShell title="Effet Doppler" description="Variation de fréquence selon le mouvement" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="L'effet Doppler" description="La fréquence d'une onde change quand la source se déplace. Vers l'observateur = plus aigu. Loin = plus grave. Applications: sirènes, astronomie, échographie." color="#06b6d4" dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              {/* Waves */}
              {waves.map((w, i) => (
                <motion.circle key={i} cx={w.cx} cy={w.cy} r={w.r} fill="none" stroke="#06b6d4" strokeWidth="1.5" opacity={w.opacity}
                  animate={{ r: w.r, opacity: w.opacity }} transition={{ duration: 0.5 }} />
              ))}
              {/* Source */}
              <motion.circle cx={50 + sourceSpeed * 20} cy="100" r="8" fill="#ef4444"
                animate={{ cx: 50 + sourceSpeed * 20 }} />
              <text x={50 + sourceSpeed * 20} y="85" textAnchor="middle" fill="#ef4444" fontSize="8" fontWeight="bold">🔊</text>
              {/* Observer */}
              <circle cx={observerPos * 3 + 20} cy="100" r="6" fill="#f59e0b" />
              <text x={observerPos * 3 + 20} y="120" textAnchor="middle" fill="#f59e0b" fontSize="8" fontWeight="bold">👂</text>
            </svg>
          </div>

          {/* Controls */}
          <Slider label="Vitesse de la source" value={sourceSpeed} min={-0.8} max={0.8} step={0.05} unit="c" onChange={setSourceSpeed} color="#06b6d4" dark={dark}
            info="Vitesse de la source en fraction de la vitesse du son. Positive = vers la droite. Négative = vers la gauche." />
          <Slider label="Position de l'observateur" value={observerPos} min={0} max={100} unit="%" onChange={setObserverPos} color="#f59e0b" dark={dark}
            info="Déplace l'observateur pour voir comment la fréquence perçue change." />

          {/* Data */}
          <div className="grid grid-cols-2 gap-3">
            <Display label="Fréquence émise" value={baseFreq} unit=" Hz" color="#ef4444" dark={dark} info="La fréquence réelle de la source (ici 440 Hz = La3)." />
            <Display label="Fréquence perçue" value={Math.round(observedFreq)} unit=" Hz" color={observedFreq > baseFreq ? "#ef4444" : "#3b82f6"} dark={dark}
              info={observedFreq > baseFreq ? "Plus aigu — la source se rapproche." : "Plus grave — la source s'éloigne."} />
          </div>

          {/* Sound indicator */}
          <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase">Son perçu</span>
              <span className="text-lg font-bold" style={{ color: observedFreq > baseFreq ? "#ef4444" : "#3b82f6" }}>
                {observedFreq > baseFreq ? "🔊 AIGU" : observedFreq < baseFreq ? "🔉 GRAVE" : "🎵 NORMAL"}
              </span>
            </div>
            <div className="flex gap-1 items-end h-12">
              {Array.from({ length: 20 }).map((_, i) => {
                const freq = observedFreq / 440;
                const height = 20 + Math.sin(i * freq * 2) * 15 + Math.random() * 10;
                return <div key={i} className="flex-1 rounded-t" style={{ height, background: observedFreq > baseFreq ? "#ef4444" : "#3b82f6", opacity: 0.7 }} />;
              })}
            </div>
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color={observedFreq > baseFreq ? "#ef4444" : "#3b82f6"} dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}