// svt_reflex_arc — Reflex arc: stimulus → sensory → spinal cord → motor → response.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Panel, InfoDot, StepControls } from "./LabUI";
import LabSchema from "./LabSchema";
import LabQuiz from "./LabQuiz";

const STEPS = [
  { label: "Stimulus", desc: "Un stimulus (ex: choc sur le tendon achiléen) est détecté par les récepteurs sensoriels." },
  { label: "Neurone sensitif", desc: "Le message nerveux sensitif voyage vers la moelle épinière via le neurone afférent." },
  { label: "Moelle épinière", desc: "Dans la moelle épinière, le message est transmis au neurone moteur (sans passer par le cerveau = rapide)." },
  { label: "Neurone moteur", desc: "Le neurone moteur transporte le message vers le muscle effecteur." },
  { label: "Réponse (muscle)", desc: "Le muscle se contracte: le pied bouge. C'est le réflexe myotatique." },
];

const QUIZ = [
  { question: "Le réflexe myotatique passe par:", options: ["Le cerveau", "La moelle épinière seulement", "Le cœur", "Le cervelet"], correct: 1, explanation: "Le réflexe est rapide car il passe directement par la moelle épinière, sans impliquer le cerveau." },
  { question: "Quel neurone transporte le message du muscle à la moelle?", options: ["Neurone moteur", "Neurone sensitif", "Neurone intermédiaire", "Aucun"], correct: 1, explanation: "Le neurone sensitif (afférent) transporte le message vers la moelle épinière." },
  { question: "Pourquoi le réflexe est-il rapide?", options: ["Le cerveau réfléchit vite", "Il ne passe pas par le cerveau", "Le muscle est fort", "Le stimulus est fort"], correct: 1, explanation: "Le réflexe est rapide car le circuit est direct (moelle épinière), sans traitement cérébral." },
];

