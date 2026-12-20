// chim_lewis_diagram — Lewis dot structures for molecules.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, InfoDot, Panel } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le schéma de Lewis montre:", options: ["Les noyaux", "Les électrons de valence (doublets)", "Les neutrons", "Les isotopes"], correct: 1, explanation: "Le schéma de Lewis représente les électrons de valence: doublets liants (lignes) et non liants (points)." },
  { question: "La règle de l'octet dit:", options: ["8 atomes", "8 électrons de valence pour la stabilité", "8 molécules", "8 liaisons"], correct: 1, explanation: "Les atomes cherchent à avoir 8 électrons de valence (octet) pour être stables (gaz rares)." },
  { question: "Une liaison double partage:", options: ["2 électrons", "4 électrons", "6 électrons", "8 électrons"], correct: 1, explanation: "Liaison simple: 2 électrons. Double: 4. Triple: 6. Plus de liaison = plus d'électrons partagés." },
];

const MOLECULES = [
  { id: "h2", formula: "H₂", name: "Dihydrogène", atoms: [{ sym: "H", x: 80, y: 100, dots: 1 }, { sym: "H", x: 240, y: 100, dots: 1 }], bonds: [{ from: 0, to: 1, type: "single" }], desc: "Liaison simple (2 électrons partagés). Chaque H a 2 électrons (duet)." },
  { id: "o2", formula: "O₂", name: "Dioxygène", atoms: [{ sym: "O", x: 80, y: 100, dots: 6 }, { sym: "O", x: 240, y: 100, dots: 6 }], bonds: [{ from: 0, to: 1, type: "double" }], desc: "Liaison double (4 électrons partagés). Chaque O a 8 électrons (octet)." },
  { id: "n2", formula: "N₂", name: "Diazote", atoms: [{ sym: "N", x: 80, y: 100, dots: 5 }, { sym: "N", x: 240, y: 100, dots: 5 }], bonds: [{ from: 0, to: 1, type: "triple" }], desc: "Liaison triple (6 électrons partagés). Chaque N a 8 électrons (octet)." },
  { id: "h2o", formula: "H₂O", name: "Eau", atoms: [{ sym: "O", x: 160, y: 100, dots: 6 }, { sym: "H", x: 80, y: 60, dots: 1 }, { sym: "H", x: 80, y: 140, dots: 1 }], bonds: [{ from: 0, to: 1, type: "single" }, { from: 0, to: 2, type: "single" }], desc: "2 liaisons simples. L'oxygène a 8 électrons (octet), chaque H a 2 (duet)." },
  { id: "co2", formula: "CO₂", name: "Dioxyde de carbone", atoms: [{ sym: "C", x: 160, y: 100, dots: 4 }, { sym: "O", x: 80, y: 100, dots: 6 }, { sym: "O", x: 240, y: 100, dots: 6 }], bonds: [{ from: 0, to: 1, type: "double" }, { from: 0, to: 2, type: "double" }], desc: "2 liaisons doubles. Le C et les 2 O ont tous 8 électrons (octet)." },
  { id: "ch4", formula: "CH₄", name: "Méthane", atoms: [{ sym: "C", x: 160, y: 100, dots: 4 }, { sym: "H", x: 160, y: 40, dots: 1 }, { sym: "H", x: 220, y: 130, dots: 1 }, { sym: "H", x: 100, y: 130, dots: 1 }, { sym: "H", x: 160, y: 160, dots: 1 }], bonds: [{ from: 0, to: 1, type: "single" }, { from: 0, to: 2, type: "single" }, { from: 0, to: 3, type: "single" }, { from: 0, to: 4, type: "single" }], desc: "4 liaisons simples. Le C a 8 électrons, chaque H a 2 (duet)." },
];

const BOND_LINES = { single: 1, double: 2, triple: 3 };

export default function LewisDiagramSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [selected, setSelected] = useState("h2o");
  const current = MOLECULES.find(m => m.id === selected);

  return (
    <LabShell title="Schéma de Lewis et stabilité" description="Liaisons et électrons de valence" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Molecule visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le schéma de Lewis" description="Le schéma de Lewis montre les électrons de valence (points) et les liaisons (traits). Règle du duet (H) et de l'octet (autres)." color="#10b981" dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              {/* Bonds */}
              {current.bonds.map((b, i) => {
                const a1 = current.atoms[b.from], a2 = current.atoms[b.to];
                const lines = BOND_LINES[b.type];
                const dx = a2.x - a1.x, dy = a2.y - a1.y;
                const len = Math.sqrt(dx * dx + dy * dy);
                const perpX = -dy / len * 4, perpY = dx / len * 4;
                return Array.from({ length: lines }).map((_, j) => {
                  const offset = (j - (lines - 1) / 2) * 8;
                  return <line key={`${i}-${j}`} x1={a1.x + perpX * offset} y1={a1.y + perpY * offset} x2={a2.x + perpX * offset} y2={a2.y + perpY * offset} stroke="#94a3b8" strokeWidth="2" />;
                });
              })}
              {/* Atoms with electron dots */}
              {current.atoms.map((a, i) => (
                <g key={i}>
                  <circle cx={a.x} cy={a.y} r={18} fill={dark ? "#1e293b" : "#f8fafc"} stroke="#475569" strokeWidth="1.5" />
                  <text x={a.x} y={a.y + 5} textAnchor="middle" fill={dark ? "#e2e8f0" : "#1e293b"} fontSize="14" fontWeight="bold">{a.sym}</text>
                  {/* Electron dots around atom */}
                  {Array.from({ length: a.dots }).map((_, j) => {
                    const angle = (j / a.dots) * Math.PI * 2 - Math.PI / 2;
                    return <circle key={j} cx={a.x + Math.cos(angle) * 24} cy={a.y + Math.sin(angle) * 24} r={2.5} fill="#f59e0b" />;
                  })}
                </g>
              ))}
            </svg>
          </div>

          {/* Molecule selection */}
          <Panel title="Choisis une molécule" dark={dark} color="#10b981">
            <div className="flex flex-wrap gap-2">
              {MOLECULES.map(m => (
                <Button key={m.id} label={m.formula} active={selected === m.id} color="#10b981" dark={dark} onClick={() => setSelected(m.id)} />
              ))}
            </div>
          </Panel>

          {/* Info */}
          <motion.div key={selected} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-2xl border-2 border-emerald-500/40 ${dark ? "bg-slate-800/50" : "bg-white"}`}>
            <h3 className="text-sm font-bold text-emerald-500 mb-1">{current.formula} — {current.name}</h3>
            <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{current.desc}</p>
          </motion.div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}