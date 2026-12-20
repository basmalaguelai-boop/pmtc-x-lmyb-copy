// phys_quantum_transition — Quantum energy level transitions.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Les niveaux d'énergie d'un atome sont:", options: ["Continus", "Quantifiés (discrets)", "Aléatoires", "Infinis"], correct: 1, explanation: "Les niveaux d'énergie sont quantifiés: l'atome ne peut avoir que certaines valeurs d'énergie." },
  { question: "L'émission d'un photon se produit quand:", options: ["L'atome absorbe", "L'électron descend d'un niveau", "L'atome est stable", "Rien"], correct: 1, explanation: "Quand l'électron passe d'un niveau haut à un niveau bas, il émet un photon d'énergie E = ΔE." },
  { question: "L'absorption nécessite:", options: ["Un photon d'énergie exacte", "N'importe quel photon", "Pas de photon", "Un électron"], correct: 0, explanation: "L'absorption ne se produit que si E_photon = ΔE exactement (transition entre 2 niveaux)." },
];

const LEVELS = [
  { n: 4, energy: -0.85, color: "#ef4444" },
  { n: 3, energy: -1.51, color: "#f59e0b" },
  { n: 2, energy: -3.40, color: "#10b981" },
  { n: 1, energy: -13.6, color: "#3b82f6" },
];

export default function QuantumTransitionSim({ chapter, onBack }) {
  const [from, setFrom] = useState(3);
  const [to, setTo] = useState(2);
  const [showQuiz, setShowQuiz] = useState(false);

  const fromLevel = LEVELS.find(l => l.n === from);
  const toLevel = LEVELS.find(l => l.n === to);
  const deltaE = (fromLevel.energy - toLevel.energy).toFixed(2);
  const wavelength = (1240 / parseFloat(deltaE)).toFixed(0); // nm (hc/E)
  const isEmission = from > to;

  return (
    <LabShell title="Transitions quantiques d'énergie" description="Niveaux d'énergie de l'atome" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les transitions quantiques" description="Les électrons passent entre niveaux quantifiés. Émission: descend (photon émis). Absorption: monte." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 220" className="w-full h-56">
                  {/* Energy levels */}
                  {LEVELS.map(l => {
                    const y = 200 - (l.energy + 14) * 12;
                    const isActive = l.n === from || l.n === to;
                    return (
                      <g key={l.n}>
                        <line x1="60" y1={y} x2="260" y2={y} stroke={l.color} strokeWidth={isActive ? 3 : 1.5} opacity={isActive ? 1 : 0.4} />
                        <text x="50" y={y + 4} textAnchor="end" fill={l.color} fontSize="8" fontWeight="bold">n={l.n}</text>
                        <text x="270" y={y + 4} fill={l.color} fontSize="7" fontWeight="bold">{l.energy}eV</text>
                      </g>
                    );
                  })}
                  {/* Transition arrow */}
                  <motion.line
                    x1="160" y1={200 - (fromLevel.energy + 14) * 12}
                    x2="160" y2={200 - (toLevel.energy + 14) * 12}
                    stroke={isEmission ? "#fbbf24" : "#06b6d4"} strokeWidth="2.5" markerEnd="url(#arrow)"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                  {/* Photon */}
                  <motion.circle cx="160" cy={(200 - (fromLevel.energy + 14) * 12 + 200 - (toLevel.energy + 14) * 12) / 2} r="5"
                    fill={isEmission ? "#fbbf24" : "#06b6d4"}
                    animate={{ x: isEmission ? [0, 100] : [-100, 0], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} />
                  <text x="200" y={(200 - (fromLevel.energy + 14) * 12 + 200 - (toLevel.energy + 14) * 12) / 2} fill={isEmission ? "#fbbf24" : "#06b6d4"} fontSize="7" fontWeight="bold">
                    {isEmission ? "Émission" : "Absorption"}
                  </text>
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-bold mr-2">Niveau départ:</span>
                {LEVELS.map(l => (
                  <Button key={l.n} label={`n=${l.n}`} active={from === l.n} color={l.color} dark={dark} onClick={() => setFrom(l.n)} />
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-bold mr-2">Niveau arrivée:</span>
                {LEVELS.map(l => (
                  <Button key={l.n} label={`n=${l.n}`} active={to === l.n} color={l.color} dark={dark} onClick={() => setTo(l.n)} />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Display label="ΔE" value={deltaE} unit=" eV" color="#fbbf24" dark={dark} info="ΔE = E_haut - E_bas. Énergie du photon émis ou absorbé." />
                <Display label="Longueur d'onde" value={wavelength} unit=" nm" color={`hsl(${wavelength / 7.8}, 80%, 60%)`} dark={dark} info="λ = hc/ΔE. La couleur du photon émis/absorbé." />
                <Display label="Type" value={isEmission ? "Émission" : "Absorption"} color={isEmission ? "#fbbf24" : "#06b6d4"} dark={dark} info="Émission: descend. Absorption: monte." />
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