export default function ReflexArcSim({ chapter, onBack }) {
  const [step, setStep] = useState(0);
  const [showSchema, setShowSchema] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Le réflexe myotatique" description="L'arc réflexe: du stimulus à la réponse" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {!showSchema ? (
                <>
                  {/* Visualization */}
                  <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                    <div className="absolute top-2 right-2">
                      <InfoDot title="L'arc réflexe" description="Le réflexe est une réponse automatique et rapide. Le circuit passe par la moelle épinière sans impliquer le cerveau." color="#8b5cf6" dark={dark} />
                    </div>
                    <svg viewBox="0 0 320 220" className="w-full h-56">
                      {/* Body outline */}
                      <path d="M160,10 Q140,10 140,30 L140,50 L120,60 L120,200 L160,210 L200,200 L200,60 L180,50 L180,30 Q180,10 160,10Z" fill="none" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1.5" />
                      {/* Spinal cord */}
                      <line x1="160" y1="50" x2="160" y2="200" stroke="#8b5cf6" strokeWidth="3" opacity="0.5" />
                      {/* Receptor (foot) */}
                      <motion.circle cx="160" cy="210" r="8" fill="#ef4444"
                        animate={{ scale: step === 0 ? [1, 1.5, 1] : 1 }} transition={{ repeat: Infinity, duration: 0.5 }} />
                      {step >= 0 && <text x="180" y="214" fill="#ef4444" fontSize="8" fontWeight="bold">Récepteur</text>}
                      {/* Sensory neuron */}
                      {step >= 1 && (
                        <motion.path d="M160,210 Q140,180 160,150" fill="none" stroke="#3b82f6" strokeWidth="2"
                          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                      )}
                      {step >= 1 && <text x="100" y="180" fill="#3b82f6" fontSize="7" fontWeight="bold">Sensitif</text>}
                      {/* Spinal cord synapse */}
                      {step >= 2 && (
                        <motion.circle cx="160" cy="150" r="6" fill="#8b5cf6"
                          animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 0.5 }} />
                      )}
                      {step >= 2 && <text x="180" y="155" fill="#8b5cf6" fontSize="7" fontWeight="bold">Moelle</text>}
                      {/* Motor neuron */}
                      {step >= 3 && (
                        <motion.path d="M160,150 Q180,120 160,80" fill="none" stroke="#10b981" strokeWidth="2"
                          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                      )}
                      {step >= 3 && <text x="180" y="120" fill="#10b981" fontSize="7" fontWeight="bold">Moteur</text>}
                      {/* Muscle */}
                      {step >= 4 && (
                        <motion.rect x="150" y="60" width="20" height="15" fill="#f59e0b" rx="3"
                          animate={{ scaleX: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 0.5 }} style={{ transformOrigin: "center" }} />
                      )}
                      {step >= 4 && <text x="180" y="70" fill="#f59e0b" fontSize="7" fontWeight="bold">Muscle</text>}
                    </svg>
                  </div>

                  <Panel dark={dark} color="#8b5cf6">
                    <StepControls step={step} totalSteps={STEPS.length} onPrev={() => setStep(Math.max(0, step - 1))} onNext={() => setStep(Math.min(STEPS.length - 1, step + 1))} labels={STEPS.map(s => s.label)} dark={dark} color="#8b5cf6" />
                  </Panel>

                  <div className={`p-4 rounded-2xl border-2 border-violet-500/40 ${dark ? "bg-slate-800/50" : "bg-white"}`}>
                    <h3 className="text-sm font-bold text-violet-500 mb-1">{STEPS[step].label}</h3>
                    <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{STEPS[step].desc}</p>
                  </div>

                  <div className="flex gap-2">
                    <Button label="📋 Voir le schéma" color="#8b5cf6" dark={dark} onClick={() => setShowSchema(true)} />
                    <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
                  </div>
                </>
              ) : (
                <>
                  <LabSchema
                    title="Schéma de l'arc réflexe"
                    dark={dark}
                    accent="#8b5cf6"
                    parts={[
                      { id: "receptor", label: "Récepteur", description: "Capte le stimulus (choc, chaleur, etc.) et génère un message nerveux.", color: "#ef4444" },
                      { id: "sensory", label: "Neurone sensitif", description: "Transporte le message du récepteur vers la moelle épinière.", color: "#3b82f6" },
                      { id: "cord", label: "Moelle épinière", description: "Centre de traitement du réflexe. Fait la synapse entre neurone sensitif et moteur.", color: "#8b5cf6" },
                      { id: "motor", label: "Neurone moteur", description: "Transporte le message de la moelle vers le muscle effecteur.", color: "#10b981" },
                      { id: "muscle", label: "Muscle effecteur", description: "Se contracte en réponse. C'est la partie finale du réflexe.", color: "#f59e0b" },
                    ]}
                    svgContent={({ selected, setSelected, dark, accent }) => (
                      <>
                        <line x1="160" y1="20" x2="160" y2="220" stroke="#8b5cf6" strokeWidth="3" opacity="0.3" />
                        {[
                          { id: "receptor", x: 160, y: 220, r: 10, c: "#ef4444" },
                          { id: "sensory", x: 140, y: 160, r: 8, c: "#3b82f6" },
                          { id: "cord", x: 160, y: 120, r: 10, c: "#8b5cf6" },
                          { id: "motor", x: 180, y: 80, r: 8, c: "#10b981" },
                          { id: "muscle", x: 160, y: 40, r: 10, c: "#f59e0b" },
                        ].map(p => (
                          <g key={p.id} onClick={() => setSelected({ id: p.id })} style={{ cursor: "pointer" }}>
                            <circle cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity={selected?.id === p.id ? 1 : 0.6}
                              stroke={selected?.id === p.id ? "white" : "none"} strokeWidth="2" />
                          </g>
                        ))}
                        <path d="M160,220 Q140,190 160,160" fill="none" stroke="#3b82f6" strokeWidth="2" />
                        <path d="M160,120 Q180,100 160,80" fill="none" stroke="#10b981" strokeWidth="2" />
                      </>
                    )}
                  />
                  <Button label="← Retour" color="#8b5cf6" dark={dark} onClick={() => setShowSchema(false)} />
                  <Button label="📝 Quiz de validation" color="#10b981" dark={dark} onClick={() => { setShowSchema(false); setShowQuiz(true); }} />
                </>
              )}
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}