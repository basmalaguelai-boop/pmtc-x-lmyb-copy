// phys_orbit — Gravitational field and satellite orbits.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Un satellite en orbite est:", options: ["Immobile", "En chute libre permanente", "Arrêté", "Loin de la Terre"], correct: 1, explanation: "Un satellite est en chute libre mais sa vitesse tangentielle le maintient en orbite." },
  { question: "Plus l'orbite est haute, plus la vitesse est:", options: ["Grande", "Petite", "Constante", "Nulle"], correct: 1, explanation: "Plus l'orbite est éloignée, plus la vitesse est petite (3ème loi de Kepler)." },
  { question: "La vitesse orbitale dépend de:", options: ["La masse du satellite", "La masse de la Terre et l'altitude", "La couleur", "Rien"], correct: 1, explanation: "v = √(GM/r). La vitesse ne dépend pas de la masse du satellite!" },
];

export default function OrbitSim({ chapter, onBack }) {
  const [altitude, setAltitude] = useState(400);
  const [showQuiz, setShowQuiz] = useState(false);

  const G = 6.674e-11;
  const M = 5.972e24;
  const R = 6371;
  const r = R + altitude;
  const v = Math.sqrt(G * M / (r * 1000)); // m/s
  const period = (2 * Math.PI * r * 1000 / v) / 60; // minutes

  return (
    <LabShell title="Champ gravitationnel et orbites" description="Satellites et mouvement orbital" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 overflow-hidden ${dark ? "bg-gradient-to-br from-slate-900 to-indigo-900/30 border-slate-700" : "bg-gradient-to-br from-slate-100 to-indigo-50 border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les orbites" description="Un satellite est en chute libre. v = √(GM/r). Plus haut = plus lent mais plus long à faire un tour." color="#3b82f6" dark={dark} /></div>
                <svg viewBox="0 0 320 240" className="w-full h-60">
                  {/* Stars */}
                  {Array.from({ length: 20 }).map((_, i) => (
                    <circle key={i} cx={Math.random() * 320} cy={Math.random() * 240} r="1" fill="white" opacity="0.3" />
                  ))}
                  {/* Earth */}
                  <circle cx="160" cy="120" r="40" fill="#3b82f6" opacity="0.8" />
                  <text x="160" y="125" textAnchor="middle" fontSize="12">🌍</text>
                  {/* Orbit */}
                  <ellipse cx="160" cy="120" rx={40 + altitude / 15} ry={40 + altitude / 15} fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 4" />
                  {/* Satellite */}
                  <motion.g
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: Math.max(2, period / 10), ease: "linear" }}
                    style={{ originX: "160px", originY: "120px" }}>
                    <circle cx={160 + 40 + altitude / 15} cy="120" r="5" fill="#fbbf24" />
                    <rect x={155 + 40 + altitude / 15} y="115" width="10" height="10" fill="#fbbf24" />
                  </motion.g>
                </svg>
              </div>
              <Slider label="Altitude du satellite" value={altitude} min={200} max={36000} step={100} unit=" km" onChange={setAltitude} color="#fbbf24" dark={dark} info="ISS: ~400km. GPS: ~20000km. Géostationnaire: ~36000km." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Vitesse orbitale" value={Math.round(v / 1000 * 10) / 10} unit=" km/s" color="#3b82f6" dark={dark} info="v = √(GM/r). La vitesse ne dépend pas de la masse du satellite!" />
                <Display label="Période orbitale" value={period < 100 ? period.toFixed(0) : (period / 60).toFixed(1)} unit={period < 100 ? " min" : " h"} color="#fbbf24" dark={dark} info="La période = temps pour faire un tour complet. Géostationnaire = 24h." />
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