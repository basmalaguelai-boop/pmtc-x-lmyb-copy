// phys_ultrasound — Ultrasound and medical imaging.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Les ultrasons sont des ondes:", options: ["Électromagnétiques", "Mécaniques (son)", "Lumineuses", "Radioactives"], correct: 1, explanation: "Les ultrasons sont des ondes sonores (> 20 kHz), inaudibles pour l'homme." },
  { question: "L'échographie utilise:", options: ["Rayons X", "Ultrasons", "Rayons gamma", "Lumière visible"], correct: 1, explanation: "L'échographie utilise des ultrasons (non-ionisants, sans danger)." },
  { question: "L'écho se produit quand:", options: ["Le son s'arrête", "Le son se réfléchit sur un obstacle", "Le son accélère", "Le son change de couleur"], correct: 1, explanation: "L'écho = réflexion du son sur un obstacle. On mesure le temps pour calculer la distance." },
];

export default function UltrasoundSim({ chapter, onBack }) {
  const [frequency, setFrequency] = useState(5);
  const [depth, setDepth] = useState(10);
  const [showQuiz, setShowQuiz] = useState(false);

  const speed = 1540; // m/s in tissue
  const timeToTarget = ((depth / 100) * 2 / speed * 1000).toFixed(2); // ms
  const resolution = (speed / (2 * frequency * 1000)).toFixed(2); // mm

  return (
    <LabShell title="Ultrasons et imagerie médicale" description="Échographie et écho" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les ultrasons" description="Les ultrasons (>20kHz) sont utilisés en échographie. Ils se réfléchissent sur les tissus pour créer une image." color="#06b6d4" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Probe */}
                  <rect x="20" y="80" width="30" height="40" rx="4" fill="#06b6d4" opacity="0.7" />
                  <text x="35" y="105" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">Sonde</text>
                  {/* Skin */}
                  <line x1="60" y1="20" x2="60" y2="180" stroke="#fbbf24" strokeWidth="2" />
                  <text x="70" y="30" fill="#fbbf24" fontSize="7" fontWeight="bold">Peau</text>
                  {/* Tissue layers */}
                  <rect x="60" y="20" width="260" height="160" fill="#f871c7" opacity="0.1" />
                  {/* Organ */}
                  <ellipse cx="250" cy="100" rx="30" ry="25" fill="#f871c7" opacity="0.3" stroke="#f871c7" strokeWidth="2" />
                  <text x="250" y="105" textAnchor="middle" fill="#f871c7" fontSize="7" fontWeight="bold">Organe</text>
                  {/* Ultrasound waves */}
                  {[0, 1, 2].map(i => (
                    <motion.circle key={i} cx="50" cy="100" r="5" fill="none" stroke="#06b6d4" strokeWidth="2"
                      animate={{ r: [5, 200], opacity: [0.8, 0] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }} />
                  ))}
                  {/* Echo return */}
                  <motion.circle cx="220" cy="100" r="3" fill="#ef4444"
                    animate={{ cx: [220, 50], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 1 }} />
                </svg>
              </div>
              <Slider label="Fréquence" value={frequency} min={2} max={15} step={0.5} unit=" MHz" onChange={setFrequency} color="#06b6d4" dark={dark} info="Plus la fréquence est haute, meilleure est la résolution mais la pénétration diminue." />
              <Slider label="Profondeur de l'organe" value={depth} min={1} max={20} unit=" cm" onChange={setDepth} color="#f871c7" dark={dark} info="Plus l'organe est profond, plus l'ultrason met du temps à revenir." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Temps aller-retour" value={timeToTarget} unit=" ms" color="#06b6d4" dark={dark} info="t = 2d/v. v = 1540 m/s dans les tissus mous." />
                <Display label="Résolution" value={resolution} unit=" mm" color="#f871c7" dark={dark} info="Résolution = v/(2f). Plus la fréquence est haute, meilleure est la résolution." />
              </div>
              <Button label="📝 Quiz de validation" color="#06b6d4" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}