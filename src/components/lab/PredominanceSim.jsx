// chim_predominance — Predominance diagrams (acid-base).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const ACIDS = [
  { id: "acetic", name: "Acide acétique", formula: "CH₃COOH", pKa: 4.8, base: "CH₃COO⁻", color: "#f59e0b" },
  { id: "carbonic", name: "Acide carbonique", formula: "H₂CO₃", pKa: 6.4, base: "HCO₃⁻", color: "#06b6d4" },
  { id: "ammonium", name: "Ion ammonium", formula: "NH₄⁺", pKa: 9.2, base: "NH₃", color: "#8b5cf6" },
];

const QUIZ = [
  { question: "Si pH < pKa, l'espèce prédominante est:", options: ["La base", "L'acide", "Les deux", "Rien"], correct: 1, explanation: "Si pH < pKa: l'acide (AH) prédomine. Si pH > pKa: la base (A⁻) prédomine." },
  { question: "Si pH = pKa:", options: ["Acide seul", "Base seule", "[AH] = [A⁻] (50/50)", "Rien"], correct: 2, explanation: "À pH = pKa, les concentrations d'acide et de base conjuguée sont égales." },
  { question: "Le diagramme de prédominance montre:", options: ["La température", "Quelle espèce domine selon le pH", "La couleur", "La concentration"], correct: 1, explanation: "Le diagramme indique quelle espèce (acide ou base) est majoritaire en fonction du pH." },
];

export default function PredominanceSim({ chapter, onBack }) {
  const [acid, setAcid] = useState("acetic");
  const [pH, setPH] = useState(7);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = ACIDS.find(a => a.id === acid);

  const acidPct = pH < current.pKa ? 100 : pH === current.pKa ? 50 : 0;
  const basePct = 100 - acidPct;
  const predominant = pH < current.pKa ? current.formula : current.base;

  return (
    <LabShell title="Diagramme de prédominance" description="Acide-base selon le pH" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le diagramme de prédominance" description="Il indique quelle espèce (acide ou base conjuguée) est majoritaire en fonction du pH." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* pH scale */}
                  <rect x="20" y="120" width="280" height="20" rx="4" fill="url(#phGradient)" />
                  <defs>
                    <linearGradient id="phGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#ef4444" />
                      <stop offset="50%" stopColor="#fbbf24" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                  </defs>
                  {/* pH labels */}
                  {[0, 2, 4, 6, 8, 10, 12, 14].map(p => (
                    <text key={p} x={20 + (p / 14) * 280} y="155" textAnchor="middle" fill={dark ? "#94a3b8" : "#64748b"} fontSize="7" fontWeight="bold">{p}</text>
                  ))}
                  {/* pH marker */}
                  <motion.line x1={20 + (pH / 14) * 280} y1="100" x2={20 + (pH / 14) * 280} y2="120" stroke={dark ? "white" : "#1e293b"} strokeWidth="2" />
                  <circle cx={20 + (pH / 14) * 280} cy="100" r="6" fill={dark ? "white" : "#1e293b"} />
                  {/* pKa marker */}
                  <line x1={20 + (current.pKa / 14) * 280} y1="80" x2={20 + (current.pKa / 14) * 280} y2="120" stroke={current.color} strokeWidth="2" strokeDasharray="3 3" />
                  <text x={20 + (current.pKa / 14) * 280} y="75" textAnchor="middle" fill={current.color} fontSize="8" fontWeight="bold">pKa={current.pKa}</text>
                  {/* Predominance zones */}
                  <text x="80" y="50" textAnchor="middle" fill="#ef4444" fontSize="9" fontWeight="bold" opacity={pH < current.pKa ? 1 : 0.3}>{current.formula}</text>
                  <text x="240" y="50" textAnchor="middle" fill="#3b82f6" fontSize="9" fontWeight="bold" opacity={pH > current.pKa ? 1 : 0.3}>{current.base}</text>
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {ACIDS.map(a => (
                  <Button key={a.id} label={a.name} active={acid === a.id} color={a.color} dark={dark} onClick={() => setAcid(a.id)} />
                ))}
              </div>
              <Slider label="pH de la solution" value={pH} min={0} max={14} step={0.1} onChange={setPH} color={`hsl(${pH * 18}, 80%, 60%)`} dark={dark} info="Le pH détermine quelle espèce prédomine. < pKa: acide. > pKa: base." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="pKa" value={current.pKa} color={current.color} dark={dark} info="Le pKa est le pH où [acide] = [base]. C'est le point de transition." />
                <Display label="Espèce prédominante" value={predominant} color={pH < current.pKa ? "#ef4444" : "#3b82f6"} dark={dark} info="L'espèce prédominante dépend du pH par rapport au pKa." />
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