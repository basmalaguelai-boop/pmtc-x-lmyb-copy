// SelectionSim — Peppered moth simulation. Environment color affects survival.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La sélection naturelle favorise:", options: ["Les plus forts", "Les mieux adaptés à l'environnement", "Les plus jeunes", "Les plus grands"], correct: 1, explanation: "La sélection naturelle avantage les individus les mieux adaptés (camouflage, résistance...)." },
  { question: "En environnement pollué (sombre):", options: ["Les phalènes claires survivent", "Les phalènes foncées survivent (camouflage)", "Toutes survivent", "Aucune"], correct: 1, explanation: "En environnement sombre, les phalènes foncées sont camouflées → moins repérées → survivent." },
  { question: "La sélection naturelle est:", options: ["Aléatoire", "Non-aléatoire (environnement dirige)", "Toujours rapide", "Inexistante"], correct: 1, explanation: "La sélection naturelle n'est pas aléatoire: l'environnement 'choisit' les variants les plus adaptés." },
];

export default function SelectionSim({ chapter, onBack }) {
  const [envColor, setEnvColor] = useState(50);
  const [lightMoths, setLightMoths] = useState(50);
  const [darkMoths, setDarkMoths] = useState(50);
  const [running, setRunning] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLightMoths(l => Math.max(0, Math.min(100, l + (100 - envColor - 50) * 0.05 - 0.5)));
      setDarkMoths(d => Math.max(0, Math.min(100, d + (envColor - 50) * 0.05 - 0.5)));
    }, 100);
    return () => clearInterval(id);
  }, [running, envColor]);

  const total = lightMoths + darkMoths;
  const lightPct = total > 0 ? Math.round((lightMoths / total) * 100) : 0;
  const darkPct = total > 0 ? Math.round((darkMoths / total) * 100) : 0;

  return (
    <LabShell title="Sélection Naturelle — Phalènes du Bouleau" description="L'environnement influence la survie" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La sélection naturelle" description="Les individus camouflés survivent mieux. L'environnement 'sélectionne' les variants avantageux." color="#10b981" dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  <rect x="0" y="0" width="320" height="160" fill={`hsl(${40 - envColor * 0.4}, 30%, ${80 - envColor * 0.5}%)`} rx="8" />
                  {Array.from({ length: Math.floor(lightMoths / 5) }).map((_, i) => (
                    <motion.ellipse key={`l-${i}`} cx={20 + i * 28} cy={40 + (i % 3) * 35} rx="8" ry="5" fill="#fbbf24" opacity="0.8"
                      animate={{ opacity: [0.6, 0.9, 0.6] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }} />
                  ))}
                  {Array.from({ length: Math.floor(darkMoths / 5) }).map((_, i) => (
                    <motion.ellipse key={`d-${i}`} cx={30 + i * 28} cy={55 + (i % 3) * 35} rx="8" ry="5" fill="#1e293b" opacity="0.9"
                      animate={{ opacity: [0.7, 1, 0.7] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.15 }} />
                  ))}
                </svg>
              </div>
              <Slider label="Pollution (environnement)" value={envColor} min={0} max={100} unit="%" onChange={setEnvColor} color="#64748b" dark={dark} info="0% = clair (non pollué). 100% = sombre (pollué). La pollution affecte le camouflage." />
              <div className="flex gap-2">
                <Button label={running ? "⏸ Pause" : "▶ Simuler"} active={running} color="#10b981" dark={dark} onClick={() => setRunning(!running)} />
                <Button label="↺ Reset" color="#64748b" dark={dark} onClick={() => { setRunning(false); setLightMoths(50); setDarkMoths(50); }} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="Phalènes claires" value={lightPct} unit="%" color="#fbbf24" dark={dark} info="Mieux camouflées en environnement clair (non pollué)." />
                <Display label="Phalènes foncées" value={darkPct} unit="%" color="#1e293b" dark={dark} info="Mieux camouflées en environnement sombre (pollué)." />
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