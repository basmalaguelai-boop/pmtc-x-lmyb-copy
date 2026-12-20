// RefractionSim — Laser hitting glass block. Snell's law n1·sin(i1) = n2·sin(i2).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La loi de Snell-Descartes est:", options: ["n1×sin(i1) = n2×sin(i2)", "n1 = n2", "sin(i) = sin(r)", "n1×i1 = n2×i2"], correct: 0, explanation: "n1×sin(i1) = n2×sin(i2). L'indice de réfraction détermine la déviation." },
  { question: "En entrant dans le verre (n>1), le rayon:", options: ["S'éloigne de la normale", "Se rapproche de la normale", "Ne bouge pas", "Disparaît"], correct: 1, explanation: "En entrant dans un milieu plus réfringent (n>1), le rayon se rapproche de la normale." },
  { question: "La réflexion totale se produit:", options: ["Toujours", "Quand l'angle > angle critique (n1>n2)", "Jamais", "À 0°"], correct: 1, explanation: "La réflexion totale se produit quand l'angle d'incidence dépasse l'angle critique (passage n grand → n petit)." },
];

export default function RefractionSim({ chapter, onBack }) {
  const [angle, setAngle] = useState(30);
  const [n2, setN2] = useState(1.5);
  const [showQuiz, setShowQuiz] = useState(false);
  const n1 = 1.0;
  const rad = (a) => (a * Math.PI) / 180;
  const sinI = Math.sin(rad(angle));
  const sinR = (n1 * sinI) / n2;
  const refractedAngle = sinR < 1 ? (Math.asin(sinR) * 180) / Math.PI : 90;
  const totalReflection = sinR >= 1;

  const cx = 200, cy = 120;
  const incLen = 80, refLen = 80;
  const ix = cx - Math.sin(rad(angle)) * incLen;
  const iy = cy - Math.cos(rad(angle)) * incLen;
  const rx = totalReflection ? cx - Math.sin(rad(angle)) * refLen : cx + Math.sin(rad(refractedAngle)) * refLen;
  const ry = totalReflection ? cy + Math.cos(rad(angle)) * refLen : cy + Math.cos(rad(refractedAngle)) * refLen;

  return (
    <LabShell title="Réfraction — Lois de Snell-Descartes" description="n₁·sin(i) = n₂·sin(r)" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="La réfraction" description="La lumière change de direction en changeant de milieu. n₁sin(i) = n₂sin(r)." color="#3b82f6" dark={dark} /></div>
                <svg viewBox="0 0 400 240" className="w-full h-56">
                  <rect x="0" y="0" width="400" height="120" fill={dark ? "#0f172a" : "#e0f2fe"} opacity="0.3" />
                  <text x="10" y="20" fill={dark ? "#64748b" : "#94a3b8"} style={{ fontSize: 10 }}>Air (n₁ = {n1})</text>
                  <rect x="0" y="120" width="400" height="120" fill={dark ? "#1e293b" : "#dbeafe"} opacity="0.5" />
                  <text x="10" y="140" fill={dark ? "#64748b" : "#94a3b8"} style={{ fontSize: 10 }}>Verre (n₂ = {n2})</text>
                  <line x1={cx} y1="40" x2={cx} y2="200" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="1" strokeDasharray="4 2" />
                  <motion.line x1={ix} y1={iy} x2={cx} y2={cy} stroke="#ef4444" strokeWidth="2.5"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                  {totalReflection ? (
                    <motion.line x1={cx} y1={cy} x2={rx} y2={ry} stroke="#fbbf24" strokeWidth="2.5"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                  ) : (
                    <motion.line x1={cx} y1={cy} x2={rx} y2={ry} stroke="#3b82f6" strokeWidth="2.5"
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
                  )}
                  <text x={cx - 30} y={cy - 20} fill="#ef4444" style={{ fontSize: 10, fontWeight: 700 }}>i={angle}°</text>
                  {!totalReflection && <text x={cx + 10} y={cy + 30} fill="#3b82f6" style={{ fontSize: 10, fontWeight: 700 }}>r={refractedAngle.toFixed(1)}°</text>}
                  {totalReflection && <text x={cx + 10} y={cy + 30} fill="#fbbf24" style={{ fontSize: 10, fontWeight: 700 }}>Réflexion totale!</text>}
                </svg>
              </div>
              <Slider label="Angle d'incidence (i)" value={angle} min={0} max={89} unit="°" onChange={setAngle} color="#ef4444" dark={dark} info="L'angle entre le rayon incident et la normale à la surface." />
              <Slider label="Indice n₂ (verre)" value={n2} min={1.0} max={2.5} step={0.1} onChange={setN2} color="#3b82f6" dark={dark} info="L'indice de réfraction: air=1, eau=1.33, verre=1.5, diamant=2.4." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="Angle réfracté (r)" value={totalReflection ? "90°" : refractedAngle.toFixed(1)} unit="°" color="#3b82f6" dark={dark} info="r = arcsin(n₁sin(i)/n₂). Le rayon se rapproche de la normale si n₂>n₁." />
                <Display label="État" value={totalReflection ? "Réflexion totale" : "Réfraction"} color={totalReflection ? "#fbbf24" : "#3b82f6"} dark={dark} info="La réflexion totale se produit au-delà de l'angle critique." />
              </div>
              <div className={`p-4 rounded-2xl border-2 text-center ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <p className="text-sm font-bold font-code text-blue-500">n₁ × sin(i) = n₂ × sin(r)</p>
                <p className={`text-xs mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>{n1} × sin({angle}°) = {n2} × sin({refractedAngle.toFixed(1)}°)</p>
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