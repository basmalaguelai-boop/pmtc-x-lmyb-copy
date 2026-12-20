// phys_gas_piston — Ideal gas law: PV = nRT
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, InfoDot, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La loi du gaz parfait est:", options: ["PV = nRT", "P = V", "PV = T", "P = n"], correct: 0, explanation: "PV = nRT. P=pression, V=volume, n=moles, R=8.314, T=température (en Kelvin)." },
  { question: "Si T augmente (à V constant):", options: ["P diminue", "P augmente", "P ne change pas", "V change"], correct: 1, explanation: "À V constant, P ∝ T. Si T augmente, P augmente (les molécules frappent plus fort)." },
  { question: "Si P augmente (à T constant):", options: ["V augmente", "V diminue (compression)", "V ne change pas", "T change"], correct: 1, explanation: "À T constant, P×V = constante. Si P augmente, V diminue (le gaz se compresse)." },
];

export default function GasPistonSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [temp, setTemp] = useState(300); // Kelvin
  const [volume, setVolume] = useState(50); // arbitrary units
  const [particles, setParticles] = useState(50);

  // PV = nRT → P = nRT/V (n and R constant)
  const pressure = Math.round((particles * temp) / volume);

  // Particle positions for visualization
  const dots = Array.from({ length: Math.min(30, particles) }).map((_, i) => ({
    x: 20 + Math.random() * (volume * 2.5),
    y: 20 + Math.random() * 80,
    vx: (Math.random() - 0.5) * (temp / 100),
    vy: (Math.random() - 0.5) * (temp / 100),
  }));

  return (
    <LabShell title="Gaz parfait et thermodynamique" description="PV = nRT — Loi des gaz parfaits" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Piston visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le gaz parfait" description="Un gaz parfait suit PV=nRT. Si la température augmente, la pression ou le volume augmente. C'est la base de la thermodynamique." color="#f59e0b" dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              {/* Cylinder */}
              <path d="M40,40 L40,160 L280,160 L280,40" fill="none" stroke="#94a3b8" strokeWidth="2" />
              {/* Gas volume */}
              <motion.rect x="42" y={160 - volume * 1.2} width="236" height={volume * 1.2} fill="#f59e0b" opacity="0.15"
                animate={{ y: 160 - volume * 1.2, height: volume * 1.2 }} />
              {/* Particles */}
              {dots.map((d, i) => (
                <motion.circle key={i} cx={50 + d.x} cy={d.y + 50} r="3" fill="#f59e0b"
                  animate={{
                    cx: [50 + d.x, 50 + d.x + d.vx * 50, 50 + d.x],
                    cy: [d.y + 50, d.y + 50 + d.vy * 50, d.y + 50],
                  }}
                  transition={{ repeat: Infinity, duration: 2 / (temp / 300), ease: "linear" }}
                />
              ))}
              {/* Piston */}
              <motion.rect x="40" y={160 - volume * 1.2 - 8} width="240" height="8" fill="#64748b" rx="2"
                animate={{ y: 160 - volume * 1.2 - 8 }} />
              {/* Pressure arrows */}
              <motion.g animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }}>
                {[60, 100, 140, 180, 220].map(x => (
                  <line key={x} x1={x} y1={20} x2={x} y2={50 - volume * 0.3} stroke="#ef4444" strokeWidth="2" markerEnd="url(#arrow)" />
                ))}
              </motion.g>
            </svg>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 gap-3">
            <Slider label="Température (T)" value={temp} min={100} max={800} unit=" K" onChange={setTemp} color="#ef4444" dark={dark}
              info="En Kelvin. 0 K = zéro absolu (-273°C). Plus chaud = particules plus agitées = plus de pression." />
            <Slider label="Volume (V)" value={volume} min={20} max={120} unit=" L" onChange={setVolume} color="#06b6d4" dark={dark}
              info="Plus le volume augmente, plus la pression diminue (à température constante)." />
            <Slider label="Nombre de particules (n)" value={particles} min={10} max={100} unit="" onChange={setParticles} color="#f59e0b" dark={dark}
              info="Plus de particules = plus de collisions = plus de pression." />
          </div>

          {/* Data */}
          <div className="grid grid-cols-2 gap-3">
            <Display label="Pression (P)" value={pressure} unit=" kPa" color="#ef4444" dark={dark}
              info="P = nRT/V. La pression augmente avec la température et le nombre de particules, diminue avec le volume." />
            <Display label="Température Celsius" value={Math.round(temp - 273)} unit="°C" color="#06b6d4" dark={dark}
              info="Conversion: °C = K - 273. La température en Kelvin est nécessaire pour PV=nRT." />
          </div>

          {/* Formula */}
          <div className={`p-4 rounded-2xl border-2 border-amber-500/40 ${dark ? "bg-slate-800/50" : "bg-white"} text-center`}>
            <p className="text-2xl font-bold font-code text-amber-500">PV = nRT</p>
            <p className={`text-[10px] mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>
              P={pressure} kPa · V={volume} L · n={particles} · R=8.314 · T={temp} K
            </p>
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color="#fbbf24" dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}