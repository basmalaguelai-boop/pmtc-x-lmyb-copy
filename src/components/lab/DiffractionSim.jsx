// phys_diffraction — Diffraction and interference patterns.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La diffraction se produit quand:", options: ["L'onde rencontre un obstacle", "L'onde s'arrête", "Il n'y a pas d'onde", "L'onde est nulle"], correct: 0, explanation: "La diffraction = déviation de l'onde quand elle rencontre un obstacle ou une fente." },
  { question: "L'angle de diffraction θ dépend de:", options: ["λ/a (longueur d'onde / fente)", "La couleur", "La température", "Rien"], correct: 0, explanation: "θ ≈ λ/a. Plus la fente est petite, plus la diffraction est grande." },
  { question: "Les interférences sont:", options: ["Constructives (addition) ou destructives (soustraction)", "Toujours constructives", "Toujours destructives", "Nulles"], correct: 0, explanation: "Constructives: les ondes s'ajoutent (luminosité max). Destructives: elles s'annulent (obscurité)." },
];

export default function DiffractionSim({ chapter, onBack }) {
  const [slitWidth, setSlitWidth] = useState(50);
  const [wavelength, setWavelength] = useState(500);
  const [showQuiz, setShowQuiz] = useState(false);

  const angle = Math.atan(wavelength / slitWidth) * 180 / Math.PI;

  return (
    <LabShell title="Diffraction et interférences" description="Comportement ondulatoire de la lumière" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La diffraction" description="Une onde qui passe par une fente se diffracte. θ ≈ λ/a. Plus la fente est petite, plus la diffraction est grande." color={`hsl(${wavelength / 7.8}, 80%, 60%)`} dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Light source */}
                  <circle cx="30" cy="100" r="10" fill={`hsl(${wavelength / 7.8}, 80%, 60%)`} opacity="0.8" />
                  {/* Incoming beam */}
                  <line x1="40" y1="100" x2="130" y2="100" stroke={`hsl(${wavelength / 7.8}, 80%, 60%)`} strokeWidth="2" />
                  {/* Slit */}
                  <rect x="130" y="40" width="5" height="40" fill="#1e293b" />
                  <rect x="130" y="120" width="5" height="40" fill="#1e293b" />
                  {/* Diffracted waves */}
                  {[0, 1, 2, 3, 4].map(i => (
                    <motion.path key={i}
                      d={`M 135 100 Q ${135 + 20 + i * 15} ${100 - angle * 2} ${135 + 40 + i * 15} ${100 - angle * 3} L ${135 + 40 + i * 15} ${100 + angle * 3} Q ${135 + 20 + i * 15} ${100 + angle * 2} 135 100`}
                      fill="none" stroke={`hsl(${wavelength / 7.8}, 80%, 60%)`} strokeWidth="1" opacity={0.6 - i * 0.1}
                      animate={{ opacity: [0.3, 0.6 - i * 0.1, 0.3] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.2 }} />
                  ))}
                  {/* Screen */}
                  <rect x="280" y="30" width="5" height="140" fill="#1e293b" />
                  {/* Diffraction pattern */}
                  {[-2, -1, 0, 1, 2].map(i => (
                    <rect key={i} x="285" y={100 + i * 30 - 5} width="10" height={Math.max(2, 20 - Math.abs(i) * 6)} fill={`hsl(${wavelength / 7.8}, 80%, 60%)`} opacity={Math.max(0.2, 1 - Math.abs(i) * 0.3)} />
                  ))}
                </svg>
              </div>
              <Slider label="Largeur de la fente (a)" value={slitWidth} min={10} max={200} unit=" nm" onChange={setSlitWidth} color="#94a3b8" dark={dark} info="Plus la fente est petite, plus la diffraction est grande (θ ∝ λ/a)." />
              <Slider label="Longueur d'onde (λ)" value={wavelength} min={380} max={780} unit=" nm" onChange={setWavelength} color={`hsl(${wavelength / 7.8}, 80%, 60%)`} dark={dark} info="La longueur d'onde détermine la couleur. Violet (380nm) à rouge (780nm)." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Angle de diffraction (θ)" value={angle.toFixed(1)} unit="°" color={`hsl(${wavelength / 7.8}, 80%, 60%)`} dark={dark} info="θ ≈ λ/a. Plus a est petit, plus θ est grand." />
                <Display label="Type de lumière" value={wavelength < 450 ? "Violet" : wavelength < 500 ? "Bleu" : wavelength < 570 ? "Vert" : wavelength < 620 ? "Jaune" : "Rouge"} color={`hsl(${wavelength / 7.8}, 80%, 60%)`} dark={dark} />
              </div>
              <Button label="📝 Quiz de validation" color={`hsl(${wavelength / 7.8}, 80%, 60%)`} dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}