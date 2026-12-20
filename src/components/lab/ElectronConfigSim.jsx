// chim_electron_config — Interactive periodic table with electron configurations.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { InfoDot, Display, Button } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "La configuration électronique suit:", options: ["L'ordre alphabétique", "Les couches K, L, M puis s, p, d, f", "L'ordre aléatoire", "La taille"], correct: 1, explanation: "Les électrons se répartissent en couches (K, L, M) et sous-couches (s, p, d, f) selon l'énergie." },
  { question: "La règle du duet/octet dit:", options: ["2 électrons max en K, 8 en L", "10 partout", "1 partout", "100"], correct: 0, explanation: "K: 2 max (duet). L et M: 8 max (octet). Les atomes cherchent à saturer leur couche externe." },
  { question: "Les électrons de valence sont:", options: ["Dans le noyau", "Sur la couche externe", "Partout", "Inexistants"], correct: 1, explanation: "Les électrons de valence (couche externe) déterminent la réactivité chimique de l'élément." },
];

const ELEMENTS = [
  { sym: "H", z: 1, name: "Hydrogène", config: "1s¹", color: "#ef4444", category: "Non-métal", desc: "L'élément le plus abondant de l'univers. 1 électron." },
  { sym: "He", z: 2, name: "Hélium", config: "1s²", color: "#f59e0b", category: "Gaz noble", desc: "Gaz noble. Couche externe saturée (duet). Très stable." },
  { sym: "Li", z: 3, name: "Lithium", config: "1s² 2s¹", color: "#10b981", category: "Métal alcalin", desc: "Métal alcalin. 1 électron de valence. Très réactif." },
  { sym: "Be", z: 4, name: "Béryllium", config: "1s² 2s²", color: "#10b981", category: "Métal alcalino-terreux", desc: "Métal alcalino-terreux. 2 électrons de valence." },
  { sym: "B", z: 5, name: "Bore", config: "1s² 2s² 2p¹", color: "#06b6d4", category: "Métalloïde", desc: "Métalloïde. 3 électrons de valence." },
  { sym: "C", z: 6, name: "Carbone", config: "1s² 2s² 2p²", color: "#64748b", category: "Non-métal", desc: "Base de la vie! 4 électrons de valence. Forme 4 liaisons." },
  { sym: "N", z: 7, name: "Azote", config: "1s² 2s² 2p³", color: "#ef4444", category: "Non-métal", desc: "78% de l'air. 5 électrons de valence." },
  { sym: "O", z: 8, name: "Oxygène", config: "1s² 2s² 2p⁴", color: "#ef4444", category: "Non-métal", desc: "Essentiel à la respiration. 6 électrons de valence." },
  { sym: "F", z: 9, name: "Fluor", config: "1s² 2s² 2p⁵", color: "#f59e0b", category: "Halogène", desc: "Le plus électronégatif. 7 électrons de valence." },
  { sym: "Ne", z: 10, name: "Néon", config: "1s² 2s² 2p⁶", color: "#f59e0b", category: "Gaz noble", desc: "Gaz noble. Couche externe saturée (octet). Inerte." },
  { sym: "Na", z: 11, name: "Sodium", config: "[Ne] 3s¹", color: "#10b981", category: "Métal alcalin", desc: "Métal alcalin. 1 électron de valence. Réagit violemment avec l'eau." },
  { sym: "Mg", z: 12, name: "Magnésium", config: "[Ne] 3s²", color: "#10b981", category: "Métal alcalino-terreux", desc: "Métal alcalino-terreux. 2 électrons de valence." },
];

export default function ElectronConfigSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [selected, setSelected] = useState(null);

  return (
    <LabShell title="Configuration électronique et tableau périodique" description="Couches électroniques et classification" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Periodic table grid */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le tableau périodique" description="Les éléments sont classés par numéro atomique (Z). La configuration électronique détermine les propriétés chimiques." color="#8b5cf6" dark={dark} />
            </div>
            <div className="grid grid-cols-5 gap-2">
              {ELEMENTS.map(el => (
                <motion.button key={el.sym}
                  whileHover={{ scale: 1.08, y: -2 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setSelected(el)}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center border-2 transition ${selected?.sym === el.sym ? "scale-105" : ""}`}
                  style={{ background: el.color + "20", borderColor: selected?.sym === el.sym ? el.color : el.color + "40" }}
                >
                  <span className="text-lg font-bold" style={{ color: el.color }}>{el.sym}</span>
                  <span className={`text-[8px] ${dark ? "text-slate-400" : "text-slate-500"}`}>{el.z}</span>
                </motion.button>
              ))}
            </div>
            <p className={`text-center text-[10px] mt-2 ${dark ? "text-slate-400" : "text-slate-500"}`}>Clique sur un élément pour voir sa configuration</p>
          </div>

          {/* Selected element details */}
          {selected && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}
              style={{ borderColor: selected.color + "40" }}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold" style={{ background: selected.color + "30", color: selected.color }}>
                  {selected.sym}
                </div>
                <div>
                  <h3 className="text-sm font-bold" style={{ color: selected.color }}>{selected.name}</h3>
                  <p className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>Z = {selected.z} · {selected.category}</p>
                </div>
              </div>

              {/* Electron shells */}
              <div className="flex items-center justify-center gap-2 my-4">
                {selected.config.split(" ").map((shell, i) => {
                  const layer = parseInt(shell.match(/\d+/)?.[0] || 1);
                  return (
                    <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 }}
                      className="relative rounded-full border-2 flex items-center justify-center"
                      style={{ width: 40 + i * 20, height: 40 + i * 20, borderColor: selected.color + "60", position: i === 0 ? "relative" : "absolute" }}>
                      <span className="text-[8px] font-bold" style={{ color: selected.color }}>{shell}</span>
                    </motion.div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4">
                <Display label="Configuration" value={selected.config} color={selected.color} dark={dark} />
                <Display label="Électrons de valence" value={selected.config.match(/[spdf](\d+)/g)?.pop()?.match(/\d+/)?.[0] || 0} color={selected.color} dark={dark}
                  info="Les électrons de valence (couche externe) déterminent la réactivité chimique." />
              </div>

              <p className={`text-xs mt-3 leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{selected.desc}</p>
            </motion.div>
          )}

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color={selected.color} dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}