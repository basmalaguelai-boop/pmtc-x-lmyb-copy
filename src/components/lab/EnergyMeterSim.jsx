// phys_energy_meter — Power and energy: P = U×I, E = P×t
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const APPLIANCES = [
  { id: "bulb", name: "Ampoule LED", power: 10, color: "#fbbf24", icon: "💡" },
  { id: "tv", name: "Télévision", power: 150, color: "#3b82f6", icon: "📺" },
  { id: "fridge", name: "Réfrigérateur", power: 200, color: "#06b6d4", icon: "❄️" },
  { id: "microwave", name: "Micro-ondes", power: 1000, color: "#ef4444", icon: "🔥" },
  { id: "heater", name: "Chauffage", power: 2000, color: "#f59e0b", icon: "♨️" },
];

const QUIZ = [
  { question: "Quelle est la formule de la puissance électrique?", options: ["P = U + I", "P = U × I", "P = U / I", "P = U - I"], correct: 1, explanation: "P = U × I. Puissance (W) = Tension (V) × Intensité (A)." },
  { question: "Quelle est l'unité d'énergie électrique?", options: ["Watt", "Volt", "Joule (Wh)", "Ampère"], correct: 2, explanation: "L'énergie se mesure en Joules (J) ou en Wattheures (Wh). 1 Wh = 3600 J." },
  { question: "Combien consomme une ampoule 10W en 10h?", options: ["10 Wh", "100 Wh", "1 Wh", "1000 Wh"], correct: 1, explanation: "E = P × t = 10 W × 10 h = 100 Wh." },
];

export default function EnergyMeterSim({ chapter, onBack }) {
  const [appliance, setAppliance] = useState("bulb");
  const [voltage, setVoltage] = useState(230);
  const [time, setTime] = useState(1); // hours
  const [showQuiz, setShowQuiz] = useState(false);

  const current = APPLIANCES.find(a => a.id === appliance);
  const intensity = (current.power / voltage).toFixed(2);
  const energy = (current.power * time / 1000).toFixed(2); // kWh
  const cost = (parseFloat(energy) * 0.15).toFixed(2); // €

  return (
    <LabShell title="Puissance et énergie électrique" description="P = U×I · E = P×t" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="Puissance et énergie" description="La puissance (P=U×I) mesure la consommation instantanée. L'énergie (E=P×t) est la consommation totale dans le temps." color={current.color} dark={dark} />
                </div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Outlet */}
                  <rect x="20" y="60" width="40" height="50" rx="4" fill={dark ? "#334155" : "#e2e8f0"} stroke="#94a3b8" strokeWidth="2" />
                  <circle cx="35" cy="80" r="3" fill="#94a3b8" />
                  <circle cx="45" cy="80" r="3" fill="#94a3b8" />
                  {/* Wire */}
                  <line x1="60" y1="85" x2="140" y2="85" stroke="#94a3b8" strokeWidth="2" />
                  {/* Appliance */}
                  <motion.rect x="140" y="50" width="80" height="70" rx="8" fill={current.color} opacity="0.3" stroke={current.color} strokeWidth="2"
                    animate={{ scale: [1, 1.03, 1] }} transition={{ repeat: Infinity, duration: 1 }} />
                  <text x="180" y="90" textAnchor="middle" fontSize="28">{current.icon}</text>
                  {/* Energy waves */}
                  {[0, 1, 2].map(i => (
                    <motion.circle key={i} cx="220" cy="85" r="5" fill="none" stroke={current.color} strokeWidth="2"
                      animate={{ r: [5, 30], opacity: [0.8, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.5 }} />
                  ))}
                  {/* Meter */}
                  <rect x="260" y="60" width="50" height="50" rx="4" fill="none" stroke="#8b5cf6" strokeWidth="2" />
                  <text x="285" y="90" textAnchor="middle" fill="#8b5cf6" fontSize="9" fontWeight="bold">{current.power}W</text>
                </svg>
              </div>

              {/* Appliance selection */}
              <div className="flex flex-wrap gap-2">
                {APPLIANCES.map(a => (
                  <button key={a.id} onClick={() => setAppliance(a.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border-2 transition flex items-center gap-1 ${appliance === a.id ? "text-white" : dark ? "border-slate-700 bg-slate-800 text-slate-300" : "border-slate-200 bg-white text-slate-600"}`}
                    style={appliance === a.id ? { background: a.color, borderColor: a.color } : {}}>
                    {a.icon} {a.name}
                  </button>
                ))}
              </div>

              {/* Controls */}
              <Slider label="Tension (U)" value={voltage} min={12} max={240} unit=" V" onChange={setVoltage} color="#8b5cf6" dark={dark}
                info="La tension du secteur en Europe est 230V. L'intensité dépend de la puissance: I = P/U." />
              <Slider label="Durée d'utilisation (t)" value={time} min={0.5} max={24} step={0.5} unit=" h" onChange={setTime} color="#f59e0b" dark={dark}
                info="Plus la durée est longue, plus l'énergie consommée est grande." />

              {/* Data */}
              <div className="grid grid-cols-2 gap-3">
                <Display label="Intensité (I)" value={intensity} unit=" A" color="#06b6d4" dark={dark}
                  info="I = P/U. L'intensité est la puissance divisée par la tension." />
                <Display label="Énergie (E)" value={energy} unit=" kWh" color="#f59e0b" dark={dark}
                  info="E = P×t. L'énergie consommée = puissance × temps." />
              </div>

              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-amber-500/10 border-amber-500/30" : "bg-amber-50 border-amber-200"}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-500">💰 Coût estimé</span>
                  <span className="text-2xl font-bold text-amber-500">{cost} €</span>
                </div>
                <p className={`text-[10px] mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>Basé sur 0.15 €/kWh</p>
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