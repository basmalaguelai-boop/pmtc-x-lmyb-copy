// ImmunitySim — Immune response: phagocytosis and antibodies.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La phagocytose est:", options: ["La production d'anticorps", "L'absorption d'un microbe par un globule blanc", "La fièvre", "La vaccination"], correct: 1, explanation: "La phagocytose = un globule blanc (phagocyte) absorbe et détruit un microbe." },
  { question: "Les anticorps sont produits par:", options: ["Les phagocytes", "Les lymphocytes B (plasmocytes)", "Les globules rouges", "Le cœur"], correct: 1, explanation: "Les lymphocytes B se transforment en plasmocytes qui produisent des anticorps spécifiques." },
  { question: "Les anticorps sont:", options: ["Non-spécifiques", "Spécifiques d'un antigène", "Universels", "Inutiles"], correct: 1, explanation: "Chaque anticorps reconnaît un antigène spécifique (comme une clé dans une serrure)." },
];

export default function ImmunitySim({ chapter, onBack }) {
  const [phase, setPhase] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Réaction immunitaire" description="Phagocytose et anticorps" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'immunité" description="Phagocytose: un globule blanc absorbe le microbe. Anticorps: les lymphocytes B produisent des protéines spécifiques." color="#10b981" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Microbe */}
                  <motion.circle cx="60" cy="100" r="12" fill="#ef4444" animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1 }} />
                  <text x="60" y="104" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">Ag</text>
                  {/* Phagocyte */}
                  <motion.circle cx="160" cy="100" r="25" fill="#fbbf24" opacity="0.6" stroke="#f59e0b" strokeWidth="2"
                    animate={{ scale: phase === 1 ? [1, 1.2, 1] : 1 }} />
                  <text x="160" y="104" textAnchor="middle" fill="#92400e" fontSize="7" fontWeight="bold">Phago</text>
                  {/* Phagocytosis */}
                  {phase >= 1 && (
                    <motion.circle cx="60" cy="100" r="12" fill="#ef4444"
                      animate={{ cx: [60, 160], opacity: [1, 0] }} transition={{ duration: 1 }} />
                  )}
                  {/* Lymphocyte B */}
                  {phase >= 2 && <motion.circle cx="250" cy="60" r="15" fill="#8b5cf6" opacity="0.6" stroke="#7c3aed" strokeWidth="2"
                    initial={{ scale: 0 }} animate={{ scale: 1 }} />}
                  {phase >= 2 && <text x="250" y="64" textAnchor="middle" fill="white" fontSize="6" fontWeight="bold">LB</text>}
                  {/* Antibodies */}
                  {phase >= 2 && [...Array(5)].map((_, i) => (
                    <motion.g key={i}>
                      <circle cx={200 + i * 20} cy={150} r="4" fill="#10b981" opacity="0.7" />
                      <text x={200 + i * 20} y={153} textAnchor="middle" fill="white" fontSize="5" fontWeight="bold">Y</text>
                    </motion.g>
                  ))}
                  {/* Arrows */}
                  {phase >= 1 && <line x1="72" y1="100" x2="135" y2="100" stroke="#f59e0b" strokeWidth="1.5" markerEnd="url(#arrow)" />}
                </svg>
              </div>
              <div className="flex gap-2">
                <Button label="1. Contamination" active={phase === 0} color="#ef4444" dark={dark} onClick={() => setPhase(0)} />
                <Button label="2. Phagocytose" active={phase === 1} color="#fbbf24" dark={dark} onClick={() => setPhase(1)} />
                <Button label="3. Anticorps" active={phase === 2} color="#10b981" dark={dark} onClick={() => setPhase(2)} />
              </div>
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: (phase === 0 ? "#ef4444" : phase === 1 ? "#fbbf24" : "#10b981") + "40" }}>
                <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>
                  {phase === 0 && "🦠 Un microbe (antigène) pénètre dans l'organisme. Il est reconnu comme étranger."}
                  {phase === 1 && "🟡 Un phagocyte (globule blanc) absorbe et détruit le microbe par phagocytose."}
                  {phase === 2 && "🟢 Les lymphocytes B produisent des anticorps spécifiques qui neutralisent les microbes restants."}
                </p>
              </div>
              <Button label="📝 Quiz de validation" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}