// chim_dissolution_ions — Ionic dissolution and hydration.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Lors de la dissolution de NaCl:", options: ["NaCl reste solide", "NaCl → Na⁺ + Cl⁻", "NaCl disparaît", "Rien"], correct: 1, explanation: "NaCl(s) → Na⁺(aq) + Cl⁻(aq). Les ions sont hydratés par l'eau." },
  { question: "L'hydration signifie:", options: ["Les ions se décomposent", "Les molécules d'eau entourent les ions", "Les ions fusionnent", "L'eau disparaît"], correct: 1, explanation: "Les molécules d'eau entourent les ions: O vers les cations, H vers les anions." },
  { question: "Une solution ionique conduit:", options: ["Jamais", "Le courant électrique", "La lumière", "La chaleur"], correct: 1, explanation: "Les ions libres en solution conduisent le courant (conductimétrie)." },
];

export default function DissolutionIonsSim({ chapter, onBack }) {
  const [stirring, setStirring] = useState(false);
  const [progress, setProgress] = useState(50);
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Dissolution des solides ioniques" description="Hydratation des ions" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La dissolution ionique" description="Les composés ioniques (NaCl) se dissocient en ions hydratés. Les molécules d'eau entourent chaque ion." color="#06b6d4" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Beaker */}
                  <path d="M60,40 L60,180 L260,180 L260,40" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="62" y="80" width="196" height="98" fill="#06b6d4" opacity="0.15" />
                  {/* Water molecules */}
                  {Array.from({ length: 15 }).map((_, i) => (
                    <circle key={i} cx={70 + (i % 5) * 38} cy={90 + Math.floor(i / 5) * 30} r="3" fill="#06b6d4" opacity="0.3" />
                  ))}
                  {/* Na+ ions */}
                  {Array.from({ length: 4 }).map((_, i) => (
                    <motion.circle key={i} cx={100 + i * 40} cy={120} r="8" fill="#ef4444" opacity="0.8"
                      animate={stirring ? { cx: [100 + i * 40, 120 + i * 30, 100 + i * 40], cy: [120, 140, 120] } : {}} transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }} />
                  ))}
                  {/* Cl- ions */}
                  {Array.from({ length: 4 }).map((_, i) => (
                    <motion.circle key={i} cx={120 + i * 35} cy={150} r="8" fill="#10b981" opacity="0.8"
                      animate={stirring ? { cx: [120 + i * 35, 100 + i * 40, 120 + i * 35], cy: [150, 130, 150] } : {}} transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }} />
                  ))}
                  {/* Labels */}
                  <text x="90" y="120" fill="#ef4444" fontSize="7" fontWeight="bold">Na⁺</text>
                  <text x="110" y="155" fill="#10b981" fontSize="7" fontWeight="bold">Cl⁻</text>
                  {/* Undissolved crystal */}
                  {progress < 80 && <rect x="140" y="165" width="40" height="10" fill="#f59e0b" opacity="0.6" />}
                </svg>
              </div>
              <Slider label="Taux de dissolution" value={progress} min={0} max={100} unit="%" onChange={setProgress} color="#06b6d4" dark={dark} info="Le taux de dissolution dépend de la température et de l'agitation." />
              <Button label={stirring ? "🥄 Agitation..." : "🥄 Agiter"} active={stirring} color="#06b6d4" dark={dark} onClick={() => setStirring(!stirring)} />
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-lg font-bold font-code text-cyan-500">NaCl(s) → Na⁺(aq) + Cl⁻(aq)</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Display label="Ions Na⁺" value="4" color="#ef4444" dark={dark} info="Les cations (Na⁺) sont entourés par les oxygènes des molécules d'eau." />
                <Display label="Ions Cl⁻" value="4" color="#10b981" dark={dark} info="Les anions (Cl⁻) sont entourés par les hydrogènes des molécules d'eau." />
              </div>
              <Button label="📝 Quiz de validation" color="#06b6d4" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}