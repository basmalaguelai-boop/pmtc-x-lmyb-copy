// VolcanoSim — Volcano types and eruption dynamics.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const TYPES = [
  { id: "effusive", name: "Effusif", color: "#fbbf24", viscosity: 20, desc: "Lave fluide, éruption calme (Hawaii)." },
  { id: "explosive", name: "Explosif", color: "#ef4444", viscosity: 80, desc: "Lave visqueuse, éruption violente (Vésuve)." },
  { id: "mixed", name: "Mixte", color: "#8b5cf6", viscosity: 50, desc: "Alternance des deux types (Stromboli)." },
];

const QUIZ = [
  { question: "Un volcan effusif a une lave:", options: ["Visqueuse et explosive", "Fluide et coulante", "Solide", "Gazeuse"], correct: 1, explanation: "Les volcans effusifs (rouges) ont une lave fluide qui coule. Éruptions calmes." },
  { question: "Un volcan explosif est lié à:", options: ["Une lave fluide", "Une lave visqueuse qui bouche le cratère", "Pas de lave", "De l'eau"], correct: 1, explanation: "La lave visqueuse bouche le cratère. La pression monte jusqu'à l'explosion (gris)." },
  { question: "Les volcans se forment:", options: ["Au hasard", "Aux frontières de plaques tectoniques", "Partout", "Sous l'eau uniquement"], correct: 1, explanation: "Les volcans se forment aux limites de plaques (dorsales, subduction) ou aux points chauds." },
];

export default function VolcanoSim({ chapter, onBack }) {
  const [type, setType] = useState("effusive");
  const [pressure, setPressure] = useState(50);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = TYPES.find(t => t.id === type);
  const erupting = pressure > current.viscosity;

  return (
    <LabShell title="Volcanisme et types d'éruptions" description="Dynamisme éruptif" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les types de volcans" description="Rouge (effusif): lave fluide. Gris (explosif): lave visqueuse, violent. La viscosité détermine le type." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  <path d="M 60 180 L 130 80 L 190 180 Z" fill="#78716c" opacity="0.6" />
                  <ellipse cx="130" cy="80" rx="15" ry="5" fill={dark ? "#1c1917" : "#57534e"} />
                  {erupting && current.id === "effusive" && (
                    <motion.path d="M 130 80 Q 125 40 130 20 Q 135 40 130 80" fill={current.color} opacity="0.8"
                      animate={{ scaleY: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.5 }} />
                  )}
                  {erupting && current.id === "explosive" && [...Array(8)].map((_, i) => (
                    <motion.circle key={i} cx="130" cy="70" r="4" fill={current.color}
                      animate={{ cx: [130, 80 + i * 15], cy: [70, 20], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }} />
                  ))}
                  {erupting && current.id === "mixed" && (
                    <>
                      <motion.path d="M 130 80 Q 125 50 130 30" fill={current.color} opacity="0.6" animate={{ scaleY: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 0.7 }} />
                      {[0, 1, 2].map(i => (
                        <motion.circle key={i} cx="130" cy="70" r="3" fill="#ef4444"
                          animate={{ cx: [130, 100 + i * 30], cy: [70, 30], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} />
                      ))}
                    </>
                  )}
                  {erupting && <motion.path d="M 130 180 L 130 170 L 160 175 L 160 185 Z" fill={current.color} opacity="0.5"
                    animate={{ x: [0, 30, 60] }} transition={{ repeat: Infinity, duration: 2 }} />}
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {TYPES.map(t => (
                  <Button key={t.id} label={t.name} active={type === t.id} color={t.color} dark={dark} onClick={() => setType(t.id)} />
                ))}
              </div>
              <Slider label="Pression magmatique" value={pressure} min={0} max={100} unit="%" onChange={setPressure} color={current.color} dark={dark} info="La pression doit dépasser la viscosité pour déclencher l'éruption." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Viscosité" value={current.viscosity} unit="%" color={current.color} dark={dark} info="Plus la lave est visqueuse, plus l'éruption est explosive." />
                <Display label="État" value={erupting ? "⚡ Éruption!" : "Dormant"} color={erupting ? "#ef4444" : "#64748b"} dark={dark} info="L'éruption commence quand la pression > viscosité." />
              </div>
              <div className={`p-3 rounded-xl text-xs ${dark ? "bg-slate-800/50 text-slate-300" : "bg-white text-slate-600"}`}>
                {current.desc}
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