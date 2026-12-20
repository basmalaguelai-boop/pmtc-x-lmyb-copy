// chim_equilibrium — Chemical equilibrium with reversible reaction.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, InfoDot, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "L'équilibre chimique est atteint quand:", options: ["La réaction s'arrête", "Vitesse directe = vitesse inverse", "Il n'y a plus de réactifs", "Rien"], correct: 1, explanation: "L'équilibre = les vitesses des réactions directe et inverse sont égales. Les concentrations ne changent plus." },
  { question: "Le principe de Le Chatelier dit:", options: ["L'équilibre est fixe", "Un changement déplace l'équilibre pour le compenser", "L'équilibre n'existe pas", "Rien"], correct: 1, explanation: "Si on modifie T, P ou concentration, l'équilibre se déplace pour compenser la perturbation." },
  { question: "Augmenter la pression favorise:", options: ["Le côté avec le plus de moles de gaz", "Le côté avec le moins de moles de gaz", "Rien", "Les deux"], correct: 1, explanation: "Augmenter la pression déplace l'équilibre vers le côté avec le moins de molécules de gaz." },
];

export default function EquilibriumSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [temp, setTemp] = useState(50);
  const [pressure, setPressure] = useState(50);
  const [running, setRunning] = useState(true);

  // N2 + 3H2 ⇌ 2NH3 (exothermic)
  // Higher pressure → more NH3 (fewer moles of gas on product side)
  // Lower temp → more NH3 (exothermic) but slower
  const equilibriumRatio = Math.min(0.95, 0.3 + (pressure / 100) * 0.4 + (1 - temp / 100) * 0.25);

  const [n2, setN2] = useState(50);
  const [h2, setH2] = useState(50);
  const [nh3, setNh3] = useState(0);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setN2(v => {
        const target = 50 * (1 - equilibriumRatio);
        return v + (target - v) * 0.05;
      });
      setH2(v => {
        const target = 50 * (1 - equilibriumRatio);
        return v + (target - v) * 0.05;
      });
      setNh3(v => {
        const target = 50 * equilibriumRatio;
        return v + (target - v) * 0.05;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [running, equilibriumRatio]);

  const yieldPct = Math.round((nh3 / (n2 + h2 + nh3)) * 100);

  return (
    <LabShell title="Équilibre chimique (Ka, pKa)" description="Réaction réversible: N₂ + 3H₂ ⇌ 2NH₃" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="L'équilibre chimique" description="Dans une réaction réversible, les réactifs et produits coexistent. L'équilibre se déplace selon les conditions (Principe de Le Chatelier)." color="#8b5cf6" dark={dark} />
            </div>
            <svg viewBox="0 0 320 160" className="w-full h-40">
              {/* Reactants (left) */}
              <motion.circle cx="60" cy="80" r={15 + n2 / 5} fill="#3b82f6" opacity="0.6" animate={{ r: 15 + n2 / 5 }} />
              <text x="60" y="85" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">N₂</text>
              <motion.circle cx="100" cy="80" r={12 + h2 / 8} fill="#06b6d4" opacity="0.6" animate={{ r: 12 + h2 / 8 }} />
              <text x="100" y="85" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">3H₂</text>

              {/* Arrows */}
              <motion.g animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                <text x="160" y="70" textAnchor="middle" fill="#f59e0b" fontSize="14">⇌</text>
              </motion.g>

              {/* Product (right) */}
              <motion.circle cx="240" cy="80" r={12 + nh3 / 5} fill="#10b981" opacity="0.6" animate={{ r: 12 + nh3 / 5 }} />
              <text x="240" y="85" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">2NH₃</text>

              {/* Molecules moving */}
              {running && [...Array(5)].map((_, i) => (
                <motion.circle key={i} r="3" fill={i % 2 ? "#3b82f6" : "#10b981"}
                  initial={{ cx: i % 2 ? 60 : 240, cy: 80 + (Math.random() - 0.5) * 40 }}
                  animate={{ cx: i % 2 ? [60, 240] : [240, 60] }}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.3, ease: "linear" }}
                />
              ))}
            </svg>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 gap-3">
            <Slider label="Température" value={temp} min={0} max={100} unit="°C" onChange={setTemp} color="#ef4444" dark={dark}
              info="La réaction est exothermique. Baisser la température déplace l'équilibre vers les produits (NH₃), mais ralentit la réaction." />
            <Slider label="Pression" value={pressure} min={10} max={100} unit=" bar" onChange={setPressure} color="#06b6d4" dark={dark}
              info="Il y a 4 moles de gaz à gauche et 2 à droite. Augmenter la pression favorise les produits (moins de moles)." />
          </div>

          <Button label={running ? "⏸ Pause" : "▶ Reprendre"} active={running} color="#8b5cf6" dark={dark} onClick={() => setRunning(!running)} />

          {/* Data */}
          <div className="grid grid-cols-3 gap-2">
            <Display label="N₂" value={Math.round(n2)} color="#3b82f6" dark={dark} />
            <Display label="H₂" value={Math.round(h2)} color="#06b6d4" dark={dark} />
            <Display label="NH₃" value={Math.round(nh3)} color="#10b981" dark={dark} />
          </div>

          <div className={`p-4 rounded-2xl border-2 border-violet-500/40 ${dark ? "bg-slate-800/50" : "bg-white"}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase">Rendement en NH₃</span>
              <span className="text-2xl font-bold text-violet-500">{yieldPct}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden mt-2" style={{ background: dark ? "#334155" : "#e2e8f0" }}>
              <motion.div className="h-full rounded-full bg-violet-500" animate={{ width: `${yieldPct}%` }} />
            </div>
            <p className={`text-[10px] mt-2 ${dark ? "text-slate-400" : "text-slate-500"}`}>
              {yieldPct > 50 ? "Bon rendement — conditions favorables" : yieldPct > 25 ? "Rendement modéré" : "Faible rendement — ajuste les conditions"}
            </p>
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color="#8b5cf6" dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}