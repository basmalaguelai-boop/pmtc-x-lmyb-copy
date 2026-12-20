// NeuronSim — Synapse & action potential. Click to fire, watch signal travel.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le potentiel d'action est:", options: ["Un signal chimique", "Un signal électrique", "Un gaz", "Une hormone"], correct: 1, explanation: "Le potentiel d'action est un signal électrique qui voyage le long de l'axone." },
  { question: "La myéline sert à:", options: ["Nourrir le neurone", "Accélérer le signal (gaine)", "Produire des neurotransmetteurs", "Rien"], correct: 1, explanation: "La gaine de myéline isole l'axone et accélère la propagation du signal (conduction saltatoire)." },
  { question: "À la synapse, la transmission se fait par:", options: ["Électricité directe", "Des neurotransmetteurs (chimique)", "Le son", "La lumière"], correct: 1, explanation: "À la synapse, des neurotransmetteurs sont libérés pour transmettre le signal au neurone suivant." },
];

export default function NeuronSim({ chapter, onBack }) {
  const [firing, setFiring] = useState(false);
  const [signalPos, setSignalPos] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    if (!firing) return;
    const id = setInterval(() => {
      setSignalPos(p => {
        if (p >= 100) { setFiring(false); return 0; }
        return p + 3;
      });
    }, 30);
    return () => clearInterval(id);
  }, [firing]);

  function fire() { setSignalPos(0); setFiring(true); }

  return (
    <LabShell title="Synapse & Potentiel d'Action" description="Le neurone et la transmission nerveuse" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le neurone" description="Le neurone transmet l'information par un signal électrique (potentiel d'action) puis chimique (neurotransmetteurs)." color="#fbbf24" dark={dark} /></div>
                <svg viewBox="0 0 500 200" className="w-full max-w-2xl">
                  <polygon points="50,100 80,70 80,130" fill={dark ? "#475569" : "#94a3b8"} />
                  <circle cx="90" cy="100" r="25" fill={dark ? "#334155" : "#64748b"} />
                  <line x1="50" y1="100" x2="20" y2="70" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="2" />
                  <line x1="50" y1="100" x2="20" y2="130" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="2" />
                  <rect x="115" y="95" width="300" height="10" fill={dark ? "#334155" : "#94a3b8"} rx="5" />
                  {[0, 1, 2, 3].map(i => (
                    <ellipse key={i} cx={150 + i * 70} cy="100" rx="25" ry="14" fill={dark ? "#64748b" : "#cbd5e1"} opacity="0.7" />
                  ))}
                  {firing && (
                    <motion.circle cx={115 + (signalPos / 100) * 300} cy="100" r="12" fill="#fbbf24"
                      animate={{ scale: [1, 1.3, 1], filter: ["drop-shadow(0 0 8px #fbbf24)", "drop-shadow(0 0 16px #fbbf24)", "drop-shadow(0 0 8px #fbbf24)"] }}
                      transition={{ repeat: Infinity, duration: 0.3 }} />
                  )}
                  <circle cx="430" cy="100" r="15" fill={dark ? "#334155" : "#64748b"} />
                  <circle cx="470" cy="100" r="20" fill={dark ? "#475569" : "#94a3b8"} opacity="0.5" />
                  {firing && signalPos > 90 && (
                    <>
                      {[0, 1, 2].map(i => (
                        <motion.circle key={i} cx="445" cy={95 + i * 6} r="3" fill="#a855f7"
                          animate={{ cx: [445, 465], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }} />
                      ))}
                    </>
                  )}
                  <text x="90" y="145" textAnchor="middle" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 9 }}>Soma</text>
                  <text x="265" y="130" textAnchor="middle" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 9 }}>Axone + Myéline</text>
                  <text x="430" y="135" textAnchor="middle" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 9 }}>Synapse</text>
                </svg>
              </div>
              <div className="flex gap-2">
                <Button label={firing ? "⚡ Signal en cours..." : "⚡ Stimuler le neurone"} active={firing} color="#fbbf24" dark={dark} onClick={fire} />
                <Button label="↺ Reset" color="#64748b" dark={dark} onClick={() => { setFiring(false); setSignalPos(0); }} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Display label="Signal" value={firing ? `${signalPos}%` : "Prêt"} color="#fbbf24" dark={dark} info="Le signal voyage à ~100 m/s grâce à la myéline." />
                <Display label="Potentiel d'action" value={firing ? "Actif" : "Au repos"} color={firing ? "#ef4444" : "#64748b"} dark={dark} />
                <Display label="Synapse" value={signalPos > 90 ? "Active" : "Inactive"} color={signalPos > 90 ? "#a855f7" : "#64748b"} dark={dark} info="Les neurotransmetteurs traversent la synapse vers le neurone suivant." />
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