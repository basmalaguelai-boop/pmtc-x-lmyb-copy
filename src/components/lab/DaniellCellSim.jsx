// chim_daniell_cell — Daniell cell (battery) with Zn/Cu electrodes.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Où se fait l'oxydation dans une pile?", options: ["Cathode (+)", "Anode (-)", "Pont salin", "Solution"], correct: 1, explanation: "L'oxydation se fait à l'anode (-). Ici: Zn → Zn²⁺ + 2e⁻." },
  { question: "Quel est le rôle du pont salin?", options: ["Produire du courant", "Assurer la neutralité électrique", "Chauffer", "Rien"], correct: 1, explanation: "Le pont salin permet aux ions de circuler et maintient la neutralité électrique des solutions." },
  { question: "Dans la pile Daniell, quelle est l'anode?", options: ["Cuivre (+)", "Zinc (-)", "Les deux", "Aucune"], correct: 1, explanation: "Le zinc est l'anode (-). Il s'oxyde: Zn → Zn²⁺ + 2e⁻. Le cuivre est la cathode (+)." },
];

export default function DaniellCellSim({ chapter, onBack }) {
  const [concentration, setConcentration] = useState(50);
  const [running, setRunning] = useState(false);
  const [voltage, setVoltage] = useState(1.1);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setVoltage(v => {
        const newV = v - 0.001 * (1 - concentration / 100);
        return Math.max(0, newV);
      });
    }, 100);
    return () => clearInterval(id);
  }, [running, concentration]);

  return (
    <LabShell title="Pile électrochimique (Daniell)" description="Production d'électricité par réaction redox" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Cell visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="La pile Daniell" description="La pile Daniell utilise le zinc (anode -) et le cuivre (cathode +). La réaction redox produit de l'électricité." color="#f59e0b" dark={dark} />
                </div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Left beaker (Zn) */}
                  <path d="M30,70 L30,170 L110,170 L110,70" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="32" y="100" width="76" height="68" fill="#06b6d4" opacity="0.2" />
                  <text x="70" y="60" textAnchor="middle" fill="#06b6d4" fontSize="8" fontWeight="bold">Zn²⁺/SO₄²⁻</text>
                  {/* Zn electrode */}
                  <rect x="60" y="40" width="20" height="60" fill="#94a3b8" />
                  <text x="70" y="35" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">Zn (−)</text>
                  {/* Right beaker (Cu) */}
                  <path d="M210,70 L210,170 L290,170 L290,70" fill="none" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="212" y="100" width="76" height="68" fill="#3b82f6" opacity="0.2" />
                  <text x="250" y="60" textAnchor="middle" fill="#3b82f6" fontSize="8" fontWeight="bold">Cu²⁺/SO₄²⁻</text>
                  {/* Cu electrode */}
                  <rect x="240" y="40" width="20" height="60" fill="#f59e0b" />
                  <text x="250" y="35" textAnchor="middle" fill="#f59e0b" fontSize="8" fontWeight="bold">Cu (+)</text>
                  {/* Wire + voltmeter */}
                  <line x1="70" y1="40" x2="130" y2="20" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="130" y1="20" x2="190" y2="20" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="190" y1="20" x2="250" y2="40" stroke="#94a3b8" strokeWidth="2" />
                  <circle cx="160" cy="20" r="18" fill="none" stroke="#8b5cf6" strokeWidth="2" />
                  <text x="160" y="24" textAnchor="middle" fill="#8b5cf6" fontSize="9" fontWeight="bold">V</text>
                  <text x="160" y="8" textAnchor="middle" fill="#8b5cf6" fontSize="7" fontWeight="bold">{voltage.toFixed(2)}V</text>
                  {/* Salt bridge */}
                  <path d="M110,130 Q160,150 210,130" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray="4 4" />
                  <text x="160" y="165" textAnchor="middle" fill="#10b981" fontSize="7" fontWeight="bold">Pont salin</text>
                  {/* Electrons flowing */}
                  {running && [...Array(3)].map((_, i) => (
                    <motion.circle key={i} r="3" fill="#fbbf24"
                      initial={{ cx: 70, cy: 40 }}
                      animate={{ cx: [70, 130, 190, 250], cy: [40, 20, 20, 40] }}
                      transition={{ repeat: Infinity, duration: 2, delay: i * 0.6, ease: "linear" }} />
                  ))}
                </svg>
              </div>

              {/* Controls */}
              <Slider label="Concentration des solutions" value={concentration} min={10} max={100} unit="%" onChange={setConcentration} color="#06b6d4" dark={dark}
                info="Plus la concentration est élevée, plus la pile dure longtemps." />

              <Button label={running ? "⏸ Arrêter" : "▶ Démarrer"} active={running} color="#f59e0b" dark={dark} onClick={() => setRunning(!running)} />

              {/* Data */}
              <div className="grid grid-cols-3 gap-2">
                <Display label="Tension" value={voltage.toFixed(2)} unit=" V" color="#8b5cf6" dark={dark}
                  info="La tension dépend des couples redox. Zn/Cu = 1.1V théorique." />
                <Display label="Anode (−)" value="Zn" color="#94a3b8" dark={dark}
                  info="L'anode est le pôle négatif. Le zinc s'oxyde: Zn → Zn²⁺ + 2e⁻." />
                <Display label="Cathode (+)" value="Cu" color="#f59e0b" dark={dark}
                  info="La cathode est le pôle positif. Cu²⁺ se réduit: Cu²⁺ + 2e⁻ → Cu." />
              </div>

              <Button label="📝 Quiz de validation" color="#f59e0b" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}