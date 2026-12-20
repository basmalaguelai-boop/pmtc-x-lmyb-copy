// DynamometerSim — Virtual spring scale. Pull with force, read Newtons.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "L'unité de force est:", options: ["Le kg", "Le Newton (N)", "Le mètre", "Le Joule"], correct: 1, explanation: "Le Newton (N) est l'unité de force. 1 N ≈ poids d'une masse de 100 g sur Terre." },
  { question: "Le dynamomètre mesure:", options: ["La masse", "La force (par étirement d'un ressort)", "La température", "La vitesse"], correct: 1, explanation: "Le dynamomètre mesure une force grâce à l'étirement d'un ressort (F = k×x)." },
  { question: "La relation entre force et étirement est:", options: ["F = k × x (proportionnelle)", "F = k / x", "F = x²", "F = k + x"], correct: 0, explanation: "F = k×x. L'étirement est proportionnel à la force (loi de Hooke)." },
];

export default function DynamometerSim({ chapter, onBack }) {
  const [force, setForce] = useState(5);
  const [showQuiz, setShowQuiz] = useState(false);
  const springStretch = force * 4;

  return (
    <LabShell title="Dynamomètre — Mesure des Forces" description="Mesurer une force en Newtons" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le dynamomètre" description="Le dynamomètre mesure une force (en Newtons) grâce à l'étirement d'un ressort. F = k×x." color="#ef4444" dark={dark} /></div>
                <svg viewBox="0 0 200 300" className="w-full max-w-xs mx-auto h-72">
                  <rect x="70" y="20" width="60" height="200" rx="5" fill={dark ? "#1e293b" : "#f1f5f9"} stroke="#64748b" strokeWidth="2" />
                  {[0, 2, 4, 6, 8, 10].map(n => (
                    <g key={n}>
                      <line x1="70" y1={200 - n * 16} x2="80" y2={200 - n * 16} stroke={dark ? "#94a3b8" : "#475569"} strokeWidth="1" />
                      <text x="65" y={203 - n * 16} textAnchor="end" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 8 }}>{n}</text>
                    </g>
                  ))}
                  <motion.path d={`M 100 30 ${Array.from({ length: 10 }, (_, i) => `Q ${i % 2 ? 110 : 90} ${40 + i * (15 + springStretch / 10)} 100 ${45 + i * (15 + springStretch / 10)}`).join(" ")}`} fill="none" stroke="#fbbf24" strokeWidth="2"
                    animate={{ d: `M 100 30 ${Array.from({ length: 10 }, (_, i) => `Q ${i % 2 ? 110 : 90} ${40 + i * (15 + springStretch / 10)} 100 ${45 + i * (15 + springStretch / 10)}`).join(" ")}` }} />
                  <line x1="100" y1={200 + springStretch} x2="100" y2="230" stroke="#64748b" strokeWidth="2" />
                  <path d="M 95 230 Q 100 240 105 230" fill="none" stroke="#64748b" strokeWidth="2" />
                  <motion.rect x="85" y="240" width="30" height="20" rx="3" fill="#ef4444"
                    animate={{ y: 240 + springStretch }} />
                  <line x1="140" y1="250" x2="140" y2={250 + force * 5} stroke="#ef4444" strokeWidth="3" markerEnd="url(#dynArrow)" />
                  <text x="145" y={255 + force * 2.5} fill="#ef4444" style={{ fontSize: 10, fontWeight: 700 }}>{force} N</text>
                  <defs><marker id="dynArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" /></marker></defs>
                </svg>
              </div>
              <Slider label="Force appliquée" value={force} min={0} max={10} step={0.5} unit=" N" onChange={setForce} color="#ef4444" dark={dark} info="Le ressort s'étire proportionnellement à la force (loi de Hooke)." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Lecture" value={force.toFixed(1)} unit=" N" color="#fbbf24" dark={dark} info="Le dynamomètre affiche la force en Newtons." />
                <Display label="Étirement" value={springStretch} unit=" mm" color="#3b82f6" dark={dark} info="L'étirement du ressort est proportionnel à la force (F = k×x)." />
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