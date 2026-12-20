// IonBuilderSim — Add/remove electrons to form ions. See Na+, Cl-, Cu2+ etc.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const BASE_ATOMS = {
  Na: { name: "Sodium", protons: 11, electrons: 11, color: "#fbbf24" },
  Cl: { name: "Chlore", protons: 17, electrons: 17, color: "#10b981" },
  Cu: { name: "Cuivre", protons: 29, electrons: 29, color: "#f97316" },
  O:  { name: "Oxygène", protons: 8, electrons: 8, color: "#ef4444" },
};

const QUIZ = [
  { question: "Un cation est:", options: ["Un ion positif (perte d'électrons)", "Un ion négatif", "Un atome neutre", "Un gaz"], correct: 0, explanation: "Un cation = ion positif. L'atome a perdu des électrons: plus de protons que d'électrons." },
  { question: "Un anion est:", options: ["Positif", "Négatif (gain d'électrons)", "Neutre", "Un métal"], correct: 1, explanation: "Un anion = ion négatif. L'atome a gagné des électrons: plus d'électrons que de protons." },
  { question: "Un atome est stable quand:", options: ["Il a beaucoup d'électrons", "Sa couche externe est pleine", "Il n'a pas de noyau", "Il est petit"], correct: 1, explanation: "Un atome est stable quand sa couche externe est pleine (règle de l'octet, duet)." },
];

export default function IonBuilderSim({ chapter, onBack }) {
  const [atom, setAtom] = useState("Na");
  const [electrons, setElectrons] = useState(11);
  const [showQuiz, setShowQuiz] = useState(false);
  const base = BASE_ATOMS[atom];
  const charge = base.protons - electrons;
  const ionSymbol = charge === 0 ? atom : `${atom}${charge > 0 ? "+" : "-"}${Math.abs(charge) > 1 ? Math.abs(charge) : ""}`;
  const ionName = charge === 0 ? "Atome neutre" : charge > 0 ? "Cation (ion positif)" : "Anion (ion négatif)";

  function selectAtom(a) { setAtom(a); setElectrons(BASE_ATOMS[a].electrons); }

  return (
    <LabShell title="Constructeur d'Ions" description="Gain/perte d'électrons" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les ions" description="Un atome perd des électrons → cation (+). Gagne des électrons → anion (-). La couche externe cherche à être pleine." color="#fbbf24" dark={dark} /></div>
                <svg viewBox="0 0 200 200" className="w-full max-w-xs mx-auto h-48">
                  <motion.circle cx="100" cy="100" r="25" fill="#fbbf24" animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
                  {Array.from({ length: Math.min(base.protons, 8) }).map((_, i) => {
                    const a = (i / base.protons) * 2 * Math.PI;
                    return <circle key={`p-${i}`} cx={100 + 10 * Math.cos(a)} cy={100 + 10 * Math.sin(a)} r="4" fill="#ef4444" />;
                  })}
                  {Array.from({ length: Math.min(electrons, 20) }).map((_, i) => {
                    const shell = i < 2 ? 0 : i < 10 ? 1 : 2;
                    const inShell = i < 2 ? i : i < 10 ? i - 2 : i - 10;
                    const shellCount = i < 2 ? 2 : i < 10 ? 8 : 10;
                    const angle = (inShell / shellCount) * 2 * Math.PI;
                    const r = 40 + shell * 25;
                    return <motion.circle key={`e-${i}`} cx={100 + r * Math.cos(angle)} cy={100 + r * Math.sin(angle)} r="4" fill="#3b82f6"
                      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.02 }} />;
                  })}
                  {[40, 65, 90].map((r, i) => (
                    <circle key={i} cx="100" cy="100" r={r} fill="none" stroke={dark ? "#334155" : "#cbd5e1"} strokeWidth="1" strokeDasharray="3 3" />
                  ))}
                </svg>
                <div className="text-center mt-2">
                  <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="text-3xl font-bold" style={{ color: charge === 0 ? "#fbbf24" : charge > 0 ? "#ef4444" : "#3b82f6" }}>
                    {ionSymbol}
                  </motion.span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.keys(BASE_ATOMS).map(a => (
                  <Button key={a} label={BASE_ATOMS[a].name} active={atom === a} color={BASE_ATOMS[a].color} dark={dark} onClick={() => selectAtom(a)} />
                ))}
              </div>
              <div className="flex gap-2">
                <Button label="− Électron" color="#ef4444" dark={dark} onClick={() => setElectrons(e => Math.max(0, e - 1))} />
                <Button label="+ Électron" color="#3b82f6" dark={dark} onClick={() => setElectrons(e => e + 1)} />
                <Button label="↺ Neutre" color="#64748b" dark={dark} onClick={() => setElectrons(base.electrons)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="Charge" value={charge > 0 ? `+${charge}` : charge} color={charge === 0 ? "#fbbf24" : charge > 0 ? "#ef4444" : "#3b82f6"} dark={dark} info="Charge = protons - électrons. 0 = neutre. + = cation. - = anion." />
                <Display label="Type" value={ionName} color={charge === 0 ? "#fbbf24" : charge > 0 ? "#ef4444" : "#3b82f6"} dark={dark} />
              </div>
              <Button label="📝 Quiz de validation" color="#fbbf24" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}