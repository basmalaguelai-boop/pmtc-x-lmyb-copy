// svt_dna_sequencer — DNA mutations and sequencing.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Qu'est-ce qu'une mutation?", options: ["Un changement de l'ADN", "Une maladie", "Une bactérie", "Un virus"], correct: 0, explanation: "Une mutation est une modification de la séquence d'ADN (substitution, insertion, délétion)." },
  { question: "Une mutation peut être:", options: ["Toujours nocive", "Neutre, bénéfique ou nocive", "Toujours bénéfique", "Toujours neutre"], correct: 1, explanation: "La plupart sont neutres. Certaines sont bénéfiques (évolution), d'autres nocives (maladies)." },
  { question: "La substitution remplace:", options: ["Une base par une autre", "Toutes les bases", "Un chromosome", "Un gène"], correct: 0, explanation: "La substitution = une base nucléotidique est remplacée par une autre (ex: A→G)." },
];

const BASES = ["A", "T", "G", "C"];
const BASE_COLORS = { A: "#ef4444", T: "#3b82f6", G: "#fbbf24", C: "#10b981" };

export default function DnaSequencerSim({ chapter, onBack }) {
  const [sequence, setSequence] = useState(["A","T","G","C","A","T","G","C","A","T"]);
  const [mutationType, setMutationType] = useState("substitution");
  const [showQuiz, setShowQuiz] = useState(false);
  const [mutations, setMutations] = useState(0);

  function mutate() {
    const idx = Math.floor(Math.random() * sequence.length);
    const newSeq = [...sequence];
    if (mutationType === "substitution") {
      newSeq[idx] = BASES[Math.floor(Math.random() * BASES.length)];
    } else if (mutationType === "insertion") {
      newSeq.splice(idx, 0, BASES[Math.floor(Math.random() * BASES.length)]);
    } else if (mutationType === "deletion") {
      newSeq.splice(idx, 1);
    }
    setSequence(newSeq);
    setMutations(m => m + 1);
  }

  return (
    <LabShell title="Mutations et variabilité génétique" description="Séquençage et mutations de l'ADN" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les mutations" description="Les mutations modifient la séquence d'ADN. Elles sont la source de la variabilité génétique." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* DNA strand */}
                  <line x1="20" y1="80" x2="300" y2="80" stroke="#94a3b8" strokeWidth="2" />
                  {sequence.map((base, i) => {
                    const x = 20 + i * (280 / Math.max(sequence.length, 1)) + 10;
                    return (
                      <motion.g key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.05 }}>
                        <rect x={x - 10} y="60" width="20" height="40" rx="4" fill={BASE_COLORS[base]} opacity="0.8" />
                        <text x={x} y="85" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">{base}</text>
                      </motion.g>
                    );
                  })}
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button label="Substitution" active={mutationType === "substitution"} color="#ef4444" dark={dark} onClick={() => setMutationType("substitution")} />
                <Button label="Insertion" active={mutationType === "insertion"} color="#f59e0b" dark={dark} onClick={() => setMutationType("insertion")} />
                <Button label="Délétion" active={mutationType === "deletion"} color="#06b6d4" dark={dark} onClick={() => setMutationType("deletion")} />
              </div>
              <Button label="⚡ Provoquer une mutation" color="#8b5cf6" dark={dark} onClick={mutate} />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Longueur séquence" value={sequence.length} unit=" bases" color="#8b5cf6" dark={dark} info="Une insertion ajoute une base, une délétion en retire une." />
                <Display label="Mutations" value={mutations} color="#ef4444" dark={dark} info="Chaque mutation modifie l'ADN. Certaines sont silencieuses, d'autres changent la protéine." />
              </div>
              <Button label="↺ Réinitialiser" color="#64748b" dark={dark} onClick={() => { setSequence(["A","T","G","C","A","T","G","C","A","T"]); setMutations(0); }} />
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