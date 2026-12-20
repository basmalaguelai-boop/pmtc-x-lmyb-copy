// ReactionBalanceSim — Balance chemical equations. Drag coefficients.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const REACTIONS = [
  { equation: "C + O₂ → CO₂", balanced: { a: 1, c: 1 }, name: "Combustion du carbone" },
  { equation: "H₂ + O₂ → H₂O", balanced: { a: 2, b: 1, c: 2 }, name: "Combustion du dihydrogène" },
  { equation: "CH₄ + O₂ → CO₂ + H₂O", balanced: { a: 1, b: 2, c: 1, d: 2 }, name: "Combustion du méthane" },
];

const QUIZ = [
  { question: "Équilibrer une équation signifie:", options: ["Ajouter des couleurs", "Avoir autant d'atomes de chaque côté", "Ajouter des flèches", "Faire joli"], correct: 1, explanation: "Équilibrer = même nombre d'atomes de chaque élément des deux côtés de la flèche." },
  { question: "La conservation des atomes est:", options: ["Une loi (Lavoisier)", "Une suggestion", "Fausse", "Optionnelle"], correct: 0, explanation: "Loi de Lavoisier: les atomes se conservent. Rien ne se perd, rien ne se crée." },
  { question: "Dans CH₄ + 2O₂ → CO₂ + 2H₂O, les atomes d'H:", options: ["2 à gauche, 4 à droite", "4 à gauche, 4 à droite", "1 à gauche, 2 à droite", "0"], correct: 1, explanation: "CH₄ a 4 H. 2H₂O a 4 H. Les atomes sont conservés (4 de chaque côté)." },
];

export default function ReactionBalanceSim({ chapter, onBack }) {
  const [reactionIdx, setReactionIdx] = useState(0);
  const [coeffs, setCoeffs] = useState({ a: 1, b: 1, c: 1, d: 1 });
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const rx = REACTIONS[reactionIdx];

  function check() {
    const target = rx.balanced;
    const isCorrect = Object.keys(target).every(k => coeffs[k] === target[k]);
    setCorrect(isCorrect);
    setChecked(true);
  }

  function selectReaction(i) {
    setReactionIdx(i);
    setCoeffs({ a: 1, b: 1, c: 1, d: 1 });
    setChecked(false);
    setCorrect(false);
  }

  return (
    <LabShell title="Équilibrage des Réactions Chimiques" description="Conservation des atomes" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Équilibrer une réaction" description="Les atomes se conservent (Lavoisier). Ajuste les coefficients pour avoir le même nombre d'atomes de chaque côté." color="#10b981" dark={dark} /></div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {REACTIONS.map((r, i) => (
                    <Button key={i} label={r.name} active={reactionIdx === i} color="#fbbf24" dark={dark} onClick={() => selectReaction(i)} />
                  ))}
                </div>
                <div className="flex items-center gap-2 text-lg font-bold flex-wrap justify-center">
                  <input type="number" min="1" max="9" value={coeffs.a} onChange={e => setCoeffs({ ...coeffs, a: Number(e.target.value) })} className="w-12 px-2 py-1 rounded-lg text-center bg-amber-400 text-slate-900 font-bold" />
                  <span>{rx.equation.split("→")[0].trim()}</span>
                  <span className="text-2xl">→</span>
                  <input type="number" min="1" max="9" value={coeffs.c} onChange={e => setCoeffs({ ...coeffs, c: Number(e.target.value) })} className="w-12 px-2 py-1 rounded-lg text-center bg-amber-400 text-slate-900 font-bold" />
                  <span>{rx.equation.split("→")[1].trim()}</span>
                </div>
                {checked && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className={`mt-4 px-6 py-3 rounded-xl text-center ${correct ? "bg-emerald-500/20" : "bg-red-500/20"}`}>
                    <p className="text-lg font-bold" style={{ color: correct ? "#10b981" : "#ef4444" }}>
                      {correct ? "✓ Équilibré! Bravo!" : "✗ Pas encore équilibré... recompte les atomes!"}
                    </p>
                  </motion.div>
                )}
              </div>
              <div className="flex gap-2">
                <Button label="✓ Vérifier" color="#10b981" dark={dark} onClick={check} />
                <Button label="↺ Reset" color="#64748b" dark={dark} onClick={() => { setCoeffs({ a: 1, b: 1, c: 1, d: 1 }); setChecked(false); }} />
                <Button label="📝 Quiz" color="#fbbf24" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}