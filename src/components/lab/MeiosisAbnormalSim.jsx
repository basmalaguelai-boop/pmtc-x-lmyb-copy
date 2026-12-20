// svt_meiosis_abnormal — Chromosomal abnormalities (nondisjunction).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La trisomie 21 est causée par:", options: ["Une mutation ponctuelle", "3 chromosomes 21 au lieu de 2", "Un chromosome manquant", "Un virus"], correct: 1, explanation: "La trisomie 21 = 3 chromosomes 21 (au lieu de 2) dus à une non-disjonction en méiose." },
  { question: "La non-disjonction se produit:", options: ["Avant la méiose", "Pendant la méiose (anaphase)", "Après la méiose", "Jamais"], correct: 1, explanation: "La non-disjonction = les chromosomes ne se séparent pas en anaphase I ou II de méiose." },
  { question: "La monosomie est:", options: ["3 chromosomes", "1 chromosome manquant", "Normal", "Bénéfique"], correct: 1, explanation: "La monosomie = un chromosome manquant (ex: Turner XO). Souvent létale." },
];

export default function MeiosisAbnormalSim({ chapter, onBack }) {
  const [nondisjunction, setNondisjunction] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Anomalies chromosomiques" description="Non-disjonction en méiose" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les anomalies chromosomiques" description="La non-disjonction en méiose produit des gamètes avec un nombre anormal de chromosomes (trisomie, monosomie)." color="#ef4444" dark={dark} /></div>
                <svg viewBox="0 0 320 220" className="w-full h-56">
                  {/* Parent cell */}
                  <ellipse cx="50" cy="40" rx="30" ry="25" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <circle cx="40" cy="35" r="5" fill="#ef4444" />
                  <circle cx="60" cy="35" r="5" fill="#ef4444" />
                  <text x="50" y="80" textAnchor="middle" fill="#94a3b8" fontSize="7" fontWeight="bold">2n (46)</text>
                  {/* Meiosis I */}
                  <line x1="90" y1="40" x2="120" y2="40" stroke="#94a3b8" strokeWidth="1" />
                  {/* After Meiosis I */}
                  {!nondisjunction ? (
                    <>
                      <ellipse cx="150" cy="25" rx="20" ry="18" fill="none" stroke="#94a3b8" strokeWidth="2" />
                      <circle cx="145" cy="22" r="4" fill="#ef4444" /><circle cx="155" cy="22" r="4" fill="#ef4444" />
                      <ellipse cx="150" cy="55" rx="20" ry="18" fill="none" stroke="#94a3b8" strokeWidth="2" />
                      <circle cx="145" cy="52" r="4" fill="#ef4444" /><circle cx="155" cy="52" r="4" fill="#ef4444" />
                    </>
                  ) : (
                    <>
                      <ellipse cx="150" cy="25" rx="20" ry="18" fill="none" stroke="#ef4444" strokeWidth="2" />
                      <circle cx="145" cy="22" r="4" fill="#ef4444" /><circle cx="155" cy="22" r="4" fill="#ef4444" /><circle cx="150" cy="28" r="4" fill="#ef4444" />
                      <ellipse cx="150" cy="55" rx="20" ry="18" fill="none" stroke="#94a3b8" strokeWidth="2" />
                    </>
                  )}
                  {/* Meiosis II */}
                  <line x1="180" y1="40" x2="210" y2="40" stroke="#94a3b8" strokeWidth="1" />
                  {/* Gametes */}
                  {!nondisjunction ? (
                    <>
                      <ellipse cx="240" cy="15" rx="15" ry="12" fill="none" stroke="#10b981" strokeWidth="2" />
                      <circle cx="240" cy="15" r="4" fill="#ef4444" /><text x="240" y="42" textAnchor="middle" fill="#10b981" fontSize="6" fontWeight="bold">n</text>
                      <ellipse cx="240" cy="35" rx="15" ry="12" fill="none" stroke="#10b981" strokeWidth="2" />
                      <circle cx="240" cy="35" r="4" fill="#ef4444" /><text x="240" y="62" textAnchor="middle" fill="#10b981" fontSize="6" fontWeight="bold">n</text>
                      <ellipse cx="240" cy="55" rx="15" ry="12" fill="none" stroke="#10b981" strokeWidth="2" />
                      <circle cx="240" cy="55" r="4" fill="#ef4444" /><text x="240" y="82" textAnchor="middle" fill="#10b981" fontSize="6" fontWeight="bold">n</text>
                      <ellipse cx="240" cy="75" rx="15" ry="12" fill="none" stroke="#10b981" strokeWidth="2" />
                      <circle cx="240" cy="75" r="4" fill="#ef4444" /><text x="240" y="102" textAnchor="middle" fill="#10b981" fontSize="6" fontWeight="bold">n</text>
                    </>
                  ) : (
                    <>
                      <ellipse cx="240" cy="15" rx="15" ry="12" fill="none" stroke="#ef4444" strokeWidth="2" />
                      <circle cx="235" cy="15" r="4" fill="#ef4444" /><circle cx="245" cy="15" r="4" fill="#ef4444" /><text x="240" y="42" textAnchor="middle" fill="#ef4444" fontSize="6" fontWeight="bold">n+1</text>
                      <ellipse cx="240" cy="35" rx="15" ry="12" fill="none" stroke="#ef4444" strokeWidth="2" />
                      <circle cx="235" cy="35" r="4" fill="#ef4444" /><circle cx="245" cy="35" r="4" fill="#ef4444" /><text x="240" y="62" textAnchor="middle" fill="#ef4444" fontSize="6" fontWeight="bold">n+1</text>
                      <ellipse cx="240" cy="55" rx="15" ry="12" fill="none" stroke="#94a3b8" strokeWidth="2" />
                      <text x="240" y="82" textAnchor="middle" fill="#94a3b8" fontSize="6" fontWeight="bold">0</text>
                      <ellipse cx="240" cy="75" rx="15" ry="12" fill="none" stroke="#94a3b8" strokeWidth="2" />
                      <text x="240" y="102" textAnchor="middle" fill="#94a3b8" fontSize="6" fontWeight="bold">0</text>
                    </>
                  )}
                  {/* Labels */}
                  <text x="50" y="100" textAnchor="middle" fill={dark ? "#e2e8f0" : "#1e293b"} fontSize="7" fontWeight="bold">Cellule mère</text>
                  <text x="150" y="100" textAnchor="middle" fill={dark ? "#e2e8f0" : "#1e293b"} fontSize="7" fontWeight="bold">Méiose I</text>
                  <text x="240" y="120" textAnchor="middle" fill={dark ? "#e2e8f0" : "#1e293b"} fontSize="7" fontWeight="bold">Gamètes</text>
                  {/* Result */}
                  {nondisjunction && (
                    <motion.text x="160" y="200" textAnchor="middle" fill="#ef4444" fontSize="9" fontWeight="bold" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      ⚠️ Trisomie (n+1) ou Monosomie (n-1)
                    </motion.text>
                  )}
                </svg>
              </div>
              <Button label={nondisjunction ? "⚠️ Non-disjonction: ON" : "Non-disjonction: OFF"} active={nondisjunction} color="#ef4444" dark={dark} onClick={() => setNondisjunction(!nondisjunction)} />
              <div className={`p-3 rounded-xl text-xs ${nondisjunction ? dark ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-600" : dark ? "bg-emerald-500/10 text-emerald-400" : "bg-emerald-50 text-emerald-600"}`}>
                {nondisjunction ? "⚠️ Les chromosomes ne se séparent pas → gamètes anormaux (n+1 ou n-1). Fécondation → trisomie ou monosomie." : "✓ Méiose normale: 4 gamètes à n chromosomes."}
              </div>
              <Button label="📝 Quiz de validation" color="#ef4444" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}