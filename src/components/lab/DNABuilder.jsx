// DNABuilder — Interactive DNA double helix with mutations + quiz.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shuffle, RotateCcw, X } from "lucide-react";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const BASES = {
  A: { name: "Adénine", color: "#ff4488", pair: "T", desc: "S'apparie toujours avec la Thymine (T) par 2 liaisons hydrogène." },
  T: { name: "Thymine", color: "#4488ff", pair: "A", desc: "S'apparie toujours avec l'Adénine (A) par 2 liaisons hydrogène." },
  G: { name: "Guanine", color: "#44dd44", pair: "C", desc: "S'apparie toujours avec la Cytosine (C) par 3 liaisons hydrogène." },
  C: { name: "Cytosine", color: "#ffdd22", pair: "G", desc: "S'apparie toujours avec la Guanine (G) par 3 liaisons hydrogène." },
};

const DEFAULT_SEQUENCE = ["A", "T", "G", "C", "A", "G", "T", "C"];

const QUIZ = [
  { question: "L'ADN est composé de:", options: ["4 bases (A, T, G, C)", "2 bases", "10 bases", "100 bases"], correct: 0, explanation: "L'ADN est composé de 4 bases nucléotidiques: Adénine (A), Thymine (T), Guanine (G), Cytosine (C)." },
  { question: "L'appariement des bases suit:", options: ["A-G, T-C", "A-T, G-C (complémentarité)", "A-C, G-T", "Aléatoire"], correct: 1, explanation: "A s'apparie avec T (2 liaisons H), G s'apparie avec C (3 liaisons H). C'est la complémentarité." },
  { question: "Une mutation est:", options: ["Une maladie", "Un changement de la séquence d'ADN", "Une protéine", "Rien"], correct: 1, explanation: "Une mutation = modification de la séquence d'ADN. Elle peut être silencieuse, bénéfique ou nocive." },
];

export default function DNABuilder({ chapter, onBack }) {
  const [sequence, setSequence] = useState(DEFAULT_SEQUENCE);
  const [selected, setSelected] = useState(null);
  const [mutatedIdx, setMutatedIdx] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);

  function mutate(idx) {
    const current = sequence[idx];
    const bases = Object.keys(BASES);
    const newBase = bases[(bases.indexOf(current) + 1) % 4];
    const next = [...sequence]; next[idx] = newBase;
    setSequence(next); setMutatedIdx(idx);
    setTimeout(() => setMutatedIdx(null), 1500);
  }

  function shuffle() { const bases = Object.keys(BASES); setSequence(Array.from({ length: 8 }, () => bases[Math.floor(Math.random() * 4)])); }
  function reset() { setSequence(DEFAULT_SEQUENCE); setSelected(null); }

  const selBase = selected !== null ? BASES[sequence[selected]] : null;

  return (
    <LabShell title="ADN Interactif — Double Hélice" description="Bases, appariement et mutations" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'ADN" description="L'ADN est une double hélice. Les bases s'apparient: A-T, G-C. Une mutation modifie la séquence." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 400" className="w-full max-w-xs mx-auto h-80">
                  <path d="M 80 20 Q 240 60 80 100 Q 240 140 80 180 Q 240 220 80 260 Q 240 300 80 340 Q 240 380 80 400" fill="none" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="3" />
                  <path d="M 240 20 Q 80 60 240 100 Q 80 140 240 180 Q 80 220 240 260 Q 80 300 240 340 Q 80 380 240 400" fill="none" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="3" />
                  {sequence.map((base, i) => {
                    const y = 30 + i * 45;
                    const x1 = 80 + Math.sin(i * 0.9) * 60;
                    const x2 = 240 - Math.sin(i * 0.9) * 60;
                    const pairBase = BASES[base].pair;
                    const isMutated = mutatedIdx === i;
                    const isSelected = selected === i;
                    return (
                      <g key={i}>
                        <line x1={x1} y1={y} x2={x2} y2={y} stroke={isMutated ? "#ef4444" : dark ? "#334155" : "#cbd5e1"} strokeWidth="2" strokeDasharray={BASES[base].pair === "A" || BASES[base].pair === "T" ? "3 2" : "none"} />
                        <motion.circle cx={x1} cy={y} r="14" fill={BASES[base].color} stroke={isSelected ? "#fff" : "none"} strokeWidth="2" className="cursor-pointer" onClick={() => setSelected(i)}
                          animate={{ scale: isMutated ? [1, 1.3, 1] : isSelected ? [1, 1.1, 1] : 1 }} />
                        <text x={x1} y={y + 4} textAnchor="middle" fill="#fff" style={{ fontSize: 12, fontWeight: 700, pointerEvents: "none" }}>{base}</text>
                        <circle cx={x2} cy={y} r="14" fill={BASES[pairBase].color} className="cursor-pointer" onClick={() => setSelected(i)} style={{ opacity: 0.7 }} />
                        <text x={x2} y={y + 4} textAnchor="middle" fill="#fff" style={{ fontSize: 12, fontWeight: 700, pointerEvents: "none" }}>{pairBase}</text>
                        {isMutated && <text x={(x1 + x2) / 2} y={y - 20} textAnchor="middle" fill="#ef4444" style={{ fontSize: 10, fontWeight: 700 }}>⚠️ Mutation!</text>}
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {sequence.map((b, i) => (
                  <button key={i} onClick={() => selected === i ? mutate(i) : setSelected(i)} className={`w-8 h-8 rounded-lg text-xs font-bold transition ${selected === i ? "ring-2 ring-white scale-110" : ""}`} style={{ background: BASES[b].color, color: "#fff" }}>{b}</button>
                ))}
              </div>
              <div className="flex gap-2">
                <Button label="🔀 Aléatoire" color="#8b5cf6" dark={dark} onClick={shuffle} />
                <Button label="↺ Reset" color="#64748b" dark={dark} onClick={reset} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              <AnimatePresence>
                {selBase && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: selBase.color + "40" }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-4 h-4 rounded-full" style={{ background: selBase.color }} />
                      <h3 className="text-sm font-bold" style={{ color: selBase.color }}>{selBase.name}</h3>
                      <button onClick={() => setSelected(null)} className="ml-auto"><X className="w-4 h-4" /></button>
                    </div>
                    <p className={`text-xs ${dark ? "text-slate-300" : "text-slate-600"}`}>{selBase.desc}</p>
                    <p className="text-xs mt-2 font-bold text-violet-500">S'apparie avec: {BASES[selBase.pair].name} ({selBase.pair})</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}