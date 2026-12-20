// DigestionSim — Interactive digestive tract. Click organs to see enzyme action.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const ORGANS = [
  { id: "mouth", name: "Bouche", enzyme: "Amylase", action: "Dégradation de l'amidon en sucres simples", x: 60, y: 40, color: "#fbbf24" },
  { id: "stomach", name: "Estomac", enzyme: "Pepsine + HCl", action: "Digestion des protéines en acides aminés", x: 100, y: 100, color: "#ef4444" },
  { id: "intestine", name: "Intestin grle", enzyme: "Lipase, Trypsine", action: "Digestion finale + absorption des nutriments", x: 200, y: 130, color: "#f97316" },
  { id: "colon", name: "Gros intestin", enzyme: "Flore intestinale", action: "Absorption de l'eau et formation des selles", x: 300, y: 100, color: "#92400e" },
];

const QUIZ = [
  { question: "La digestion commence dans:", options: ["L'estomac", "La bouche (amylase)", "L'intestin", "Le côlon"], correct: 1, explanation: "La digestion commence dans la bouche: l'amylase salivaire dégrade l'amidon en sucres." },
  { question: "L'estomac digère:", options: ["Les glucides", "Les protéines (pepsine + HCl)", "Les lipides", "Rien"], correct: 1, explanation: "L'estomac produit de la pepsine (enzyme) et de l'HCl (acide) pour digérer les protéines." },
  { question: "L'absorption des nutriments se fait dans:", options: ["L'estomac", "L'intestin grêle", "La bouche", "Le côlon"], correct: 1, explanation: "L'intestin grêle absorbe les nutriments grâce à ses villosités (surface d'échange)." },
];

export default function DigestionSim({ chapter, onBack }) {
  const [active, setActive] = useState("mouth");
  const [showQuiz, setShowQuiz] = useState(false);
  const organ = ORGANS.find(o => o.id === active);

  return (
    <LabShell title="Nutrition & Digestion — Tube Digestif" description="Enzymes et organes digestifs" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La digestion" description="Chaque organe produit des enzymes spécifiques. La digestion est une cascade enzymatique." color={organ.color} dark={dark} /></div>
                <svg viewBox="0 0 360 200" className="w-full h-48">
                  <path d="M 60 40 Q 80 60 100 100 Q 150 120 200 130 Q 250 120 300 100 Q 310 80 300 60" fill="none" stroke={dark ? "#334155" : "#cbd5e1"} strokeWidth="3" strokeDasharray="5 3" />
                  {ORGANS.map(o => (
                    <g key={o.id} onClick={() => setActive(o.id)} className="cursor-pointer">
                      <motion.circle cx={o.x} cy={o.y} r="18" fill={o.color} opacity={active === o.id ? 1 : 0.5} stroke="#fff" strokeWidth={active === o.id ? 2 : 0}
                        animate={{ scale: active === o.id ? [1, 1.1, 1] : 1 }} transition={{ repeat: Infinity, duration: 1 }} />
                      <text x={o.x} y={o.y + 4} textAnchor="middle" fill="#fff" style={{ fontSize: 8, fontWeight: 700, pointerEvents: "none" }}>{o.name[0]}</text>
                    </g>
                  ))}
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {ORGANS.map(o => (
                  <Button key={o.id} label={o.name} active={active === o.id} color={o.color} dark={dark} onClick={() => setActive(o.id)} />
                ))}
              </div>
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: organ.color + "40" }}>
                <h3 className="text-sm font-bold mb-1" style={{ color: organ.color }}>{organ.name}</h3>
                <p className={`text-xs ${dark ? "text-slate-300" : "text-slate-600"}`}><span className="font-bold">Enzyme:</span> {organ.enzyme}</p>
                <p className={`text-xs mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>{organ.action}</p>
              </div>
              <Button label="📝 Quiz de validation" color={organ.color} dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}