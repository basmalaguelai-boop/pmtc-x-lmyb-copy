// ChromatoSim — Thin-layer chromatography. Spot deposits, calculate Rf.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const SPOTS = [
  { id: "A", color: "#ef4444", rf: 0.8, name: "Colorant rouge" },
  { id: "B", color: "#3b82f6", rf: 0.5, name: "Colorant bleu" },
  { id: "C", color: "#fbbf24", rf: 0.2, name: "Colorant jaune" },
];

const QUIZ = [
  { question: "Le Rf est:", options: ["distance tache / distance éluent", "distance éluent / distance tache", "la couleur", "la masse"], correct: 0, explanation: "Rf = distance parcourue par la tache / distance parcourue par l'éluent. Sans unité (0 à 1)." },
  { question: "La chromatographie sert à:", options: ["Chauffer", "Séparer les constituants d'un mélange", "Mesurer la masse", "Rien"], correct: 1, explanation: "La CCM sépare les constituants d'un mélange selon leur affinité pour l'éluent vs la plaque." },
  { question: "Un Rf élevé signifie:", options: ["La tache est peu mobile", "La tache est très mobile (polaire éluent)", "La tache est invisible", "Rien"], correct: 1, explanation: "Rf élevé = la tache a beaucoup migré. Elle est plus soluble dans l'éluent (moins fixée à la plaque)." },
];

export default function ChromatoSim({ chapter, onBack }) {
  const [eluentHeight, setEluentHeight] = useState(60);
  const [revealed, setRevealed] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Chromatographie sur Couche Mince (CCM)" description="Séparation et calcul du Rf" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La chromatographie" description="Rf = distance tache / distance éluent. Chaque colorant a un Rf caractéristique." color="#3b82f6" dark={dark} /></div>
                <svg viewBox="0 0 200 280" className="w-full max-w-xs mx-auto h-64">
                  <rect x="70" y="20" width="60" height="240" fill={dark ? "#1e293b" : "#f8fafc"} stroke="#94a3b8" strokeWidth="2" rx="3" />
                  <rect x="72" y={260 - eluentHeight * 2} width="56" height={eluentHeight * 2} fill="#3b82f6" opacity="0.2" />
                  <line x1="72" y1={260 - eluentHeight * 2} x2="128" y2={260 - eluentHeight * 2} stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 2" />
                  <line x1="72" y1="240" x2="128" y2="240" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 2" />
                  {SPOTS.map(s => {
                    const spotY = revealed ? 240 - (eluentHeight * 2 * s.rf) : 240;
                    return <motion.circle key={s.id} cx="100" cy={spotY} r="6" fill={s.color} opacity="0.8"
                      animate={{ cy: spotY }} transition={{ type: "spring" }} />;
                  })}
                  <text x="100" y="270" textAnchor="middle" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 8 }}>Dépôt</text>
                  <text x="140" y={260 - eluentHeight * 2 + 3} fill="#3b82f6" style={{ fontSize: 8 }}>Front éluent</text>
                </svg>
              </div>
              <Slider label="Hauteur éluent" value={eluentHeight} min={20} max={100} unit="" onChange={setEluentHeight} color="#3b82f6" dark={dark} info="L'éluent monte par capillarité. Il entraîne les taches à des hauteurs différentes." />
              <Button label={revealed ? "✓ Taches révélées" : "🔍 Révéler les taches"} active={revealed} color="#3b82f6" dark={dark} onClick={() => setRevealed(true)} />
              {revealed && (
                <div className="space-y-2">
                  {SPOTS.map(s => (
                    <div key={s.id} className={`flex items-center gap-2 p-2 rounded-xl ${dark ? "bg-slate-800/50" : "bg-slate-50"}`}>
                      <div className="w-4 h-4 rounded-full" style={{ background: s.color }} />
                      <span className={`text-xs ${dark ? "text-slate-300" : "text-slate-700"}`}>{s.name}</span>
                      <span className="text-xs font-bold text-amber-500 ml-auto">Rf = {s.rf}</span>
                    </div>
                  ))}
                </div>
              )}
              <Button label="📝 Quiz de validation" color="#3b82f6" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}