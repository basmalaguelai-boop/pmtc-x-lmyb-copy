// phys_light_speed — Speed of light and distance measurement.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const BODIES = [
  { id: "moon", name: "Lune", distance: 384400, color: "#94a3b8", icon: "🌙", desc: "La lumière met ~1.3 seconde pour aller de la Terre à la Lune." },
  { id: "sun", name: "Soleil", distance: 149600000, color: "#fbbf24", icon: "☀️", desc: "La lumière met ~8 minutes pour aller du Soleil à la Terre." },
  { id: "mars", name: "Mars", distance: 225000000, color: "#ef4444", icon: "🔴", desc: "La lumière met ~12.5 minutes pour aller de Mars à la Terre." },
  { id: "proxima", name: "Proxima Centauri", distance: 40130000000000, color: "#8b5cf6", icon: "⭐", desc: "L'étoile la plus proche. La lumière met 4.2 années!" },
];

const QUIZ = [
  { question: "Quelle est la vitesse de la lumière?", options: ["300 000 m/s", "300 000 km/s", "3 000 km/s", "300 km/s"], correct: 1, explanation: "c = 300 000 km/s = 3×10⁸ m/s dans le vide." },
  { question: "Combien de temps met la lumière du Soleil?", options: ["1 seconde", "8 minutes", "1 heure", "1 jour"], correct: 1, explanation: "La lumière du Soleil met ~8 minutes (500 secondes) pour atteindre la Terre." },
  { question: "Qu'est-ce qu'une année-lumière?", options: ["Le temps de parcours", "La distance parcourue en 1 an", "La vitesse", "Une étoile"], correct: 1, explanation: "1 année-lumière = distance parcourue par la lumière en 1 an ≈ 9.46×10¹² km." },
];

export default function LightSpeedSim({ chapter, onBack }) {
  const [body, setBody] = useState("moon");
  const [speed, setSpeed] = useState(1); // simulation speed multiplier
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = BODIES.find(b => b.id === body);

  const c = 299792.458; // km/s
  const realTime = current.distance / c; // seconds
  const displayTime = realTime < 60 ? `${realTime.toFixed(2)} s` : realTime < 3600 ? `${(realTime / 60).toFixed(1)} min` : realTime < 86400 ? `${(realTime / 3600).toFixed(1)} h` : `${(realTime / 31536000).toFixed(2)} ans`;

  return (
    <LabShell title="Vitesse de la lumière" description="Propagation et mesure des distances" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Visualization */}
              <div className={`relative rounded-2xl border-2 p-4 overflow-hidden ${dark ? "bg-gradient-to-r from-slate-900 to-indigo-900/30 border-slate-700" : "bg-gradient-to-r from-slate-100 to-indigo-50 border-slate-200"}`}>
                <div className="absolute top-2 right-2 z-10">
                  <InfoDot title="La vitesse de la lumière" description="La lumière voyage à 300 000 km/s dans le vide. C'est la vitesse maximale de l'univers." color={current.color} dark={dark} />
                </div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Stars */}
                  {Array.from({ length: 20 }).map((_, i) => (
                    <motion.circle key={i} cx={Math.random() * 320} cy={Math.random() * 160} r="1" fill="white"
                      animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.1 }} />
                  ))}
                  {/* Earth */}
                  <circle cx="30" cy="80" r="14" fill="#3b82f6" />
                  <text x="30" y="84" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">🌍</text>
                  {/* Target body */}
                  <motion.circle cx="280" cy="80" r="16" fill={current.color}
                    animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
                  <text x="280" y="84" textAnchor="middle" fontSize="12">{current.icon}</text>
                  {/* Light ray */}
                  {running && (
                    <motion.div style={{ width: 6, height: 6, background: "#fbbf24", borderRadius: 3, position: "absolute", top: 77, left: 44 }}
                      animate={{ left: [44, 264] }} transition={{ duration: 2 / speed, repeat: Infinity }} />
                  )}
                  {/* Static ray */}
                  <line x1="44" y1="80" x2="264" y2="80" stroke="#fbbf24" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
                </svg>
              </div>

              {/* Body selection */}
              <div className="flex flex-wrap gap-2">
                {BODIES.map(b => (
                  <button key={b.id} onClick={() => { setBody(b.id); setProgress(0); setRunning(false); }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border-2 transition ${body === b.id ? "text-white" : dark ? "border-slate-700 bg-slate-800 text-slate-300" : "border-slate-200 bg-white text-slate-600"}`}
                    style={body === b.id ? { background: b.color, borderColor: b.color } : {}}>
                    {b.icon} {b.name}
                  </button>
                ))}
              </div>

              {/* Controls */}
              <Slider label="Vitesse de simulation" value={speed} min={0.1} max={10} step={0.1} unit="×" onChange={setSpeed} color={current.color} dark={dark}
                info="Accélère le temps pour visualiser le trajet de la lumière." />

              <Button label={running ? "⏸ Arrêter" : "▶ Lancer la lumière"} active={running} color="#fbbf24" dark={dark} onClick={() => setRunning(!running)} />

              {/* Data */}
              <div className="grid grid-cols-2 gap-3">
                <Display label="Distance" value={current.distance > 1e12 ? `${(current.distance / 9.46e12).toFixed(1)} al` : `${(current.distance / 1000).toFixed(0)} M km`} color={current.color} dark={dark}
                  info="La distance est mesurée en km ou en années-lumière (al) pour les très grandes distances." />
                <Display label="Temps de parcours" value={displayTime} color="#fbbf24" dark={dark}
                  info="t = d/c. Le temps que met la lumière pour parcourir la distance." />
              </div>

              <div className={`p-3 rounded-xl text-xs ${dark ? "bg-slate-800/50 text-slate-300" : "bg-slate-50 text-slate-600"}`}>
                {current.desc}
              </div>

              <Button label="📝 Quiz de validation" color={current.color} dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}