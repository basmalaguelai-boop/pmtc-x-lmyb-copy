// InteractiveCell — SVG animal cell with clickable organelles + quiz.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Network, X } from "lucide-react";
import LabShell from "./LabShell";
import { Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const ORGANELLES = [
  { id: "membrane", name: "Membrane plasmique", desc: "L'enveloppe de la cellule. Elle contrôle les échanges avec l'extérieur.", color: "#88ccaa" },
  { id: "nucleus", name: "Noyau", desc: "Le chef d'orchestre. Contient l'ADN et dirige toutes les activités.", color: "#9944ff" },
  { id: "mitochondria", name: "Mitochondrie", desc: "La centrale énergétique. Produit l'ATP par respiration cellulaire.", color: "#ff6644" },
  { id: "er", name: "Réticulum endoplasmique", desc: "Le réseau de transport. Fabrique et transporte les protéines et lipides.", color: "#44bbff" },
  { id: "golgi", name: "Appareil de Golgi", desc: "L'usine d'emballage. Modifie, trie et expédie les protéines.", color: "#ffdd22" },
  { id: "ribosome", name: "Ribosomes", desc: "Les petites usines à protéines. Assemblent les acides aminés.", color: "#ff88cc" },
  { id: "vacuole", name: "Vacuole", desc: "Le stockage. Garde l'eau, les nutriments et les déchets.", color: "#aa88ff" },
];

const QUIZ = [
  { question: "Le noyau contient:", options: ["L'ATP", "L'ADN (génétique)", "Les ribosomes", "L'eau"], correct: 1, explanation: "Le noyau contient l'ADN, le matériel génétique qui dirige toutes les activités cellulaires." },
  { question: "La mitochondrie produit:", options: ["Des protéines", "De l'ATP (énergie)", "De l'ADN", "Rien"], correct: 1, explanation: "La mitochondrie est la centrale énergétique: elle produit l'ATP par respiration cellulaire." },
  { question: "La membrane plasmique:", options: ["Est imperméable", "Contrôle les échanges avec l'extérieur", "Est inutile", "Est solide"], correct: 1, explanation: "La membrane plasmique est semi-perméable: elle laisse passer certaines substances et en bloque d'autres." },
];

export default function InteractiveCell({ chapter, onBack }) {
  const [selected, setSelected] = useState(null);
  const [schemaMode, setSchemaMode] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const sel = ORGANELLES.find(o => o.id === selected);

  return (
    <LabShell title="Cellule Interactive" description="Organites et fonctions cellulaires" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className="flex justify-between items-center">
                <div><InfoDot title="La cellule" description="La cellule est l'unité de base du vivant. Chaque organite a une fonction précise." color="#10b981" dark={dark} /></div>
                <Button label={schemaMode ? "🔬 Mode Cellule" : "📋 Mode Schéma"} active={schemaMode} color="#fbbf24" dark={dark} onClick={() => setSchemaMode(!schemaMode)} />
              </div>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                {!schemaMode ? (
                  <svg viewBox="0 0 400 300" className="w-full h-72">
                    <motion.ellipse cx="200" cy="150" rx="180" ry="130" fill={selected === "membrane" ? "#88ccaa" : dark ? "rgba(136,204,170,0.12)" : "rgba(136,204,170,0.2)"} stroke="#88ccaa" strokeWidth="3" onClick={() => setSelected("membrane")} className="cursor-pointer" animate={{ scale: selected === "membrane" ? [1, 1.02, 1] : 1 }} />
                    <motion.circle cx="140" cy="130" r="40" fill={selected === "nucleus" ? "#9944ff" : dark ? "rgba(153,68,255,0.18)" : "rgba(153,68,255,0.25)"} stroke="#9944ff" strokeWidth="2" onClick={() => setSelected("nucleus")} className="cursor-pointer" animate={{ scale: selected === "nucleus" ? [1, 1.05, 1] : 1 }} />
                    <circle cx="135" cy="125" r="12" fill="#7733cc" opacity="0.5" />
                    {[[280, 100], [260, 200]].map((pos, i) => (
                      <motion.ellipse key={i} cx={pos[0]} cy={pos[1]} rx="22" ry="12" fill={selected === "mitochondria" ? "#ff6644" : "rgba(255,102,68,0.25)"} stroke="#ff6644" strokeWidth="2" onClick={() => setSelected("mitochondria")} className="cursor-pointer" animate={{ scale: selected === "mitochondria" ? [1, 1.1, 1] : 1 }} />
                    ))}
                    <path d="M 170 100 Q 200 90 230 100 Q 200 110 170 100" fill="none" stroke="#44bbff" strokeWidth="2.5" onClick={() => setSelected("er")} className="cursor-pointer" opacity={selected === "er" ? 1 : 0.5} />
                    <path d="M 170 160 Q 200 150 230 160 Q 200 170 170 160" fill="none" stroke="#44bbff" strokeWidth="2.5" onClick={() => setSelected("er")} className="cursor-pointer" opacity={selected === "er" ? 1 : 0.5} />
                    <g onClick={() => setSelected("golgi")} className="cursor-pointer">
                      <path d="M 280 180 Q 310 175 330 180" fill="none" stroke="#ffdd22" strokeWidth="2.5" opacity={selected === "golgi" ? 1 : 0.5} />
                      <path d="M 282 190 Q 310 185 332 190" fill="none" stroke="#ffdd22" strokeWidth="2.5" opacity={selected === "golgi" ? 1 : 0.5} />
                      <path d="M 284 200 Q 310 195 334 200" fill="none" stroke="#ffdd22" strokeWidth="2.5" opacity={selected === "golgi" ? 1 : 0.5} />
                    </g>
                    {[[220, 140], [250, 160], [300, 220], [180, 180], [240, 110]].map((pos, i) => (
                      <circle key={i} cx={pos[0]} cy={pos[1]} r="3.5" fill="#ff88cc" opacity={selected === "ribosome" ? 1 : 0.5} onClick={() => setSelected("ribosome")} className="cursor-pointer" />
                    ))}
                    <motion.circle cx="310" cy="140" r="15" fill={selected === "vacuole" ? "#aa88ff" : "rgba(170,136,255,0.18)"} stroke="#aa88ff" strokeWidth="2" onClick={() => setSelected("vacuole")} className="cursor-pointer" animate={{ scale: selected === "vacuole" ? [1, 1.1, 1] : 1 }} />
                  </svg>
                ) : (
                  <svg viewBox="0 0 400 340" className="w-full h-80">
                    <text x="200" y="25" textAnchor="middle" className={dark ? "fill-white" : "fill-slate-900"} style={{ fontSize: 14, fontWeight: 700 }}>Schéma Bilan — Cellule Animale</text>
                    <ellipse cx="200" cy="180" rx="150" ry="110" fill="none" stroke={dark ? "#94a3b8" : "#475569"} strokeWidth="2" strokeDasharray="4 4" />
                    <text x="200" y="70" textAnchor="middle" fill="#88ccaa" style={{ fontSize: 10, fontWeight: 700 }}>Membrane plasmique</text>
                    <circle cx="140" cy="160" r="30" fill="rgba(153,68,255,0.12)" stroke="#9944ff" strokeWidth="2" />
                    <text x="70" y="165" textAnchor="end" fill="#9944ff" style={{ fontSize: 10, fontWeight: 700 }}>Noyau (ADN)</text>
                    <ellipse cx="260" cy="130" rx="18" ry="10" fill="rgba(255,102,68,0.12)" stroke="#ff6644" strokeWidth="2" />
                    <text x="335" y="133" fill="#ff6644" style={{ fontSize: 10, fontWeight: 700 }}>Mitochondrie (ATP)</text>
                    <path d="M 170 210 Q 200 205 230 210" fill="none" stroke="#44bbff" strokeWidth="2" />
                    <text x="200" y="240" textAnchor="middle" fill="#44bbff" style={{ fontSize: 10, fontWeight: 700 }}>Réticulum (transport)</text>
                    <path d="M 260 210 Q 280 205 300 210" fill="none" stroke="#ffdd22" strokeWidth="2" />
                    <text x="335" y="215" fill="#ffdd22" style={{ fontSize: 10, fontWeight: 700 }}>Golgi (tri)</text>
                  </svg>
                )}
              </div>
              <AnimatePresence>
                {sel && !schemaMode && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                    className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: sel.color + "40" }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-4 h-4 rounded-full" style={{ background: sel.color }} />
                      <h3 className="text-sm font-bold" style={{ color: sel.color }}>{sel.name}</h3>
                      <button onClick={() => setSelected(null)} className={`ml-auto ${dark ? "text-slate-400" : "text-slate-400"}`}><X className="w-4 h-4" /></button>
                    </div>
                    <p className={`text-xs ${dark ? "text-slate-300" : "text-slate-600"}`}>{sel.desc}</p>
                  </motion.div>
                )}
              </AnimatePresence>
              <Button label="📝 Quiz de validation" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}