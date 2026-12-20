// ErosionSim — Virtual sandbox of rock erosion by water.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "L'érosion par l'eau:", options: ["Ne change rien", "Use les roches et modèle le paysage", "Construit des montagnes", "Arrête le temps"], correct: 1, explanation: "L'eau érode les roches: les zones hautes sont usées, les sédiments se déposent dans les creux." },
  { question: "Les facteurs d'érosion sont:", options: ["L'eau, le vent, la glace", "La lumière seule", "La chaleur seule", "Rien"], correct: 0, explanation: "L'eau, le vent et la glace (glaciers) sont les principaux agents d'érosion." },
  { question: "L'altération est:", options: ["La destruction", "La décomposition chimique des roches", "La construction", "La couleur"], correct: 1, explanation: "L'altération = décomposition chimique ou physique des roches. L'érosion = transport des débris." },
];

export default function ErosionSim({ chapter, onBack }) {
  const [waterFlow, setWaterFlow] = useState(50);
  const [terrain, setTerrain] = useState(() => Array.from({ length: 40 }, (_, i) => 60 + Math.sin(i * 0.3) * 30 + Math.random() * 20));
  const [eroding, setEroding] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    if (!eroding) return;
    const id = setInterval(() => {
      setTerrain(t => {
        const next = [...t];
        for (let i = 1; i < t.length - 1; i++) {
          const diff = (t[i - 1] - t[i + 1]) / 2;
          next[i] += diff * (waterFlow / 1000) - 0.05;
          next[i] = Math.max(20, Math.min(140, next[i]));
        }
        return next;
      });
    }, 100);
    return () => clearInterval(id);
  }, [eroding, waterFlow]);

  const pathD = `M 0 200 ${terrain.map((h, i) => `L ${i * 10} ${200 - h}`).join(" ")} L 400 200 Z`;

  return (
    <LabShell title="Érosion — Bac à Sable Virtuel" description="Modelage du paysage par l'eau" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'érosion" description="L'eau use la roche: les zones hautes sont érodées, le sédiment se dépose dans les creux." color="#06b6d4" dark={dark} /></div>
                <svg viewBox="0 0 400 200" className="w-full h-48">
                  <rect x="0" y="0" width="400" height="60" fill={dark ? "#0f172a" : "#e0f2fe"} opacity="0.3" />
                  {eroding && Array.from({ length: 15 }).map((_, i) => (
                    <motion.circle key={i} r="2" fill="#06b6d4" opacity="0.6"
                      animate={{ cx: [i * 25, i * 25 + 30], cy: [200 - terrain[Math.floor(i / 2)] - 10, 200 - terrain[Math.floor(i / 2)] - 5] }}
                      transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }} />
                  ))}
                  <motion.path d={pathD} fill="#92400e" stroke="#78350f" strokeWidth="1"
                    animate={{ d: pathD }} transition={{ duration: 0.1 }} />
                </svg>
              </div>
              <Slider label="Débit d'eau" value={waterFlow} min={0} max={100} unit="%" onChange={setWaterFlow} color="#06b6d4" dark={dark} info="Plus le débit est fort, plus l'érosion est rapide." />
              <div className="flex gap-2">
                <Button label={eroding ? "⏸ Arrêter" : "💧 Éroder!"} active={eroding} color="#06b6d4" dark={dark} onClick={() => setEroding(!eroding)} />
                <Button label="↺ Reset" color="#64748b" dark={dark} onClick={() => { setEroding(false); setTerrain(Array.from({ length: 40 }, (_, i) => 60 + Math.sin(i * 0.3) * 30 + Math.random() * 20)); }} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="État" value={eroding ? "Érosion active" : "Stable"} color={eroding ? "#06b6d4" : "#64748b"} dark={dark} />
                <Display label="Débit" value={waterFlow} unit="%" color="#06b6d4" dark={dark} info="Le débit d'eau détermine la vitesse d'érosion." />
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