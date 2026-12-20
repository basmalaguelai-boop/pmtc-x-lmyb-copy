// phys_photoelectric — Photoelectric effect and photons.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "L'effet photoélectrique prouve que:", options: ["La lumière est une onde", "La lumière est quantifiée (photons)", "La lumière est nulle", "Rien"], correct: 1, explanation: "L'effet photoélectrique (Einstein 1905) prouve la nature corpusculaire: la lumière = photons d'énergie E=hν." },
  { question: "L'énergie d'un photon est:", options: ["E = h × ν", "E = h / ν", "E = ν / h", "E = h + ν"], correct: 0, explanation: "E = h × ν. h = 6.63×10⁻³⁴ J·s. Plus la fréquence est haute, plus le photon est énergétique." },
  { question: "Si la fréquence < seuil:", options: ["Des électrons sont émis", "Aucun électron émis", "Tous les électrons", "Le métal fond"], correct: 1, explanation: "Si ν < ν₀ (seuil), l'énergie du photon est insuffisante: aucun électron émis, même avec forte intensité." },
];

export default function PhotoelectricSim({ chapter, onBack }) {
  const [wavelength, setWavelength] = useState(450);
  const [intensity, setIntensity] = useState(50);
  const [showQuiz, setShowQuiz] = useState(false);

  const c = 3e8;
  const h = 6.63e-34;
  const freq = c / (wavelength * 1e-9);
  const energy = (h * freq / 1.602e-19).toFixed(2); // eV
  const workFunction = 2.3; // eV (sodium)
  const emits = parseFloat(energy) > workFunction;
  const ke = emits ? (parseFloat(energy) - workFunction).toFixed(2) : "0";

  return (
    <LabShell title="Effet photoélectrique et photons" description="Nature quantique de la lumière" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'effet photoélectrique" description="Un photon d'énergie E=hν arrache un électron si E > W₀ (travail de sortie)." color={`hsl(${wavelength / 7.8}, 80%, 60%)`} dark={dark} /></div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Metal plate */}
                  <rect x="200" y="40" width="40" height="120" fill="#94a3b8" opacity="0.6" stroke="#64748b" strokeWidth="2" />
                  <text x="220" y="180" textAnchor="middle" fill="#64748b" fontSize="7" fontWeight="bold">Métal</text>
                  {/* Photons */}
                  {Array.from({ length: Math.round(intensity / 15) }).map((_, i) => (
                    <motion.circle key={i} cx="20" cy={50 + i * 30} r="4" fill={`hsl(${wavelength / 7.8}, 80%, 60%)`}
                      animate={{ cx: [20, 200], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} />
                  ))}
                  {/* Electrons emitted */}
                  {emits && Array.from({ length: 3 }).map((_, i) => (
                    <motion.circle key={i} cx="240" cy={80 + i * 30} r="3" fill="#3b82f6"
                      animate={{ cx: [240, 300], cy: [80 + i * 30, 60 + i * 20], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.3 }} />
                  ))}
                  {emits && <text x="280" y="50" textAnchor="middle" fill="#3b82f6" fontSize="7" fontWeight="bold">e⁻</text>}
                </svg>
              </div>
              <Slider label="Longueur d'onde (λ)" value={wavelength} min={200} max={800} unit=" nm" onChange={setWavelength} color={`hsl(${wavelength / 7.8}, 80%, 60%)`} dark={dark} info="Plus λ est petit (violet/UV), plus le photon est énergétique." />
              <Slider label="Intensité lumineuse" value={intensity} min={0} max={100} unit="%" onChange={setIntensity} color="#fbbf24" dark={dark} info="L'intensité augmente le NOMBRE de photons, pas leur énergie." />
              <div className="grid grid-cols-3 gap-2">
                <Display label="Énergie photon (E)" value={energy} unit=" eV" color={`hsl(${wavelength / 7.8}, 80%, 60%)`} dark={dark} info="E = hν = hc/λ. Plus λ est petit, plus E est grand." />
                <Display label="Travail de sortie (W₀)" value={workFunction} unit=" eV" color="#94a3b8" dark={dark} info="W₀ = énergie minimum pour arracher un électron (dépend du métal)." />
                <Display label="Énergie cinétique (Ec)" value={ke} unit=" eV" color={emits ? "#3b82f6" : "#ef4444"} dark={dark} info="Ec = E - W₀. Énergie cinétique de l'électron émis." />
              </div>
              <div className={`p-3 rounded-xl text-xs ${emits ? dark ? "bg-emerald-500/10 text-emerald-400" : "bg-emerald-50 text-emerald-600" : dark ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-600"}`}>
                {emits ? "⚡ Électrons émis! Le photon a assez d'énergie (E > W₀)." : "❌ Aucun électron émis. E < W₀ (fréquence sous le seuil)."}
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