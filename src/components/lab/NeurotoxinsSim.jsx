// svt_neurotoxins — Interactive brain showing how toxins/drugs/noise affect neurons.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, Panel, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const TOXINS = [
  { id: "none", label: "Aucun", color: "#10b981", effect: 0, desc: "État normal — le neurone transmet le message nerveux correctement à ~100 km/h." },
  { id: "alcohol", label: "Alcool", color: "#f59e0b", effect: 0.35, desc: "L'alcool ralentit la transmission nerveuse et altère la coordination. Temps de réaction augmenté de 35%." },
  { id: "caffeine", label: "Caféine", color: "#8b5cf6", effect: -0.15, desc: "La caféine stimule le système nerveux et accélère transitoirement la transmission. Excitation, puis fatigue." },
  { id: "noise", label: "Bruit intense", color: "#ef4444", effect: 0.6, desc: "Le bruit intense (>85 dB) endommage les cellules ciliées de l'oreille interne. Perte auditive irréversible." },
  { id: "sleep", label: "Privation de sommeil", color: "#6366f1", effect: 0.45, desc: "Le manque de sommeil ralentit la transmission nerveuse et diminue la concentration de 45%." },
];

const QUIZ = [
  { question: "L'alcool affecte le système nerveux en:", options: ["Accélérant la transmission", "Ralentissant la transmission et la coordination", "L'améliorant", "Sans effet"], correct: 1, explanation: "L'alcool ralentit la transmission nerveuse et altère la coordination (temps de réaction augmenté)." },
  { question: "Le bruit intense (>85 dB):", options: ["Est inoffensif", "Endommage les cellules ciliées (perte auditive)", "Améliore l'audition", "Est bénéfique"], correct: 1, explanation: "Le bruit intense endommage les cellules ciliées de l'oreille interne. La perte auditive est irréversible." },
  { question: "La privation de sommeil:", options: ["Améliore la concentration", "Ralentit la transmission nerveuse", "N'a aucun effet", "Accélère les réflexes"], correct: 1, explanation: "Le manque de sommeil ralentit la transmission nerveuse et diminue la concentration de ~45%." },
];

export default function NeurotoxinsSim({ chapter, onBack }) {
  const [toxin, setToxin] = useState("none");
  const [intensity, setIntensity] = useState(50);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = TOXINS.find(t => t.id === toxin);
  const speedFactor = 1 - current.effect * (intensity / 100);
  const speed = Math.round(100 * speedFactor);
  const reactionTime = Math.round(250 / speedFactor);

  return (
    <LabShell title="Perturbation du système nerveux" description="Toxines, drogues et bruit sur les neurones" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Brain visualization */}
          <div className={`relative rounded-2xl border-2 p-6 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <svg viewBox="0 0 300 200" className="w-full h-48">
              {/* Brain outline */}
              <motion.path
                d="M80,100 Q60,60 100,50 Q130,30 160,40 Q200,30 220,60 Q240,80 230,120 Q220,160 180,165 Q150,170 120,160 Q80,150 80,100Z"
                fill={current.color + "30"} stroke={current.color} strokeWidth="2"
                animate={{ scale: toxin === "none" ? 1 : [1, 1.02, 1] }}
                transition={{ repeat: Infinity, duration: toxin === "none" ? 4 : 1 }}
                style={{ transformOrigin: "center" }}
              />
              {/* Neurons */}
              {[60, 120, 180, 240].map((x, i) => (
                <g key={i}>
                  <circle cx={x} cy={100} r={4} fill={current.color} opacity={speedFactor} />
                  <line x1={x} y1={100} x2={x + 20} y2={100 + (i % 2 ? 15 : -15)} stroke={current.color} strokeWidth="1.5" opacity={speedFactor * 0.6} />
                </g>
              ))}
              {/* Signal pulses */}
              {[0, 1, 2].map(i => (
                <motion.circle key={i} r={3} fill={current.color}
                  initial={{ cx: 60, cy: 100 }}
                  animate={{ cx: [60, 240], opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 3 / speedFactor, delay: i }}
                />
              ))}
            </svg>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le système nerveux" description="Le cerveau contient ~86 milliards de neurones qui communiquent par signaux électriques. Toute perturbation modifie la vitesse de transmission." color={current.color} dark={dark} />
            </div>
          </div>

          {/* Toxin selection */}
          <Panel title="Sélectionne une perturbation" dark={dark} color={current.color}>
            <div className="flex flex-wrap gap-2">
              {TOXINS.map(t => (
                <Button key={t.id} label={t.label} active={toxin === t.id} color={t.color} dark={dark}
                  onClick={() => setToxin(t.id)} />
              ))}
            </div>
            {toxin !== "none" && (
              <div className="mt-3">
                <Slider label="Intensité d'exposition" value={intensity} min={0} max={100} unit="%" onChange={setIntensity} color={current.color} dark={dark}
                  info="Plus l'intensité est élevée, plus la perturbation affecte la transmission nerveuse." />
              </div>
            )}
          </Panel>

          {/* Effects */}
          <div className="grid grid-cols-2 gap-3">
            <Display label="Vitesse de transmission" value={speed} unit=" km/h" color={current.color} dark={dark}
              info="Vitesse normale: ~100 km/h. Les perturbations ralentissent ou accélèrent cette transmission." />
            <Display label="Temps de réaction" value={reactionTime} unit=" ms" color={current.color} dark={dark}
              info="Temps normal: ~250 ms. Un temps de réaction plus long = danger (conduite, sport)." />
          </div>

          {/* Info card */}
          <AnimatePresence>
            <motion.div
              key={toxin}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}
              style={{ borderColor: current.color + "40" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="w-3 h-3 rounded-full" style={{ background: current.color }} />
                <h3 className="text-sm font-bold" style={{ color: current.color }}>{current.label}</h3>
              </div>
              <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{current.desc}</p>
            </motion.div>
          </AnimatePresence>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color={current.color} dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}