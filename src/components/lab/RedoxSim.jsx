// chim_redox — Oxidation-reduction reactions with electron transfer.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot, StepControls } from "./LabUI";
import LabQuiz from "./LabQuiz";

const COUPLES = [
  { id: "fe", name: "Fe²⁺/Fe", color: "#f59e0b", ox: "Fe²⁺", red: "Fe", desc: "Le fer peut s'oxyder (Fe → Fe²⁺ + 2e⁻) ou être réduit (Fe²⁺ + 2e⁻ → Fe)." },
  { id: "cu", name: "Cu²⁺/Cu", color: "#ef4444", ox: "Cu²⁺", red: "Cu", desc: "Le cuivre: Cu²⁺ + 2e⁻ → Cu. Le cuivre est moins réducteur que le fer." },
  { id: "zn", name: "Zn²⁺/Zn", color: "#06b6d4", ox: "Zn²⁺", red: "Zn", desc: "Le zinc: Zn → Zn²⁺ + 2e⁻. Le zinc est un bon réducteur." },
];

const STEPS = [
  { label: "Couples Redox", desc: "Un couple redox est noté Ox/Red. L'oxydant (Ox) capte des électrons, le réducteur (Red) les cède." },
  { label: "Demi-équations", desc: "Oxidation: Red → Ox + ne⁻. Réduction: Ox + ne⁻ → Red. Les électrons sont transférés." },
  { label: "Transfert d'électrons", desc: "Le réducteur (qui s'oxyde) donne ses électrons à l'oxydant (qui se réduit)." },
  { label: "Bilan", desc: "On combine les deux demi-équations en équilibrant les électrons pour obtenir le bilan." },
];

const QUIZ = [
  { question: "Qu'est-ce qu'une oxydation?", options: ["Gain d'électrons", "Perte d'électrons", "Gain de protons", "Perte de neutrons"], correct: 1, explanation: "L'oxydation = perte d'électrons. Le réducteur s'oxyde." },
  { question: "Qui est l'oxydant dans Fe²⁺/Fe?", options: ["Fe", "Fe²⁺", "Les deux", "Aucun"], correct: 1, explanation: "Fe²⁺ est l'oxydant (il capte les électrons). Fe est le réducteur (il les cède)." },
  { question: "Dans une pile, où se fait l'oxydation?", options: ["Cathode", "Anode", "Partout", "Nulle part"], correct: 1, explanation: "L'oxydation se fait à l'anode (-). La réduction se fait à la cathode (+)." },
];

export default function RedoxSim({ chapter, onBack }) {
  const [step, setStep] = useState(0);
  const [couple1, setCouple1] = useState("zn");
  const [couple2, setCouple2] = useState("cu");
  const [showQuiz, setShowQuiz] = useState(false);

  const c1 = COUPLES.find(c => c.id === couple1);
  const c2 = COUPLES.find(c => c.id === couple2);

  return (
    <LabShell title="Réactions d'oxydoréduction (Redox)" description="Transfert d'électrons entre couples" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="Les réactions redox" description="Une réaction redox est un transfert d'électrons. Le réducteur s'oxyde (perd e⁻), l'oxydant se réduit (gagne e⁻)." color="#ef4444" dark={dark} />
                </div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Left beaker (reducer) */}
                  <path d="M40,60 L40,170 L120,170 L120,60" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="42" y="90" width="76" height="78" fill={c1.color} opacity="0.2" />
                  <circle cx="80" cy="120" r="14" fill={c1.color} opacity="0.6" />
                  <text x="80" y="124" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">{c1.red}</text>
                  <text x="80" y="50" textAnchor="middle" fill={c1.color} fontSize="8" fontWeight="bold">{c1.name}</text>
                  {/* Right beaker (oxidant) */}
                  <path d="M200,60 L200,170 L280,170 L280,60" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="202" y="90" width="76" height="78" fill={c2.color} opacity="0.2" />
                  <circle cx="240" cy="120" r="14" fill={c2.color} opacity="0.6" />
                  <text x="240" y="124" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">{c2.ox}</text>
                  <text x="240" y="50" textAnchor="middle" fill={c2.color} fontSize="8" fontWeight="bold">{c2.name}</text>
                  {/* Wire + electrons */}
                  <line x1="80" y1="60" x2="240" y2="60" stroke="#94a3b8" strokeWidth="2" />
                  {step >= 2 && [...Array(3)].map((_, i) => (
                    <motion.circle key={i} r="3" fill="#fbbf24"
                      initial={{ cx: 80, cy: 60 }}
                      animate={{ cx: [80, 240], opacity: [0, 1, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.5 }} />
                  ))}
                  {step >= 2 && <text x="160" y="50" textAnchor="middle" fill="#fbbf24" fontSize="8" fontWeight="bold">e⁻ →</text>}
                  {/* Salt bridge */}
                  {step >= 2 && <path d="M120,140 Q160,160 200,140" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="3 3" />}
                </svg>
              </div>

              {/* Couple selection */}
              <Panel title="Couples redox" dark={dark} color="#ef4444">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-[10px] font-bold mb-1 text-slate-400">Réducteur (s'oxyde):</p>
                    <div className="flex flex-wrap gap-1">
                      {COUPLES.map(c => (
                        <Button key={c.id} label={c.name} active={couple1 === c.id} color={c.color} dark={dark} onClick={() => setCouple1(c.id)} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold mb-1 text-slate-400">Oxydant (se réduit):</p>
                    <div className="flex flex-wrap gap-1">
                      {COUPLES.map(c => (
                        <Button key={c.id} label={c.name} active={couple2 === c.id} color={c.color} dark={dark} onClick={() => setCouple2(c.id)} />
                      ))}
                    </div>
                  </div>
                </div>
              </Panel>

              {/* Steps */}
              <Panel dark={dark} color="#ef4444">
                <StepControls step={step} totalSteps={STEPS.length} onPrev={() => setStep(Math.max(0, step - 1))} onNext={() => setStep(Math.min(STEPS.length - 1, step + 1))} labels={STEPS.map(s => s.label)} dark={dark} color="#ef4444" />
              </Panel>

              <div className={`p-4 rounded-2xl border-2 border-red-500/40 ${dark ? "bg-slate-800/50" : "bg-white"}`}>
                <h3 className="text-sm font-bold text-red-500 mb-1">{STEPS[step].label}</h3>
                <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{STEPS[step].desc}</p>
                {step >= 1 && (
                  <div className={`mt-2 p-2 rounded-lg font-code text-xs ${dark ? "bg-slate-900" : "bg-slate-100"}`}>
                    <p className="text-amber-500">{c1.red} → {c1.ox} + 2e⁻ (oxydation)</p>
                    <p className="text-emerald-500">{c2.ox} + 2e⁻ → {c2.red} (réduction)</p>
                  </div>
                )}
              </div>

              <Button label="📝 Quiz de validation" color="#ef4444" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}