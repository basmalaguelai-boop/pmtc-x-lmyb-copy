// chim_electrolysis — Electrolysis: forced reaction with electric current.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "L'électrolyse est une transformation:", options: ["Spontanée", "Forcée (non spontanée)", "Naturelle", "Impossible"], correct: 1, explanation: "L'électrolyse force une réaction non-spontanée grâce à un courant électrique." },
  { question: "À la cathode (−), se produit:", options: ["L'oxydation", "La réduction", "Rien", "La fusion"], correct: 1, explanation: "À la cathode (-): réduction (gain d'électrons). À l'anode (+): oxydation." },
  { question: "L'électrolyse de l'eau produit:", options: ["O₂ seulement", "H₂ et O₂", "CO₂", "Rien"], correct: 1, explanation: "2H₂O → 2H₂ + O₂. H₂ à la cathode, O₂ à l'anode." },
];

export default function ElectrolysisSim({ chapter, onBack }) {
  const [voltage, setVoltage] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const active = voltage >= 1.23;

  return (
    <LabShell title="Électrolyse (évolution forcée)" description="Transformer avec un courant" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'électrolyse" description="L'électrolyse force une réaction non-spontanée. Cathode (-): réduction. Anode (+): oxydation." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Battery */}
                  <rect x="140" y="10" width="40" height="20" rx="4" fill="none" stroke="#fbbf24" strokeWidth="2" />
                  <text x="160" y="24" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="bold">{voltage}V</text>
                  {/* Wires */}
                  <line x1="140" y1="30" x2="80" y2="30" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="80" y1="30" x2="80" y2="80" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="180" y1="30" x2="240" y2="30" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="240" y1="30" x2="240" y2="80" stroke="#94a3b8" strokeWidth="2" />
                  {/* Electrodes */}
                  <rect x="75" y="80" width="10" height="60" fill="#94a3b8" />
                  <text x="80" y="75" textAnchor="middle" fill="#3b82f6" fontSize="8" fontWeight="bold">−</text>
                  <text x="80" y="155" textAnchor="middle" fill="#3b82f6" fontSize="7" fontWeight="bold">Cathode</text>
                  <rect x="235" y="80" width="10" height="60" fill="#94a3b8" />
                  <text x="240" y="75" textAnchor="middle" fill="#ef4444" fontSize="8" fontWeight="bold">+</text>
                  <text x="240" y="155" textAnchor="middle" fill="#ef4444" fontSize="7" fontWeight="bold">Anode</text>
                  {/* Water */}
                  <rect x="40" y="80" width="240" height="70" fill="#06b6d4" opacity="0.15" />
                  {/* Gas bubbles */}
                  {active && [...Array(5)].map((_, i) => (
                    <motion.circle key={i} cx={80} cy={135} r="3" fill="#3b82f6" opacity="0.6"
                      animate={{ cy: [135, 90], opacity: [0.6, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }} />
                  ))}
                  {active && [...Array(5)].map((_, i) => (
                    <motion.circle key={i} cx={240} cy={135} r="3" fill="#ef4444" opacity="0.6"
                      animate={{ cy: [135, 90], opacity: [0.6, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }} />
                  ))}
                  {active && <text x="80" y="170" textAnchor="middle" fill="#3b82f6" fontSize="7" fontWeight="bold">H₂ ↑</text>}
                  {active && <text x="240" y="170" textAnchor="middle" fill="#ef4444" fontSize="7" fontWeight="bold">O₂ ↑</text>}
                </svg>
              </div>
              <Slider label="Tension appliquée" value={voltage} min={0} max={5} step={0.1} unit=" V" onChange={setVoltage} color="#fbbf24" dark={dark} info="Il faut au moins 1.23V pour électrolyser l'eau." />
              <div className={`p-3 rounded-xl text-xs ${active ? dark ? "bg-emerald-500/10 text-emerald-400" : "bg-emerald-50 text-emerald-600" : dark ? "bg-slate-700/30 text-slate-400" : "bg-slate-100 text-slate-500"}`}>
                {active ? "⚡ Électrolyse active! 2H₂O → 2H₂ + O₂" : "Tension insuffisante. Minimum: 1.23V"}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="Cathode (−)" value="H₂" color="#3b82f6" dark={dark} info="Réduction: 2H⁺ + 2e⁻ → H₂. L'hydrogène se forme à la cathode." />
                <Display label="Anode (+)" value="O₂" color="#ef4444" dark={dark} info="Oxydation: 2H₂O → O₂ + 4H⁺ + 4e⁻. L'oxygène se forme à l'anode." />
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