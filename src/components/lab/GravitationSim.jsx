// phys_gravitation — Universal gravitation: F = G×m₁×m₂/d²
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La force de gravitation est:", options: ["Toujours attractive", "Toujours répulsive", "Parfois attractive", "Nulle"], correct: 0, explanation: "La gravitation est TOUJOURS attractive. C'est une force entre deux masses." },
  { question: "Que se passe-t-il si on double la distance?", options: ["La force double", "La force est divisée par 2", "La force est divisée par 4", "Pas de changement"], correct: 2, explanation: "F ∝ 1/d². Si la distance double, la force est divisée par 4." },
  { question: "Sur la Lune, le poids est:", options: ["Le même que sur Terre", "6× plus grand", "6× plus petit", "Nul"], correct: 2, explanation: "La Lune est 6× moins massive que la Terre. Le poids y est 6× plus petit." },
];

export default function GravitationSim({ chapter, onBack }) {
  const [m1, setM1] = useState(100);
  const [m2, setM2] = useState(100);
  const [distance, setDistance] = useState(50);
  const [showQuiz, setShowQuiz] = useState(false);

  const G = 6.674e-11;
  const force = (G * m1 * m2 * 1e6 / (distance * distance) * 1e9).toFixed(2); // scaled for display
  const weight = (m1 * 9.81).toFixed(1);
  const moonWeight = (m1 * 1.62).toFixed(1);

  return (
    <LabShell title="Gravitation universelle" description="F = G×m₁×m₂/d²" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Visualization */}
              <div className={`relative rounded-2xl border-2 p-4 overflow-hidden ${dark ? "bg-gradient-to-br from-indigo-900/30 to-slate-800/50 border-slate-700" : "bg-gradient-to-br from-indigo-50 to-slate-50 border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="La gravitation universelle" description="Deux masses s'attirent proportionnellement à leur masse et inversement au carré de leur distance." color="#8b5cf6" dark={dark} />
                </div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Stars */}
                  {Array.from({ length: 15 }).map((_, i) => (
                    <circle key={i} cx={Math.random() * 320} cy={Math.random() * 200} r="1" fill="white" opacity="0.3" />
                  ))}
                  {/* Mass 1 */}
                  <motion.circle cx="80" cy="100" r={10 + m1 / 20} fill="#3b82f6" opacity="0.7"
                    animate={{ r: 10 + m1 / 20 }} />
                  <text x="80" y="105" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">m₁</text>
                  {/* Mass 2 */}
                  <motion.circle cx={80 + distance * 2.4} cy="100" r={10 + m2 / 20} fill="#ef4444" opacity="0.7"
                    animate={{ cx: 80 + distance * 2.4, r: 10 + m2 / 20 }} />
                  <text x={80 + distance * 2.4} y="105" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">m₂</text>
                  {/* Force arrows */}
                  <motion.line x1="100" y1="100" x2={80 + distance * 2.4 - 20} y2="100" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 4"
                    animate={{ x2: 80 + distance * 2.4 - 20 }} />
                  <text x="160" y="90" textAnchor="middle" fill="#fbbf24" fontSize="8" fontWeight="bold">F</text>
                  {/* Distance indicator */}
                  <line x1="80" y1="140" x2={80 + distance * 2.4} y2="140" stroke="#94a3b8" strokeWidth="1" />
                  <text x={80 + distance * 1.2} y="155" textAnchor="middle" fill="#94a3b8" fontSize="7" fontWeight="bold">d = {distance}</text>
                </svg>
              </div>

              {/* Controls */}
              <Slider label="Masse 1 (m₁)" value={m1} min={10} max={500} unit=" kg" onChange={setM1} color="#3b82f6" dark={dark}
                info="Plus la masse est grande, plus la force est grande." />
              <Slider label="Masse 2 (m₂)" value={m2} min={10} max={500} unit=" kg" onChange={setM2} color="#ef4444" dark={dark}
                info="La force est proportionnelle au produit des deux masses." />
              <Slider label="Distance (d)" value={distance} min={20} max={120} unit="" onChange={setDistance} color="#fbbf24" dark={dark}
                info="La force diminue avec le carré de la distance. Double la distance = force ÷ 4." />

              {/* Data */}
              <div className="grid grid-cols-2 gap-3">
                <Display label="Force (F)" value={force} unit=" N" color="#fbbf24" dark={dark}
                  info="F = G×m₁×m₂/d². G = 6.67×10⁻¹¹ N⋅m²/kg²." />
                <Display label="Poids sur Terre" value={weight} unit=" N" color="#3b82f6" dark={dark}
                  info="P = m×g. Sur Terre, g = 9.81 m/s²." />
              </div>

              {/* Planet comparison */}
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-xs font-bold mb-2 text-violet-500">🌍 Comparaison du poids selon la planète</p>
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-center p-2 rounded-lg bg-blue-500/10">
                    <p className="text-lg">🌍</p>
                    <p className="text-xs font-bold text-blue-500">{weight} N</p>
                    <p className="text-[8px] text-slate-400">Terre (g=9.81)</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-slate-400/10">
                    <p className="text-lg">🌙</p>
                    <p className="text-xs font-bold text-slate-400">{moonWeight} N</p>
                    <p className="text-[8px] text-slate-400">Lune (g=1.62)</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-orange-500/10">
                    <p className="text-lg">🔴</p>
                    <p className="text-xs font-bold text-orange-500">{(m1 * 3.71).toFixed(1)} N</p>
                    <p className="text-[8px] text-slate-400">Mars (g=3.71)</p>
                  </div>
                </div>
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