// KaryotypeSim — Karyotype and chromosome pairs.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Un caryotype montre:", options: ["Le cœur", "Les chromosomes classés par paires", "Les cellules", "Le sang"], correct: 1, explanation: "Le caryotype = photographie des chromosomes classés par paires et par taille." },
  { question: "L'espèce humaine a:", options: ["23 paires (46 chromosomes)", "46 paires", "10 paires", "100 paires"], correct: 0, explanation: "L'humain a 23 paires de chromosomes, soit 46 au total. 22 paires autosomes + 1 paire sexuelle." },
  { question: "La paire 23 détermine:", options: ["La taille", "Le sexe (XX=fille, XY=garçon)", "La couleur des yeux", "Rien"], correct: 1, explanation: "La 23ème paire = chromosomes sexuels. XX = fille, XY = garçon." },
];

export default function KaryotypeSim({ chapter, onBack }) {
  const [sex, setSex] = useState("xx");
  const [showQuiz, setShowQuiz] = useState(false);

  const pairs = Array.from({ length: 22 }, (_, i) => ({ num: i + 1, color: "#8b5cf6" }));
  const sexPair = sex === "xx" ? [{ num: "X", color: "#ef4444" }, { num: "X", color: "#ef4444" }] : [{ num: "X", color: "#ef4444" }, { num: "Y", color: "#3b82f6" }];

  return (
    <LabShell title="Caryotype et chromosomes" description="L'organisation du génome" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le caryotype" description="Le caryotype classe les chromosomes par paires. 23 paires chez l'humain (22 autosomes + 1 sexuelle)." color="#8b5cf6" dark={dark} /></div>
                <div className="grid grid-cols-8 gap-2">
                  {pairs.map((p, i) => (
                    <motion.div key={i} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }} className="flex flex-col items-center">
                      <div className="flex gap-0.5">
                        <div className="w-1.5 h-8 rounded-t-full" style={{ background: p.color }} />
                        <div className="w-1.5 h-8 rounded-t-full" style={{ background: p.color }} />
                      </div>
                      <span className={`text-[7px] mt-0.5 ${dark ? "text-slate-400" : "text-slate-500"}`}>{p.num}</span>
                    </motion.div>
                  ))}
                  <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.7 }} className="flex flex-col items-center">
                    <div className="flex gap-0.5">
                      <div className="w-1.5 h-8 rounded-t-full" style={{ background: sexPair[0].color }} />
                      <div className="w-1.5 h-8 rounded-t-full" style={{ background: sexPair[1].color }} />
                    </div>
                    <span className={`text-[7px] mt-0.5 ${dark ? "text-slate-400" : "text-slate-500"}`}>23</span>
                  </motion.div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button label="♀ Fille (XX)" active={sex === "xx"} color="#ef4444" dark={dark} onClick={() => setSex("xx")} />
                <Button label="♂ Garçon (XY)" active={sex === "xy"} color="#3b82f6" dark={dark} onClick={() => setSex("xy")} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="Nombre de chromosomes" value="46" color="#8b5cf6" dark={dark} info="23 paires = 46 chromosomes. Chaque paire = un chromosome du père + un de la mère." />
                <Display label="Sexe" value={sex === "xx" ? "Fille (XX)" : "Garçon (XY)"} color={sex === "xx" ? "#ef4444" : "#3b82f6"} dark={dark} info="La paire 23 détermine le sexe. XX=fille, XY=garçon." />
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