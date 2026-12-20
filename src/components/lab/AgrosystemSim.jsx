// svt_agrosystem — Agrosystem productivity and matter flow.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Un agrosystème est:", options: ["Un écosystème naturel", "Un écosystème modifié pour l'agriculture", "Une forêt vierge", "Un désert"], correct: 1, explanation: "Un agrosystème est un écosystème artificialisé pour la production agricole (champs, élevages)." },
  { question: "Comment augmente-t-on la productivité?", options: ["En arrêtant de cultiver", "En ajoutant engrais, eau, pesticides", "En attendant", "En plantant moins"], correct: 1, explanation: "Engrais, irrigation, pesticides augmentent la productivité mais peuvent dégrader l'environnement." },
  { question: "Le rendement photosynthétique est d'environ:", options: ["1%", "5%", "50%", "90%"], correct: 1, explanation: "Seulement ~5% de l'énergie solaire est convertie en biomasse par les plantes." },
];

export default function AgrosystemSim({ chapter, onBack }) {
  const [fertilizer, setFertilizer] = useState(50);
  const [water, setWater] = useState(50);
  const [pesticides, setPesticides] = useState(30);
  const [showQuiz, setShowQuiz] = useState(false);

  const yield_ = Math.round((fertilizer * 0.3 + water * 0.4 + 20) * (1 - pesticides / 200));
  const impact = Math.round(fertilizer * 0.3 + pesticides * 0.5 + water * 0.1);

  return (
    <LabShell title="Production de matière dans un agrosystème" description="Productivité et impact environnemental" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-gradient-to-b from-emerald-900/20 to-amber-900/20 border-slate-700" : "bg-gradient-to-b from-emerald-50 to-amber-50 border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'agrosystème" description="Un agrosystème produit de la biomasse. Les intrants (engrais, eau) augmentent le rendement mais impactent l'environnement." color="#10b981" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Sun */}
                  <circle cx="50" cy="30" r="15" fill="#fbbf24" opacity="0.8" />
                  <text x="50" y="35" textAnchor="middle" fontSize="10">☀️</text>
                  {/* Sun rays to plants */}
                  {[0, 1, 2, 3].map(i => (
                    <motion.line key={i} x1="55" y1="40" x2="120" y2="80" stroke="#fbbf24" strokeWidth="1" opacity="0.3"
                      animate={{ opacity: [0.1, 0.4, 0.1] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }} />
                  ))}
                  {/* Crops */}
                  {Array.from({ length: 5 }).map((_, i) => (
                    <motion.rect key={i} x={100 + i * 25} y={120 - yield_ / 3} width="15" height={yield_ / 3} fill="#10b981" rx="2"
                      animate={{ height: yield_ / 3, y: 120 - yield_ / 3 }} />
                  ))}
                  {/* Ground */}
                  <rect x="0" y="120" width="320" height="80" fill="#92400e" opacity="0.3" />
                  {/* Water */}
                  {water > 30 && Array.from({ length: 3 }).map((_, i) => (
                    <motion.circle key={i} cx={200 + i * 20} cy="50" r="3" fill="#06b6d4"
                      animate={{ cy: [50, 120], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.3 }} />
                  ))}
                  {/* Fertilizer */}
                  {fertilizer > 30 && Array.from({ length: 4 }).map((_, i) => (
                    <circle key={i} cx={110 + i * 30} cy="140" r="2" fill="#f59e0b" opacity="0.6" />
                  ))}
                </svg>
              </div>
              <Slider label="Engrais (NPK)" value={fertilizer} min={0} max={100} unit="%" onChange={setFertilizer} color="#f59e0b" dark={dark} info="Les engrais apportent N, P, K pour la croissance des plantes." />
              <Slider label="Irrigation" value={water} min={0} max={100} unit="%" onChange={setWater} color="#06b6d4" dark={dark} info="L'eau est essentielle pour la photosynthèse et le transport des nutriments." />
              <Slider label="Pesticides" value={pesticides} min={0} max={100} unit="%" onChange={setPesticides} color="#ef4444" dark={dark} info="Les pesticides protègent les cultures mais dégradent la biodiversité." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Rendement" value={yield_} unit=" q/ha" color="#10b981" dark={dark} info="Le rendement = quantité produite par hectare." />
                <Display label="Impact environnemental" value={impact} unit="%" color={impact > 40 ? "#ef4444" : "#10b981"} dark={dark} info="Plus d'intrants = plus d'impact (pollution, eutrophisation)." />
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