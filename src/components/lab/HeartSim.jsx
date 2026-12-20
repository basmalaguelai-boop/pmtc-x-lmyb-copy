// HeartSim — Heart cycle and blood circulation.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le cœur est:", options: ["Un muscle", "Un os", "Un nerf", "Un vaisseau"], correct: 0, explanation: "Le cœur est un muscle (myocarde) qui se contracte rythmiquement pour pomper le sang." },
  { question: "Le sang quitte le cœur par:", options: ["Les veines", "Les artères", "Les capillaires", "Les nerfs"], correct: 1, explanation: "Le sang quitte le cœur par les artères (vers les organes) et revient par les veines." },
  { question: "Le rythme cardiaque au repos est d'environ:", options: ["30 bpm", "70 bpm", "150 bpm", "300 bpm"], correct: 1, explanation: "Au repos, le cœur bat ~70 fois/minute. À l'effort, il peut monter à 150-180 bpm." },
];

export default function HeartSim({ chapter, onBack }) {
  const [bpm, setBpm] = useState(70);
  const [beat, setBeat] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setBeat(b => b + 1), 60000 / bpm);
    return () => clearInterval(id);
  }, [bpm]);

  const scale = 1 + Math.sin(beat * Math.PI) * 0.15;

  return (
    <LabShell title="Circulation sanguine et cœur" description="Cycle cardiaque" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le cœur" description="Le cœur pompe le sang. Les artères amènent le sang oxygéné, les veines ramènent le sang chargé en CO₂." color="#ef4444" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  <motion.g animate={{ scale }} style={{ transformOrigin: "160px 100px" }} transition={{ duration: 0.1 }}>
                    <path d="M 160 60 C 130 40 100 50 100 80 C 100 110 160 140 160 140 C 160 140 220 110 220 80 C 220 50 190 40 160 60 Z"
                      fill="#ef4444" opacity="0.7" stroke="#dc2626" strokeWidth="2" />
                  </motion.g>
                  <path d="M 160 140 L 160 170" stroke="#3b82f6" strokeWidth="3" />
                  <motion.circle cx="160" cy="160" r="3" fill="#3b82f6"
                    animate={{ cy: [160, 190, 160], opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 60 / bpm }} />
                  <path d="M 100 80 L 40 60" stroke="#3b82f6" strokeWidth="3" />
                  <motion.circle cx="70" cy="70" r="3" fill="#3b82f6"
                    animate={{ cx: [100, 40], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 60 / bpm }} />
                  <path d="M 220 80 L 280 60" stroke="#ef4444" strokeWidth="3" />
                  <motion.circle cx="250" cy="70" r="3" fill="#ef4444"
                    animate={{ cx: [220, 280], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 60 / bpm }} />
                  <text x="30" y="50" fill="#3b82f6" fontSize="7" fontWeight="bold">Veine</text>
                  <text x="270" y="50" fill="#ef4444" fontSize="7" fontWeight="bold">Artère</text>
                </svg>
              </div>
              <Slider label="Rythme cardiaque" value={bpm} min={40} max={180} unit=" bpm" onChange={setBpm} color="#ef4444" dark={dark} info="Au repos: ~70 bpm. À l'effort: jusqu'à 180 bpm." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Battements/min" value={bpm} color="#ef4444" dark={dark} info="Le cœur se contracte (systole) et se relâche (diastole)." />
                <Display label="État" value={bpm < 60 ? "Repos" : bpm < 100 ? "Normal" : bpm < 150 ? "Effort" : "Intense"} color={bpm < 100 ? "#10b981" : "#f59e0b"} dark={dark} />
              </div>
              <Button label="📝 Quiz de validation" color="#ef4444" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}