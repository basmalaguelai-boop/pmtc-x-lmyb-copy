// chim_pure_mixture — Pure substances vs mixtures identification.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const SUBSTANCES = [
  { id: "water", name: "Eau distillée", formula: "H₂O", type: "pure", color: "#06b6d4", desc: "Eau pure: un seul composant (H₂O)." },
  { id: "salt", name: "Sel", formula: "NaCl", type: "pure", color: "#f59e0b", desc: "Corps pur: un seul composant (NaCl)." },
  { id: "seawater", name: "Eau de mer", formula: "H₂O + NaCl + ...", type: "mixture", color: "#3b82f6", desc: "Mélange: eau + sel + minéraux." },
  { id: "air", name: "Air", formula: "N₂ + O₂ + CO₂", type: "mixture", color: "#94a3b8", desc: "Mélange homogène de gaz." },
  { id: "milk", name: "Lait", formula: "H₂O + graisses + ...", type: "mixture", color: "#f8fafc", desc: "Mélange hétérogène (lait + crème)." },
  { id: "iron", name: "Fer", formula: "Fe", type: "pure", color: "#64748b", desc: "Corps pur simple: un seul élément." },
  { id: "granite", name: "Granit", formula: "Quartz + Feldspath", type: "mixture", color: "#78716c", desc: "Mélange hétérogène de minéraux." },
  { id: "sugar", name: "Sucre", formula: "C₁₂H₂₂O₁₁", type: "pure", color: "#fde047", desc: "Corps pur composé: saccharose." },
];

const QUIZ = [
  { question: "Un corps pur a:", options: ["Plusieurs composants", "Un seul composant", "Pas de composant", "Du sel"], correct: 1, explanation: "Un corps pur = un seul composant (ex: eau pure H₂O, fer Fe)." },
  { question: "L'air est un:", options: ["Corps pur", "Mélange homogène de gaz", "Mélange hétérogène", "Liquide"], correct: 1, explanation: "L'air est un mélange homogène de N₂, O₂, CO₂, etc." },
  { question: "Un mélange hétérogène:", options: ["A une composition uniforme", "A des phases visibles", "Est toujours liquide", "Est un corps pur"], correct: 1, explanation: "Un mélange hétérogène a des phases distinctes visibles (ex: granite, lait)." },
];

export default function PureMixtureSim({ chapter, onBack }) {
  const [selected, setSelected] = useState("water");
  const [showQuiz, setShowQuiz] = useState(false);
  const current = SUBSTANCES.find(s => s.id === selected);

  return (
    <LabShell title="Corps purs et mélanges" description="Identifier les espèces chimiques" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Corps pur vs mélange" description="Un corps pur a un seul composant. Un mélange en a plusieurs (homogène = uniforme, hétérogène = phases visibles)." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Beaker */}
                  <path d="M100,40 L100,140 L220,140 L220,40" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="102" y="70" width="116" height="68" fill={current.color} opacity="0.3" />
                  {/* Molecules */}
                  {current.type === "pure" ? (
                    Array.from({ length: 8 }).map((_, i) => (
                      <motion.circle key={i} cx={110 + (i % 4) * 28} cy={85 + Math.floor(i / 4) * 30} r="6" fill={current.color}
                        animate={{ y: [85 + Math.floor(i / 4) * 30, 90 + Math.floor(i / 4) * 30, 85 + Math.floor(i / 4) * 30] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }} />
                    ))
                  ) : (
                    <>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <motion.circle key={i} cx={110 + i * 25} cy={90} r="6" fill="#06b6d4" opacity="0.6" />
                      ))}
                      {Array.from({ length: 3 }).map((_, i) => (
                        <motion.circle key={i} cx={115 + i * 30} cy={115} r="6" fill="#f59e0b" opacity="0.6" />
                      ))}
                    </>
                  )}
                  <text x="160" y="30" textAnchor="middle" fill={current.color} fontSize="10" fontWeight="bold">{current.formula}</text>
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUBSTANCES.map(s => (
                  <Button key={s.id} label={s.name} active={selected === s.id} color={s.color} dark={dark} onClick={() => setSelected(s.id)} />
                ))}
              </div>
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-sm font-bold" style={{ color: current.color }}>{current.name}</h3>
                  <span className={`ml-auto text-[10px] font-bold px-2 py-1 rounded-lg ${current.type === "pure" ? "bg-emerald-500/20 text-emerald-500" : "bg-amber-500/20 text-amber-500"}`}>
                    {current.type === "pure" ? "Corps pur" : "Mélange"}
                  </span>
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