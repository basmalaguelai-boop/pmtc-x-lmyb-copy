// chim_vsepr — Molecular geometry (VSEPR theory).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const MOLECULES = [
  { id: "linear", formula: "CO₂", name: "Linéaire", angle: 180, color: "#3b82f6", atoms: 2, desc: "2 zones d'électrons, 0 doublet non liant. Angle: 180°. Ex: CO₂." },
  { id: "trigonal", formula: "BF₃", name: "Triangulaire", angle: 120, color: "#10b981", atoms: 3, desc: "3 zones d'électrons, 0 doublet non liant. Angle: 120°. Ex: BF₃." },
  { id: "tetra", formula: "CH₄", name: "Tétraédrique", angle: 109.5, color: "#f59e0b", atoms: 4, desc: "4 zones d'électrons, 0 doublet non liant. Angle: 109.5°. Ex: CH₄ (méthane)." },
  { id: "pyramidal", formula: "NH₃", name: "Pyramidale", angle: 107, color: "#ef4444", atoms: 3, desc: "4 zones, 1 doublet non liant. Angle: 107° (plus petit que 109.5°). Ex: NH₃ (ammoniac)." },
  { id: "bent", formula: "H₂O", name: "Coudée (V)", angle: 104.5, color: "#06b6d4", atoms: 2, desc: "4 zones, 2 doublets non liants. Angle: 104.5° (le plus petit). Ex: H₂O (eau)." },
];

const QUIZ = [
  { question: "Quelle est la géométrie de CH₄?", options: ["Linéaire", "Tétraédrique", "Pyramidale", "Coudée"], correct: 1, explanation: "CH₄ a 4 zones d'électrons, 0 doublet non liant → tétraédrique, angle 109.5°." },
  { question: "Pourquoi l'angle de H₂O est-il plus petit que 109.5°?", options: ["L'oxygène est lourd", "Les doublets non liants repoussent plus", "L'hydrogène est petit", "Par hasard"], correct: 1, explanation: "Les 2 doublets non liants de l'oxygène repoussent les liaisons, réduisant l'angle à 104.5°." },
  { question: "Combien de doublets non liants a NH₃?", options: ["0", "1", "2", "3"], correct: 1, explanation: "NH₃ a 1 doublet non liant sur l'azote → géométrie pyramidale, angle 107°." },
];

export default function VseprSim({ chapter, onBack }) {
  const [selected, setSelected] = useState("tetra");
  const [showQuiz, setShowQuiz] = useState(false);
  const current = MOLECULES.find(m => m.id === selected);

  return (
    <LabShell title="Géométrie des molécules (VSEPR)" description="Théorie de la répulsion des doublets" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* 3D-like visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="La théorie VSEPR" description="Les doublets d'électrons (liants et non liants) se repoussent. La molécule adopte la forme qui minimise ces répulsions." color={current.color} dark={dark} />
                </div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Central atom */}
                  <circle cx="160" cy="100" r="14" fill={current.color} opacity="0.8" />
                  <text x="160" y="104" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">{current.formula.split(/[₀-₉]/)[0]}</text>
                  {/* Bonds */}
                  {Array.from({ length: current.atoms }).map((_, i) => {
                    const angle = (i / current.atoms) * 360 - 90;
                    const rad = angle * Math.PI / 180;
                    const x = 160 + Math.cos(rad) * 60;
                    const y = 100 + Math.sin(rad) * 60;
                    return (
                      <g key={i}>
                        <motion.line x1="160" y1="100" x2={x} y2={y} stroke="#94a3b8" strokeWidth="2"
                          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: i * 0.1 }} />
                        <motion.circle cx={x} cy={y} r="10" fill="#ef4444" opacity="0.7"
                          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 + 0.2 }} />
                      </g>
                    );
                  })}
                  {/* Angle indicator */}
                  {current.atoms >= 2 && (
                    <motion.path
                      d={`M ${160 + 30} ${100 - 10} A 30 30 0 0 0 ${160 + 30} ${100 + 10}`}
                      fill="none" stroke="#fbbf24" strokeWidth="1.5"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                  )}
                  <text x="200" y="100" fill="#fbbf24" fontSize="9" fontWeight="bold">{current.angle}°</text>
                </svg>
              </div>

              {/* Molecule selection */}
              <div className="flex flex-wrap gap-2">
                {MOLECULES.map(m => (
                  <button key={m.id} onClick={() => setSelected(m.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition ${selected === m.id ? "text-white" : dark ? "border-slate-700 bg-slate-800 text-slate-300" : "border-slate-200 bg-white text-slate-600"}`}
                    style={selected === m.id ? { background: m.color, borderColor: m.color } : {}}>
                    {m.formula} · {m.name}
                  </button>
                ))}
              </div>

              {/* Info */}
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-3 h-3 rounded-full" style={{ background: current.color }} />
                  <h3 className="text-sm font-bold" style={{ color: current.color }}>{current.formula} — {current.name}</h3>
                  <span className="ml-auto text-lg font-bold" style={{ color: current.color }}>{current.angle}°</span>
                </div>
                <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{current.desc}</p>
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