// GeneticsCrossSim — Genetic cross: Punnett square for alleles.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Un allèle dominant est:", options: ["Toujours exprimé", "Exprimé même en présence d'un récessif", "Toujours caché", "Inexistant"], correct: 1, explanation: "Un allèle dominant s'exprime même en présence d'un allèle récessif (ex: Aa → caractère A)." },
  { question: "Un allèle récessif s'exprime:", options: ["Toujours", "Seulement à l'état homozygote (aa)", "Jamais", "À l'état hétérozygote"], correct: 1, explanation: "Un allèle récessif ne s'exprime qu'à l'état homozygote (les deux allèles sont récessifs)." },
  { question: "Un croisement Aa × Aa donne:", options: ["100% AA", "25% AA, 50% Aa, 25% aa", "50% AA, 50% aa", "100% aa"], correct: 1, explanation: "Le tableau de croisement donne: 25% AA, 50% Aa, 25% aa. Soit 75% phenotype dominant, 25% récessif." },
];

export default function GeneticsCrossSim({ chapter, onBack }) {
  const [parent1, setParent1] = useState("Aa");
  const [parent2, setParent2] = useState("Aa");
  const [showQuiz, setShowQuiz] = useState(false);

  const p1Alleles = parent1.split("");
  const p2Alleles = parent2.split("");
  const offspring = [
    [p1Alleles[0] + p2Alleles[0], p1Alleles[0] + p2Alleles[1]],
    [p1Alleles[1] + p2Alleles[0], p1Alleles[1] + p2Alleles[1]],
  ];
  const dominantPct = offspring.flat().filter(g => g.includes("A")).length / 4 * 100;

  return (
    <LabShell title="Transmission des allèles" description="Croisement génétique et tableau de Punnett" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le croisement génétique" description="Le tableau de Punnett montre toutes les combinaisons possibles d'allèles. A=dominant, a=récessif." color="#8b5cf6" dark={dark} /></div>
                <div className="flex justify-center mb-3">
                  <div className={`px-4 py-2 rounded-xl font-bold ${dark ? "bg-slate-700" : "bg-slate-100"}`}>
                    {parent1} × {parent2}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1 max-w-xs mx-auto">
                  <div></div>
                  <div className={`text-center text-sm font-bold p-2 rounded-lg ${dark ? "bg-blue-900/30" : "bg-blue-50"}`}>{p2Alleles[0]}</div>
                  <div className={`text-center text-sm font-bold p-2 rounded-lg ${dark ? "bg-blue-900/30" : "bg-blue-50"}`}>{p2Alleles[1]}</div>
                  <div className={`text-center text-sm font-bold p-2 rounded-lg ${dark ? "bg-violet-900/30" : "bg-violet-50"}`}>{p1Alleles[0]}</div>
                  {offspring[0].map((g, j) => (
                    <motion.div key={j} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: j * 0.1 }}
                      className={`text-center text-sm font-bold p-2 rounded-lg ${g.includes("A") ? dark ? "bg-emerald-900/30 text-emerald-400" : "bg-emerald-50 text-emerald-600" : dark ? "bg-red-900/30 text-red-400" : "bg-red-50 text-red-600"}`}>
                      {g}
                    </motion.div>
                  ))}
                  <div className={`text-center text-sm font-bold p-2 rounded-lg ${dark ? "bg-violet-900/30" : "bg-violet-50"}`}>{p1Alleles[1]}</div>
                  {offspring[1].map((g, j) => (
                    <motion.div key={j} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + j * 0.1 }}
                      className={`text-center text-sm font-bold p-2 rounded-lg ${g.includes("A") ? dark ? "bg-emerald-900/30 text-emerald-400" : "bg-emerald-50 text-emerald-600" : dark ? "bg-red-900/30 text-red-400" : "bg-red-50 text-red-600"}`}>
                      {g}
                    </motion.div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <span className={`text-xs font-bold self-center ${dark ? "text-slate-300" : "text-slate-600"}`}>Parent 1:</span>
                {["AA", "Aa", "aa"].map(g => (
                  <Button key={g} label={g} active={parent1 === g} color="#8b5cf6" dark={dark} onClick={() => setParent1(g)} />
                ))}
              </div>
              <div className="flex gap-2">
                <span className={`text-xs font-bold self-center ${dark ? "text-slate-300" : "text-slate-600"}`}>Parent 2:</span>
                {["AA", "Aa", "aa"].map(g => (
                  <Button key={g} label={g} active={parent2 === g} color="#3b82f6" dark={dark} onClick={() => setParent2(g)} />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="Phénotype dominant" value={dominantPct} unit="%" color="#10b981" dark={dark} info="Pourcentage de descendants exprimant le caractère dominant (A)." />
                <Display label="Phénotype récessif" value={100 - dominantPct} unit="%" color="#ef4444" dark={dark} info="Pourcentage de descendants exprimant le caractère récessif (aa)." />
              </div>
              <Button label="📝 Quiz de validation" color="#8b5cf6" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}