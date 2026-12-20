// chim_conductivity — Conductimetry: ion concentration and conductivity.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const IONS = [
  { id: "nacl", name: "NaCl", ions: ["Na⁺", "Cl⁻"], color: "#06b6d4", lambda: 12.6 },
  { id: "kcl", name: "KCl", ions: ["K⁺", "Cl⁻"], color: "#8b5cf6", lambda: 14.9 },
  { id: "hcl", name: "HCl", ions: ["H⁺", "Cl⁻"], color: "#ef4444", lambda: 42.6 },
  { id: "naoh", name: "NaOH", ions: ["Na⁺", "OH⁻"], color: "#f59e0b", lambda: 24.8 },
];

const QUIZ = [
  { question: "La conductivité dépend de:", options: ["La couleur", "La concentration en ions", "La température de l'air", "Rien"], correct: 1, explanation: "σ = Σ λᵢ × cᵢ. Plus d'ions = plus conducteur." },
  { question: "L'eau pure conduit-elle le courant?", options: ["Très bien", "Mal (très peu d'ions)", "Pas du tout", "Mieux que le cuivre"], correct: 1, explanation: "L'eau pure a très peu d'ions (H⁺ et OH⁻ à 10⁻⁷ mol/L). Elle conduit très peu." },
  { question: "Quel ion conduit le mieux?", options: ["Na⁺", "H⁺ (proton)", "Cl⁻", "K⁺"], correct: 1, explanation: "H⁺ a la conductivité molaire ionique la plus élevée (34.98 mS·m²/mol)." },
];

export default function ConductivitySim({ chapter, onBack }) {
  const [solution, setSolution] = useState("nacl");
  const [concentration, setConcentration] = useState(50);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = IONS.find(i => i.id === solution);

  const conductivity = (current.lambda * concentration / 50).toFixed(1); // mS/m

  return (
    <LabShell title="Conductimétrie" description="Concentration des ions en solution" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La conductimétrie" description="La conductivité σ dépend des ions et de leur concentration. Plus d'ions = plus conducteur." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Beaker */}
                  <path d="M80,40 L80,140 L240,140 L240,40" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="82" y="70" width="156" height="68" fill={current.color} opacity="0.2" />
                  {/* Electrodes */}
                  <line x1="110" y1="40" x2="110" y2="130" stroke="#94a3b8" strokeWidth="3" />
                  <line x1="210" y1="40" x2="210" y2="130" stroke="#94a3b8" strokeWidth="3" />
                  {/* Ions */}
                  {Array.from({ length: Math.min(12, Math.round(concentration / 8)) }).map((_, i) => (
                    <motion.circle key={i} cx={120 + (i % 4) * 22} cy={85 + Math.floor(i / 4) * 25} r="6" fill={i % 2 === 0 ? "#ef4444" : "#3b82f6"}
                      animate={{ cx: [120 + (i % 4) * 22, i % 2 === 0 ? 200 : 120] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.1 }} />
                  ))}
                  {/* Conductivity meter */}
                  <rect x="260" y="50" width="50" height="50" rx="4" fill="none" stroke="#10b981" strokeWidth="2" />
                  <text x="285" y="80" textAnchor="middle" fill="#10b981" fontSize="8" fontWeight="bold">{conductivity}</text>
                  <text x="285" y="92" textAnchor="middle" fill="#10b981" fontSize="6">mS/m</text>
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {IONS.map(i => (
                  <Button key={i.id} label={i.name} active={solution === i.id} color={i.color} dark={dark} onClick={() => setSolution(i.id)} />
                ))}
              </div>
              <Slider label="Concentration" value={concentration} min={1} max={100} unit=" mmol/L" onChange={setConcentration} color={current.color} dark={dark} info="Plus la concentration en ions est élevée, plus la solution est conductrice." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Conductivité (σ)" value={conductivity} unit=" mS/m" color="#10b981" dark={dark} info="σ = Σ λᵢ × cᵢ. Dépend de la nature et concentration des ions." />
                <Display label="Ions présents" value={current.ions.join(" + ")} color={current.color} dark={dark} info="Chaque ion a sa propre conductivité molaire ionique (λᵢ)." />
              </div>
              <Button label="📝 Quiz de validation" color={current.color} dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}