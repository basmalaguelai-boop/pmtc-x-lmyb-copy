// chim_mole_converter — Mole ↔ mass ↔ molecules converter.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, InfoDot, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const ELEMENTS = [
  { sym: "H", name: "Hydrogène", molar: 1, color: "#ef4444" },
  { sym: "C", name: "Carbone", molar: 12, color: "#64748b" },
  { sym: "O", name: "Oxygène", molar: 16, color: "#3b82f6" },
  { sym: "Na", name: "Sodium", molar: 23, color: "#10b981" },
  { sym: "Fe", name: "Fer", molar: 56, color: "#f59e0b" },
];

const COMPOUNDS = [
  { formula: "H₂O", name: "Eau", molar: 18, color: "#06b6d4" },
  { formula: "CO₂", name: "Dioxyde de carbone", molar: 44, color: "#64748b" },
  { formula: "NaCl", name: "Sel", molar: 58.5, color: "#f59e0b" },
  { formula: "C₆H₁₂O₆", name: "Glucose", molar: 180, color: "#10b981" },
];

const QUIZ = [
  { question: "Combien d'entités y a-t-il dans 1 mole?", options: ["1000", "6.02×10²³", "1 million", "12"], correct: 1, explanation: "1 mole = 6.02×10²³ entités (nombre d'Avogadro)." },
  { question: "Qu'est-ce que la masse molaire?", options: ["Le poids d'un atome", "La masse d'une mole de substance", "Le volume", "La densité"], correct: 1, explanation: "La masse molaire (M) = masse d'une mole, en g/mol. Ex: H₂O = 18 g/mol." },
  { question: "Comment calcule-t-on le nombre de moles?", options: ["n = m × M", "n = m / M", "n = M / m", "n = m + M"], correct: 1, explanation: "n = m/M. Le nombre de moles = masse divisée par la masse molaire." },
];

export default function MoleConverterSim({ chapter, onBack }) {
  const [compound, setCompound] = useState(COMPOUNDS[0]);
  const [mass, setMass] = useState(36); // grams
  const [showQuiz, setShowQuiz] = useState(false);

  const moles = (mass / compound.molar).toFixed(3);
  const molecules = (parseFloat(moles) * 6.02e23).toExponential(2);

  return (
    <LabShell title="La mole et la masse molaire" description="Convertir masse, moles et molécules" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="La mole" description="La mole est l'unité de quantité de matière. 1 mole = 6.02×10²³ entités (nombre d'Avogadro)." color={compound.color} dark={dark} />
                </div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Scale visualization */}
                  <text x="80" y="30" textAnchor="middle" fill={dark ? "#e2e8f0" : "#1e293b"} fontSize="12" fontWeight="bold">{mass} g</text>
                  <motion.circle cx="80" cy="80" r={20 + mass / 10} fill={compound.color} opacity="0.3"
                    animate={{ r: 20 + mass / 10 }} />
                  <text x="80" y="85" textAnchor="middle" fill={compound.color} fontSize="10" fontWeight="bold">{compound.formula}</text>
                  {/* Arrow */}
                  <text x="160" y="85" textAnchor="middle" fill="#f59e0b" fontSize="20">→</text>
                  <text x="160" y="110" textAnchor="middle" fill="#f59e0b" fontSize="7">÷ M</text>
                  {/* Moles */}
                  <text x="240" y="30" textAnchor="middle" fill="#10b981" fontSize="12" fontWeight="bold">{moles} mol</text>
                  <motion.circle cx="240" cy="80" r="20" fill="#10b981" opacity="0.3" />
                  <text x="240" y="85" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold">n</text>
                  {/* Molecules */}
                  <text x="240" y="130" textAnchor="middle" fill="#06b6d4" fontSize="8" fontWeight="bold">{molecules}</text>
                </svg>
              </div>

              {/* Compound selection */}
              <div className="flex flex-wrap gap-2">
                {COMPOUNDS.map(c => (
                  <button key={c.formula} onClick={() => setCompound(c)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition ${compound.formula === c.formula ? "text-white" : dark ? "border-slate-700 bg-slate-800 text-slate-300" : "border-slate-200 bg-white text-slate-600"}`}
                    style={compound.formula === c.formula ? { background: c.color, borderColor: c.color } : {}}>
                    {c.formula}
                  </button>
                ))}
              </div>

              {/* Mass slider */}
              <Slider label="Masse (m)" value={mass} min={1} max={200} unit=" g" onChange={setMass} color={compound.color} dark={dark}
                info="La masse est ce qu'on pèse sur la balance. On la convertit en moles avec n = m/M." />

              {/* Data */}
              <div className="grid grid-cols-3 gap-2">
                <Display label="Masse molaire (M)" value={compound.molar} unit=" g/mol" color={compound.color} dark={dark}
                  info="La masse molaire est la masse d'une mole de la substance." />
                <Display label="Nombre de moles (n)" value={moles} unit=" mol" color="#10b981" dark={dark}
                  info="n = m/M. Le nombre de moles = masse / masse molaire." />
                <Display label="Nombre de molécules" value={molecules} color="#06b6d4" dark={dark}
                  info="N = n × Na. Na = 6.02×10²³ (nombre d'Avogadro)." />
              </div>

              {/* Formula */}
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-lg font-bold font-code text-amber-500">n = m / M</p>
                <p className={`text-xs mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>
                  {moles} = {mass} / {compound.molar}
                </p>
              </div>

              <Button label="📝 Quiz de validation" color={compound.color} dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}