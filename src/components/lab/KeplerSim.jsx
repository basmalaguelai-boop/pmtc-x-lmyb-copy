// phys_kepler — Planetary orbits and Kepler's laws.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot, Slider } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La 1ère loi de Kepler dit:", options: ["Les orbites sont circulaires", "Les orbites sont elliptiques (Soleil à un foyer)", "Les orbites sont carrées", "Rien"], correct: 1, explanation: "1ère loi: les planètes décrivent des ellipses dont le Soleil occupe un des foyers." },
  { question: "La 2ème loi de Kepler dit:", options: ["Vitesse constante", "Aires égales en temps égaux (vitesse variable)", "Vitesse nulle", "Rien"], correct: 1, explanation: "2ème loi: le rayon Soleil-planète balaie des aires égales en temps égaux. Vitesse max au périhélie." },
  { question: "La 3ème loi de Kepler dit:", options: ["T = a", "T² ∝ a³ (période liée à la distance)", "T = 1/a", "Rien"], correct: 1, explanation: "3ème loi: T²/a³ = constante. Plus la planète est loin, plus sa période est longue." },
];

const PLANETS = [
  { id: "mercury", name: "Mercure", a: 40, color: "#94a3b8", period: 0.24, eccentricity: 0.21, desc: "La plus proche du Soleil. Orbite très rapide (88 jours)." },
  { id: "venus", name: "Vénus", a: 65, color: "#f59e0b", period: 0.62, eccentricity: 0.007, desc: "Orbite presque circulaire. 225 jours." },
  { id: "earth", name: "Terre", a: 90, color: "#3b82f6", period: 1, eccentricity: 0.017, desc: "Notre planète. 365.25 jours. Orbite quasi-circulaire." },
  { id: "mars", name: "Mars", a: 120, color: "#ef4444", period: 1.88, eccentricity: 0.093, desc: "Orbite plus elliptique. 687 jours." },
];

export default function KeplerSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [planet, setPlanet] = useState("earth");
  const [speed, setSpeed] = useState(1);
  const [angle, setAngle] = useState(0);
  const current = PLANETS.find(p => p.id === planet);

  useEffect(() => {
    const id = setInterval(() => {
      setAngle(a => a + (speed / current.period) * 2);
    }, 30);
    return () => clearInterval(id);
  }, [speed, current]);

  // Elliptical orbit
  const a = current.a;
  const b = a * Math.sqrt(1 - current.eccentricity * current.eccentricity);
  const x = a * Math.cos(angle * Math.PI / 180) - a * current.eccentricity;
  const y = b * Math.sin(angle * Math.PI / 180);

  return (
    <LabShell title="Mouvement des planètes (Lois de Kepler)" description="Orbites elliptiques et lois de Kepler" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Orbit visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Les lois de Kepler" description="1. Les orbites sont elliptiques. 2. La vitesse varie (plus rapide près du Soleil). 3. T² ∝ a³ (période liée à la distance)." color={current.color} dark={dark} />
            </div>
            <svg viewBox="0 0 320 280" className="w-full h-64">
              {/* Orbit ellipse */}
              <ellipse cx={160 - a * current.eccentricity} cy={140} rx={a} ry={b} fill="none" stroke={dark ? "#334155" : "#e2e8f0"} strokeWidth="1.5" strokeDasharray="3 3" />
              {/* Sun (at focus) */}
              <circle cx="160" cy="140" r="12" fill="#fbbf24" />
              <motion.circle cx="160" cy="140" r="20" fill="none" stroke="#fbbf24" strokeWidth="1"
                animate={{ r: [12, 25, 12], opacity: [0.6, 0, 0.6] }} transition={{ repeat: Infinity, duration: 2 }} />
              <text x="160" y="144" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">☀</text>
              {/* Planet */}
              <motion.circle cx={160 + x} cy={140 + y} r="7" fill={current.color}
                animate={{ cx: 160 + x, cy: 140 + y }} transition={{ duration: 0.03 }} />
              {/* Trail */}
              {Array.from({ length: 20 }).map((_, i) => {
                const trailAngle = angle - i * 3;
                const tx = a * Math.cos(trailAngle * Math.PI / 180) - a * current.eccentricity;
                const ty = b * Math.sin(trailAngle * Math.PI / 180);
                return <circle key={i} cx={160 + tx} cy={140 + ty} r={2} fill={current.color} opacity={(20 - i) / 40} />;
              })}
            </svg>
          </div>

          {/* Planet selection */}
          <Panel title="Planète" dark={dark} color={current.color}>
            <div className="flex flex-wrap gap-2">
              {PLANETS.map(p => (
                <Button key={p.id} label={p.name} active={planet === p.id} color={p.color} dark={dark} onClick={() => setPlanet(p.id)} />
              ))}
            </div>
          </Panel>

          {/* Speed */}
          <Slider label="Vitesse de simulation" value={speed} min={0.1} max={10} step={0.1} unit="×" onChange={setSpeed} color={current.color} dark={dark}
            info="Accélère le temps pour voir l'orbite. La vitesse réelle de la planète dépend de sa distance au Soleil." />

          {/* Data */}
          <div className="grid grid-cols-3 gap-2">
            <Display label="Période" value={current.period} unit=" ans" color={current.color} dark={dark}
              info="3ème loi de Kepler: T² ∝ a³. Plus la planète est loin, plus sa période est longue." />
            <Display label="Excentricité" value={current.eccentricity} color={current.color} dark={dark}
              info="0 = cercle parfait. Plus l'excentricité est grande, plus l'orbite est aplatie." />
            <Display label="Demi-grand axe" value={current.a} unit=" px" color={current.color} dark={dark}
              info="Distance moyenne au Soleil. Détermine la période orbitale (3ème loi de Kepler)." />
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