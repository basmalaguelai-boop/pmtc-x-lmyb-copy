// chim_half_life — Half-life and first-order kinetics.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le temps de demi-réaction (t½) est:", options: ["Le temps total", "Le temps pour consommer 50% du réactif", "La moitié de la température", "Le double du temps"], correct: 1, explanation: "t½ = temps pour que la moitié du réactif soit consommée." },
  { question: "Pour une réaction d'ordre 1, t½:", options: ["Dépend de la concentration", "Est constant (indépendant de c)", "Double à chaque fois", "Est nul"], correct: 1, explanation: "Pour l'ordre 1: t½ = ln(2)/k. Il ne dépend pas de la concentration initiale." },
  { question: "Après 3 demi-vies, il reste:", options: ["50%", "25%", "12.5%", "0%"], correct: 2, explanation: "Après n demi-vies, il reste (1/2)ⁿ. Après 3: (1/2)³ = 12.5%." },
];

export default function HalfLifeSim({ chapter, onBack }) {
  const [halfLife, setHalfLife] = useState(10);
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTime(t => t + 0.5), 100);
    return () => clearInterval(id);
  }, [running]);

  const remaining = 100 * Math.pow(0.5, time / halfLife);
  const halfLivesPassed = (time / halfLife).toFixed(1);

  return (
    <LabShell title="Temps de demi-réaction (ordre 1)" description="Cinétique d'ordre 1 et demi-vie" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La demi-vie" description="Pour une réaction d'ordre 1, t½ est constant. Après chaque t½, la moitié du réactif reste." color="#ef4444" dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Decay curve */}
                  <line x1="10" y1="140" x2="310" y2="140" stroke={dark ? "#475569" : "#e2e8f0"} strokeWidth="1" />
                  <line x1="10" y1="20" x2="10" y2="140" stroke={dark ? "#475569" : "#e2e8f0"} strokeWidth="1" />
                  {/* Curve */}
                  <motion.path
                    d={`M 10 40 ${Array.from({ length: 300 }).map((_, x) => {
                      const t = (x / 300) * 60;
                      const r = 100 * Math.pow(0.5, t / halfLife);
                      return `L ${10 + x} ${140 - r * 1.2}`;
                    }).join(" ")}`}
                    fill="none" stroke="#ef4444" strokeWidth="2" />
                  {/* Current position */}
                  <circle cx={10 + (time / 60) * 300} cy={140 - remaining * 1.2} r="5" fill="#fbbf24" />
                  {/* Half-life markers */}
                  {[1, 2, 3].map(n => (
                    <g key={n}>
                      <line x1={10 + (n * halfLife / 60) * 300} y1="20" x2={10 + (n * halfLife / 60) * 300} y2="140" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
                      <text x={10 + (n * halfLife / 60) * 300} y="15" textAnchor="middle" fill="#94a3b8" fontSize="7" fontWeight="bold">{n}t½</text>
                    </g>
                  ))}
                </svg>
              </div>
              <Slider label="Temps de demi-réaction (t½)" value={halfLife} min={1} max={30} unit=" s" onChange={(v) => { setHalfLife(v); setTime(0); }} color="#ef4444" dark={dark} info="t½ = temps pour que la moitié du réactif disparaisse. Pour l'ordre 1: t½ = ln(2)/k." />
              <div className="flex gap-2">
                <Button label={running ? "⏸" : "▶"} active={running} color="#ef4444" dark={dark} onClick={() => setRunning(!running)} />
                <Button label="↺" color="#ef4444" dark={dark} onClick={() => { setTime(0); setRunning(false); }} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Display label="Temps" value={time.toFixed(1)} unit=" s" color="#f59e0b" dark={dark} />
                <Display label="Réactif restant" value={remaining.toFixed(1)} unit="%" color="#ef4444" dark={dark} info="Après chaque t½, la moitié du réactif restant disparaît." />
                <Display label="Demi-vies passées" value={halfLivesPassed} color="#8b5cf6" dark={dark} info="Après n demi-vies, il reste (1/2)ⁿ du réactif initial." />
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