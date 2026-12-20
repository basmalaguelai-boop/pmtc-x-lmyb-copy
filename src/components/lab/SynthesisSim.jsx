// chim_synthesis — Chemical synthesis and yield.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le rendement d'une synthèse est:", options: ["La vitesse", "Le rapport produit réel / théorique", "La température", "La couleur"], correct: 1, explanation: "R = (quantité réelle / quantité théorique) × 100. Rarement 100% (pertes, réactions secondaires)." },
  { question: "Pourquoi le rendement est-il < 100%?", options: ["Parfait", "Pertes, réactions secondaires, réactif limitant", "Trop de produit", "Erreur de calcul"], correct: 1, explanation: "Pertes lors de la manipulation, réactions parasites, réactif limitant, équilibre non total." },
  { question: "L'isolement du produit se fait par:", options: ["Filtration, extraction", "Chauffage seul", "Attente", "Rien"], correct: 0, explanation: "On isole le produit par filtration, extraction liquide-liquide, recristallisation." },
];

export default function SynthesisSim({ chapter, onBack }) {
  const [theoretical, setTheoretical] = useState(100);
  const [actual, setActual] = useState(75);
  const [showQuiz, setShowQuiz] = useState(false);

  const yieldPct = ((actual / theoretical) * 100).toFixed(1);
  const losses = theoretical - actual;

  return (
    <LabShell title="Synthèse chimique et rendement" description="Isolement et calcul du rendement" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La synthèse chimique" description="Une synthèse produit un composé. Le rendement = produit réel / produit théorique max." color="#10b981" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Reactants */}
                  <text x="40" y="60" textAnchor="middle" fill="#ef4444" fontSize="9" fontWeight="bold">Réactifs</text>
                  <circle cx="40" cy="80" r="12" fill="#ef4444" opacity="0.6" />
                  <circle cx="40" cy="100" r="12" fill="#3b82f6" opacity="0.6" />
                  {/* Arrow */}
                  <text x="100" y="90" textAnchor="middle" fill="#f59e0b" fontSize="16">→</text>
                  <text x="100" y="110" textAnchor="middle" fill="#f59e0b" fontSize="7" fontWeight="bold">synthèse</text>
                  {/* Product */}
                  <text x="180" y="60" textAnchor="middle" fill="#10b981" fontSize="9" fontWeight="bold">Produit</text>
                  <motion.rect x="150" y="70" width="60" height={actual * 1.2} fill="#10b981" opacity="0.6" rx="4"
                    animate={{ height: actual * 1.2 }} />
                  {/* Theoretical (dashed) */}
                  <rect x="150" y="70" width="60" height={theoretical * 1.2} fill="none" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4 4" />
                  {/* Losses */}
                  <text x="280" y="80" textAnchor="middle" fill="#ef4444" fontSize="9" fontWeight="bold">Pertes</text>
                  <rect x="265" y="90" width="20" height={losses * 1.2} fill="#ef4444" opacity="0.4" rx="2" />
                </svg>
              </div>
              <Slider label="Quantité théorique (max)" value={theoretical} min={10} max={100} unit=" g" onChange={setTheoretical} color="#10b981" dark={dark} info="La quantité théorique = ce qu'on obtiendrait si la réaction était parfaite." />
              <Slider label="Quantité réelle (isolée)" value={actual} min={0} max={theoretical} unit=" g" onChange={setActual} color="#f59e0b" dark={dark} info="La quantité réelle = ce qu'on obtient réellement après isolement." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Rendement" value={yieldPct} unit="%" color={parseFloat(yieldPct) > 80 ? "#10b981" : parseFloat(yieldPct) > 50 ? "#f59e0b" : "#ef4444"} dark={dark} info="R = (réel / théorique) × 100. Rarement 100%." />
                <Display label="Pertes" value={losses} unit=" g" color="#ef4444" dark={dark} info="Les pertes viennent de la manipulation, des réactions secondaires, de l'équilibre." />
              </div>
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-lg font-bold font-code text-emerald-500">R = (m_réelle / m_théorique) × 100</p>
                <p className={`text-xs mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>R = ({actual} / {theoretical}) × 100 = {yieldPct}%</p>
              </div>
              <Button label="📝 Quiz de validation" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}