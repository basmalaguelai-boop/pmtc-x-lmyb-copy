// chim_nuclear — Fission and fusion interactive animation.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La fission nucléaire est:", options: ["La fusion de noyaux légers", "La division d'un noyau lourd", "Une explosion", "Rien"], correct: 1, explanation: "La fission = division d'un noyau lourd (Uranium) en deux noyaux plus légers, libérant de l'énergie." },
  { question: "La fusion nucléaire:", options: ["Divise un noyau", "Fusionne des noyaux légers (H → He)", "Détruit tout", "N'existe pas"], correct: 1, explanation: "La fusion = combinaison de noyaux légers (hydrogène) en hélium. C'est l'énergie du Soleil." },
  { question: "L'énergie libérée vient de:", options: ["De nulle part", "De la perte de masse (E=mc²)", "De la chaleur", "Du hasard"], correct: 1, explanation: "E=mc². La masse perdue lors de la réaction se convertit en énergie (défaut de masse)." },
];

const REACTIONS = [
  { id: "fission", name: "Fission", color: "#ef4444", desc: "Un noyau lourd (Uranium 235) se scinde en 2 noyaux plus légers. Libère beaucoup d'énergie. Utilisée dans les centrales nucléaires." },
  { id: "fusion", name: "Fusion", color: "#06b6d4", desc: "Deux noyaux légers (Hydrogène) fusionnent en un noyau plus lourd (Hélium). Libère encore plus d'énergie. C'est le moteur du Soleil." },
];

export default function NuclearSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [reaction, setReaction] = useState("fission");
  const [stage, setStage] = useState(0);
  const current = REACTIONS.find(r => r.id === reaction);

  const trigger = () => setStage(s => (s + 1) % 3);

  return (
    <LabShell title="Transformations nucléaires" description="Fission et fusion nucléaires" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Transformations nucléaires" description="Contrairement aux réactions chimiques, les transformations nucléaires modifient le noyau des atomes. Elles libèrent des millions de fois plus d'énergie." color={current.color} dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              {reaction === "fission" ? (
                <>
                  {/* Uranium nucleus */}
                  <motion.g animate={{ scale: stage === 1 ? [1, 1.2, 1] : 1 }} style={{ transformOrigin: "center" }}>
                    <circle cx="160" cy="100" r={stage === 0 ? 35 : stage === 1 ? 40 : 0} fill="#ef4444" opacity={stage === 2 ? 0 : 0.8} />
                    {stage < 2 && <text x="160" y={105} textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">U-235</text>}
                  </motion.g>
                  {/* Neutron incoming */}
                  {stage === 0 && (
                    <motion.circle cx="20" cy="100" r="6" fill="#fbbf24" animate={{ cx: 120 }} transition={{ duration: 1 }}>
                      <text x="20" y="90" textAnchor="middle" fill="#fbbf24" fontSize="8">n</text>
                    </motion.circle>
                  )}
                  {/* Fission products */}
                  {stage === 2 && (
                    <>
                      <motion.circle cx="80" cy="100" r="25" fill="#f59e0b" initial={{ x: 80 }} animate={{ x: -40 }} transition={{ duration: 1 }}>
                        <text x="80" y="105" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">Ba</text>
                      </motion.circle>
                      <motion.circle cx="240" cy="100" r="25" fill="#10b981" initial={{ x: 240 }} animate={{ x: 40 }} transition={{ duration: 1 }}>
                        <text x="240" y="105" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">Kr</text>
                      </motion.circle>
                      <motion.circle cx="160" cy="60" r="5" fill="#fbbf24" animate={{ x: 60, y: -20 }} />
                      <motion.circle cx="160" cy="140" r="5" fill="#fbbf24" animate={{ x: 260, y: 160 }} />
                      <text x="160" y="180" textAnchor="middle" fill="#fbbf24" fontSize="8">3n + énergie</text>
                    </>
                  )}
                </>
              ) : (
                <>
                  {/* Two H nuclei */}
                  <motion.circle cx={stage === 0 ? 80 : 140} cy="80" r="20" fill="#06b6d4"
                    animate={{ cx: stage === 1 ? 140 : stage === 2 ? 160 : 80, cy: stage === 2 ? 100 : 80 }} />
                  {stage < 2 && <text x={stage === 0 ? 80 : 140} y={stage === 0 ? 85 : 85} textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">H</text>}
                  <motion.circle cx={stage === 0 ? 240 : 180} cy="120" r="20" fill="#06b6d4"
                    animate={{ cx: stage === 1 ? 180 : stage === 2 ? 160 : 240, cy: stage === 2 ? 100 : 120 }} />
                  {stage < 2 && <text x={stage === 0 ? 240 : 180} y={stage === 0 ? 125 : 125} textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">H</text>}
                  {/* Result */}
                  {stage === 2 && (
                    <>
                      <motion.circle cx="160" cy="100" r="28" fill="#f59e0b" initial={{ scale: 0 }} animate={{ scale: 1 }} />
                      <text x="160" y="105" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">He</text>
                      <motion.circle cx="220" cy="100" r="5" fill="#fbbf24" animate={{ x: 280 }} />
                      <text x="160" y="170" textAnchor="middle" fill="#fbbf24" fontSize="8">n + énergie</text>
                    </>
                  )}
                </>
              )}
              {/* Energy burst */}
              {stage === 2 && (
                <motion.circle cx="160" cy="100" r="50" fill="none" stroke="#fbbf24" strokeWidth="2"
                  initial={{ r: 20, opacity: 1 }} animate={{ r: 80, opacity: 0 }} transition={{ duration: 1, repeat: Infinity }} />
              )}
            </svg>
          </div>

          {/* Reaction type */}
          <Panel title="Type de réaction" dark={dark} color={current.color}>
            <div className="flex gap-2 mb-3">
              {REACTIONS.map(r => (
                <Button key={r.id} label={r.name} active={reaction === r.id} color={r.color} dark={dark} onClick={() => { setReaction(r.id); setStage(0); }} />
              ))}
            </div>
            <Button label="▶ Lancer la réaction" active={stage > 0} color={current.color} dark={dark} onClick={trigger} />
          </Panel>

          {/* Info */}
          <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
            <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{current.desc}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Display label="Énergie libérée" value={reaction === "fission" ? "200" : "27"} unit=" MeV" color={current.color} dark={dark}
              info="La fission libère ~200 MeV par noyau. La fusion libère ~27 MeV mais par unité de masse, c'est plus efficace." />
            <Display label="Déchets radioactifs" value={reaction === "fission" ? "Oui" : "Non"} color={reaction === "fission" ? "#ef4444" : "#10b981"} dark={dark}
              info="La fission produit des déchets radioactifs longs durée. La fusion ne produit que de l'hélium (inerte)." />
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color={current.color} dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}