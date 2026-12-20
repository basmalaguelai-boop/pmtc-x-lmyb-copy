// phys_calorimeter — Heat transfer: Q = m·c·ΔT
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, InfoDot, Button, Panel } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La formule de la chaleur est:", options: ["Q = m + c + T", "Q = m × c × ΔT", "Q = m / c", "Q = T"], correct: 1, explanation: "Q = m×c×ΔT. m=masse, c=chaleur massique, ΔT=différence de température." },
  { question: "La chaleur massique (c) est:", options: ["La même partout", "L'énergie pour élever 1 kg de 1°C", "La température", "La masse"], correct: 1, explanation: "c = énergie nécessaire pour élever 1 kg de matériau de 1°C. Chaque matériau a sa propre valeur de c." },
  { question: "L'eau a une chaleur massique:", options: ["Très faible", "Élevée (4180 J/kg·°C)", "Nulle", "Inconnue"], correct: 1, explanation: "L'eau a une chaleur massique très élevée (4180 J/kg·°C). Elle stocke beaucoup de chaleur → régulateur thermique." },
];

const MATERIALS = [
  { id: "water", name: "Eau", c: 4180, color: "#06b6d4", desc: "L'eau a une chaleur massique très élevée: 4180 J/(kg·°C). Elle stocke beaucoup de chaleur." },
  { id: "iron", name: "Fer", c: 450, color: "#94a3b8", desc: "Le fer chauffe et refroidit vite: 450 J/(kg·°C)." },
  { id: "aluminum", name: "Aluminium", c: 900, color: "#cbd5e1", desc: "L'aluminium: 900 J/(kg·°C). Bon conducteur thermique." },
  { id: "oil", name: "Huile", c: 2000, color: "#f59e0b", desc: "L'huile: 2000 J/(kg·°C). Chauffe plus vite que l'eau." },
];

export default function CalorimeterSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [material, setMaterial] = useState("water");
  const [mass, setMass] = useState(0.5);
  const [targetTemp, setTargetTemp] = useState(80);
  const [currentTemp, setCurrentTemp] = useState(20);
  const [heating, setHeating] = useState(false);

  const current = MATERIALS.find(m => m.id === material);
  const energy = Math.round(mass * current.c * (targetTemp - 20));

  useEffect(() => {
    if (!heating) return;
    const id = setInterval(() => {
      setCurrentTemp(t => {
        if (t >= targetTemp) { setHeating(false); return targetTemp; }
        return t + (targetTemp - t) * 0.05;
      });
    }, 50);
    return () => clearInterval(id);
  }, [heating, targetTemp]);

  const reset = () => { setCurrentTemp(20); setHeating(false); };
  const tempPct = Math.min(100, ((currentTemp - 20) / 80) * 100);

  return (
    <LabShell title="Transferts thermiques (Q = m·c·ΔT)" description="Calorimétrie et chaleur massique" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Calorimeter */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le calorimètre" description="Le calorimètre mesure les transferts thermiques. Q = m×c×ΔT où m=masse, c=chaleur massique, ΔT=variation de température." color={current.color} dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              {/* Flame */}
              {heating && (
                <motion.g animate={{ scaleY: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.3 }} style={{ transformOrigin: "160px 170px" }}>
                  <ellipse cx="160" cy="175" rx="12" ry="20" fill="#f59e0b" />
                  <ellipse cx="160" cy="170" rx="8" ry="15" fill="#ef4444" />
                </motion.g>
              )}
              {/* Container */}
              <path d="M100,80 L100,160 L220,160 L220,80" fill="none" stroke="#94a3b8" strokeWidth="2" />
              {/* Liquid */}
              <motion.rect x="102" y={160 - 60 * (mass / 1)} width="116" height={60 * (mass / 1)} fill={current.color} opacity="0.6"
                animate={{ fill: current.color }} />
              {/* Thermometer */}
              <rect x="240" y="60" width="12" height="100" fill="none" stroke="#94a3b8" strokeWidth="1.5" rx="6" />
              <motion.rect x="242" y={160 - tempPct * 0.9} width="8" height={tempPct * 0.9} fill="#ef4444" rx="4"
                animate={{ y: 160 - tempPct * 0.9, height: tempPct * 0.9 }} />
              <text x="246" y="175" textAnchor="middle" fill={dark ? "#64748b" : "#94a3b8"} fontSize="7">{currentTemp.toFixed(0)}°</text>
            </svg>
          </div>

          {/* Material */}
          <Panel title="Matériau" dark={dark} color={current.color}>
            <div className="flex flex-wrap gap-2">
              {MATERIALS.map(m => (
                <Button key={m.id} label={m.name} active={material === m.id} color={m.color} dark={dark} onClick={() => { setMaterial(m.id); reset(); }} />
              ))}
            </div>
          </Panel>

          {/* Controls */}
          <div className="grid grid-cols-1 gap-3">
            <Slider label="Masse" value={mass} min={0.1} max={1} step={0.1} unit=" kg" onChange={setMass} color={current.color} dark={dark}
              info="Plus la masse est grande, plus il faut d'énergie pour chauffer." />
            <Slider label="Température cible" value={targetTemp} min={20} max={100} unit="°C" onChange={setTargetTemp} color="#ef4444" dark={dark}
              info="Température finale souhaitée. Plus la différence est grande, plus il faut d'énergie." />
          </div>

          <Button label={heating ? "🔥 Chauffage..." : "▶ Chauffer"} active={heating} color="#ef4444" dark={dark} onClick={() => setHeating(!heating)} />

          {/* Data */}
          <div className="grid grid-cols-2 gap-3">
            <Display label="Chaleur massique (c)" value={current.c} unit=" J/kg·°C" color={current.color} dark={dark}
              info="La chaleur massique est l'énergie nécessaire pour élever 1 kg de matériau de 1°C." />
            <Display label="Énergie requise (Q)" value={energy.toLocaleString()} unit=" J" color="#ef4444" dark={dark}
              info="Q = m×c×ΔT. C'est l'énergie totale pour chauffer la masse de 20°C à la température cible." />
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