// svt_sarcomere — Muscle contraction at the sarcomere level.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, InfoDot, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le sarcomère est:", options: ["Une cellule", "L'unité de contraction du muscle", "Un os", "Un nerf"], correct: 1, explanation: "Le sarcomère est l'unité contractile de la fibre musculaire (entre deux lignes Z)." },
  { question: "L'ATP est nécessaire pour:", options: ["La contraction", "La relaxation (détachement des têtes de myosine)", "La respiration", "Rien"], correct: 1, explanation: "L'ATP est nécessaire pour la relaxation: il permet aux têtes de myosine de se détacher de l'actine." },
  { question: "Le calcium (Ca²⁺) déclenche:", options: ["La relaxation", "La contraction (expose les sites de liaison)", "La mort", "Rien"], correct: 1, explanation: "Le Ca²⁺ se fixe à la troponine, ce qui expose les sites de liaison de l'actine → contraction." },
];

export default function SarcomereSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [atp, setAtp] = useState(100);
  const [calcium, setCalcium] = useState(50);

  const contraction = Math.min(100, Math.round((atp / 100) * (calcium / 100) * 100));
  const sarcomereLength = (2.3 - (contraction / 100) * 0.7).toFixed(2); // μm

  return (
    <LabShell title="La contraction musculaire et le sarcomère" description="Comment les muscles se contractent" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Sarcomere visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le sarcomère" description="Le sarcomère est l'unité contractile du muscle. Il est formé de filaments d'actine et de myosine qui glissent les uns sur les autres." color="#ef4444" dark={dark} />
            </div>
            <svg viewBox="0 0 320 160" className="w-full h-40">
              {/* Z-lines */}
              <motion.line x1={60} y1="30" x2={60} y2="130" stroke="#94a3b8" strokeWidth="3"
                animate={{ x1: 60 + (contraction / 100) * 40, x2: 60 + (contraction / 100) * 40 }} />
              <motion.line x1={260} y1="30" x2={260} y2="130" stroke="#94a3b8" strokeWidth="3"
                animate={{ x1: 260 - (contraction / 100) * 40, x2: 260 - (contraction / 100) * 40 }} />
              <text x="45" y="150" fill="#94a3b8" fontSize="8">Ligne Z</text>

              {/* Myosin (thick filaments) */}
              {[60, 90, 120, 150, 180, 210, 240].map((x, i) => (
                <motion.line key={i} x1={x} y1={80} x2={x + 20} y2={80} stroke="#ef4444" strokeWidth="4"
                  animate={{ x1: 60 + i * 30 + (contraction / 100) * 40, x2: 80 + i * 30 - (contraction / 100) * 40 }} />
              ))}
              {/* Myosin heads */}
              {[60, 90, 120, 150, 180, 210, 240].map((x, i) => (
                <motion.g key={`h-${i}`}>
                  <motion.circle cx={x + 10} cy={75} r={2} fill="#f59e0b"
                    animate={{ cx: 70 + i * 30, cy: [75, 70, 75] }}
                    transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.05 }} />
                  <motion.circle cx={x + 10} cy={85} r={2} fill="#f59e0b"
                    animate={{ cx: 70 + i * 30, cy: [85, 90, 85] }}
                    transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.05 }} />
                </motion.g>
              ))}

              {/* Actin (thin filaments) */}
              {[0, 1, 2, 3].map(i => (
                <g key={`a-${i}`}>
                  <motion.line x1={60} y1={60 + i * 12} x2={160} y2={60 + i * 12} stroke="#3b82f6" strokeWidth="2"
                    animate={{ x1: 60 + (contraction / 100) * 40, x2: 160 + (contraction / 100) * 40 }} />
                  <motion.line x1={160} y1={60 + i * 12} x2={260} y2={60 + i * 12} stroke="#3b82f6" strokeWidth="2"
                    animate={{ x1: 160 - (contraction / 100) * 40, x2: 260 - (contraction / 100) * 40 }} />
                </g>
              ))}
            </svg>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 gap-3">
            <Slider label="ATP disponible" value={atp} min={0} max={100} unit="%" onChange={setAtp} color="#f59e0b" dark={dark}
              info="L'ATP est l'énergie qui alimente la contraction. Sans ATP, le muscle reste contracté (rigor mortis)." />
            <Slider label="Calcium intracellulaire (Ca²⁺)" value={calcium} min={0} max={100} unit="%" onChange={setCalcium} color="#06b6d4" dark={dark}
              info="Le calcium déclenche la contraction en exposant les sites de liaison sur l'actine." />
          </div>

          {/* Results */}
          <div className="grid grid-cols-2 gap-3">
            <Display label="Force de contraction" value={contraction} unit=" %" color="#ef4444" dark={dark}
              info="La force dépend de l'ATP et du calcium. Sans calcium, pas de contraction." />
            <Display label="Longueur du sarcomère" value={sarcomereLength} unit=" μm" color="#3b82f6" dark={dark}
              info="Le sarcomère au repos mesure ~2.3 μm. Il se raccourcit jusqu'à ~1.6 μm lors de la contraction." />
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color="#ef4444" dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}