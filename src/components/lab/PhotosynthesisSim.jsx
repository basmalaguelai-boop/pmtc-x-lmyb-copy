// PhotosynthesisSim — Light & CO2 sliders affect O2 production in chloroplasts.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "L'équation de la photosynthèse est:", options: ["6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂", "CO₂ → O₂", "H₂O → O₂", "C₆H₁₂O₆ → CO₂"], correct: 0, explanation: "6CO₂ + 6H₂O + lumière → C₆H₁₂O₆ + 6O₂. La plante produit du glucose et de l'O₂." },
  { question: "La photosynthèse a lieu dans:", options: ["Les mitochondries", "Les chloroplastes", "Le noyau", "La membrane"], correct: 1, explanation: "La photosynthèse a lieu dans les chloroplastes, qui contiennent la chlorophylle." },
  { question: "Sans lumière, la photosynthèse:", options: ["Accélère", "S'arrête", "Continue normalement", "Produit du CO₂"], correct: 1, explanation: "La lumière est indispensable. Sans lumière, pas de photosynthèse." },
];

export default function PhotosynthesisSim({ chapter, onBack }) {
  const [light, setLight] = useState(70);
  const [co2, setCo2] = useState(50);
  const [o2, setO2] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    const target = Math.min((light / 100) * (co2 / 100) * 100, 100);
    const id = setInterval(() => {
      setO2(v => v < target ? v + 2 : v > target ? v - 2 : v);
    }, 50);
    return () => clearInterval(id);
  }, [light, co2]);

  return (
    <LabShell title="Photosynthèse — CO₂, Lumière & Chloroplaste" description="Production d'O₂ par les plantes" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-gradient-to-b from-amber-900/20 to-emerald-900/20 border-slate-700" : "bg-gradient-to-b from-amber-50 to-emerald-50 border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La photosynthèse" description="6CO₂ + 6H₂O + lumière → C₆H₁₂O₆ + 6O₂. La lumière et le CO₂ sont nécessaires." color="#10b981" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  <motion.circle cx="50" cy="30" r="18" fill="#fbbf24" opacity={light / 100}
                    animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
                  {[0, 1, 2, 3, 4].map(i => (
                    <motion.line key={i} x1="50" y1="48" x2={100 + i * 25} y2="120" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 2" opacity={light / 150}
                      animate={{ opacity: [light / 200, light / 100, light / 200] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} />
                  ))}
                  <ellipse cx="180" cy="130" rx="80" ry="40" fill={dark ? "#166534" : "#22c55e"} opacity="0.5" />
                  {[0, 1, 2].map(i => (
                    <ellipse key={i} cx={140 + i * 40} cy="130" rx="16" ry="10" fill="#16a34a" stroke="#15803d" strokeWidth="1" />
                  ))}
                  {[0, 1].map(i => (
                    <text key={`co2-${i}`} x={120 + i * 50} y="100" fill="#64748b" style={{ fontSize: 9, opacity: co2 / 100 }}>CO₂↓</text>
                  ))}
                  {Array.from({ length: Math.floor(o2 / 15) }).map((_, i) => (
                    <motion.circle key={`o2-${i}`} cx={140 + i * 25} cy={90 - i * 5} r="5" fill="#3b82f6" opacity="0.6"
                      animate={{ y: [90 - i * 5, 60 - i * 5], opacity: [0.6, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }} />
                  ))}
                </svg>
              </div>
              <Slider label="Lumière" value={light} min={0} max={100} unit="%" onChange={setLight} color="#fbbf24" dark={dark} info="La lumière est la source d'énergie de la photosynthèse." />
              <Slider label="CO₂" value={co2} min={0} max={100} unit="%" onChange={setCo2} color="#64748b" dark={dark} info="Le CO₂ est absorbé par les stomates des feuilles." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Production d'O₂" value={Math.round(o2)} unit="%" color="#3b82f6" dark={dark} info="L'O₂ est produit par les chloroplastes. Dépend de la lumière ET du CO₂." />
                <Display label="Glucose" value={Math.round(o2 * 0.1)} unit=" g/h" color="#10b981" dark={dark} info="Le glucose (C₆H₁₂O₆) est le sucre produit pour nourrir la plante." />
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