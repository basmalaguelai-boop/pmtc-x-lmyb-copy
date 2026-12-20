// phys_spectroscope — Emission and absorption spectra.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const ELEMENTS = [
  { id: "h", name: "Hydrogène", color: "#ef4444", lines: [656, 486, 434, 410], type: "emission", desc: "Spectre de raies d'émission de l'hydrogène (série de Balmer)." },
  { id: "he", name: "Hélium", color: "#fbbf24", lines: [588, 668, 502, 471], type: "emission", desc: "Spectre de raies d'émission de l'hélium." },
  { id: "ne", name: "Néon", color: "#ef4444", lines: [640, 585, 540, 650, 620], type: "emission", desc: "Le néon émet principalement dans le rouge (lumière rouge)." },
  { id: "sun", name: "Soleil", color: "#fbbf24", lines: [656, 527, 486, 431, 430], type: "absorption", desc: "Spectre d'absorption solaire (raies de Fraunhofer)." },
];

const QUIZ = [
  { question: "Un spectre d'émission montre:", options: ["Toutes les couleurs", "Des raies lumineuses sur fond noir", "Du noir", "Un arc-en-ciel"], correct: 1, explanation: "Le spectre d'émission = raies lumineuses sur fond noir. Chaque raie = une longueur d'onde émise." },
  { question: "Un spectre d'absorption montre:", options: ["Des raies sombres sur fond coloré", "Des raies lumineuses", "Rien", "Du noir"], correct: 0, explanation: "Le spectre d'absorption = raies sombres sur fond continu. L'atome absorbe certaines longueurs d'onde." },
  { question: "Chaque élément a:", options: ["Le même spectre", "Un spectre unique (signature)", "Pas de spectre", "Un spectre aléatoire"], correct: 1, explanation: "Chaque élément a un spectre unique: c'est sa signature. On peut identifier les éléments par leur spectre." },
];

export default function SpectroscopeSim({ chapter, onBack }) {
  const [selected, setSelected] = useState("h");
  const [showQuiz, setShowQuiz] = useState(false);
  const current = ELEMENTS.find(e => e.id === selected);

  return (
    <LabShell title="Spectres d'émission et d'absorption" description="Signature spectrale des éléments" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les spectres" description="Chaque élément a un spectre unique. Émission: raies lumineuses. Absorption: raies sombres." color={current.color} dark={dark} /></div>
                <svg viewBox="0 0 320 120" className="w-full h-30">
                  {/* Spectrum background */}
                  {current.type === "emission" ? (
                    <rect x="10" y="20" width="300" height="60" fill="#0f172a" rx="4" />
                  ) : (
                    <>
                      <defs>
                        <linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#7c2d12" />
                          <stop offset="15%" stopColor="#ef4444" />
                          <stop offset="30%" stopColor="#f59e0b" />
                          <stop offset="50%" stopColor="#fbbf24" />
                          <stop offset="70%" stopColor="#10b981" />
                          <stop offset="85%" stopColor="#3b82f6" />
                          <stop offset="100%" stopColor="#6b21a8" />
                        </linearGradient>
                      </defs>
                      <rect x="10" y="20" width="300" height="60" fill="url(#rainbow)" rx="4" />
                    </>
                  )}
                  {/* Spectral lines */}
                  {current.lines.map((wl, i) => {
                    const x = 10 + ((wl - 380) / (780 - 380)) * 300;
                    return current.type === "emission" ? (
                      <motion.line key={i} x1={x} y1="20" x2={x} y2="80" stroke={`hsl(${(wl - 380) * 0.8}, 90%, 60%)`} strokeWidth="2"
                        animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} />
                    ) : (
                      <line key={i} x1={x} y1="20" x2={x} y2="80" stroke="#0f172a" strokeWidth="2" />
                    );
                  })}
                  {/* Wavelength scale */}
                  {[400, 500, 600, 700].map(wl => (
                    <text key={wl} x={10 + ((wl - 380) / 400) * 300} y="100" textAnchor="middle" fill={dark ? "#94a3b8" : "#64748b"} fontSize="7" fontWeight="bold">{wl}nm</text>
                  ))}
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {ELEMENTS.map(e => (
                  <Button key={e.id} label={e.name} active={selected === e.id} color={e.color} dark={dark} onClick={() => setSelected(e.id)} />
                ))}
              </div>
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: current.color + "40" }}>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-sm font-bold" style={{ color: current.color }}>{current.name}</h3>
                  <span className={`ml-auto text-[10px] font-bold px-2 py-1 rounded-lg ${current.type === "emission" ? "bg-amber-500/20 text-amber-500" : "bg-blue-500/20 text-blue-500"}`}>
                    {current.type === "emission" ? "Émission" : "Absorption"}
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{current.desc}</p>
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