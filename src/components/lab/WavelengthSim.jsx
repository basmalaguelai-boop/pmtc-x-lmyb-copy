// phys_wavelength — Periodic waves and wavelength.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La longueur d'onde λ est:", options: ["La distance entre 2 crêtes", "Le temps d'une oscillation", "La vitesse", "L'amplitude"], correct: 0, explanation: "λ = distance entre deux crêtes consécutives. En mètres (m)." },
  { question: "La relation λ, v, f est:", options: ["λ = v × f", "λ = v / f", "λ = f / v", "λ = v + f"], correct: 1, explanation: "λ = v/f. La longueur d'onde = vitesse / fréquence." },
  { question: "Si la fréquence augmente, λ:", options: ["Augmente", "Diminue", "Reste identique", "Devient nulle"], correct: 1, explanation: "λ = v/f. Si f augmente (à v constant), λ diminue." },
];

export default function WavelengthSim({ chapter, onBack }) {
  const [frequency, setFrequency] = useState(2);
  const [amplitude, setAmplitude] = useState(30);
  const [speed, setSpeed] = useState(300);
  const [showQuiz, setShowQuiz] = useState(false);

  const wavelength = speed / frequency;
  const period = 1 / frequency;

  return (
    <LabShell title="Ondes périodiques et longueur d'onde" description="λ = v / f" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La longueur d'onde" description="λ = v/f. La longueur d'onde est la distance entre deux crêtes. En mètres." color="#06b6d4" dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  <motion.path
                    d={`M 0 80 ${Array.from({ length: 320 }).map((_, x) => {
                      const y = 80 + Math.sin((x / wavelength) * Math.PI * 2) * amplitude;
                      return `L ${x} ${y}`;
                    }).join(" ")}`}
                    fill="none" stroke="#06b6d4" strokeWidth="2.5"
                    animate={{ d: [`M 0 80 ${Array.from({ length: 320 }).map((_, x) => {
                      const y = 80 + Math.sin((x / wavelength) * Math.PI * 2) * amplitude;
                      return `L ${x} ${y}`;
                    }).join(" ")}`, `M 0 80 ${Array.from({ length: 320 }).map((_, x) => {
                      const y = 80 + Math.sin((x / wavelength) * Math.PI * 2 + Math.PI * 2) * amplitude;
                      return `L ${x} ${y}`;
                    }).join(" ")}`] }}
                    transition={{ repeat: Infinity, duration: 1 / frequency, ease: "linear" }}
                  />
                  {/* Wavelength indicator */}
                  <line x1="40" y1="140" x2={40 + wavelength} y2="140" stroke="#fbbf24" strokeWidth="1.5" markerEnd="url(#arrow)" markerStart="url(#arrow)" />
                  <text x={40 + wavelength / 2} y="155" textAnchor="middle" fill="#fbbf24" fontSize="8" fontWeight="bold">λ</text>
                  {/* Amplitude indicator */}
                  <line x1="10" y1={80 - amplitude} x2="10" y2={80 + amplitude} stroke="#ef4444" strokeWidth="1.5" markerEnd="url(#arrow)" markerStart="url(#arrow)" />
                  <text x="20" y="80" fill="#ef4444" fontSize="7" fontWeight="bold">A</text>
                </svg>
              </div>
              <Slider label="Fréquence (f)" value={frequency} min={0.5} max={10} step={0.5} unit=" Hz" onChange={setFrequency} color="#06b6d4" dark={dark} info="Plus f est grand, plus l'onde est serrée (λ petit)." />
              <Slider label="Amplitude (A)" value={amplitude} min={5} max={50} unit="" onChange={setAmplitude} color="#ef4444" dark={dark} info="L'amplitude = hauteur de l'onde. Plus A = plus d'énergie transportée." />
              <Slider label="Vitesse (v)" value={speed} min={100} max={500} step={50} unit=" m/s" onChange={setSpeed} color="#fbbf24" dark={dark} info="La vitesse dépend du milieu. Son: 340 m/s. Lumière: 3×10⁸ m/s." />
              <div className="grid grid-cols-3 gap-2">
                <Display label="Longueur d'onde (λ)" value={wavelength.toFixed(0)} unit=" m" color="#fbbf24" dark={dark} info="λ = v/f. Distance entre deux crêtes." />
                <Display label="Période (T)" value={period.toFixed(2)} unit=" s" color="#8b5cf6" dark={dark} info="T = 1/f. Temps d'une oscillation complète." />
                <Display label="Vitesse (v)" value={speed} unit=" m/s" color="#06b6d4" dark={dark} info="v = λ × f. La vitesse de propagation." />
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