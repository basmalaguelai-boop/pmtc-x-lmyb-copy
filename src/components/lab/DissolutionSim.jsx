// chim_dissolution — Dissolution and concentration.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Qu'est-ce que la concentration massique?", options: ["Le volume de solution", "La masse de soluté par litre de solution", "La couleur", "La température"], correct: 1, explanation: "C = m/V. La concentration massique = masse du soluté divisée par le volume de la solution (g/L)." },
  { question: "Quand une solution est-elle saturée?", options: ["Quand elle est claire", "Quand le soluté ne se dissout plus", "Quand elle est chaude", "Quand elle est froide"], correct: 1, explanation: "Une solution est saturée quand le soluté ne peut plus se dissoudre. Le surplus reste solide." },
  { question: "Comment augmente-t-on la solubilité?", options: ["En refroidissant", "En chauffant", "En ajoutant plus de solvant", "En agitant"], correct: 1, explanation: "La plupart des solutés se dissolvent mieux à chaud (la température augmente la solubilité)." },
];

export default function DissolutionSim({ chapter, onBack }) {
  const [solute, setSolute] = useState(20); // grams
  const [volume, setVolume] = useState(100); // mL
  const [temp, setTemp] = useState(20); // °C
  const [stirring, setStirring] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  const maxSolubility = 35 + (temp - 20) * 0.8; // g per 100mL
  const maxForVolume = (maxSolubility / 100) * volume;
  const dissolved = Math.min(solute, maxForVolume);
  const undissolved = Math.max(0, solute - maxForVolume);
  const concentration = (dissolved / (volume / 1000)).toFixed(1); // g/L
  const isSaturated = undissolved > 0;

  return (
    <LabShell title="Dissolution et concentration massique" description="Soluté, solvant et saturation" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Beaker visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="La dissolution" description="Un soluté se dissout dans un solvant pour former une solution. La concentration = masse/volume." color="#06b6d4" dark={dark} />
                </div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Beaker */}
                  <path d="M80,40 L80,170 L240,170 L240,40" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  {/* Liquid */}
                  <rect x="82" y="80" width="156" height="88" fill="#06b6d4" opacity="0.2" />
                  {/* Dissolved particles */}
                  {Array.from({ length: Math.min(20, Math.round(dissolved / 2)) }).map((_, i) => (
                    <motion.circle key={i} cx={90 + Math.random() * 140} cy={90 + Math.random() * 70} r="3" fill="#f59e0b"
                      animate={stirring ? { cx: [90 + Math.random() * 140, 90 + Math.random() * 140], cy: [90 + Math.random() * 70, 90 + Math.random() * 70] } : {}}
                      transition={{ repeat: Infinity, duration: 1 }} />
                  ))}
                  {/* Undissolved solute */}
                  {undissolved > 0 && (
                    <motion.rect x="100" y="155" width="120" height={Math.min(15, undissolved / 2)} fill="#f59e0b" opacity="0.6"
                      animate={{ width: stirring ? [120, 100, 120] : 120 }} />
                  )}
                  {/* Labels */}
                  <text x="160" y="30" textAnchor="middle" fill={dark ? "#94a3b8" : "#64748b"} fontSize="8" fontWeight="bold">Bécher</text>
                </svg>
              </div>

              {/* Controls */}
              <Slider label="Masse de soluté (sel)" value={solute} min={0} max={60} unit=" g" onChange={setSolute} color="#f59e0b" dark={dark}
                info="Le soluté est la substance qui se dissout (ex: sel, sucre)." />
              <Slider label="Volume de solvant (eau)" value={volume} min={50} max={200} step={10} unit=" mL" onChange={setVolume} color="#06b6d4" dark={dark}
                info="Le solvant est le liquide qui dissout le soluté (ici l'eau)." />
              <Slider label="Température" value={temp} min={0} max={80} unit="°C" onChange={setTemp} color="#ef4444" dark={dark}
                info="Plus la température est élevée, plus la solubilité augmente." />

              <Button label={stirring ? "🥄 Agitation..." : "🥄 Agiter"} active={stirring} color="#06b6d4" dark={dark} onClick={() => setStirring(!stirring)} />

              {/* Data */}
              <div className="grid grid-cols-2 gap-3">
                <Display label="Concentration" value={concentration} unit=" g/L" color="#06b6d4" dark={dark}
                  info="C = m/V. La concentration massique est la masse dissoute par litre de solution." />
                <Display label="État" value={isSaturated ? "Saturée" : "Non saturée"} color={isSaturated ? "#ef4444" : "#10b981"} dark={dark}
                  info="Saturée = le soluté ne se dissout plus. Il reste au fond du bécher." />
              </div>

              {isSaturated && (
                <div className={`p-3 rounded-xl text-xs ${dark ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-600"}`}>
                  ⚠️ {undissolved.toFixed(1)} g de soluté non dissous. La solution est saturée. Chauffe ou ajoute du solvant pour dissoudre plus.
                </div>
              )}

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