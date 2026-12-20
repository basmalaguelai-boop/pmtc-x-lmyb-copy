// svt_stress_axis — Stress response: HPA axis (hypothalamus → pituitary → adrenal).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot, StepControls } from "./LabUI";
import LabSchema from "./LabSchema";
import LabQuiz from "./LabQuiz";

const STRESSORS = [
  { id: "exam", name: "Examen", color: "#f59e0b", acute: true, desc: "Stress aigu: le corps libère rapidement du cortisol pour rester alerte." },
  { id: "bullying", name: "Harcèlement", color: "#ef4444", acute: false, desc: "Stress chronique: le cortisol reste élevé en permanence → fatigue, anxiété." },
  { id: "exercise", name: "Sport intense", color: "#10b981", acute: true, desc: "Stress aigu bénéfique: libère des endorphines, renforce le corps." },
  { id: "sleep", name: "Manque de sommeil", color: "#8b5cf6", acute: false, desc: "Stress chronique: perturbe l'axe HPA et augmente le cortisol de fond." },
];

const STEPS = [
  { label: "Stress", desc: "Le cerveau détecte un stresseur (danger, examen, etc.) et active l'hypothalamus." },
  { label: "Hypothalamus", desc: "L'hypothalamus libère la CRH (corticotropin releasing hormone)." },
  { label: "Hypophyse", desc: "La CRH stimule l'hypophyse qui libère l'ACTH dans le sang." },
  { label: "Glandes surrénales", desc: "L'ACTH atteint les glandes surrénales qui produisent le cortisol." },
  { label: "Réponse", desc: "Le cortisol agit sur tout le corps: énergie, cœur, immunité. Aigu = utile. Chronique = nocif." },
];

const QUIZ = [
  { question: "Qu'est-ce que l'axe HPA?", options: ["Hypothalamus-Hypophyse-Surrénales", "Cœur-Poumon-Artères", "Cerveau-Muscle-Os", "Rien"], correct: 0, explanation: "HPA = Hypothalamus → Hypophyse → Adrénales (glandes surrénales). C'est l'axe du stress." },
  { question: "Quelle hormone est libérée par les surrénales?", options: ["Insuline", "Cortisol", "Adrénaline", "TSH"], correct: 1, explanation: "Les glandes surrénales produisent le cortisol (et l'adrénaline en cas de stress aigu)." },
  { question: "Le stress chronique est:", options: ["Bénéfique", "Nocif pour la santé", "Sans effet", "Rare"], correct: 1, explanation: "Le stress chronique maintient le cortisol élevé: fatigue, baisse de l'immunité, troubles du sommeil." },
];

