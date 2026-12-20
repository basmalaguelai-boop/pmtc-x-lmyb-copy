// chim_organic_mechanism — Organic reaction mechanisms (addition, substitution).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const MECHANISMS = [
  { id: "addition", name: "Addition", color: "#10b981", eq: "C₂H₄ + H₂ → C₂H₆", desc: "Une double liaison s'ouvre et deux atomes s'ajoutent. Ex: hydrogénation d'un alcène." },
  { id: "substitution", name: "Substitution", color: "#f59e0b", eq: "CH₄ + Cl₂ → CH₃Cl + HCl", desc: "Un atome remplace un autre. Ex: halogénation d'un alcane." },
  { id: "elimination", name: "Élimination", color: "#ef4444", eq: "C₂H₅OH → C₂H₄ + H₂O", desc: "Deux atomes sont retirés, formant une double liaison. Ex: déshydratation." },
  { id: "esterification", name: "Esterification", color: "#8b5cf6", eq: "Acide + Alcool → Ester + H₂O", desc: "Acide carboxylique + alcool → ester + eau. Réaction lente et limitée." },
];

const QUIZ = [
  { question: "L'addition s'applique aux:", options: ["Alcanes", "Alcènes (double liaison)", "Alcools", "Acides"], correct: 1, explanation: "L'addition ouvre une double liaison (alcène) et ajoute 2 atomes." },
  { question: "L'estérification produit:", options: ["Un ester + eau", "Du sel", "Du gaz", "Rien"], correct: 0, explanation: "Acide + alcool → ester + eau. Réaction limitée (équilibre)." },
  { question: "La substitution remplace:", options: ["Une molécule entière", "Un atome par un autre", "Une double liaison", "Rien"], correct: 1, explanation: "Un atome (ex: H) est remplacé par un autre (ex: Cl). Ex: CH₄ + Cl₂ → CH₃Cl + HCl." },
];

export default function OrganicMechanismSim({ chapter, onBack }) {
  const [selected, setSelected] = useState("addition");
  const [showQuiz, setShowQuiz] = useState(false);
  const current = MECHANISMS.find(m => m.id === selected);

  return (
    <LabShell title="Mécanismes réactionnels organiques" description="Addition, substitution, élimination" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les mécanismes organiques" description="Les réactions organiques: addition (double liaison), substitution (remplacement), élimination (retrait)." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Before */}
                  <text x="60" y="80" textAnchor="middle" fill="#ef4444" fontSize="9" fontWeight="bold">Avant</text>
                  <circle cx="60" cy="100" r="12" fill="#ef4444" opacity="0.6" />
                  <text x="60" y="104" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">A</text>
                  {current.id === "addition" && <circle cx="80" cy="100" r="12" fill="#3b82f6" opacity="0.6" />}
                  {current.id === "addition" && <text x="80" y="104" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">B</text>}
                  {/* Arrow */}
                  <text x="160" y="100" textAnchor="middle" fill={current.color} fontSize="16" fontWeight="bold">→</text>
                  <text x="160" y="120" textAnchor="middle" fill={current.color} fontSize="7" fontWeight="bold">{current.name}</text>
                  {/* After */}
                  <text x="260" y="80" textAnchor="middle" fill="#10b981" fontSize="9" fontWeight="bold">Après</text>
                  {current.id === "addition" && (
                    <>
                      <circle cx="240" cy="100" r="12" fill="#ef4444" opacity="0.6" />
                      <text x="240" y="104" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">A</text>
                      <line x1="252" y1="100" x2="268" y2="100" stroke="#94a3b8" strokeWidth="2" />
                      <circle cx="280" cy="100" r="12" fill="#3b82f6" opacity="0.6" />
                      <text x="280" y="104" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">B</text>
                    </>
                  )}
                  {current.id === "substitution" && (
                    <>
                      <circle cx="240" cy="100" r="12" fill="#ef4444" opacity="0.6" />
                      <text x="240" y="104" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">A</text>
                      <circle cx="280" cy="100" r="12" fill="#10b981" opacity="0.6" />
                      <text x="280" y="104" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">C</text>
                      <text x="310" y="104" textAnchor="middle" fill="#94a3b8" fontSize="7">+ B</text>
                    </>
                  )}
                  {current.id === "elimination" && (
                    <>
                      <circle cx="240" cy="100" r="12" fill="#ef4444" opacity="0.6" />
                      <text x="240" y="104" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">A</text>
                      <line x1="252" y1="100" x2="268" y2="100" stroke="#94a3b8" strokeWidth="2" />
                      <line x1="252" y1="96" x2="268" y2="96" stroke="#94a3b8" strokeWidth="2" />
                      <text x="300" y="104" textAnchor="middle" fill="#94a3b8" fontSize="7">+ B</text>
                    </>
                  )}
                  {current.id === "esterification" && (
                    <>
                      <circle cx="240" cy="100" r="12" fill="#8b5cf6" opacity="0.6" />
                      <text x="240" y="104" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">Ester</text>
                      <text x="280" y="104" textAnchor="middle" fill="#06b6d4" fontSize="7" fontWeight="bold">+ H₂O</text>
                    </>
                  )}
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {MECHANISMS.map(m => (
                  <Button key={m.id} label={m.name} active={selected === m.id} color={m.color} dark={dark} onClick={() => setSelected(m.id)} />
                ))}
              </div>
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
                <p className="text-lg font-bold font-code" style={{ color: current.color }}>{current.eq}</p>
              </div>
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
                <h3 className="text-sm font-bold mb-1" style={{ color: current.color }}>{current.name}</h3>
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