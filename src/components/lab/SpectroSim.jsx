// chim_spectro — Spectrophotometry (Beer-Lambert law).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La loi de Beer-Lambert est:", options: ["A = ε×l×c", "A = c/V", "A = m/M", "A = F×d"], correct: 0, explanation: "A = ε×l×c. L'absorbance est proportionnelle à la concentration." },
  { question: "L'absorbance mesure:", options: ["La lumière transmise", "La lumière absorbée", "La température", "Le pH"], correct: 1, explanation: "L'absorbance A = log(I₀/I) mesure la fraction de lumière absorbée par la solution." },
  { question: "Si la concentration double, l'absorbance:", options: ["Divise par 2", "Double", "Reste identique", "Devient nulle"], correct: 1, explanation: "A est proportionnelle à c (Beer-Lambert). Si c double, A double." },
];

export default function SpectroSim({ chapter, onBack }) {
  const [concentration, setConcentration] = useState(50);
  const [wavelength, setWavelength] = useState(500);
  const [showQuiz, setShowQuiz] = useState(false);

  const absorbance = (concentration / 50 * 0.8 * (1 - Math.abs(wavelength - 550) / 200)).toFixed(2);
  const transmittance = Math.round(Math.pow(10, -parseFloat(absorbance)) * 100);

  return (
    <LabShell title="Spectrophotométrie (Beer-Lambert)" description="Absorbance et concentration" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La spectrophotométrie" description="L'absorbance A = ε×l×c (Beer-Lambert). Plus la solution est concentrée, plus elle absorbe." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Light source */}
                  <circle cx="30" cy="80" r="12" fill="#fbbf24" />
                  <text x="30" y="84" textAnchor="middle" fontSize="8">💡</text>
                  {/* Light beam */}
                  <motion.line x1="42" y1="80" x2="120" y2="80" stroke={`hsl(${wavelength}, 80%, 60%)`} strokeWidth="3"
                    animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1 }} />
                  {/* Cuvette */}
                  <rect x="120" y="50" width="40" height="60" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="122" y="52" width="36" height="56" fill={`hsl(${wavelength}, 80%, 60%)`} opacity={concentration / 200} />
                  {/* Transmitted light */}
                  <motion.line x1="162" y1="80" x2="240" y2="80" stroke={`hsl(${wavelength}, 80%, 60%)`} strokeWidth="3"
                    animate={{ opacity: transmittance / 100 }} />
                  {/* Detector */}
                  <rect x="240" y="60" width="40" height="40" rx="4" fill="none" stroke="#8b5cf6" strokeWidth="2" />
                  <text x="260" y="85" textAnchor="middle" fill="#8b5cf6" fontSize="8" fontWeight="bold">A={absorbance}</text>
                </svg>
              </div>
              <Slider label="Concentration (c)" value={concentration} min={1} max={100} unit=" mmol/L" onChange={setConcentration} color="#8b5cf6" dark={dark} info="Plus concentré = plus d'absorbance (Beer-Lambert)." />
              <Slider label="Longueur d'onde (λ)" value={wavelength} min={380} max={780} unit=" nm" onChange={setWavelength} color={`hsl(${wavelength}, 80%, 60%)`} dark={dark} info="Chaque solution absorbe à une longueur d'onde spécifique (couleur complémentaire)." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Absorbance (A)" value={absorbance} color="#8b5cf6" dark={dark} info="A = ε×l×c. Mesure la lumière absorbée." />
                <Display label="Transmittance (T)" value={transmittance} unit="%" color="#06b6d4" dark={dark} info="T = 10^(-A) × 100. Pourcentage de lumière transmise." />
              </div>
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-lg font-bold font-code text-violet-500">A = ε × l × c</p>
                <p className={`text-xs mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>ε = coefficient d'extinction · l = épaisseur · c = concentration</p>
              </div>
              <Button label="📝 Quiz de validation" color="#8b5cf6" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}