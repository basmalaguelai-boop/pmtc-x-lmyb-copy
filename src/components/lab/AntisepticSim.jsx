// svt_antiseptic — Bacteria growth simulation with/without antiseptic.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Un antiseptique sert à:", options: ["Tuer les bactéries sur la peau", "Nourrir les bactéries", "Créer des bactéries", "Rien"], correct: 0, explanation: "Un antiseptique détruit les bactéries sur la peau (différent d'un antibiotique qui est interne)." },
  { question: "Le savon agit par:", options: ["Action chimique", "Action mécanique (détergent)", "Magie", "Chaleur"], correct: 1, explanation: "Le savon élimine les bactéries par action mécanique: il les décolle de la peau." },
  { question: "Un témoin (contrôle) sert à:", options: ["À comparer (sans traitement)", "À tuer plus", "À chauffer", "Rien"], correct: 0, explanation: "Le témoin est une expérience sans traitement, pour comparer l'effet du traitement." },
];

const CONDITIONS = [
  { id: "control", label: "Témoin", color: "#10b981", antiseptic: 0, desc: "Aucun antiseptique — les bactéries se multiplient librement." },
  { id: "soap", label: "Savon", color: "#06b6d4", antiseptic: 0.4, desc: "Le savon élimine les bactéries par action mécanique (détergent)." },
  { id: "alcohol", label: "Alcool 70°", color: "#f59e0b", antiseptic: 0.8, desc: "L'alcool détruit la membrane des bactéries. Très efficace." },
  { id: "bleach", label: "Eau de Javel", color: "#ef4444", antiseptic: 0.95, desc: "L'eau de Javel est un désinfectant puissant qui oxyde les protéines bactériennes." },
];

export default function AntisepticSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [condition, setCondition] = useState("control");
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const current = CONDITIONS.find(c => c.id === condition);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setTime(t => {
        if (t >= 24) { setRunning(false); return 24; }
        return t + 1;
      });
    }, 600);
    return () => clearInterval(interval);
  }, [running]);

  const bacteriaCount = Math.round(5 * Math.exp((1 - current.antiseptic) * 0.25 * time));
  const alivePct = Math.max(0, Math.round(100 * Math.exp(-current.antiseptic * 0.2 * time)));

  const colonies = Array.from({ length: 30 }).map((_, i) => {
    const alive = Math.random() < (alivePct / 100) * Math.exp(-i * 0.05);
    return { x: 20 + (i % 6) * 50 + Math.random() * 20, y: 20 + Math.floor(i / 6) * 50 + Math.random() * 20, alive, size: 8 + Math.random() * 8 };
  });

  return (
    <LabShell title="Micro-organismes et antiseptiques" description="Contamination et lutte contre les microbes" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Petri dish */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Boîte de Petri" description="On cultive des bactéries dans une boîte de Petri. En présence d'antiseptique, les bactéries meurent." color={current.color} dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              <circle cx="160" cy="100" r="90" fill={dark ? "#1e293b" : "#f8fafc"} stroke={current.color} strokeWidth="2" opacity={0.6} />
              {colonies.map((c, i) => (
                <motion.circle key={i}
                  cx={c.x + 30} cy={c.y + 10} r={c.size}
                  fill={c.alive ? current.color : "none"}
                  stroke={c.alive ? "none" : current.color + "30"}
                  strokeWidth="1"
                  animate={{ scale: c.alive ? [1, 1.1, 1] : 0 }}
                  transition={{ repeat: c.alive ? Infinity : 0, duration: 2, delay: i * 0.1 }}
                />
              ))}
            </svg>
          </div>

          {/* Condition selection */}
          <Panel title="Condition expérimentale" dark={dark} color={current.color}>
            <div className="flex flex-wrap gap-2 mb-3">
              {CONDITIONS.map(c => (
                <Button key={c.id} label={c.label} active={condition === c.id} color={c.color} dark={dark} onClick={() => { setCondition(c.id); setTime(0); setRunning(false); }} />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Button label={running ? "⏸ Pause" : "▶ Démarrer"} active={running} color={current.color} dark={dark} onClick={() => setRunning(!running)} />
              <Button label="↺ Réinitialiser" color={current.color} dark={dark} onClick={() => { setTime(0); setRunning(false); }} />
            </div>
          </Panel>

          {/* Data */}
          <div className="grid grid-cols-2 gap-3">
            <Display label="Temps écoulé" value={time} unit=" h" color={current.color} dark={dark} />
            <Display label="Bactéries survivantes" value={alivePct} unit=" %" color={current.color} dark={dark}
              info="Pourcentage de bactéries encore vivantes après le temps écoulé." />
          </div>

          {/* Info */}
          <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
            <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{current.desc}</p>
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color={current.color} dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}