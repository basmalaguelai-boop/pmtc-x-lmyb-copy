// GravityCompareSim — Compare weight on Earth vs Moon. P = m × g.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La masse d'un objet:", options: ["Change selon la planète", "Est constante partout", "Dépend de g", "Est nulle sur la Lune"], correct: 1, explanation: "La masse (kg) est constante partout. C'est la quantité de matière." },
  { question: "Le poids est:", options: ["Constant", "P = m × g (dépend de g)", "Égal à la masse", "Nul"], correct: 1, explanation: "P = m × g. Le poids dépend de g. Sur la Lune (g=1.62), on pèse 6× moins que sur Terre." },
  { question: "Sur la Lune, g vaut:", options: ["9.81 N/kg", "1.62 N/kg (6× moins)", "0", "100 N/kg"], correct: 1, explanation: "g_Lune = 1.62 N/kg, soit ~6× moins que sur Terre (9.81 N/kg)." },
];

export default function GravityCompareSim({ chapter, onBack }) {
  const [mass, setMass] = useState(10);
  const [showQuiz, setShowQuiz] = useState(false);
  const gEarth = 9.81, gMoon = 1.62;
  const pEarth = mass * gEarth, pMoon = mass * gMoon;

  return (
    <LabShell title="Gravitation & Poids — Terre vs Lune" description="P = m × g" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le poids vs la masse" description="La masse est constante. Le poids (P=m×g) dépend de l'intensité de la pesanteur g." color="#3b82f6" dark={dark} /></div>
                <div className="flex justify-around">
                  <div className="text-center">
                    <svg viewBox="0 0 120 150" className="w-28 h-36">
                      <motion.circle cx="60" cy="70" r="40" fill="#3b82f6" animate={{ scale: [1, 1.02, 1] }} transition={{ repeat: Infinity, duration: 3 }} />
                      <path d="M 30 60 Q 50 50 70 65 Q 85 55 90 70 Q 80 85 60 80 Q 40 85 30 60" fill="#10b981" opacity="0.7" />
                      <rect x="50" y="20" width="20" height="20" rx="3" fill="#fbbf24" style={{ transform: `scale(${1 + mass / 50})`, transformOrigin: "60px 30px" }} />
                      <motion.line x1="60" y1="40" x2="60" y2={40 + pEarth / 5} stroke="#ef4444" strokeWidth="3" markerEnd="url(#gravArrow)"
                        animate={{ y2: 40 + pEarth / 5 }} />
                    </svg>
                    <p className="text-sm font-bold text-blue-500 mt-1">🌍 Terre</p>
                    <p className="text-lg font-bold text-red-500">{pEarth.toFixed(1)} N</p>
                  </div>
                  <div className="text-center">
                    <svg viewBox="0 0 120 150" className="w-28 h-36">
                      <circle cx="60" cy="70" r="35" fill="#94a3b8" />
                      <circle cx="50" cy="60" r="5" fill="#64748b" opacity="0.5" />
                      <circle cx="70" cy="80" r="7" fill="#64748b" opacity="0.5" />
                      <rect x="50" y="25" width="20" height="20" rx="3" fill="#fbbf24" style={{ transform: `scale(${1 + mass / 50})`, transformOrigin: "60px 35px" }} />
                      <motion.line x1="60" y1="45" x2="60" y2={45 + pMoon / 5} stroke="#ef4444" strokeWidth="3" markerEnd="url(#gravArrow)"
                        animate={{ y2: 45 + pMoon / 5 }} />
                    </svg>
                    <p className="text-sm font-bold text-slate-400 mt-1">🌙 Lune</p>
                    <p className="text-lg font-bold text-red-500">{pMoon.toFixed(1)} N</p>
                  </div>
                  <defs><marker id="gravArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" /></marker></defs>
                </div>
              </div>
              <Slider label="Masse (m)" value={mass} min={1} max={50} unit=" kg" onChange={setMass} color="#fbbf24" dark={dark} info="La masse est constante. Elle ne change pas selon la planète." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Poids sur Terre" value={pEarth.toFixed(1)} unit=" N" color="#3b82f6" dark={dark} info="P = m × g. g_Terre = 9.81 N/kg." />
                <Display label="Poids sur Lune" value={pMoon.toFixed(1)} unit=" N" color="#94a3b8" dark={dark} info="P = m × g. g_Lune = 1.62 N/kg (6× moins)." />
              </div>
              <div className={`p-3 rounded-xl text-center ${dark ? "bg-slate-800/50" : "bg-slate-50"}`}>
                <p className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>Rapport Terre/Lune: {(gEarth / gMoon).toFixed(1)}×</p>
                <p className="text-sm font-bold text-violet-500">Sur Terre: {pEarth.toFixed(1)} N · Sur Lune: {pMoon.toFixed(1)} N</p>
              </div>
              <Button label="📝 Quiz de validation" color="#3b82f6" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}