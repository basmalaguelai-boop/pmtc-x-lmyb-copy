// LensSim — Converging lens. Object, lens, image. Focal length slider.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Une lentille convergente est:", options: ["Épaisse au centre", "Fine au centre", "Plate", "Courbe"], correct: 0, explanation: "Une lentille convergente est plus épaisse au centre. Elle fait converger les rayons lumineux." },
  { question: "Si OA > f, l'image est:", options: ["Virtuelle et droite", "Réelle et renversée", "Inexistante", "À l'infini"], correct: 1, explanation: "Si OA > f: l'image est réelle, renversée. Si OA < f: virtuelle, droite, agrandie (loupe)." },
  { question: "Le foyer F' est:", options: ["Au centre", "À distance f de la lentille", "Sur l'objet", "À l'infini"], correct: 1, explanation: "Le foyer F' est à distance f (focale) de la lentille. Les rayons parallèles convergent en F'." },
];

export default function LensSim({ chapter, onBack }) {
  const [focal, setFocal] = useState(80);
  const [objDist, setObjDist] = useState(150);
  const [objHeight, setObjHeight] = useState(40);
  const [showQuiz, setShowQuiz] = useState(false);

  const f = focal, OA = objDist;
  const OAp = (OA * f) / (OA - f);
  const gamma = -OAp / OA;
  const imgHeight = objHeight * Math.abs(gamma);
  const imgReal = OA > f;
  const cx = 200, cy = 120, lensX = cx;
  const objX = cx - OA / 2, imgX = cx + OAp / 2;

  return (
    <LabShell title="Lentille Convergente — Banc d'Optique" description="Formation des images par une lentille" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La lentille convergente" description="Une lentille convergente forme une image. 1/OA + 1/OA' = 1/f. Si OA>f: réelle renversée." color="#3b82f6" dark={dark} /></div>
                <svg viewBox="0 0 400 240" className="w-full h-56">
                  <line x1="0" y1={cy} x2="400" y2={cy} stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="1" strokeDasharray="4 2" />
                  <ellipse cx={lensX} cy={cy} rx="6" ry="50" fill={dark ? "#1e40af" : "#3b82f6"} opacity="0.3" stroke="#3b82f6" strokeWidth="1.5" />
                  <circle cx={lensX - f / 2} cy={cy} r="3" fill="#fbbf24" />
                  <text x={lensX - f / 2} y={cy + 15} textAnchor="middle" fill="#fbbf24" style={{ fontSize: 8 }}>F</text>
                  <circle cx={lensX + f / 2} cy={cy} r="3" fill="#fbbf24" />
                  <text x={lensX + f / 2} y={cy + 15} textAnchor="middle" fill="#fbbf24" style={{ fontSize: 8 }}>F'</text>
                  <line x1={objX} y1={cy} x2={objX} y2={cy - objHeight} stroke="#3b82f6" strokeWidth="3" />
                  <polygon points={`${objX - 4},${cy - objHeight} ${objX + 4},${cy - objHeight} ${objX},${cy - objHeight - 6}`} fill="#3b82f6" />
                  {imgReal && !isNaN(OAp) && isFinite(OAp) && (
                    <>
                      <motion.line x1={imgX} y1={cy} x2={imgX} y2={cy + imgHeight} stroke="#ef4444" strokeWidth="3"
                        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                      <polygon points={`${imgX - 4},${cy + imgHeight} ${imgX + 4},${cy + imgHeight} ${imgX},${cy + imgHeight + 6}`} fill="#ef4444" />
                    </>
                  )}
                  {!isNaN(OAp) && isFinite(OAp) && (
                    <>
                      <line x1={objX} y1={cy - objHeight} x2={lensX} y2={cy - objHeight} stroke="#10b981" strokeWidth="1" opacity="0.5" />
                      <line x1={lensX} y1={cy - objHeight} x2={imgX} y2={cy + imgHeight} stroke="#10b981" strokeWidth="1" opacity="0.5" />
                      <line x1={objX} y1={cy - objHeight} x2={lensX} y2={cy} stroke="#10b981" strokeWidth="1" opacity="0.5" />
                      <line x1={lensX} y1={cy} x2={imgX} y2={cy + imgHeight} stroke="#10b981" strokeWidth="1" opacity="0.5" />
                    </>
                  )}
                </svg>
              </div>
              <Slider label="Distance focale (f)" value={focal} min={40} max={150} unit="" onChange={setFocal} color="#fbbf24" dark={dark} info="La distance focale détermine la convergence. Plus f est petit, plus la lentille est convergente." />
              <Slider label="Distance objet (OA)" value={objDist} min={50} max={300} unit="" onChange={setObjDist} color="#3b82f6" dark={dark} info="OA = distance de l'objet à la lentille. Si OA < f: image virtuelle (loupe)." />
              <div className="grid grid-cols-3 gap-2">
                <Display label="OA' (image)" value={isFinite(OAp) ? Math.round(OAp) : "∞"} color="#ef4444" dark={dark} info="OA' = (OA×f)/(OA-f). Position de l'image." />
                <Display label="Grandissement (γ)" value={isFinite(gamma) ? gamma.toFixed(2) : "∞"} color="#8b5cf6" dark={dark} info="γ = -OA'/OA. >1: agrandie. <0: renversée." />
                <Display label="Type" value={imgReal ? "Réelle" : "Virtuelle"} color={imgReal ? "#10b981" : "#fbbf24"} dark={dark} info="Réelle: peut être projetée. Virtuelle: vue à l'œil (loupe)." />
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