export default function StressAxisSim({ chapter, onBack }) {
  const [stressor, setStressor] = useState("exam");
  const [step, setStep] = useState(0);
  const [showSchema, setShowSchema] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = STRESSORS.find(s => s.id === stressor);

  return (
    <LabShell title="La réponse au stress (axe HPA)" description="Stress aiguë et chronique" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            !showSchema ? (
              <>
                {/* Visualization */}
                <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                  <div className="absolute top-2 right-2">
                    <InfoDot title="L'axe HPA" description="L'axe Hypothalamus-Hypophyse-Surrénales contrôle la réponse au stress via le cortisol." color={current.color} dark={dark} />
                  </div>
                  <svg viewBox="0 0 320 200" className="w-full h-48">
                    {/* Brain */}
                    <ellipse cx="160" cy="50" rx="60" ry="35" fill="#8b5cf6" opacity="0.2" stroke="#8b5cf6" strokeWidth="2" />
                    <text x="160" y="40" textAnchor="middle" fill="#8b5cf6" fontSize="8" fontWeight="bold">Cerveau</text>
                    {/* Hypothalamus */}
                    <motion.circle cx="160" cy="60" r="8" fill="#8b5cf6"
                      animate={{ scale: step >= 1 ? [1, 1.3, 1] : 1 }} transition={{ repeat: Infinity, duration: 1 }} />
                    <text x="160" y="80" textAnchor="middle" fill="#8b5cf6" fontSize="6" fontWeight="bold">Hypothalamus</text>
                    {/* CRH arrow */}
                    {step >= 1 && <motion.line x1="160" y1="68" x2="160" y2="100" stroke="#f59e0b" strokeWidth="2"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />}
                    {step >= 1 && <text x="175" y="85" fill="#f59e0b" fontSize="6" fontWeight="bold">CRH</text>}
                    {/* Pituitary */}
                    <motion.circle cx="160" cy="110" r="8" fill="#f59e0b"
                      animate={{ scale: step >= 2 ? [1, 1.3, 1] : 1 }} transition={{ repeat: Infinity, duration: 1 }} />
                    <text x="160" y="130" textAnchor="middle" fill="#f59e0b" fontSize="6" fontWeight="bold">Hypophyse</text>
                    {/* ACTH arrow */}
                    {step >= 2 && <motion.line x1="160" y1="118" x2="160" y2="150" stroke="#06b6d4" strokeWidth="2"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />}
                    {step >= 2 && <text x="175" y="135" fill="#06b6d4" fontSize="6" fontWeight="bold">ACTH</text>}
                    {/* Adrenals */}
                    <motion.ellipse cx="160" cy="165" rx="20" ry="12" fill="#ef4444" opacity="0.5"
                      animate={{ scale: step >= 3 ? [1, 1.2, 1] : 1 }} transition={{ repeat: Infinity, duration: 1 }} />
                    <text x="160" y="168" textAnchor="middle" fill="#ef4444" fontSize="6" fontWeight="bold">Surrénales</text>
                    {/* Cortisol */}
                    {step >= 4 && [...Array(5)].map((_, i) => (
                      <motion.circle key={i} r="3" fill="#10b981"
                        initial={{ cx: 160, cy: 165 }}
                        animate={{ cx: [160, 80 + i * 40], cy: [165, 190] }}
                        transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }} />
                    ))}
                    {step >= 4 && <text x="160" y="195" textAnchor="middle" fill="#10b981" fontSize="6" fontWeight="bold">Cortisol → corps</text>}
                  </svg>
                </div>

                {/* Stressor selection */}
                <Panel title="Type de stresseur" dark={dark} color={current.color}>
                  <div className="flex flex-wrap gap-2">
                    {STRESSORS.map(s => (
                      <Button key={s.id} label={s.name} active={stressor === s.id} color={s.color} dark={dark} onClick={() => { setStressor(s.id); setStep(0); }} />
                    ))}
                  </div>
                </Panel>

                {/* Steps */}
                <Panel dark={dark} color={current.color}>
                  <StepControls step={step} totalSteps={STEPS.length} onPrev={() => setStep(Math.max(0, step - 1))} onNext={() => setStep(Math.min(STEPS.length - 1, step + 1))} labels={STEPS.map(s => s.label)} dark={dark} color={current.color} />
                </Panel>

                <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
                  <h3 className="text-sm font-bold mb-1" style={{ color: current.color }}>{STEPS[step].label}</h3>
                  <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{STEPS[step].desc}</p>
                </div>

                <div className="flex gap-2">
                  <Button label="📋 Schéma" color={current.color} dark={dark} onClick={() => setShowSchema(true)} />
                  <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
                </div>
              </>
            ) : (
              <>
                <LabSchema
                  title="L'axe HPA du stress"
                  dark={dark}
                  accent={current.color}
                  parts={[
                    { id: "hypothal", label: "Hypothalamus", description: "Centre de contrôle du stress. Libère la CRH.", color: "#8b5cf6" },
                    { id: "pituitary", label: "Hypophyse", description: "Glande qui libère l'ACTH dans le sang.", color: "#f59e0b" },
                    { id: "adrenal", label: "Glandes surrénales", description: "Produisent le cortisol (hormone du stress).", color: "#ef4444" },
                    { id: "cortisol", label: "Cortisol", description: "Hormone qui agit sur tout le corps: énergie, immunité.", color: "#10b981" },
                  ]}
                  svgContent={({ selected, setSelected }) => (
                    <>
                      <circle cx="160" cy="40" r="15" fill="#8b5cf6" opacity="0.7" onClick={() => setSelected({ id: "hypothal" })} style={{ cursor: "pointer" }} />
                      <line x1="160" y1="55" x2="160" y2="90" stroke="#f59e0b" strokeWidth="2" />
                      <text x="175" y="75" fill="#f59e0b" fontSize="7" fontWeight="bold">CRH</text>
                      <circle cx="160" cy="105" r="15" fill="#f59e0b" opacity="0.7" onClick={() => setSelected({ id: "pituitary" })} style={{ cursor: "pointer" }} />
                      <line x1="160" y1="120" x2="160" y2="155" stroke="#06b6d4" strokeWidth="2" />
                      <text x="175" y="140" fill="#06b6d4" fontSize="7" fontWeight="bold">ACTH</text>
                      <ellipse cx="160" cy="175" rx="20" ry="12" fill="#ef4444" opacity="0.7" onClick={() => setSelected({ id: "adrenal" })} style={{ cursor: "pointer" }} />
                      <circle cx="100" cy="200" r="8" fill="#10b981" opacity="0.7" onClick={() => setSelected({ id: "cortisol" })} style={{ cursor: "pointer" }} />
                      <circle cx="220" cy="200" r="8" fill="#10b981" opacity="0.7" onClick={() => setSelected({ id: "cortisol" })} style={{ cursor: "pointer" }} />
                    </>
                  )}
                />
                <Button label="← Retour" color={current.color} dark={dark} onClick={() => setShowSchema(false)} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => { setShowSchema(false); setShowQuiz(true); }} />
              </>
            )
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}