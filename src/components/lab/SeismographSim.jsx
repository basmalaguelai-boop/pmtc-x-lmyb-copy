// SeismographSim — Seismograph recording and earthquake magnitude.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Les séismes sont causés par:", options: ["Le vent", "La rupture de roches (failles)", "La pluie", "La lune"], correct: 1, explanation: "Les séismes résultent de la rupture brutale de roches le long d'une faille." },
  { question: "L'échelle de magnitude mesure:", options: ["Les dégâts", "L'énergie libérée", "La durée", "La profondeur"], correct: 1, explanation: "L'échelle de Richter mesure l'énergie libérée au foyer. Les dégâts = échelle MSK." },
  { question: "Les ondes S (secondaires):", options: ["Se propagent dans tous les milieux", "Ne traversent pas les liquides", "Sont les plus rapides", "Sont invisibles"], correct: 1, explanation: "Les ondes S ne traversent pas les liquides (elles s'arrêtent au noyau externe)." },
];

export default function SeismographSim({ chapter, onBack }) {
  const [magnitude, setMagnitude] = useState(5);
  const [recording, setRecording] = useState(false);
  const [trace, setTrace] = useState([]);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => {
      setTrace(t => {
        const amp = magnitude * 3;
        const newPoint = Math.sin(t.length * 0.3) * amp + (Math.random() - 0.5) * amp;
        return [...t.slice(-100), newPoint];
      });
    }, 50);
    return () => clearInterval(id);
  }, [recording, magnitude]);

  return (
    <LabShell title="Séismes et risque sismique" description="Sismographe et magnitude" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le sismographe" description="Le sismographe enregistre les vibrations du sol. L'amplitude des ondes détermine la magnitude." color="#ef4444" dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  <rect x="10" y="10" width="300" height="140" rx="4" fill={dark ? "#0f172a" : "#f8fafc"} stroke={dark ? "#334155" : "#e2e8f0"} strokeWidth="2" />
                  <line x1="10" y1="80" x2="310" y2="80" stroke={dark ? "#334155" : "#e2e8f0"} strokeWidth="0.5" strokeDasharray="3 3" />
                  {trace.length > 1 && (
                    <motion.polyline points={trace.map((p, i) => `${10 + (i / 100) * 300},${80 - p}`).join(" ")}
                      fill="none" stroke="#ef4444" strokeWidth="1.5" />
                  )}
                  {!recording && <text x="160" y="85" textAnchor="middle" fill={dark ? "#475569" : "#cbd5e1"} fontSize="9">Clique sur 'Enregistrer'</text>}
                </svg>
              </div>
              <Slider label="Magnitude (Richter)" value={magnitude} min={1} max={9} step={0.5} unit="" onChange={setMagnitude} color="#ef4444" dark={dark} info="L'échelle de Richter est logarithmique: +1 = ×30 en énergie." />
              <div className="flex gap-2">
                <Button label={recording ? "⏸ Arrêter" : "▶ Enregistrer"} active={recording} color="#ef4444" dark={dark} onClick={() => setRecording(!recording)} />
                <Button label="↺ Effacer" color="#64748b" dark={dark} onClick={() => setTrace([])} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Display label="Magnitude" value={magnitude} color="#ef4444" dark={dark} info="1-3: mineur. 4-5: modéré. 6-7: fort. 8+: catastrophique." />
                <Display label="Énergie" value={Math.round(Math.pow(10, magnitude * 1.5))} unit=" J" color="#f59e0b" dark={dark} info="L'énergie augmente de ×30 pour chaque point de magnitude." />
                <Display label="Catégorie" value={magnitude < 4 ? "Mineur" : magnitude < 6 ? "Modéré" : magnitude < 8 ? "Fort" : "Catastrophique"} color={magnitude < 4 ? "#10b981" : magnitude < 6 ? "#f59e0b" : "#ef4444"} dark={dark} />
              </div>
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}