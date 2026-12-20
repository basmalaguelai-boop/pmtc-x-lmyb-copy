// svt_biodiversity_count — Biodiversity counting and ecosystem explorer.
import { useState } from "react";
import { motion } from "framer-motion";
import { Leaf, Bird, Bug, Fish, Flower } from "lucide-react";
import LabShell from "./LabShell";
import { Slider, Display, Panel, InfoDot, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const SPECIES = [
  { id: "tree", name: "Chêne", icon: Leaf, color: "#10b981", count: 3 },
  { id: "bird", name: "Mésange", icon: Bird, color: "#3b82f6", count: 5 },
  { id: "insect", name: "Papillon", icon: Bug, color: "#f59e0b", count: 8 },
  { id: "fish", name: "Truite", icon: Fish, color: "#06b6d4", count: 2 },
  { id: "flower", name: "Orchidée", icon: Flower, color: "#ec4899", count: 4 },
];

const QUIZ = [
  { question: "Qu'est-ce que la biodiversité?", options: ["Le nombre d'animaux", "La diversité des écosystèmes, espèces et gènes", "La couleur des plantes", "La taille de la forêt"], correct: 1, explanation: "La biodiversité a 3 niveaux: écosystémique (milieux), spécifique (espèces) et génétique (gènes)." },
  { question: "Pourquoi la biodiversité est-elle importante?", options: ["Elle est jolie", "Elle stabilise les écosystèmes et fournit des ressources", "Elle n'a pas d'importance", "Seulement pour les zoos"], correct: 1, explanation: "La biodiversité assure la résilience des écosystèmes et fournit nourriture, médicaments, etc." },
  { question: "Que mesure l'indice de Shannon?", options: ["La température", "La diversité des espèces", "La taille des animaux", "L'âge de la forêt"], correct: 1, explanation: "L'indice de Shannon mesure à la fois la richesse (nombre d'espèces) et l'équitabilité (répartition)." },
];

export default function BiodiversityCountSim({ chapter, onBack }) {
  const [area, setArea] = useState(50);
  const [showQuiz, setShowQuiz] = useState(false);
  const [found, setFound] = useState({});

  const totalSpecies = SPECIES.length;
  const foundCount = Object.values(found).filter(Boolean).length;
  const richness = foundCount;
  const shannon = foundCount > 0 ? (foundCount * Math.log(foundCount)).toFixed(2) : "0.00";

  return (
    <LabShell title="La biodiversité et ses échelles" description="Compter et analyser la biodiversité" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Ecosystem visualization */}
              <div className={`relative rounded-2xl border-2 p-4 overflow-hidden ${dark ? "bg-gradient-to-br from-emerald-900/30 to-slate-800/50 border-slate-700" : "bg-gradient-to-br from-emerald-50 to-slate-50 border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="L'écosystème" description="Un écosystème contient de nombreuses espèces. Plus il y en a, plus la biodiversité est élevée." color="#10b981" dark={dark} />
                </div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Sky */}
                  <rect x="0" y="0" width="320" height="100" fill={dark ? "#1e293b" : "#dbeafe"} opacity="0.3" />
                  {/* Ground */}
                  <rect x="0" y="140" width="320" height="60" fill={dark ? "#1e2d1f" : "#d1fae5"} opacity="0.3" />
                  {/* Trees */}
                  {[40, 100, 260].map((x, i) => (
                    <g key={i}>
                      <rect x={x - 3} y="120" width="6" height="30" fill="#92400e" />
                      <motion.circle cx={x} cy="110" r="20" fill="#10b981"
                        animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 3, delay: i * 0.5 }} />
                    </g>
                  ))}
                  {/* Species to find */}
                  {SPECIES.map((s, i) => {
                    const positions = [{ x: 50, y: 50 }, { x: 150, y: 40 }, { x: 250, y: 60 }, { x: 80, y: 160 }, { x: 200, y: 170 }];
                    const pos = positions[i];
                    return (
                      <motion.g key={s.id}
                        onClick={() => setFound(f => ({ ...f, [s.id]: true }))}
                        style={{ cursor: "pointer" }}
                        whileHover={{ scale: 1.2 }}
                        animate={found[s.id] ? { opacity: 0.3, scale: 0.8 } : { opacity: 1 }}>
                        <circle cx={pos.x} cy={pos.y} r="14" fill={s.color} opacity="0.3" />
                        <text x={pos.x} y={pos.y + 4} textAnchor="middle" fontSize="14">{s.icon ? "" : ""}</text>
                      </motion.g>
                    );
                  })}
                </svg>
                <p className="text-center text-xs mt-1 text-emerald-500 font-bold">👆 Clique sur chaque espèce pour l'identifier!</p>
              </div>

              {/* Species checklist */}
              <Panel title="Espèces identifiées" dark={dark} color="#10b981">
                <div className="grid grid-cols-5 gap-2">
                  {SPECIES.map(s => (
                    <div key={s.id} onClick={() => setFound(f => ({ ...f, [s.id]: true }))}
                      className={`flex flex-col items-center p-2 rounded-xl border-2 cursor-pointer transition ${found[s.id] ? "border-emerald-500 bg-emerald-500/10" : dark ? "border-slate-700 bg-slate-800/40" : "border-slate-200 bg-white"}`}>
                      <s.icon className="w-5 h-5" style={{ color: found[s.id] ? s.color : "#94a3b8" }} />
                      <span className={`text-[8px] font-bold mt-1 ${found[s.id] ? "text-emerald-500" : dark ? "text-slate-400" : "text-slate-500"}`}>{s.name}</span>
                      {found[s.id] && <span className="text-[8px] text-emerald-500">✓</span>}
                    </div>
                  ))}
                </div>
              </Panel>

              {/* Data */}
              <div className="grid grid-cols-2 gap-3">
                <Display label="Richesse (espèces)" value={richness} color="#10b981" dark={dark} info="La richesse spécifique = nombre d'espèces différentes dans l'écosystème." />
                <Display label="Indice de Shannon" value={shannon} color="#06b6d4" dark={dark} info="L'indice de Shannon mesure la diversité en tenant compte de l'abondance de chaque espèce." />
              </div>

              <Button label="📝 Faire le quiz de validation" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}