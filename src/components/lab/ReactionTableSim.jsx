// chim_reaction_table — Reaction modeling and mass balance.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Lors d'une transformation chimique:", options: ["Les atomes disparaissent", "Les atomes se conservent", "La masse change", "Rien ne se conserve"], correct: 1, explanation: "Loi de Lavoisier: les atomes se conservent. La masse totale ne change pas." },
  { question: "Un bilan de réaction montre:", options: ["Seulement les réactifs", "Réactifs → produits", "Seulement les produits", "La température"], correct: 1, explanation: "Le bilan: réactifs → produits. Les atomes sont réarrangés, pas créés ni détruits." },
  { question: "Équilibrer une équation signifie:", options: ["Mettre des couleurs", "Avoir autant d'atomes de chaque côté", "Faire joli", "Ajouter des flèches"], correct: 1, explanation: "Équilibrer = même nombre d'atomes de chaque élément des deux côtés de la flèche." },
];

const REACTIONS = [
  { id: "combustion", eq: "C₃H₈ + 5O₂ → 3CO₂ + 4H₂O", name: "Combustion du propane", color: "#ef4444" },
  { id: "photosynth", eq: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂", name: "Photosynthèse", color: "#10b981" },
  { id: "rust", eq: "4Fe + 3O₂ → 2Fe₂O₃", name: "Oxydation du fer", color: "#f59e0b" },
  { id: "neutral", eq: "HCl + NaOH → NaCl + H₂O", name: "Neutralisation", color: "#06b6d4" },
];

export default function ReactionTableSim({ chapter, onBack }) {
  const [selected, setSelected] = useState("combustion");
  const [progress, setProgress] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = REACTIONS.find(r => r.id === selected);

  return (
    <LabShell title="Modélisation des transformations chimiques" description="Bilan de matière et équations" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Bilan de réaction" description="Les atomes se conservent (Lavoisier). On équilibre l'équation pour avoir le même nombre d'atomes de chaque côté." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Reactants */}
                  <text x="60" y="80" textAnchor="middle" fill="#ef4444" fontSize="9" fontWeight="bold">Réactifs</text>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <motion.circle key={i} cx={60} cy={100 + (i % 3) * 15} r="6" fill="#ef4444" opacity={1 - progress / 100}
                      animate={{ cx: progress > (i / 6) * 100 ? 260 : 60 }} transition={{ duration: 0.5 }} />
                  ))}
                  {/* Products */}
                  <text x="260" y="80" textAnchor="middle" fill="#10b981" fontSize="9" fontWeight="bold">Produits</text>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <motion.circle key={i} cx={260} cy={100 + (i % 3) * 15} r="6" fill="#10b981" opacity={progress / 100}
                      animate={{ opacity: progress > (i / 6) * 100 ? 1 : 0 }} />
                  ))}
                  {/* Arrow */}
                  <text x="160" y="100" textAnchor="middle" fill={current.color} fontSize="16" fontWeight="bold">→</text>
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {REACTIONS.map(r => (
                  <Button key={r.id} label={r.name} active={selected === r.id} color={r.color} dark={dark} onClick={() => { setSelected(r.id); setProgress(0); }} />
                ))}
              </div>
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
                <p className="text-lg font-bold font-code" style={{ color: current.color }}>{current.eq}</p>
              </div>
              <Slider label="Progression de la réaction" value={progress} min={0} max={100} unit="%" onChange={setProgress} color={current.color} dark={dark} info="Les réactifs se transforment en produits. Les atomes sont conservés." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Réactifs consommés" value={Math.round(progress)} unit="%" color="#ef4444" dark={dark} />
                <Display label="Produits formés" value={Math.round(progress)} unit="%" color="#10b981" dark={dark} />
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