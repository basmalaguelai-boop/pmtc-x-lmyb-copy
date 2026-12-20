// chim_dilution — Dilution: C₁V₁ = C₂V₂
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La formule de dilution est:", options: ["C₁V₁ = C₂V₂", "C₁ + C₂ = V", "C = m/V", "C₁/V₁ = C₂/V₂"], correct: 0, explanation: "C₁V₁ = C₂V₂. La quantité de matière est conservée lors d'une dilution." },
  { question: "Si on ajoute de l'eau, la concentration:", options: ["Augmente", "Diminue", "Reste identique", "Devient nulle"], correct: 1, explanation: "Ajouter du solvant dilue la solution: la concentration diminue." },
  { question: "Lors d'une dilution, la quantité de soluté:", options: ["Augmente", "Diminue", "Reste identique", "Devient nulle"], correct: 2, explanation: "On ajoute seulement du solvant. La quantité de soluté ne change pas." },
];

export default function DilutionSim({ chapter, onBack }) {
  const [c1, setC1] = useState(100); // g/L
  const [v1, setV1] = useState(10); // mL
  const [v2, setV2] = useState(50); // mL
  const [showQuiz, setShowQuiz] = useState(false);

  const c2 = (c1 * v1) / v2;
  const dilutionFactor = v2 / v1;

  return (
    <LabShell title="Dilution d'une solution aqueuse" description="C₁V₁ = C₂V₂" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La dilution" description="Diluer = ajouter du solvant (eau) pour diminuer la concentration. La quantité de soluté ne change pas." color="#06b6d4" dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Before */}
                  <path d="M30,50 L30,130 L90,130 L90,50" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="32" y="70" width="56" height="58" fill="#f59e0b" opacity={c1 / 200} />
                  <text x="60" y="40" textAnchor="middle" fill="#f59e0b" fontSize="8" fontWeight="bold">Solution mère</text>
                  <text x="60" y="150" textAnchor="middle" fill={dark ? "#e2e8f0" : "#1e293b"} fontSize="7" fontWeight="bold">C₁={c1} V₁={v1}mL</text>
                  {/* Arrow */}
                  <text x="130" y="90" textAnchor="middle" fill="#06b6d4" fontSize="16">→</text>
                  <text x="130" y="110" textAnchor="middle" fill="#06b6d4" fontSize="7" fontWeight="bold">+ eau</text>
                  {/* After */}
                  <path d="M170,50 L170,130 L270,130 L270,50" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="172" y="70" width="96" height="58" fill="#f59e0b" opacity={c2 / 200} />
                  <text x="220" y="40" textAnchor="middle" fill="#06b6d4" fontSize="8" fontWeight="bold">Solution diluée</text>
                  <text x="220" y="150" textAnchor="middle" fill={dark ? "#e2e8f0" : "#1e293b"} fontSize="7" fontWeight="bold">C₂={c2.toFixed(1)} V₂={v2}mL</text>
                </svg>
              </div>
              <Slider label="Concentration mère (C₁)" value={c1} min={10} max={200} unit=" g/L" onChange={setC1} color="#f59e0b" dark={dark} info="C₁ = concentration de la solution initiale (solution mère)." />
              <Slider label="Volume prélevé (V₁)" value={v1} min={5} max={50} step={5} unit=" mL" onChange={setV1} color="#8b5cf6" dark={dark} info="V₁ = volume de solution mère prélevé." />
              <Slider label="Volume final (V₂)" value={v2} min={v1} max={200} step={5} unit=" mL" onChange={setV2} color="#06b6d4" dark={dark} info="V₂ = volume total après ajout d'eau." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Concentration finale (C₂)" value={c2.toFixed(1)} unit=" g/L" color="#06b6d4" dark={dark} info="C₂ = C₁×V₁/V₂. La concentration diminue." />
                <Display label="Facteur de dilution" value={dilutionFactor.toFixed(1)} unit="×" color="#8b5cf6" dark={dark} info="Le facteur de dilution = V₂/V₁. Ici, la solution est diluée F fois." />
              </div>
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-xl font-bold font-code text-cyan-500">C₁ × V₁ = C₂ × V₂</p>
                <p className={`text-xs mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>{c1} × {v1} = {c2.toFixed(1)} × {v2}</p>
              </div>
              <Button label="📝 Quiz de validation" color="#06b6d4" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}