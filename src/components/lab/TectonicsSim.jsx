// TectonicsSim — Subduction and oceanic ridge interactive model.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Aux dorsales océaniques:", options: ["Deux plaques convergent", "Deux plaques s'écartent (création de lithosphère)", "Rien ne se passe", "Subduction"], correct: 1, explanation: "Aux dorsales, deux plaques s'écartent. Le magma remonte et crée de la nouvelle lithosphère." },
  { question: "La subduction est:", options: ["Une plaque qui remonte", "Une plaque qui plonge sous une autre", "Une dorsale", "Un volcan"], correct: 1, explanation: "En subduction, une plaque (océanique, dense) plonge sous une autre (continentale, légère)." },
  { question: "Les plaques tectoniques flottent sur:", options: ["L'eau", "Le manteau (asthénosphère)", "L'air", "Rien"], correct: 1, explanation: "Les plaques lithosphériques flottent sur l'asthénosphère (manteau visqueux)." },
];

export default function TectonicsSim({ chapter, onBack }) {
  const [divergence, setDivergence] = useState(50);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Tectonique des Plaques" description="Subduction et dorsale océanique" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La tectonique des plaques" description="Dorsale: les plaques s'écartent, magma remonte. Subduction: une plaque plonge sous l'autre." color="#3b82f6" dark={dark} /></div>
                <svg viewBox="0 0 400 250" className="w-full h-56">
                  <rect x="0" y="150" width="400" height="100" fill="#7c2d12" opacity="0.4" />
                  <text x="10" y="240" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 9 }}>Manteau</text>
                  <path d={`M 0 120 L ${200 - divergence} 120 L ${200 - divergence / 2} 150 L 0 150 Z`} fill={dark ? "#334155" : "#64748b"} />
                  <path d={`M ${200 + divergence} 120 L 400 120 L 400 150 L ${200 + divergence / 2} 150 Z`} fill={dark ? "#334155" : "#64748b"} />
                  <path d={`M ${200 + divergence} 120 L ${250 + divergence} 150 L ${280 + divergence} 200`} fill="none" stroke="#ef4444" strokeWidth="3" />
                  <motion.path d={`M ${200 - divergence / 2} 150 L ${200} 120 L ${200 + divergence / 2} 150`} fill="#fbbf24" opacity="0.7"
                    animate={{ opacity: [0.5, 0.8, 0.5] }} transition={{ repeat: Infinity, duration: 1 }} />
                  <line x1={200} y1="200" x2={200} y2="140" stroke="#ef4444" strokeWidth="2" markerEnd="url(#tectArrow)" />
                  <rect x="0" y="100" width="400" height="20" fill="#3b82f6" opacity="0.3" />
                  <text x={200} y="110" textAnchor="middle" fill="#3b82f6" style={{ fontSize: 9, fontWeight: 700 }}>Dorsale</text>
                  <text x={300 + divergence} y="115" textAnchor="middle" fill="#ef4444" style={{ fontSize: 9, fontWeight: 700 }}>Subduction</text>
                  <defs><marker id="tectArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" /></marker></defs>
                </svg>
              </div>
              <Slider label="Vitesse de divergence" value={divergence} min={0} max={80} unit=" mm/an" onChange={setDivergence} color="#3b82f6" dark={dark} info="Vitesse d'écartement des plaques à la dorsale (typique: 2-10 cm/an)." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Dorsale" value="Création" color="#fbbf24" dark={dark} info="Aux dorsales, le magma remonte et crée de la nouvelle croûte océanique." />
                <Display label="Subduction" value="Destruction" color="#ef4444" dark={dark} info="En subduction, une plaque plonge et est recyclée dans le manteau." />
              </div>
              <Button label="📝 Quiz de validation" color="#3b82f6" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}