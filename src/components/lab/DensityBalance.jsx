// DensityBalance — Mass/volume measurement. Calculate density d=m/V.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const OBJECTS = [
  { name: "Fer", mass: 78, color: "#64748b" },
  { name: "Bois", mass: 7, color: "#92400e" },
  { name: "Aluminium", mass: 27, color: "#94a3b8" },
  { name: "Plastique", mass: 14, color: "#fbbf24" },
];

const QUIZ = [
  { question: "La formule de la masse volumique est:", options: ["d = m × V", "d = m / V", "d = V / m", "d = m + V"], correct: 1, explanation: "d = m/V. Masse divisée par le volume. En g/mL ou kg/L." },
  { question: "Si d < 1, l'objet:", options: ["Coule", "Flotte", "Explose", "Disparaît"], correct: 1, explanation: "Si d < 1 (moins dense que l'eau), l'objet flotte. Si d > 1, il coule." },
  { question: "La masse volumique de l'eau est:", options: ["0.1 g/mL", "1 g/mL", "10 g/mL", "100 g/mL"], correct: 1, explanation: "L'eau a une masse volumique de 1 g/mL (ou 1 kg/L) à 4°C." },
];

export default function DensityBalance({ chapter, onBack }) {
  const [selected, setSelected] = useState(0);
  const [volume, setVolume] = useState(10);
  const [showQuiz, setShowQuiz] = useState(false);
  const obj = OBJECTS[selected];
  const density = (obj.mass / volume).toFixed(2);
  const floats = parseFloat(density) < 1;

  return (
    <LabShell title="Masse Volumique — Balance & Volume" description="d = m/V · Flotte ou coule ?" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La masse volumique" description="d = m/V. Si d < 1: l'objet flotte. Si d > 1: il coule." color={floats ? "#10b981" : "#3b82f6"} dark={dark} /></div>
                <svg viewBox="0 0 400 280" className="w-full max-w-lg">
                  <rect x="180" y="200" width="40" height="10" fill="#64748b" />
                  <motion.line x1="120" y1="100" x2="280" y2="100" stroke="#64748b" strokeWidth="2"
                    animate={{ rotate: [(parseFloat(density) - 5) * 2, (parseFloat(density) - 5) * 2] }}
                    style={{ transformOrigin: "200px 100px" }} />
                  <line x1="200" y1="100" x2="200" y2="200" stroke="#64748b" strokeWidth="3" />
                  <line x1="120" y1="100" x2="120" y2="130" stroke="#64748b" strokeWidth="1" />
                  <ellipse cx="120" cy="135" rx="30" ry="6" fill="#94a3b8" />
                  <rect x="105" y="115" width="30" height="20" rx="3" fill={obj.color} />
                  <text x="120" y="160" textAnchor="middle" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 9 }}>{obj.mass} g</text>
                  <line x1="280" y1="100" x2="280" y2="130" stroke="#64748b" strokeWidth="1" />
                  <ellipse cx="280" cy="135" rx="30" ry="6" fill="#94a3b8" />
                  <rect x="260" y="120" width="40" height="15" fill="#3b82f6" opacity="0.3" />
                  <text x="280" y="160" textAnchor="middle" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 9 }}>{volume} mL</text>
                  <rect x="50" y="220" width="300" height="40" rx="5" fill="#3b82f6" opacity="0.2" />
                  <motion.rect x="180" width="40" height="10" rx="3" fill={obj.color}
                    animate={{ y: floats ? 215 : 240 }} transition={{ type: "spring", stiffness: 60 }} />
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {OBJECTS.map((o, i) => (
                  <Button key={o.name} label={o.name} active={selected === i} color={o.color} dark={dark} onClick={() => setSelected(i)} />
                ))}
              </div>
              <Slider label="Volume (V)" value={volume} min={5} max={50} unit=" mL" onChange={setVolume} color="#3b82f6" dark={dark} info="Le volume d'eau déplacée par l'objet." />
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: (floats ? "#10b981" : "#3b82f6") + "40" }}>
                <p className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>d = m / V = {obj.mass} / {volume}</p>
                <motion.p initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-2xl font-bold" style={{ color: floats ? "#10b981" : "#3b82f6" }}>{density} g/mL</motion.p>
                <p className="text-xs font-bold" style={{ color: floats ? "#10b981" : "#3b82f6" }}>{floats ? "🟢 Flotte !" : "🔵 Coule !"}</p>
              </div>
              <Button label="📝 Quiz de validation" color="#f59e0b" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}