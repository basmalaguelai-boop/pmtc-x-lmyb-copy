// svt_hormones — Hormone cycle graph (reproductive system).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { InfoDot, Panel, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le pic de LH provoque:", options: ["Les règles", "L'ovulation (jour 14)", "La grossesse", "Rien"], correct: 1, explanation: "Le pic de LH (hormone lutéinisante) au jour 14 provoque l'ovulation: libération de l'ovule." },
  { question: "La FSH stimule:", options: ["L'utérus", "La croissance des follicules ovariens", "Les règles", "Rien"], correct: 1, explanation: "La FSH (hormone folliculo-stimulante) stimule la croissance des follicules dans l'ovaire." },
  { question: "Le cycle menstruel dure en moyenne:", options: ["14 jours", "28 jours", "60 jours", "365 jours"], correct: 1, explanation: "Le cycle menstruel moyen dure 28 jours. L'ovulation a lieu au jour 14." },
];

const HORMONES = [
  { name: "FSH", color: "#3b82f6", desc: "Hormone folliculo-stimulante. Stimule la croissance des follicules ovariens.", peak: [5, 12], range: [3, 15] },
  { name: "LH", color: "#ef4444", desc: "Hormone lutéinisante. Provoque l'ovulation (pic au jour 14).", peak: [13, 15], range: [2, 40] },
  { name: "Œstrogènes", color: "#ec4899", desc: "Hormones féminines. Sécrétées par le follicule. Pic avant l'ovulation.", peak: [10, 14], range: [30, 150] },
  { name: "Progesterone", color: "#f59e0b", desc: "Hormone du corps jaune. Maintient la muqueuse utérine après l'ovulation.", peak: [18, 26], range: [5, 40] },
];

export default function HormonesSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [day, setDay] = useState(1);

  return (
    <LabShell title="Hormones et appareils reproducteurs" description="Le cycle hormonal féminin" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Cycle graph */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le cycle menstruel" description="Le cycle féminin dure ~28 jours. Les hormones régulent l'ovulation et la préparation de l'utérus." color="#ec4899" dark={dark} />
            </div>
            <svg viewBox="0 0 320 200" className="w-full h-48">
              {/* Axes */}
              <line x1="30" y1="170" x2="310" y2="170" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              <line x1="30" y1="20" x2="30" y2="170" stroke={dark ? "#475569" : "#cbd5e1"} strokeWidth="1" />
              {/* Day labels */}
              {[1, 7, 14, 21, 28].map(d => (
                <text key={d} x={30 + (d - 1) * 10} y={185} fill={dark ? "#64748b" : "#94a3b8"} fontSize="8" textAnchor="middle">{d}</text>
              ))}
              {/* Hormone curves */}
              {HORMONES.map((h) => {
                const points = Array.from({ length: 28 }).map((_, d) => {
                  const [p1, p2] = h.peak;
                  const [lo, hi] = h.range;
                  const center = (p1 + p2) / 2;
                  const val = lo + (hi - lo) * Math.exp(-Math.pow((d - center) / 4, 2));
                  return { x: 30 + d * 10, y: 170 - (val / 50) * 140 };
                });
                const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
                return (
                  <g key={h.name}>
                    <motion.path d={path} fill="none" stroke={h.color} strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
                    <text x={310} y={points[27].y - 3} fill={h.color} fontSize="8" fontWeight="bold">{h.name}</text>
                  </g>
                );
              })}
              {/* Day cursor */}
              <line x1={30 + (day - 1) * 10} y1="20" x2={30 + (day - 1) * 10} y2="170" stroke={dark ? "#fbbf24" : "#eab308"} strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx={30 + (day - 1) * 10} cy="170" r="4" fill="#fbbf24" />
            </svg>
            {/* Day slider */}
            <div className="mt-2">
              <input type="range" min={1} max={28} value={day} onChange={(e) => setDay(parseInt(e.target.value))} className="w-full accent-pink-500" />
              <p className="text-center text-xs font-bold mt-1" style={{ color: "#fbbf24" }}>Jour {day} {day === 14 ? "— OVULATION" : ""}</p>
            </div>
          </div>

          {/* Hormone cards */}
          <div className="grid grid-cols-2 gap-2">
            {HORMONES.map(h => (
              <div key={h.name} className={`p-3 rounded-xl border ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: h.color }} />
                  <span className="text-xs font-bold" style={{ color: h.color }}>{h.name}</span>
                </div>
                <p className={`text-[10px] leading-tight ${dark ? "text-slate-400" : "text-slate-500"}`}>{h.desc}</p>
              </div>
            ))}
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color="#ec4899" dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}