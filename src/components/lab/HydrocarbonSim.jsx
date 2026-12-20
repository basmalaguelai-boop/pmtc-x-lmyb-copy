// svt_hydrocarbon — Energy resources (renewable vs non-renewable).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const SOURCES = [
  { id: "oil", name: "Pétrole", type: "non-renewable", color: "#1e293b", icon: "🛢️", co2: 89, desc: "Combustible fossile. Émet 89 Mt CO₂/an. Réserves limitées." },
  { id: "coal", name: "Charbon", type: "non-renewable", color: "#334155", icon: "⛏️", co2: 105, desc: "Le plus polluant. 105 Mt CO₂/an. Réserves ~100 ans." },
  { id: "gas", name: "Gaz naturel", type: "non-renewable", color: "#06b6d4", icon: "🔥", co2: 56, desc: "Moins polluant que le charbon. 56 Mt CO₂/an." },
  { id: "solar", name: "Solaire", type: "renewable", color: "#fbbf24", icon: "☀️", co2: 0, desc: "Énergie renouvelable. 0 émission directe." },
  { id: "wind", name: "Éolien", type: "renewable", color: "#3b82f6", icon: "💨", co2: 0, desc: "Énergie renouvelable. 0 émission directe." },
  { id: "nuclear", name: "Nucléaire", type: "low-carbon", color: "#8b5cf6", icon: "⚛️", co2: 1, desc: "Faible CO₂ mais déchets radioactifs." },
];

const QUIZ = [
  { question: "Les énergies fossiles sont:", options: ["Renouvelables", "Non-renouvelables et polluantes", "Propres", "Inépuisables"], correct: 1, explanation: "Pétrole, charbon, gaz sont non-renouvelables et émettent beaucoup de CO₂." },
  { question: "Quelle énergie émet le plus de CO₂?", options: ["Solaire", "Charbon", "Éolien", "Nucléaire"], correct: 1, explanation: "Le charbon émet ~105 Mt CO₂/an, c'est le plus polluant." },
  { question: "Une énergie renouvelable est:", options: ["Le pétrole", "Le charbon", "Le solaire", "Le gaz"], correct: 2, explanation: "Le solaire, l'éolien, l'hydraulique sont renouvelables (inépuisables à l'échelle humaine)." },
];

export default function HydrocarbonSim({ chapter, onBack }) {
  const [selected, setSelected] = useState("oil");
  const [showQuiz, setShowQuiz] = useState(false);
  const current = SOURCES.find(s => s.id === selected);

  return (
    <LabShell title="Ressources énergétiques" description="Renouvelables et non-renouvelables" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les ressources énergétiques" description="On distingue les énergies fossiles (non-renouvelables, polluantes) des énergies renouvelables (propres, inépuisables)." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Source icon */}
                  <motion.circle cx="160" cy="80" r="40" fill={current.color} opacity="0.2" animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
                  <text x="160" y="90" textAnchor="middle" fontSize="32">{current.icon}</text>
                  {/* CO₂ emissions */}
                  {current.co2 > 0 && Array.from({ length: Math.min(8, Math.round(current.co2 / 15)) }).map((_, i) => (
                    <motion.circle key={i} cx={120 + i * 15} cy="140" r="6" fill="#64748b" opacity="0.5"
                      animate={{ y: [140, 30], opacity: [0.5, 0] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }} />
                  ))}
                  {current.co2 === 0 && <text x="160" y="160" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold">✓ Zéro émission!</text>}
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {SOURCES.map(s => (
                  <Button key={s.id} label={`${s.icon} ${s.name}`} active={selected === s.id} color={s.color} dark={dark} onClick={() => setSelected(s.id)} />
                ))}
              </div>
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{current.icon}</span>
                  <h3 className="text-sm font-bold" style={{ color: current.color }}>{current.name}</h3>
                  <span className={`ml-auto text-[10px] font-bold px-2 py-1 rounded-lg ${current.type === "renewable" ? "bg-emerald-500/20 text-emerald-500" : current.type === "low-carbon" ? "bg-violet-500/20 text-violet-500" : "bg-red-500/20 text-red-500"}`}>
                    {current.type === "renewable" ? "Renouvelable" : current.type === "low-carbon" ? "Bas carbone" : "Non-renouvelable"}
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{current.desc}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="Émissions CO₂" value={current.co2} unit=" Mt/an" color={current.co2 > 50 ? "#ef4444" : current.co2 > 0 ? "#f59e0b" : "#10b981"} dark={dark} info="Les énergies fossiles émettent beaucoup de CO₂ (effet de serre)." />
                <Display label="Type" value={current.type === "renewable" ? "Renouvelable" : current.type === "low-carbon" ? "Bas carbone" : "Fossile"} color={current.color} dark={dark} />
              </div>
              <Button label="📝 Quiz de validation" color={current.color} dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}