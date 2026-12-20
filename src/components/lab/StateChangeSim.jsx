// StateChangeSim — Temperature vs time graph. Heat substance, watch melting/boiling plateaus.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Pendant un changement d'état, la température:", options: ["Augmente", "Reste constante (palier)", "Diminue", "Fluctue"], correct: 1, explanation: "Pendant le changement d'état, la température reste constante (palier). L'énergie brise les liaisons." },
  { question: "La fusion est le passage:", options: ["Solide → Liquide", "Liquide → Gaz", "Gaz → Liquide", "Liquide → Solide"], correct: 0, explanation: "Fusion: solide → liquide (à 0°C pour l'eau). Vaporisation: liquide → gaz (100°C)." },
  { question: "L'énergie de changement d'état sert à:", options: ["Chauffer", "Briser les liaisons entre molécules", "Refroidir", "Rien"], correct: 1, explanation: "L'énergie sert à briser/établir les liaisons entre molécules, pas à augmenter la température." },
];

export default function StateChangeSim({ chapter, onBack }) {
  const [heating, setHeating] = useState(false);
  const [temp, setTemp] = useState(-20);
  const [time, setTime] = useState(0);
  const [history, setHistory] = useState([{ t: 0, T: -20 }]);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    if (!heating) return;
    const id = setInterval(() => {
      setTime(t => t + 1);
      setTemp(T => {
        let newT = T;
        if (T < 0) newT = T + 2;
        else if (T < 5 && time < 30) newT = 0;
        else if (T < 100) newT = T + 2;
        else if (T < 105 && time < 80) newT = 100;
        else if (T < 120) newT = T + 1;
        return newT;
      });
    }, 100);
    return () => clearInterval(id);
  }, [heating, time]);

  useEffect(() => {
    if (heating) setHistory(h => [...h, { t: time, T: temp }]);
  }, [temp, heating]);

  const state = temp < 0 ? "Solide 🧊" : temp < 100 ? "Liquide 💧" : "Gaz 💨";

  return (
    <LabShell title="Changements d'État" description="Courbe de température et paliers" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les changements d'état" description="Pendant le changement d'état, la température stagne (palier). L'énergie brise les liaisons." color="#ef4444" dark={dark} /></div>
                <svg viewBox="0 0 400 200" className="w-full h-48">
                  <line x1="40" y1="180" x2="380" y2="180" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="1" />
                  <line x1="40" y1="20" x2="40" y2="180" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="1" />
                  <line x1="40" y1="140" x2="380" y2="140" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
                  <text x="30" y="143" textAnchor="end" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 8 }}>0°C</text>
                  <line x1="40" y1="60" x2="380" y2="60" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
                  <text x="30" y="63" textAnchor="end" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 8 }}>100°C</text>
                  <text x="380" y="195" textAnchor="end" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 8 }}>Temps (s)</text>
                  <text x="15" y="20" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 8 }}>T(°C)</text>
                  <motion.polyline points={history.map(h => `${40 + h.t * 4},${180 - (h.T + 20) * 1.3}`).join(" ")} fill="none" stroke="#ef4444" strokeWidth="2.5"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                  <motion.circle cx={40 + time * 4} cy={180 - (temp + 20) * 1.3} r="4" fill="#fbbf24"
                    animate={{ cx: 40 + time * 4, cy: 180 - (temp + 20) * 1.3 }} />
                </svg>
              </div>
              <div className="flex gap-2">
                <Button label={heating ? "⏸ Stop" : "🔥 Chauffer"} active={heating} color="#f97316" dark={dark} onClick={() => setHeating(!heating)} />
                <Button label="↺ Reset" color="#64748b" dark={dark} onClick={() => { setHeating(false); setTemp(-20); setTime(0); setHistory([{ t: 0, T: -20 }]); }} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="Température" value={temp.toFixed(0)} unit="°C" color="#ef4444" dark={dark} info="La température augmente, puis stagne pendant les paliers (fusion, vaporisation)." />
                <Display label="État" value={state} color="#3b82f6" dark={dark} info="Solide (T<0°C), Liquide (0-100°C), Gaz (>100°C)." />
              </div>
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}