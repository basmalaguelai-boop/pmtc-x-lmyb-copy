// svt_geo_strata — Geological strata and relative dating.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le principe de superposition dit que:", options: ["La couche du haut est plus ancienne", "La couche du bas est plus ancienne", "Toutes les couches ont le même âge", "L'âge est aléatoire"], correct: 1, explanation: "En l'absence de retournement, la couche la plus basse est la plus ancienne (superposition)." },
  { question: "Le principe de recoupement:", options: ["Les fossiles datent les couches", "Une faille est plus jeune que les couches qu'elle coupe", "Les couches sont horizontales", "Rien"], correct: 1, explanation: "Une faille ou un filon est plus récent que les couches qu'il recoupe." },
  { question: "Les fossiles stratigraphiques:", options: ["Sont rares", "Permettent de dater les couches (biostratigraphie)", "Sont inutiles", "Datent par carbone 14"], correct: 1, explanation: "Les fossiles stratigraphiques (espèces à courte durée de vie) servent à dater les couches par biostratigraphie." },
];

export default function GeoStrataSim({ chapter, onBack }) {
  const [fault, setFault] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  const LAYERS = [
    { name: "Quaternaire", color: "#fbbf24", age: "2.5 Ma", fossils: "Homo sapiens" },
    { name: "Crétacé", color: "#10b981", age: "145 Ma", fossils: "Dinosaures, ammonites" },
    { name: "Jurassique", color: "#3b82f6", age: "201 Ma", fossils: "Dinosaures, ammonites" },
    { name: "Trias", color: "#ef4444", age: "252 Ma", fossils: "Premiers dinosaures" },
    { name: "Permien", color: "#8b5cf6", age: "298 Ma", fossils: "Reptiles" },
    { name: "Carbonifère", color: "#475569", age: "359 Ma", fossils: "Insectes géants" },
  ];

  return (
    <LabShell title="Chronologie relative des strates" description="Principes de superposition et recoupement" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La chronologie relative" description="On date les couches par superposition (bas = plus ancien) et recoupement (faille = plus récente)." color="#f59e0b" dark={dark} /></div>
                <svg viewBox="0 0 320 240" className="w-full h-60">
                  {LAYERS.map((layer, i) => {
                    const y = i * 35 + 10;
                    return (
                      <motion.g key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
                        <rect x="20" y={y} width="280" height="32" fill={layer.color} opacity="0.6" stroke={layer.color} strokeWidth="1" />
                        <text x="30" y={y + 20} fill={dark ? "white" : "#1e293b"} fontSize="9" fontWeight="bold">{layer.name}</text>
                        <text x="290" y={y + 20} textAnchor="end" fill={dark ? "#cbd5e1" : "#475569"} fontSize="7" fontWeight="bold">{layer.age}</text>
                      </motion.g>
                    );
                  })}
                  {/* Fault */}
                  {fault && (
                    <motion.line x1="180" y1="10" x2="200" y2="220" stroke="#ef4444" strokeWidth="3" strokeDasharray="6 3"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                  )}
                  {fault && <text x="210" y="120" fill="#ef4444" fontSize="8" fontWeight="bold">Faille</text>}
                </svg>
              </div>
              <Button label={fault ? "⚠️ Faille: ON" : "Faille: OFF"} active={fault} color="#ef4444" dark={dark} onClick={() => setFault(!fault)} />
              {fault && (
                <div className={`p-3 rounded-xl text-xs ${dark ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-600"}`}>
                  ⚠️ La faille recoupe toutes les couches → elle est plus récente que toutes les couches (principe de recoupement).
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Display label="Couche la + ancienne" value="Carbonifère" color="#475569" dark={dark} info="La couche la plus basse est la plus ancienne (principe de superposition)." />
                <Display label="Couche la + récente" value="Quaternaire" color="#fbbf24" dark={dark} info="La couche la plus haute est la plus récente." />
              </div>
              <Button label="📝 Quiz de validation" color="#f59e0b" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}