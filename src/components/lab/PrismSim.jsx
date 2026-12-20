// PrismSim — Light dispersion through prism. White light → rainbow spectrum.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const SPECTRUM = [
  { color: "#ef4444", label: "Rouge", wavelength: 700 },
  { color: "#f97316", label: "Orange", wavelength: 620 },
  { color: "#fbbf24", label: "Jaune", wavelength: 580 },
  { color: "#22c55e", label: "Vert", wavelength: 530 },
  { color: "#3b82f6", label: "Bleu", wavelength: 470 },
  { color: "#7c3aed", label: "Indigo", wavelength: 440 },
  { color: "#a855f7", label: "Violet", wavelength: 400 },
];

const QUIZ = [
  { question: "Le prisme disperse la lumière car:", options: ["Chaque couleur a un indice n différent", "Le prisme est magique", "La lumière est nulle", "Rien"], correct: 0, explanation: "L'indice n dépend de la longueur d'onde. Le violet (λ courte) est plus dévié que le rouge (λ longue)." },
  { question: "Quelle couleur est la plus déviée?", options: ["Rouge", "Violet", "Jaune", "Vert"], correct: 1, explanation: "Le violet (λ=400nm) est le plus dévié car sa longueur d'onde est la plus courte." },
  { question: "La lumière blanche est:", options: ["Une seule couleur", "Un mélange de toutes les couleurs", "Du rouge", "Du bleu"], correct: 1, explanation: "La lumière blanche contient toutes les couleurs du spectre visible. Le prisme les sépare." },
];

export default function PrismSim({ chapter, onBack }) {
  const [showSpectrum, setShowSpectrum] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Prisme — Dispersion de la Lumière" description="Spectre de la lumière blanche" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La dispersion" description="Le prisme dévie chaque couleur différemment car l'indice n dépend de la longueur d'onde." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 400 250" className="w-full h-56">
                  <circle cx="40" cy="125" r="15" fill="#fff" stroke="#fbbf24" strokeWidth="2" />
                  <text x="40" y="160" textAnchor="middle" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 9 }}>Lumière blanche</text>
                  <line x1="55" y1="125" x2="180" y2="125" stroke="#fff" strokeWidth="3" />
                  <polygon points="200,80 240,170 160,170" fill={dark ? "#1e40af" : "#93c5fd"} opacity="0.4" stroke="#3b82f6" strokeWidth="2" />
                  {showSpectrum && SPECTRUM.map((s, i) => (
                    <motion.line key={s.color} x1="220" y1="150" x2="380" y2={100 + i * 18} stroke={s.color} strokeWidth="2.5" opacity="0.8"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: i * 0.1 }} />
                  ))}
                </svg>
              </div>
              <Button label={showSpectrum ? "Cacher le spectre" : "🔆 Disperser la lumière"} active={showSpectrum} color="#fbbf24" dark={dark} onClick={() => setShowSpectrum(!showSpectrum)} />
              {showSpectrum && (
                <div className="flex justify-center gap-1 flex-wrap">
                  {SPECTRUM.map(s => (
                    <div key={s.color} className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-lg" style={{ background: s.color }} />
                      <span className={`text-[8px] mt-0.5 ${dark ? "text-slate-400" : "text-slate-600"}`}>{s.label}</span>
                      <span className={`text-[7px] ${dark ? "text-slate-500" : "text-slate-400"}`}>{s.wavelength}nm</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Display label="Couleur la + déviée" value="Violet" color="#a855f7" dark={dark} info="Le violet (λ=400nm) est le plus dévié car sa longueur d'onde est la plus courte." />
                <Display label="Couleur la - déviée" value="Rouge" color="#ef4444" dark={dark} info="Le rouge (λ=700nm) est le moins dévié car sa longueur d'onde est la plus longue." />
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