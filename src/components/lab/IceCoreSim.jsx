// svt_ice_core — Ice core climate reconstruction.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Que mesurent les glaces polaires?", options: ["La température future", "Les gaz à effet de serre passés", "Le vent", "La pluie"], correct: 1, explanation: "Les bulles d'air dans la glace contiennent l'atmosphère du passé: CO₂, CH₄, température." },
  { question: "Jusqu'où remontent les carottes de glace?", options: ["100 ans", "1000 ans", "800 000 ans", "1 million d'années"], correct: 2, explanation: "Les carottes de Vostok et EPICA remontent à 800 000 ans, soit 8 cycles glaciaires." },
  { question: "Que montrent les cycles de Milanković?", options: ["Le climat est stable", "Le climat oscille avec l'orbite terrestre", "Le climat dépend du Soleil", "Le climat est aléatoire"], correct: 1, explanation: "Les cycles de Milanković (excentricité, obliquité, précession) expliquent les cycles glaciaires-interglaciaires." },
];

export default function IceCoreSim({ chapter, onBack }) {
  const [depth, setDepth] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  // Depth in meters → age in years (simplified)
  const age = Math.round(depth * 1000);
  // Temperature variation (simplified Milanković cycles)
  const tempVariation = -Math.sin(depth / 50) * 8;
  const co2Level = 280 + Math.sin(depth / 50) * 80;

  return (
    <LabShell title="Reconstitution des climats passés" description="Carottes de glace et climats quaternaires" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Ice core visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-gradient-to-b from-cyan-900/30 to-slate-800/50 border-slate-700" : "bg-gradient-to-b from-cyan-50 to-slate-50 border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="Les carottes de glace" description="Les glaces polaires conservent l'air du passé dans des bulles. En forant, on reconstitue le climat des derniers 800 000 ans." color="#06b6d4" dark={dark} />
                </div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Ice layers */}
                  {Array.from({ length: 20 }).map((_, i) => (
                    <rect key={i} x="100" y={i * 10} width="120" height="10"
                      fill={`hsl(${200 - i * 3}, ${50 - i}%, ${dark ? 20 : 80}%)`} opacity="0.6" />
                  ))}
                  {/* Drill */}
                  <motion.rect x="155" y={-20 + depth * 0.2} width="10" height="30" fill="#f59e0b"
                    animate={{ y: -20 + depth * 0.2 }} />
                  <polygon points="155,10 165,10 160,18" fill="#f59e0b" />
                  {/* Depth indicator */}
                  <line x1="100" y1={depth * 0.2} x2="220" y2={depth * 0.2} stroke="#ef4444" strokeWidth="2" />
                  <text x="240" y={depth * 0.2 + 4} fill="#ef4444" fontSize="8" fontWeight="bold">{depth}m</text>
                  {/* Bubbles */}
                  {Array.from({ length: 15 }).map((_, i) => (
                    <circle key={i} cx={120 + Math.random() * 80} cy={20 + i * 12} r="1.5" fill="white" opacity="0.5" />
                  ))}
                </svg>
              </div>

              {/* Depth slider */}
              <Slider label="Profondeur de forage" value={depth} min={0} max={3000} step={10} unit=" m" onChange={setDepth} color="#06b6d4" dark={dark}
                info="Plus on fore profond, plus on remonte dans le temps. 3000m ≈ 800 000 ans." />

              {/* Data */}
              <div className="grid grid-cols-2 gap-3">
                <Display label="Âge de la glace" value={age.toLocaleString()} unit=" ans" color="#06b6d4" dark={dark}
                  info="L'âge est calculé à partir de la profondeur. Plus profond = plus ancien." />
                <Display label="Température (variation)" value={tempVariation.toFixed(1)} unit=" °C" color={tempVariation < 0 ? "#06b6d4" : "#ef4444"} dark={dark}
                  info="Pendant les glaciations, la température était jusqu'à 8°C plus basse qu'aujourd'hui." />
              </div>

              {/* CO₂ graph */}
              <div className={`rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-xs font-bold text-emerald-500 mb-2">Taux de CO₂ atmosphérique</p>
                <svg viewBox="0 0 320 80" className="w-full h-20">
                  <line x1="10" y1="70" x2="310" y2="70" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
                  {Array.from({ length: 60 }).map((_, i) => {
                    const d = (i / 60) * 3000;
                    const co2 = 280 + Math.sin(d / 50) * 80;
                    return <circle key={i} cx={10 + i * 5} cy={70 - (co2 - 200) / 2} r="1.5" fill="#10b981" />;
                  })}
                  <circle cx={10 + (depth / 3000) * 300} cy={70 - (co2Level - 200) / 2} r="4" fill="#f59e0b" />
                </svg>
                <p className="text-center text-[10px] text-slate-400">CO₂: {Math.round(co2Level)} ppm</p>
              </div>

              <Button label="📝 Quiz de validation" color="#06b6d4" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}