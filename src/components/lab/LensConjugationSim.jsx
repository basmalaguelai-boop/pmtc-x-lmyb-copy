// phys_lens_conjugation — Lens conjugation formula: 1/OA' - 1/OA = 1/OF'
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La formule de conjugaison est:", options: ["1/OA' - 1/OA = 1/f", "1/OA + 1/OA' = 0", "OA = f", "1/OA' = 1/OA"], correct: 0, explanation: "1/OA' - 1/OA = 1/OF'. Relation entre objet, image et distance focale." },
  { question: "Le grandissement γ est:", options: ["γ = OA'/OA", "γ = OA × OA'", "γ = OA - OA'", "γ = 1"], correct: 0, explanation: "γ = OA'/OA. Si |γ| > 1: image agrandie. Si |γ| < 1: image réduite." },
  { question: "Si l'objet est au foyer F:", options: ["Image à l'infini", "Image au centre", "Pas d'image", "Image rétrécie"], correct: 0, explanation: "Si OA = f, l'image est à l'infini (rayons parallèles en sortie)." },
];

export default function LensConjugationSim({ chapter, onBack }) {
  const [objectDist, setObjectDist] = useState(100);
  const [focal, setFocal] = useState(50);
  const [showQuiz, setShowQuiz] = useState(false);

  // 1/OA' - 1/OA = 1/f → OA' = 1/(1/f + 1/OA) (using sign convention)
  const imageDist = 1 / (1 / focal - 1 / objectDist);
  const magnification = imageDist / objectDist;
  const valid = objectDist > focal;

  return (
    <LabShell title="Formule de conjugaison de Descartes" description="Lentilles convergentes" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La conjugaison" description="1/OA' - 1/OA = 1/OF'. Permet de calculer la position de l'image formée par une lentille." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Optical axis */}
                  <line x1="10" y1="100" x2="310" y2="100" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
                  {/* Lens */}
                  <ellipse cx="160" cy="100" rx="8" ry="60" fill="#06b6d4" opacity="0.2" stroke="#06b6d4" strokeWidth="2" />
                  {/* Focal points */}
                  <circle cx={160 - focal} cy="100" r="3" fill="#fbbf24" />
                  <text x={160 - focal} y="115" textAnchor="middle" fill="#fbbf24" fontSize="7" fontWeight="bold">F</text>
                  <circle cx={160 + focal} cy="100" r="3" fill="#fbbf24" />
                  <text x={160 + focal} y="115" textAnchor="middle" fill="#fbbf24" fontSize="7" fontWeight="bold">F'</text>
                  {/* Object */}
                  <line x1={160 - objectDist} y1="100" x2={160 - objectDist} y2="60" stroke="#ef4444" strokeWidth="2.5" markerEnd="url(#arrow)" />
                  <text x={160 - objectDist} y="55" textAnchor="middle" fill="#ef4444" fontSize="7" fontWeight="bold">A</text>
                  {/* Image */}
                  {valid && (
                    <line x1={160 + imageDist} y1="100" x2={160 + imageDist} y2={100 - magnification * 40} stroke="#10b981" strokeWidth="2.5" markerEnd="url(#arrow)" />
                  )}
                  {valid && <text x={160 + imageDist} y={100 - magnification * 40 - 5} textAnchor="middle" fill="#10b981" fontSize="7" fontWeight="bold">A'</text>}
                  {/* Light rays */}
                  <line x1={160 - objectDist} y1="60" x2="160" y2="60" stroke="#fbbf24" strokeWidth="1" opacity="0.5" />
                  <line x1="160" y1="60" x2={valid ? 160 + imageDist : 310} y2={valid ? 100 - magnification * 40 : 100} stroke="#fbbf24" strokeWidth="1" opacity="0.5" />
                </svg>
              </div>
              <Slider label="Distance objet (OA)" value={objectDist} min={30} max={200} unit="" onChange={setObjectDist} color="#ef4444" dark={dark} info="OA = distance de l'objet à la lentille." />
              <Slider label="Distance focale (f)" value={focal} min={20} max={100} unit="" onChange={setFocal} color="#fbbf24" dark={dark} info="OF' = distance focale. Plus f est petit, plus la lentille est convergente." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Distance image (OA')" value={valid ? imageDist.toFixed(0) : "∞"} color="#10b981" dark={dark} info="OA' = 1/(1/f - 1/OA). Position de l'image." />
                <Display label="Grandissement (γ)" value={valid ? magnification.toFixed(2) : "∞"} color="#8b5cf6" dark={dark} info="γ = OA'/OA. >1: agrandie. <1: réduite. <0: renversée." />
              </div>
              {!valid && (
                <div className={`p-3 rounded-xl text-xs ${dark ? "bg-amber-500/10 text-amber-400" : "bg-amber-50 text-amber-600"}`}>
                  ⚠️ L'objet est entre F et la lentille: image virtuelle, agrandie, droite (loupe).
                </div>
              )}
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-sm font-bold font-code text-violet-500">1/OA' − 1/OA = 1/OF'</p>
              </div>
              <Button label="📝 Quiz de validation" color="#8b5cf6" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}