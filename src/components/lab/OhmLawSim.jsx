// OhmLawSim — U=RI circuit with variable resistor. Plot characteristic curve.
// Upgraded with LabFramework (via LabShell): guided steps, SOS hints, dual recap.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La loi d'Ohm est:", options: ["U = R + I", "U = R × I", "U = R / I", "U = R - I"], correct: 1, explanation: "U = R × I. La tension = résistance × intensité." },
  { question: "Si R augmente (à U constant), I:", options: ["Augmente", "Diminue", "Reste identique", "Devient nul"], correct: 1, explanation: "I = U/R. Si R augmente, I diminue (inversement proportionnel)." },
  { question: "La caractéristique U=f(I) d'un conducteur ohmique est:", options: ["Une courbe", "Une droite passant par l'origine", "Une parabole", "Sinusoïdale"], correct: 1, explanation: "C'est une droite passant par l'origine. La pente = R." },
];

const LAB_STEPS = [
  { title: "Régler U", hint: "Utilise le curseur Tension pour définir U (en Volts)." },
  { title: "Régler R", hint: "Utilise le curseur Résistance pour définir R (en Ohms)." },
  { title: "Observer I", hint: "L'intensité I = U/R s'affiche automatiquement. Observe comment I change quand tu modifies R." },
  { title: "Lire la courbe", hint: "La courbe U=f(I) est une droite passant par l'origine. Sa pente = R." },
  { title: "Quiz", hint: "Réponds au quiz pour valider tes connaissances sur la loi d'Ohm." },
];

export default function OhmLawSim({ chapter, onBack }) {
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(10);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = (voltage / resistance).toFixed(2);

  const points = [];
  for (let U = 0; U <= 12; U += 0.5) points.push({ U, I: U / resistance });

  const recapData = {
    objectif: "Vérifier la loi d'Ohm (U = R × I) en traçant la caractéristique tension-intensité d'un conducteur ohmique.",
    protocole: [
      "Régler la tension U aux bornes du conducteur ohmique à l'aide du curseur.",
      "Régler la résistance R du conducteur ohmique.",
      "Lire la valeur de l'intensité I qui traverse le circuit (I = U/R).",
      "Tracer la caractéristique U = f(I) et observer qu'elle passe par l'origine.",
    ],
    formules: [
      { formula: "U = R \\times I", meaning: "Tension = Résistance × Intensité" },
      { formula: "I = \\frac{U}{R}", meaning: "Intensité = Tension / Résistance" },
      { formula: "R = \\frac{U}{I}", meaning: "Résistance = pente de la caractéristique" },
    ],
    takeaways: [
      "La loi d'Ohm relie la tension U aux bornes d'un conducteur ohmique à l'intensité I qui le traverse : U = R × I.",
      "La caractéristique U = f(I) est une droite passant par l'origine. Sa pente est égale à la résistance R.",
      "Si R augmente (à U constant), I diminue : I est inversement proportionnel à R.",
      "Unités : U en Volts (V), R en Ohms (Ω), I en Ampères (A).",
    ],
  };

  return (
    <LabShell title="Loi d'Ohm — U = R × I" description="Tension, résistance et intensité" onBack={onBack} subject="physique" steps={LAB_STEPS} recapData={recapData} recapTitle="Loi d Ohm">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La loi d'Ohm" description="U = R × I. La tension est proportionnelle à l'intensité. R est la pente de la caractéristique." color="#fbbf24" dark={dark} /></div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <svg viewBox="0 0 250 200" className="w-full sm:w-1/2 max-w-sm">
                    <rect x="20" y="80" width="20" height="40" fill="#fbbf24" rx="2" />
                    <text x="30" y="140" textAnchor="middle" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 9 }}>{voltage}V</text>
                    <line x1="40" y1="80" x2="40" y2="40" stroke="#64748b" strokeWidth="2" />
                    <line x1="40" y1="40" x2="180" y2="40" stroke="#64748b" strokeWidth="2" />
                    <line x1="180" y1="40" x2="180" y2="80" stroke="#64748b" strokeWidth="2" />
                    <line x1="40" y1="120" x2="40" y2="160" stroke="#64748b" strokeWidth="2" />
                    <line x1="40" y1="160" x2="180" y2="160" stroke="#64748b" strokeWidth="2" />
                    <line x1="180" y1="160" x2="180" y2="120" stroke="#64748b" strokeWidth="2" />
                    <rect x="160" y="80" width="40" height="40" fill="#ef4444" opacity="0.7" rx="3" />
                    <text x="180" y="105" textAnchor="middle" fill="#fff" style={{ fontSize: 9, fontWeight: 700 }}>{resistance}Ω</text>
                    <motion.text x="110" y="30" textAnchor="middle" fill="#3b82f6" style={{ fontSize: 10, fontWeight: 700 }}
                      animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1 }}>I = {current}A →</motion.text>
                  </svg>
                  <svg viewBox="0 0 200 200" className="w-full sm:w-1/2 max-w-xs">
                    <line x1="20" y1="180" x2="180" y2="180" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="1" />
                    <line x1="20" y1="20" x2="20" y2="180" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="1" />
                    <text x="170" y="195" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 8 }}>U(V)</text>
                    <text x="5" y="25" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 8 }}>I(A)</text>
                    <motion.polyline points={points.map(p => `${20 + p.U * 13},${180 - p.I * 15}`).join(" ")} fill="none" stroke="#10b981" strokeWidth="2"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                    <motion.circle cx={20 + voltage * 13} cy={180 - (voltage / resistance) * 15} r="4" fill="#fbbf24"
                      animate={{ cx: [20 + voltage * 13 - 2, 20 + voltage * 13 + 2, 20 + voltage * 13] }} transition={{ repeat: Infinity, duration: 0.5 }} />
                  </svg>
                </div>
              </div>
              <Slider label="Tension (U)" value={voltage} min={0} max={12} unit=" V" onChange={setVoltage} color="#fbbf24" dark={dark} info="La tension (U) est la différence de potentiel aux bornes du circuit." />
              <Slider label="Résistance (R)" value={resistance} min={1} max={50} unit=" Ω" onChange={setResistance} color="#ef4444" dark={dark} info="La résistance (R) s'oppose au passage du courant." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Intensité (I)" value={current} unit=" A" color="#3b82f6" dark={dark} info="I = U/R. L'intensité est inversement proportionnelle à R." />
                <Display label="Formule" value="U=RI" color="#10b981" dark={dark} />
              </div>
              <Button label="Quiz de validation" color="#fbbf24" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}