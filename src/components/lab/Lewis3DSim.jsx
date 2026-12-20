// chim_lewis_3d — 3D Lewis structures with lone pairs.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const MOLECULES = [
  { id: "h2o", formula: "H₂O", central: "O", bonds: 2, lonePairs: 2, color: "#06b6d4", desc: "L'oxygène a 6 électrons de valence. 2 liaisons + 2 doublets non liants." },
  { id: "nh3", formula: "NH₃", central: "N", bonds: 3, lonePairs: 1, color: "#8b5cf6", desc: "L'azote a 5 électrons de valence. 3 liaisons + 1 doublet non liant." },
  { id: "ch4", formula: "CH₄", central: "C", bonds: 4, lonePairs: 0, color: "#10b981", desc: "Le carbone a 4 électrons de valence. 4 liaisons, 0 doublet non liant." },
  { id: "co2", formula: "CO₂", central: "C", bonds: 4, lonePairs: 0, color: "#64748b", desc: "Le carbone fait 2 doubles liaisons avec les oxygènes. 0 doublet sur C." },
];

const QUIZ = [
  { question: "Un doublet non liant est:", options: ["Une liaison", "Une paire d'électrons non engagée", "Un atome", "Un ion"], correct: 1, explanation: "Un doublet non liant = paire d'électrons de valence qui ne participe pas à une liaison." },
  { question: "Combien de doublets non liants sur O dans H₂O?", options: ["0", "1", "2", "3"], correct: 2, explanation: "L'oxygène a 6 e⁻ de valence. 2 liaisons (2e⁻) + 2 doublets non liants (4e⁻) = 6." },
  { question: "Le schéma de Lewis montre:", options: ["Les noyaux", "Les électrons de valence", "Les neutrons", "Les isotopes"], correct: 1, explanation: "Le schéma de Lewis représente les électrons de valence (liants et non liants)." },
];

export default function Lewis3DSim({ chapter, onBack }) {
  const [selected, setSelected] = useState("h2o");
  const [showLonePairs, setShowLonePairs] = useState(true);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = MOLECULES.find(m => m.id === selected);

  return (
    <LabShell title="Schéma de Lewis 3D" description="Doublets liants et non liants" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le schéma de Lewis" description="Le schéma de Lewis montre les électrons de valence: doublets liants (lignes) et non liants (paires de points)." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Central atom */}
                  <circle cx="160" cy="100" r="18" fill={current.color} opacity="0.8" />
                  <text x="160" y="105" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">{current.central}</text>
                  {/* Bonds */}
                  {Array.from({ length: current.bonds }).map((_, i) => {
                    const angle = (i / current.bonds) * 360 - 90;
                    const rad = angle * Math.PI / 180;
                    const x = 160 + Math.cos(rad) * 50;
                    const y = 100 + Math.sin(rad) * 50;
                    return (
                      <g key={i}>
                        <line x1="160" y1="100" x2={x} y2={y} stroke="#94a3b8" strokeWidth="2" />
                        {current.id === "co2" && <line x1="160" y1="100" x2={x} y2={y} stroke="#94a3b8" strokeWidth="2" transform="translate(2,2)" />}
                        <circle cx={x} cy={y} r="12" fill="#ef4444" opacity="0.7" />
                        <text x={x} y={y + 4} textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">H</text>
                      </g>
                    );
                  })}
                  {/* Lone pairs */}
                  {showLonePairs && Array.from({ length: current.lonePairs }).map((_, i) => {
                    const angle = (i / current.lonePairs) * 360 + 180;
                    const rad = angle * Math.PI / 180;
                    const x = 160 + Math.cos(rad) * 28;
                    const y = 100 + Math.sin(rad) * 28;
                    return (
                      <g key={i}>
                        <circle cx={x - 3} cy={y} r="2" fill="#fbbf24" />
                        <circle cx={x + 3} cy={y} r="2" fill="#fbbf24" />
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {MOLECULES.map(m => (
                  <Button key={m.id} label={m.formula} active={selected === m.id} color={m.color} dark={dark} onClick={() => setSelected(m.id)} />
                ))}
              </div>
              <Button label={showLonePairs ? "Doublets non liants: ON" : "Doublets non liants: OFF"} active={showLonePairs} color="#fbbf24" dark={dark} onClick={() => setShowLonePairs(!showLonePairs)} />
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
                <h3 className="text-sm font-bold mb-1" style={{ color: current.color }}>{current.formula}</h3>
                <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{current.desc}</p>
                <div className="flex gap-3 mt-2">
                  <span className="text-xs font-bold text-slate-400">Liaisons: <span style={{ color: "#94a3b8" }}>{current.bonds}</span></span>
                  <span className="text-xs font-bold text-slate-400">Doublets non liants: <span style={{ color: "#fbbf24" }}>{current.lonePairs}</span></span>
                </div>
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