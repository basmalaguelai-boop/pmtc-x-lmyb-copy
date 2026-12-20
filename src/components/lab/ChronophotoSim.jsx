// phys_chronophoto — Chronophotography: motion analysis.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot, Slider } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La chronophotographie est:", options: ["Une photo unique", "Une série de photos à intervalles réguliers", "Une vidéo", "Un dessin"], correct: 1, explanation: "La chronophotographie = photos à intervalles réguliers pour étudier le mouvement." },
  { question: "Un mouvement uniforme a:", options: ["Des points de plus en plus espacés", "Des points régulièrement espacés", "Des points qui s'arrêtent", "Pas de points"], correct: 1, explanation: "Mouvement uniforme = vitesse constante → points régulièrement espacés sur la chronophotographie." },
  { question: "Un mouvement accéléré a:", options: ["Des points de plus en plus rapprochés", "Des points de plus en plus espacés", "Des points fixes", "Pas de points"], correct: 1, explanation: "Mouvement accéléré = vitesse augmente → points de plus en plus espacés sur la chronophotographie." },
];

const MOTIONS = [
  { id: "uniform", name: "Mouvement uniforme", color: "#3b82f6", desc: "Vitesse constante. Les points sont espacés régulièrement." },
  { id: "accelerated", name: "Mouvement accéléré", color: "#ef4444", desc: "Vitesse augmente. Les points s'écartent de plus en plus." },
  { id: "decelerated", name: "Mouvement décéléré", color: "#f59e0b", desc: "Vitesse diminue. Les points se rapprochent." },
];

export default function ChronophotoSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [motion, setMotion] = useState("uniform");
  const [interval, setInterval_] = useState(0.5);
  const [positions, setPositions] = useState([]);
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTime(t => {
        const newTime = t + interval;
        let v;
        if (motion === "uniform") v = 50;
        else if (motion === "accelerated") v = 20 + t * 8;
        else v = 80 - t * 6;
        v = Math.max(5, v);
        const x = positions.length > 0 ? positions[positions.length - 1].x + v * interval : 20;
        if (x > 300) { setRunning(false); return t; }
        setPositions(p => [...p, { x, t: newTime, v }]);
        return newTime;
      });
    }, interval * 1000);
    return () => clearInterval(id);
  }, [running, interval, motion, positions]);

  const reset = () => { setPositions([]); setTime(0); setRunning(false); };
  const current = MOTIONS.find(m => m.id === motion);

  return (
    <LabShell title="Trajectoire et vitesse (chronophotographie)" description="Analyse du mouvement par points" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="La chronophotographie" description="On photographie un objet en mouvement à intervalles réguliers. L'espacement des points révèle la vitesse." color={current.color} dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              {/* Ruler */}
              <line x1="20" y1="160" x2="300" y2="160" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              {[0, 50, 100, 150, 200, 250, 300].map(x => (
                <g key={x}>
                  <line x1={20 + x} y1="155" x2={20 + x} y2="165" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
                  <text x={20 + x} y={180} fill={dark ? "#64748b" : "#94a3b8"} fontSize="7" textAnchor="middle">{x}</text>
                </g>
              ))}
              {/* Positions */}
              {positions.map((p, i) => (
                <motion.circle key={i} cx={20 + p.x} cy={100} r={5} fill={current.color}
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.2 }} />
              ))}
              {/* Object */}
              {running && positions.length > 0 && (
                <motion.circle cx={20 + positions[positions.length - 1].x} cy={100} r={8} fill={current.color}
                  animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.5 }} />
              )}
            </svg>
          </div>

          {/* Motion type */}
          <Panel title="Type de mouvement" dark={dark} color={current.color}>
            <div className="flex flex-wrap gap-2 mb-3">
              {MOTIONS.map(m => (
                <Button key={m.id} label={m.name} active={motion === m.id} color={m.color} dark={dark} onClick={() => { setMotion(m.id); reset(); }} />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Button label={running ? "⏸" : "▶"} active={running} color={current.color} dark={dark} onClick={() => setRunning(!running)} />
              <Button label="↺" color={current.color} dark={dark} onClick={reset} />
            </div>
          </Panel>

          <Slider label="Intervalle entre les photos" value={interval} min={0.1} max={1} step={0.1} unit=" s" onChange={setInterval_} color={current.color} dark={dark}
            info="Plus l'intervalle est court, plus les points sont rapprochés." />

          {/* Data */}
          <div className="grid grid-cols-2 gap-3">
            <Display label="Temps total" value={time.toFixed(1)} unit=" s" color={current.color} dark={dark} />
            <Display label="Vitesse actuelle" value={positions.length > 0 ? positions[positions.length - 1].v.toFixed(0) : 0} unit=" m/s" color={current.color} dark={dark}
              info="La vitesse est calculée à partir de l'espacement entre deux points consécutifs." />
          </div>

          <div className={`p-3 rounded-xl text-xs ${dark ? "bg-slate-800/50 text-slate-300" : "bg-slate-50 text-slate-600"}`}>
            {current.desc}
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color={current.color} dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}