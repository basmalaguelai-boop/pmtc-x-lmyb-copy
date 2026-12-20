// phys_telescope — Telescope and optical instruments.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Un télescope astronomique utilise:", options: ["1 lentille", "2 lentilles (objectif + oculaire)", "Aucune", "3 lentilles"], correct: 1, explanation: "Le télescope = objectif (convergente, grande focale) + oculaire (convergente, courte focale)." },
  { question: "Le grossissement G est:", options: ["G = f_objectif / f_oculaire", "G = f_oculaire / f_objectif", "G = f_obj + f_oc", "G = 1"], correct: 0, explanation: "G = f_objectif / f_oculaire. Plus G est grand, plus l'image est agrandie." },
  { question: "L'image finale est:", options: ["Réelle", "Virtuelle, agrandie et renversée", "Droite", "Nulle"], correct: 1, explanation: "L'image finale est virtuelle, agrandie et renversée (vue à l'œil par l'oculaire)." },
];

export default function TelescopeSim({ chapter, onBack }) {
  const [fObj, setFObj] = useState(200);
  const [fOcu, setFOcu] = useState(25);
  const [showQuiz, setShowQuiz] = useState(false);

  const magnification = fObj / fOcu;

  return (
    <LabShell title="Lunette astronomique" description="Instruments d'optique" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La lunette astronomique" description="Objectif (grande focale) + oculaire (courte focale). G = f_obj / f_oc. Image virtuelle agrandie." color="#8b5cf6" dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Optical axis */}
                  <line x1="10" y1="100" x2="310" y2="100" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
                  {/* Objective lens */}
                  <ellipse cx="100" cy="100" rx="6" ry="40" fill="#06b6d4" opacity="0.2" stroke="#06b6d4" strokeWidth="2" />
                  <text x="100" y="155" textAnchor="middle" fill="#06b6d4" fontSize="7" fontWeight="bold">Objectif</text>
                  {/* Eyepiece lens */}
                  <ellipse cx="220" cy="100" rx="6" ry="25" fill="#8b5cf6" opacity="0.2" stroke="#8b5cf6" strokeWidth="2" />
                  <text x="220" y="140" textAnchor="middle" fill="#8b5cf6" fontSize="7" fontWeight="bold">Oculaire</text>
                  {/* Incoming parallel rays */}
                  <line x1="10" y1="80" x2="100" y2="80" stroke="#fbbf24" strokeWidth="1" opacity="0.6" />
                  <line x1="10" y1="120" x2="100" y2="120" stroke="#fbbf24" strokeWidth="1" opacity="0.6" />
                  {/* Rays converging to focal point */}
                  <line x1="100" y1="80" x2="160" y2="100" stroke="#fbbf24" strokeWidth="1" opacity="0.6" />
                  <line x1="100" y1="120" x2="160" y2="100" stroke="#fbbf24" strokeWidth="1" opacity="0.6" />
                  {/* Rays through eyepiece */}
                  <line x1="160" y1="100" x2="220" y2="90" stroke="#fbbf24" strokeWidth="1" opacity="0.6" />
                  <line x1="160" y1="100" x2="220" y2="110" stroke="#fbbf24" strokeWidth="1" opacity="0.6" />
                  {/* Exit rays (parallel) */}
                  <line x1="220" y1="90" x2="310" y2="70" stroke="#fbbf24" strokeWidth="1" opacity="0.6" />
                  <line x1="220" y1="110" x2="310" y2="130" stroke="#fbbf24" strokeWidth="1" opacity="0.6" />
                  {/* Focal points */}
                  <circle cx="160" cy="100" r="3" fill="#ef4444" />
                  <text x="160" y="115" textAnchor="middle" fill="#ef4444" fontSize="7" fontWeight="bold">F</text>
                </svg>
              </div>
              <Slider label="Focale objectif (f_obj)" value={fObj} min={100} max={500} step={10} unit=" mm" onChange={setFObj} color="#06b6d4" dark={dark} info="L'objectif a une grande focale pour collecter la lumière." />
              <Slider label="Focale oculaire (f_oc)" value={fOcu} min={5} max={50} unit=" mm" onChange={setFOcu} color="#8b5cf6" dark={dark} info="L'oculaire a une courte focale pour agrandir l'image." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Grossissement (G)" value={magnification.toFixed(1)} unit="×" color="#fbbf24" dark={dark} info="G = f_obj / f_oc. Plus G est grand, plus l'image est agrandie." />
                <Display label="Type" value="Afrondi" color="#8b5cf6" dark={dark} info="L'image finale est virtuelle, agrandie et renversée." />
              </div>
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-sm font-bold font-code text-violet-500">G = f<sub>objectif</sub> / f<sub>oculaire</sub></p>
                <p className={`text-xs mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>G = {fObj} / {fOcu} = {magnification.toFixed(1)}×</p>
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