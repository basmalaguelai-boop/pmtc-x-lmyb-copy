// chim_polarity — Molecular polarity and hydrogen bonds.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const MOLECULES = [
  { id: "h2o", formula: "H₂O", polar: true, dipole: 1.85, color: "#06b6d4", desc: "L'eau est très polaire: l'oxygène attire les électrons. Liaisons H entre molécules." },
  { id: "co2", formula: "CO₂", polar: false, dipole: 0, color: "#64748b", desc: "CO₂ est non-polaire: les deux dipôles C=O s'annulent (symétrie)." },
  { id: "nh3", formula: "NH₃", polar: true, dipole: 1.47, color: "#8b5cf6", desc: "NH₃ est polaire: l'azote attire les électrons. Liaisons H possibles." },
  { id: "ch4", formula: "CH₄", polar: false, dipole: 0, color: "#10b981", desc: "CH₄ est non-polaire: symétrie tétraédrique, les dipôles s'annulent." },
  { id: "hcl", formula: "HCl", polar: true, dipole: 1.08, color: "#ef4444", desc: "HCl est polaire: le chlore attire les électrons vers lui." },
];

const QUIZ = [
  { question: "Une molécule est polaire si:", options: ["Elle est symétrique", "Les dipôles ne s'annulent pas", "Elle n'a pas d'atomes", "Elle est gazeuse"], correct: 1, explanation: "Une molécule est polaire si la somme des dipôles de liaison ne s'annule pas." },
  { question: "La liaison hydrogène se forme entre:", options: ["2 molécules d'eau", "2 métaux", "2 gaz rares", "Rien"], correct: 0, explanation: "Les liaisons H se forment entre H lié à N, O ou F et un autre atome électronégatif." },
  { question: "CO₂ est non-polaire car:", options: ["Il est lourd", "Les dipôles s'annulent (symétrie)", "Il n'a pas de liaisons", "Il est gazeux"], correct: 1, explanation: "CO₂ est linéaire et symétrique: les deux dipôles C=O s'annulent." },
];

export default function PolaritySim({ chapter, onBack }) {
  const [selected, setSelected] = useState("h2o");
  const [showQuiz, setShowQuiz] = useState(false);
  const current = MOLECULES.find(m => m.id === selected);

  return (
    <LabShell title="Polarité des molécules" description="Dipôles et liaisons hydrogène" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La polarité" description="Une liaison est polaire si les atomes ont une différence d'électronégativité. La molécule est polaire si les dipôles ne s'annulent pas." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Molecules with H-bonds */}
                  {current.id === "h2o" ? (
                    <>
                      {[0, 1, 2].map(i => {
                        const x = 80 + i * 80;
                        return (
                          <g key={i}>
                            <circle cx={x} cy="100" r="16" fill="#06b6d4" opacity="0.7" />
                            <text x={x} y="105" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">O</text>
                            <circle cx={x - 14} cy="80" r="8" fill="#ef4444" opacity="0.7" />
                            <text x={x - 14} y="84" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">H</text>
                            <circle cx={x + 14} cy="80" r="8" fill="#ef4444" opacity="0.7" />
                            <text x={x + 14} y="84" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">H</text>
                            {i < 2 && <motion.line x1={x + 14} y1="80" x2={x + 66} y2="80" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 3"
                              animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.3 }} />}
                            {i < 2 && <text x={x + 40} y="72" textAnchor="middle" fill="#fbbf24" fontSize="6" fontWeight="bold">Liaison H</text>}
                          </g>
                        );
                      })}
                    </>
                  ) : (
                    <>
                      <circle cx="160" cy="100" r="20" fill={current.color} opacity="0.7" />
                      <text x="160" y="105" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">{current.formula.split(/[₀-₉]/)[0]}</text>
                      {current.polar && (
                        <g>
                          <line x1="120" y1="100" x2="200" y2="100" stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrow)" />
                          <text x="210" y="105" fill="#ef4444" fontSize="9" fontWeight="bold">→ dipôle</text>
                        </g>
                      )}
                    </>
                  )}
                  {/* δ+ and δ- labels */}
                  {current.polar && <text x="160" y="160" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="bold">δ+ ← → δ−</text>}
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {MOLECULES.map(m => (
                  <Button key={m.id} label={m.formula} active={selected === m.id} color={m.color} dark={dark} onClick={() => setSelected(m.id)} />
                ))}
              </div>
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-sm font-bold" style={{ color: current.color }}>{current.formula}</h3>
                  <span className={`ml-auto text-[10px] font-bold px-2 py-1 rounded-lg ${current.polar ? "bg-red-500/20 text-red-500" : "bg-slate-500/20 text-slate-500"}`}>
                    {current.polar ? "Polaire" : "Non-polaire"}
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{current.desc}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="Moment dipolaire" value={current.dipole} unit=" D" color={current.polar ? "#ef4444" : "#64748b"} dark={dark} info="Le moment dipolaire (en Debye) mesure la polarité. 0 = non-polaire." />
                <Display label="Liaisons H" value={current.polar && (current.id === "h2o" || current.id === "nh3") ? "Oui" : "Non"} color="#fbbf24" dark={dark} info="Les liaisons H se forment entre H et N, O, F (atomes électronégatifs)." />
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