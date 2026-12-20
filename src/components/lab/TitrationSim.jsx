// chim_titration — Acid-base titration curve with color change.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, InfoDot, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le point d'équivalence est:", options: ["Au début", "Quand acide et base sont en proportions stœchiométriques", "À la fin", "Au pH 7"], correct: 1, explanation: "L'équivalence = proportions stœchiométriques. Le pH change brusquement." },
  { question: "Un indicateur coloré sert à:", options: ["Décorer", "Repérer le changement de pH (équivalence)", "Chauffer", "Rien"], correct: 1, explanation: "L'indicateur coloré change de couleur à un pH donné, permettant de repérer l'équivalence." },
  { question: "Au point d'équivalence (acide fort + base forte):", options: ["pH = 0", "pH = 7 (neutre)", "pH = 14", "pH = 1"], correct: 1, explanation: "Pour acide fort + base forte, le pH à l'équivalence est 7 (neutre)." },
];

export default function TitrationSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [volume, setVolume] = useState(0); // mL of NaOH added
  const equivalenceVol = 20; // mL
  const acidConc = 0.1, baseConc = 0.1, acidVol = 20; // mL

  // Simplified pH calculation for titration
  let pH;
  if (volume === 0) pH = 1;
  else if (volume < equivalenceVol) pH = 1 + Math.log10(volume / (acidVol - volume)) * 1.5 + 1;
  else if (volume === equivalenceVol) pH = 7;
  else pH = 7 + Math.log10((volume - equivalenceVol) / equivalenceVol) * 2;
  pH = Math.max(0, Math.min(14, pH));

  const color = pH < 3.2 ? "#ef4444" : pH < 6.4 ? "#f59e0b" : pH < 7.8 ? "#10b981" : pH < 11 ? "#06b6d4" : "#3b82f6";

  return (
    <LabShell title="Titrage colorimétrique" description="Dosage acide-base avec indicateur coloré" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Beaker visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le titrage" description="On verse une base (NaOH) dans un acide (HCl) jusqu'à l'équivalence. L'indicateur coloré change de couleur au point d'équivalence." color="#06b6d4" dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              {/* Burette */}
              <rect x="150" y="10" width="20" height="60" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
              <rect x="155" y="10" width="10" height={Math.max(0, 50 - volume * 2)} fill="#06b6d4" opacity="0.5" />
              <line x1="160" y1="70" x2="160" y2="100" stroke="#94a3b8" strokeWidth="1" />
              {/* Drops */}
              {volume < 40 && [...Array(3)].map((_, i) => (
                <motion.circle key={i} cx="160" cy="85" r="2" fill="#06b6d4"
                  animate={{ cy: [85, 120], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.15 }} />
              ))}
              {/* Beaker */}
              <path d="M100,110 L100,180 L220,180 L220,110" fill="none" stroke="#94a3b8" strokeWidth="2" />
              <motion.rect x="102" y={120 + (1 - volume / 40) * 60} width="116" height={Math.min(60, (volume / 40) * 60)} fill={color} opacity="0.6"
                animate={{ y: 180 - Math.min(60, (volume / 40) * 60), height: Math.min(60, (volume / 40) * 60) }} />
              <text x="160" y="195" textAnchor="middle" fill={dark ? "#64748b" : "#94a3b8"} fontSize="8">Bécher</text>
            </svg>
          </div>

          {/* Volume slider */}
          <Slider label="Volume de NaOH versé" value={volume} min={0} max={40} unit=" mL" onChange={setVolume} color="#06b6d4" dark={dark}
            info="On verse progressivement la solution de base (NaOH) dans l'acide. Le pH augmente." />

          {/* pH curve */}
          <div className={`rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <svg viewBox="0 0 320 120" className="w-full h-32">
              <line x1="30" y1="100" x2="310" y2="100" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              <line x1="30" y1="10" x2="30" y2="100" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              {[0, 7, 14].map(ph => (
                <text key={ph} x="22" y={100 - ph * 6.4 + 3} fill={dark ? "#64748b" : "#94a3b8"} fontSize="7" textAnchor="end">{ph}</text>
              ))}
              {/* Curve */}
              {Array.from({ length: 80 }).map((_, i) => {
                const v = (i / 80) * 40;
                let p;
                if (v === 0) p = 1;
                else if (v < equivalenceVol) p = 1 + Math.log10(v / (acidVol - v)) * 1.5 + 1;
                else if (v === equivalenceVol) p = 7;
                else p = 7 + Math.log10((v - equivalenceVol) / equivalenceVol) * 2;
                p = Math.max(0, Math.min(14, p));
                return <circle key={i} cx={30 + i * 3.5} cy={100 - p * 6.4} r={1.5} fill="#06b6d4" />;
              })}
              {/* Current point */}
              <motion.circle cx={30 + (volume / 40) * 280} cy={100 - pH * 6.4} r={5} fill={color} animate={{ cx: 30 + (volume / 40) * 280, cy: 100 - pH * 6.4 }} />
              {/* Equivalence point */}
              <line x1={30 + (equivalenceVol / 40) * 280} y1="10" x2={30 + (equivalenceVol / 40) * 280} y2="100" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 3" />
              <text x={30 + (equivalenceVol / 40) * 280} y="8" fill="#f59e0b" fontSize="7" textAnchor="middle">Équivalence</text>
            </svg>
          </div>

          {/* Data */}
          <div className="grid grid-cols-2 gap-3">
            <Display label="pH" value={pH.toFixed(1)} color={color} dark={dark} info="Le pH mesure l'acidité (0-14). 7 = neutre, <7 = acide, >7 = basique." />
            <Display label="Couleur" value={pH < 3.2 ? "Rouge" : pH < 6.4 ? "Orange" : pH < 7.8 ? "Vert" : pH < 11 ? "Bleu" : "Indigo"} color={color} dark={dark}
              info="L'indicateur coloré change de couleur selon le pH. Le vert indique le point d'équivalence." />
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color={color} dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}