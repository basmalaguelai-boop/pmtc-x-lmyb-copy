// OscilloscopeSim — Sound wave display with frequency & amplitude sliders.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La fréquence détermine:", options: ["L'intensité", "La hauteur du son (grave/aigu)", "La couleur", "La durée"], correct: 1, explanation: "Plus la fréquence est haute, plus le son est aigu. Plus elle est basse, plus le son est grave." },
  { question: "L'amplitude détermine:", options: ["La hauteur", "L'intensité (volume)", "La durée", "La couleur"], correct: 1, explanation: "Plus l'amplitude est grande, plus le son est fort (intense)." },
  { question: "La période T est:", options: ["T = f", "T = 1/f", "T = f²", "T = 1+f"], correct: 1, explanation: "T = 1/f. La période est l'inverse de la fréquence. En secondes." },
];

export default function OscilloscopeSim({ chapter, onBack }) {
  const [freq, setFreq] = useState(440);
  const [amplitude, setAmplitude] = useState(50);
  const [showQuiz, setShowQuiz] = useState(false);

  const points = [];
  for (let x = 0; x < 400; x += 2) {
    const y = 100 - Math.sin((x / 400) * 2 * Math.PI * (freq / 100)) * amplitude;
    points.push(`${x},${y}`);
  }
  const noteName = freq < 262 ? "Grave" : freq < 523 ? "Médium" : "Aigu";

  return (
    <LabShell title="Oscilloscope — Signaux Sonores" description="Fréquence et amplitude" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'oscilloscope" description="L'oscilloscope visualise les ondes sonores. Fréquence = hauteur. Amplitude = intensité." color="#10b981" dark={dark} /></div>
                <svg viewBox="0 0 400 200" className="w-full h-48">
                  {[0, 50, 100, 150, 200].map(y => (
                    <line key={y} x1="0" y1={y} x2="400" y2={y} stroke={dark ? "#1e293b" : "#e2e8f0"} strokeWidth="1" />
                  ))}
                  {[0, 100, 200, 300, 400].map(x => (
                    <line key={x} x1={x} y1="0" x2={x} y2="200" stroke={dark ? "#1e293b" : "#e2e8f0"} strokeWidth="1" />
                  ))}
                  <line x1="0" y1="100" x2="400" y2="100" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="1" strokeDasharray="4 2" />
                  <motion.polyline points={points.join(" ")} fill="none" stroke="#10b981" strokeWidth="2.5"
                    animate={{ pathLength: [0, 1] }} transition={{ duration: 0.5 }} />
                </svg>
              </div>
              <Slider label="Fréquence (f)" value={freq} min={100} max={2000} step={10} unit=" Hz" onChange={setFreq} color="#fbbf24" dark={dark} info="La fréquence détermine la hauteur: grave (bas) à aigu (haut)." />
              <Slider label="Amplitude" value={amplitude} min={10} max={80} unit="%" onChange={setAmplitude} color="#ef4444" dark={dark} info="L'amplitude détermine l'intensité (volume) du son." />
              <div className="grid grid-cols-3 gap-2">
                <Display label="Hauteur" value={noteName} color="#fbbf24" dark={dark} />
                <Display label="Période (T)" value={(1000 / freq).toFixed(2)} unit=" ms" color="#10b981" dark={dark} info="T = 1/f. Temps d'une oscillation complète." />
                <Display label="Intensité" value={amplitude > 60 ? "Fort" : amplitude > 30 ? "Moyen" : "Faible"} color="#ef4444" dark={dark} />
              </div>
              <Button label="📝 Quiz de validation" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}