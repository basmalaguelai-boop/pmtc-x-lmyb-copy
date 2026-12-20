// svt_enzyme — Enzyme-substrate interaction with active site.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Panel, InfoDot, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le site actif d'une enzyme est:", options: ["N'importe où", "La zone où le substrat se fixe", "Le noyau", "La membrane"], correct: 1, explanation: "Le site actif est la région de l'enzyme où le substrat se fixe. La forme doit être complémentaire." },
  { question: "Une enzyme est dénaturée par:", options: ["Le froid", "La température ou le pH extrêmes", "La lumière", "Rien"], correct: 1, explanation: "Les enzymes sont des protéines. Une température ou un pH extrême dénature leur structure (perte de fonction)." },
  { question: "Le modèle clé-serrure signifie:", options: ["L'enzyme est une clé", "Le substrat doit avoir la forme du site actif", "L'enzyme est aléatoire", "Rien"], correct: 1, explanation: "Le substrat (clé) doit avoir la forme exacte du site actif (serrue) pour fonctionner." },
];

export default function EnzymeSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [temp, setTemp] = useState(37);
  const [ph, setPh] = useState(7);
  const [substrate, setSubstrate] = useState("correct");

  // Optimal: temp=37, pH=7. Activity drops away from optimum.
  const tempFactor = Math.exp(-Math.pow((temp - 37) / 20, 2));
  const phFactor = Math.exp(-Math.pow((ph - 7) / 2.5, 2));
  const matchFactor = substrate === "correct" ? 1 : 0.05;
  const activity = Math.round(tempFactor * phFactor * matchFactor * 100);

  const fit = substrate === "correct";

  return (
    <LabShell title="L'activité enzymatique et le site actif" description="Comment les enzymes catalysent les réactions" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Enzyme visualization */}
          <div className={`relative rounded-2xl border-2 p-6 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le site actif" description="Le site actif est la zone de l'enzyme qui fixe le substrat. Sa forme est complémentaire au substrat (modèle clé-serrure)." color="#10b981" dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              {/* Enzyme (E shape) */}
              <motion.path
                d="M50,100 Q40,70 70,60 Q90,50 120,55 L120,85 Q100,90 90,100 Q100,110 120,115 L120,145 Q90,150 70,140 Q40,130 50,100Z"
                fill="#10b98130" stroke="#10b981" strokeWidth="2"
                animate={{ scale: activity > 50 ? [1, 1.02, 1] : 1 }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                style={{ transformOrigin: "center" }}
              />
              <text x="75" y="105" fill="#10b981" fontSize="10" fontWeight="bold">Enzyme</text>

              {/* Active site */}
              <path d="M120,85 Q130,95 120,115" fill="none" stroke="#06b6d4" strokeWidth="2" strokeDasharray="3 3" />
              <text x="125" y="103" fill="#06b6d4" fontSize="8" fontWeight="bold">Site actif</text>

              {/* Substrate */}
              <motion.g
                animate={{ x: fit ? [180, 130, 130, 180] : [180, 150, 180], opacity: fit ? [1, 1, 0, 1] : [1, 0.5, 1] }}
                transition={{ repeat: Infinity, duration: fit ? 3 : 2 }}
              >
                {fit ? (
                  <circle cx="180" cy="100" r="12" fill="#f59e0b" />
                ) : (
                  <rect x="168" y="88" width="24" height="24" fill="#ef4444" rx="4" />
                )}
                <text x="180" y={fit ? 104 : 104} textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">S</text>
              </motion.g>

              {/* Product (when reaction occurs) */}
              {fit && activity > 20 && (
                <motion.g animate={{ x: [0, 80], opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 3, delay: 1.5 }}>
                  <circle cx="200" cy="100" r="10" fill="#3b82f6" />
                  <text x="200" y="103" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">P</text>
                </motion.g>
              )}
            </svg>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 gap-3">
            <Slider label="Température" value={temp} min={0} max={80} unit="°C" onChange={setTemp} color="#ef4444" dark={dark}
              info="L'enzyme a une température optimale (37°C pour les enzymes humaines). Trop froid = ralentit. Trop chaud = dénature." />
            <Slider label="pH" value={ph} min={1} max={14} unit="" onChange={setPh} color="#06b6d4" dark={dark}
              info="Chaque enzyme a un pH optimal. La pepsine (estomac) = pH 2. Les enzymes du sang = pH 7.4." />
          </div>

          {/* Substrate selection */}
          <Panel title="Substrat" dark={dark} color="#10b981">
            <div className="flex gap-2">
              <button onClick={() => setSubstrate("correct")}
                className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition ${fit ? "bg-emerald-500 text-white border-emerald-500" : dark ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-white border-slate-200 text-slate-600"}`}>
              ✅ Substrat compatible
              </button>
              <button onClick={() => setSubstrate("wrong")}
                className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition ${!fit ? "bg-red-500 text-white border-red-500" : dark ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-white border-slate-200 text-slate-600"}`}>
              ❌ Substrat incompatible
              </button>
            </div>
          </Panel>

          {/* Result */}
          <Display label="Activité enzymatique" value={activity} unit=" %" color="#10b981" dark={dark}
            info="L'activité est maximale (100%) quand la température, le pH et le substrat sont optimaux." />

          {!fit && (
            <div className={`p-3 rounded-xl text-xs ${dark ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-600"}`}>
              ⚠️ Le substrat incompatible ne rentre pas dans le site actif. L'enzyme ne peut pas catalyser la réaction.
            </div>
          )}

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}