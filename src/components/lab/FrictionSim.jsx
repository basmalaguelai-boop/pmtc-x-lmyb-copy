// phys_friction — Friction and non-conservative forces.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const SURFACES = [
  { id: "ice", name: "Glace", mu: 0.05, color: "#06b6d4" },
  { id: "wood", name: "Bois", mu: 0.3, color: "#92400e" },
  { id: "rubber", name: "Caoutchouc", mu: 0.8, color: "#1e293b" },
  { id: "grass", name: "Herbe", mu: 0.5, color: "#10b981" },
];

const QUIZ = [
  { question: "La force de frottement est:", options: ["Conservative", "Non-conservative (dissipe l'énergie)", "Nulle", "Motrice"], correct: 1, explanation: "Les frottements sont non-conservatifs: ils dissipent l'énergie en chaleur." },
  { question: "Plus le coefficient μ est grand:", options: ["Moins de frottement", "Plus de frottement", "Pas de changement", "Le mouvement accélère"], correct: 1, explanation: "μ grand = beaucoup de frottement. Le caoutchouc (μ=0.8) frotte plus que la glace (μ=0.05)." },
  { question: "L'énergie mécanique avec frottement:", options: ["Augmente", "Diminue", "Reste constante", "Devient nulle"], correct: 1, explanation: "Sans frottement, Em est constante. Avec frottement, Em diminue (énergie dissipée en chaleur)." },
];

export default function FrictionSim({ chapter, onBack }) {
  const [surface, setSurface] = useState("wood");
  const [angle, setAngle] = useState(20);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = SURFACES.find(s => s.id === surface);

  const g = 9.81;
  const rad = angle * Math.PI / 180;
  const Fgrav = 10 * g * Math.sin(rad);
  const Ffriction = current.mu * 10 * g * Math.cos(rad);
  const accelerating = Fgrav > Ffriction;
  const netForce = Fgrav - Ffriction;
  const acceleration = netForce / 10;

  return (
    <LabShell title="Frottements et forces non-conservatives" description="Énergie mécanique et dissipation" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les frottements" description="Les frottements sont des forces non-conservatives. Elles dissipent l'énergie mécanique en chaleur." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Incline */}
                  <motion.polygon points={`20,180 300,180 300,${180 - Math.tan(rad) * 280}`} fill={current.color} opacity="0.3" stroke={current.color} strokeWidth="2" />
                  {/* Box */}
                  <motion.g animate={{ x: accelerating ? [0, 100] : 0 }} transition={{ repeat: Infinity, duration: 2, ease: "easeIn" }}>
                    <rect x="120" y="100" width="30" height="30" fill="#8b5cf6" opacity="0.7" rx="2" transform={`rotate(${angle} 135 115)`} />
                  </motion.g>
                  {/* Friction arrows */}
                  <line x1="135" y1="100" x2={135 - Ffriction * 0.5} y2="100" stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrow)" transform={`rotate(${angle} 135 115)`} />
                  <text x={135 - Ffriction * 0.5 - 5} y="95" fill="#ef4444" fontSize="7" fontWeight="bold" transform={`rotate(${angle} 135 115)`}>f</text>
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {SURFACES.map(s => (
                  <Button key={s.id} label={s.name} active={surface === s.id} color={s.color} dark={dark} onClick={() => setSurface(s.id)} />
                ))}
              </div>
              <Slider label="Angle de la pente" value={angle} min={0} max={45} unit="°" onChange={setAngle} color="#f59e0b" dark={dark} info="Plus la pente est inclinée, plus la force gravitationnelle tire vers le bas." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Force de frottement" value={Ffriction.toFixed(1)} unit=" N" color="#ef4444" dark={dark} info="f = μ × N = μ × m × g × cos(α). Dépend du coefficient μ." />
                <Display label="Accélération" value={acceleration.toFixed(2)} unit=" m/s²" color={accelerating ? "#10b981" : "#94a3b8"} dark={dark} info="a = (Fgrav - f) / m. Si f > Fgrav, l'objet ne bouge pas." />
              </div>
              <div className={`p-3 rounded-xl text-xs ${accelerating ? dark ? "bg-emerald-500/10 text-emerald-400" : "bg-emerald-50 text-emerald-600" : dark ? "bg-slate-700/30 text-slate-400" : "bg-slate-100 text-slate-500"}`}>
                {accelerating ? "⚡ L'objet glisse! L'énergie mécanique diminue (dissipée en chaleur)." : "L'objet est immobile. La force de frottement compense la gravité."}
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