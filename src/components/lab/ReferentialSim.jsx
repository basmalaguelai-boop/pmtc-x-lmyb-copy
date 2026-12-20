// phys_referential — Reference frames and trajectory.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Un référentiel est:", options: ["Un objet de référence", "Une vitesse", "Une force", "Un temps"], correct: 0, explanation: "Un référentiel = objet par rapport auquel on étudie le mouvement (ex: Terre, Soleil)." },
  { question: "Le mouvement dépend-il du référentiel?", options: ["Non", "Oui", "Parfois", "Jamais"], correct: 1, explanation: "Le mouvement est relatif. Un passager est immobile dans le train mais en mouvement pour un observateur au sol." },
  { question: "Pour étudier une voiture, on utilise le référentiel:", options: ["Galactique", "Terrestre (la Terre)", "Solaire", "Aucun"], correct: 1, explanation: "Pour un mouvement sur Terre, on utilise le référentiel terrestre (sol)." },
];

export default function ReferentialSim({ chapter, onBack }) {
  const [ref, setRef] = useState("ground");
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Référentiel et trajectoire" description="Le mouvement est relatif" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le référentiel" description="Le mouvement dépend du référentiel. Un objet peut être immobile ou en mouvement selon l'observateur." color="#3b82f6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Ground */}
                  <rect x="0" y="160" width="320" height="40" fill={dark ? "#1e293b" : "#e2e8f0"} opacity="0.3" />
                  {/* Moving car */}
                  <motion.g animate={{ x: ref === "ground" ? [0, 200, 0] : 0 }} transition={{ repeat: Infinity, duration: 4, ease: "linear" }}>
                    <rect x="40" y="130" width="50" height="25" rx="4" fill="#3b82f6" />
                    <circle cx="55" cy="160" r="6" fill="#1e293b" />
                    <circle cx="75" cy="160" r="6" fill="#1e293b" />
                    <text x="65" y="145" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">🚗</text>
                  </motion.g>
                  {/* Person inside car (ref = car) */}
                  {ref === "car" && (
                    <motion.g animate={{ x: [0, 200, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "linear" }}>
                      <circle cx="55" cy="125" r="6" fill="#f59e0b" />
                      <text x="55" y="129" textAnchor="middle" fontSize="8">🧑</text>
                    </motion.g>
                  )}
                  {/* Person on ground */}
                  <circle cx="250" cy="140" r="8" fill="#10b981" />
                  <text x="250" y="144" textAnchor="middle" fontSize="10">🧍</text>
                  {/* Trajectory */}
                  {ref === "ground" && <line x1="40" y1="175" x2="240" y2="175" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="4 4" />}
                  {ref === "car" && <circle cx="55" cy="175" r="3" fill="#10b981" />}
                </svg>
              </div>
              <div className="flex gap-2">
                <Button label="Référentiel: Sol" active={ref === "ground"} color="#3b82f6" dark={dark} onClick={() => setRef("ground")} />
                <Button label="Référentiel: Voiture" active={ref === "car"} color="#f59e0b" dark={dark} onClick={() => setRef("car")} />
              </div>
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: (ref === "ground" ? "#3b82f6" : "#f59e0b") + "40" }}>
                {ref === "ground" ? (
                  <>
                    <h3 className="text-sm font-bold text-blue-500 mb-1">Vu du sol</h3>
                    <p className={`text-xs ${dark ? "text-slate-300" : "text-slate-600"}`}>La voiture se déplace. La personne dans la voiture est en mouvement. La personne au sol est immobile.</p>
                  </>
                ) : (
                  <>
                    <h3 className="text-sm font-bold text-amber-500 mb-1">Vu de la voiture</h3>
                    <p className={`text-xs ${dark ? "text-slate-300" : "text-slate-600"}`}>La personne dans la voiture est immobile. Le sol et la personne au sol se déplacent en sens inverse.</p>
                  </>
                )}
              </div>
              <Button label="📝 Quiz de validation" color="#3b82f6" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}