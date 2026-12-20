// chim_ph_titration — pH-metric titration curve.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le point d'équivalence est:", options: ["Au début", "Quand acide et base sont en proportions stœchiométriques", "À la fin", "Au pH 7"], correct: 1, explanation: "L'équivalence = proportions stœchiométriques. Le pH saute brusquement." },
  { question: "Au point d'équivalence d'un titrage fort-fort:", options: ["pH = 0", "pH = 7", "pH = 14", "pH = 1"], correct: 1, explanation: "Pour un titrage acide fort / base forte, le pH à l'équivalence est 7 (neutre)." },
  { question: "Comment repère-t-on l'équivalence?", options: ["Par la couleur", "Par le saut de pH (dérivée max)", "Par la température", "Par l'odeur"], correct: 1, explanation: "On repère l'équivalence par le saut de pH: la dérivée dpH/dV est maximale." },
];

export default function PhTitrationSim({ chapter, onBack }) {
  const [volume, setVolume] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  const equivVolume = 10; // mL
  // Simplified titration curve: acid strong + base strong
  const pH = volume === 0 ? 1 : volume < equivVolume ? 1 + 3 * (volume / equivVolume) : volume === equivVolume ? 7 : 7 + 6 * (1 - equivVolume / volume);
  const atEquiv = Math.abs(volume - equivVolume) < 0.5;

  return (
    <LabShell title="Titrage pH-métrique" description="Courbe de titrage et équivalence" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le titrage pH-métrique" description="On verse une base dans un acide (ou inverse). Le pH saute à l'équivalence (proportions stœchiométriques)." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Axes */}
                  <line x1="30" y1="180" x2="310" y2="180" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
                  <line x1="30" y1="20" x2="30" y2="180" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
                  {/* Y-axis labels (pH) */}
                  {[0, 7, 14].map(p => (
                    <text key={p} x="20" y={180 - p * 11.5 + 4} textAnchor="end" fill={dark ? "#94a3b8" : "#64748b"} fontSize="7" fontWeight="bold">{p}</text>
                  ))}
                  {/* X-axis labels (volume) */}
                  {[0, 5, 10, 15, 20].map(v => (
                    <text key={v} x={30 + v * 14} y="195" textAnchor="middle" fill={dark ? "#94a3b8" : "#64748b"} fontSize="7" fontWeight="bold">{v}</text>
                  ))}
                  {/* Titration curve */}
                  <motion.path
                    d={`M 30 169 ${Array.from({ length: 280 }).map((_, x) => {
                      const v = x / 14;
                      const ph = v === 0 ? 1 : v < equivVolume ? 1 + 3 * (v / equivVolume) : v === equivVolume ? 7 : 7 + 6 * (1 - equivVolume / v);
                      return `L ${30 + x} ${180 - ph * 11.5}`;
                    }).join(" ")}`}
                    fill="none" stroke="#8b5cf6" strokeWidth="2" />
                  {/* Current point */}
                  <circle cx={30 + volume * 14} cy={180 - pH * 11.5} r="5" fill="#fbbf24" />
                  {/* Equivalence point */}
                  <line x1={30 + equivVolume * 14} y1="20" x2={30 + equivVolume * 14} y2="180" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3 3" />
                  <text x={30 + equivVolume * 14} y="15" textAnchor="middle" fill="#ef4444" fontSize="7" fontWeight="bold">Équiv.</text>
                </svg>
              </div>
              <Slider label="Volume de base versé (V)" value={volume} min={0} max={20} step={0.5} unit=" mL" onChange={setVolume} color="#8b5cf6" dark={dark} info="On verse progressivement la solution titrante (base) dans l'acide." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="pH actuel" value={pH.toFixed(1)} color={pH < 4 ? "#ef4444" : pH < 10 ? "#f59e0b" : "#3b82f6"} dark={dark} info="Le pH augmente brusquement au point d'équivalence." />
                <Display label="Volume à l'équivalence" value={equivVolume} unit=" mL" color="#ef4444" dark={dark} info="V_eq = volume où acide et base sont en proportions stœchiométriques." />
              </div>
              {atEquiv && (
                <div className={`p-3 rounded-xl text-xs text-center font-bold ${dark ? "bg-red-500/20 text-red-400" : "bg-red-50 text-red-600"}`}>
                  ⚡ Point d'équivalence atteint! pH ≈ 7 (acide fort + base forte)
                </div>
              )}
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