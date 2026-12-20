// phys_wave_tank — Mechanical waves: rope, water, sound.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, Panel, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const MEDIA = [
  { id: "rope", name: "Corde", color: "#f59e0b", speed: 1, desc: "Onde mécanique transversale sur une corde. La perturbation est perpendiculaire à la direction de propagation." },
  { id: "water", name: "Eau", color: "#06b6d4", speed: 1.5, desc: "Onde à la surface de l'eau. Les vagues sont des ondes transversales et longitudinales." },
  { id: "sound", name: "Son dans l'air", color: "#3b82f6", speed: 3, desc: "Onde sonore longitudinale. Les compressions et dilatations de l'air se propagent à 340 m/s." },
  { id: "solid", name: "Solide (acier)", color: "#94a3b8", speed: 5, desc: "Le son se propage plus vite dans les solides (~5000 m/s dans l'acier)." },
];

const QUIZ = [
  { question: "Une onde mécanique transporte:", options: ["De la matière", "De l'énergie", "Rien", "Des atomes"], correct: 1, explanation: "Une onde transporte de l'énergie sans transporter de matière. Les particules oscillent sur place." },
  { question: "Le son se propage dans:", options: ["Le vide", "Les solides, liquides, gaz", "Seulement l'air", "Seulement l'eau"], correct: 1, explanation: "Le son est une onde mécanique: il a besoin d'un milieu matériel. Pas de son dans le vide!" },
  { question: "Une onde transversale a une perturbation:", options: ["Parallèle à la direction", "Perpendiculaire à la direction", "Aléatoire", "Nulle"], correct: 1, explanation: "Dans une onde transversale (corde), la perturbation est perpendiculaire à la direction de propagation." },
];

export default function WaveTankSim({ chapter, onBack }) {
  const [medium, setMedium] = useState("rope");
  const [frequency, setFrequency] = useState(2);
  const [amplitude, setAmplitude] = useState(30);
  const [showQuiz, setShowQuiz] = useState(false);
  const current = MEDIA.find(m => m.id === medium);

  const wavelength = (300 * current.speed) / frequency;

  return (
    <LabShell title="Ondes mécaniques progressives" description="Propagation des ondes (corde, eau, son)" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Wave visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="Les ondes mécaniques" description="Une onde est la propagation d'une perturbation. Elle transporte de l'énergie sans transporter de matière." color={current.color} dark={dark} />
                </div>
                <svg viewBox="0 0 320 160" className="w-full h-40">
                  {/* Wave */}
                  <motion.path
                    d={`M 0 80 ${Array.from({ length: 320 }).map((_, x) => {
                      const y = 80 + Math.sin((x / wavelength) * Math.PI * 2) * amplitude;
                      return `L ${x} ${y}`;
                    }).join(" ")}`}
                    fill="none" stroke={current.color} strokeWidth="2.5"
                    animate={{ d: [`M 0 80 ${Array.from({ length: 320 }).map((_, x) => {
                      const y = 80 + Math.sin((x / wavelength) * Math.PI * 2 + 0) * amplitude;
                      return `L ${x} ${y}`;
                    }).join(" ")}`, `M 0 80 ${Array.from({ length: 320 }).map((_, x) => {
                      const y = 80 + Math.sin((x / wavelength) * Math.PI * 2 + Math.PI * 2) * amplitude;
                      return `L ${x} ${y}`;
                    }).join(" ")}`] }}
                    transition={{ repeat: Infinity, duration: 2 / frequency, ease: "linear" }}
                  />
                  {/* Direction arrow */}
                  <motion.text x="280" y="30" fill={current.color} fontSize="10" fontWeight="bold"
                    animate={{ x: [280, 300, 280] }} transition={{ repeat: Infinity, duration: 2 }}>→</motion.text>
                  {/* Wavelength indicator */}
                  <line x1="40" y1="140" x2={40 + wavelength} y2="140" stroke="#fbbf24" strokeWidth="1.5" markerEnd="url(#arrow)" markerStart="url(#arrow)" />
                  <text x={40 + wavelength / 2} y="155" textAnchor="middle" fill="#fbbf24" fontSize="8" fontWeight="bold">λ</text>
                </svg>
              </div>

              {/* Medium selection */}
              <Panel title="Milieu de propagation" dark={dark} color={current.color}>
                <div className="flex flex-wrap gap-2">
                  {MEDIA.map(m => (
                    <Button key={m.id} label={m.name} active={medium === m.id} color={m.color} dark={dark} onClick={() => setMedium(m.id)} />
                  ))}
                </div>
              </Panel>

              {/* Controls */}
              <Slider label="Fréquence (f)" value={frequency} min={0.5} max={8} step={0.5} unit=" Hz" onChange={setFrequency} color={current.color} dark={dark}
                info="La fréquence est le nombre d'oscillations par seconde. Plus elle est haute, plus l'onde est serrée." />
              <Slider label="Amplitude (A)" value={amplitude} min={5} max={50} unit="" onChange={setAmplitude} color="#ef4444" dark={dark}
                info="L'amplitude est la hauteur maximale de l'onde. Plus elle est grande, plus l'onde transporte d'énergie." />

              {/* Data */}
              <div className="grid grid-cols-3 gap-2">
                <Display label="Longueur d'onde (λ)" value={Math.round(wavelength)} unit=" px" color="#fbbf24" dark={dark}
                  info="λ = v/f. La longueur d'onde est la distance entre deux crêtes." />
                <Display label="Période (T)" value={(1 / frequency).toFixed(2)} unit=" s" color="#06b6d4" dark={dark}
                  info="T = 1/f. La période est le temps d'une oscillation complète." />
                <Display label="Vitesse (v)" value={current.speed * 100} unit=" m/s" color={current.color} dark={dark}
                  info="La vitesse dépend du milieu. Le son va à 340 m/s dans l'air, 5000 m/s dans l'acier." />
              </div>

              <div className={`p-3 rounded-xl text-xs ${dark ? "bg-slate-800/50 text-slate-300" : "bg-slate-50 text-slate-600"}`}>
                {current.desc}
              </div>

              <Button label="📝 Quiz de validation" color={current.color} dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}