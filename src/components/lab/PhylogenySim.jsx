// PhylogenySim — Interactive phylogenetic tree with shared characteristics.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const TREE = {
  nodes: [
    { id: "root", x: 50, y: 100, label: "Ancêtre commun", trait: "Cellule eucaryote" },
    { id: "plant", x: 150, y: 40, label: "Plantes", trait: "Photosynthèse + paroi" },
    { id: "animal", x: 150, y: 160, label: "Animaux", trait: "Multicellulaire + mobile" },
    { id: "fungi", x: 250, y: 60, label: "Champignons", trait: "Paroi chitineuse" },
    { id: "fish", x: 250, y: 120, label: "Poissons", trait: "Écailles + branchies" },
    { id: "mammal", x: 250, y: 180, label: "Mammifères", trait: "Poils + allaitement" },
    { id: "human", x: 350, y: 180, label: "Humain", trait: "Bipède + cerveau" },
  ],
  edges: [["root", "plant"], ["root", "animal"], ["animal", "fungi"], ["animal", "fish"], ["animal", "mammal"], ["mammal", "human"]],
};

const QUIZ = [
  { question: "Un arbre phylogénétique montre:", options: ["La taille des espèces", "Les relations de parenté (évolution)", "La couleur", "L'âge"], correct: 1, explanation: "L'arbre phylogénétique montre les relations de parenté entre espèces basées sur l'évolution." },
  { question: "Deux espèces sont proches parentes si:", options: ["Elles se ressemblent", "Elles partagent un ancêtre récent", "Elles vivent au même endroit", "Elles sont grandes"], correct: 1, explanation: "Plus le nœud (ancêtre commun) est récent, plus les espèces sont proches parentes." },
  { question: "Les caractères dérivés sont:", options: ["Anciens", "Nouveaux (apparus à un embranchement)", "Partagés par tous", "Inexistants"], correct: 1, explanation: "Les caractères dérivés sont nouveaux, apparus à un embranchement de l'arbre." },
];

export default function PhylogenySim({ chapter, onBack }) {
  const [selected, setSelected] = useState("root");
  const [showQuiz, setShowQuiz] = useState(false);
  const node = TREE.nodes.find(n => n.id === selected);

  return (
    <LabShell title="Arbre Phylogénétique — Parenté des Espèces" description="Classification et évolution" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="L'arbre phylogénétique" description="Les nœuds = ancêtres communs. Plus le nœud est récent, plus les espèces sont proches." color="#10b981" dark={dark} /></div>
                <svg viewBox="0 0 400 220" className="w-full h-56">
                  {TREE.edges.map(([a, b], i) => {
                    const na = TREE.nodes.find(n => n.id === a);
                    const nb = TREE.nodes.find(n => n.id === b);
                    return <path key={i} d={`M ${na.x} ${na.y} L ${na.x} ${nb.y} L ${nb.x} ${nb.y}`} fill="none" stroke={dark ? "#475569" : "#94a3b8"} strokeWidth="2" />;
                  })}
                  {TREE.nodes.map(n => (
                    <g key={n.id} onClick={() => setSelected(n.id)} className="cursor-pointer">
                      <motion.circle cx={n.x} cy={n.y} r="14" fill={selected === n.id ? "#fbbf24" : dark ? "#334155" : "#64748b"} stroke="#fff" strokeWidth={selected === n.id ? 2 : 0}
                        animate={{ scale: selected === n.id ? [1, 1.15, 1] : 1 }} transition={{ repeat: Infinity, duration: 1 }} />
                      <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#fff" style={{ fontSize: 7, fontWeight: 700, pointerEvents: "none" }}>{n.label[0]}</text>
                      <text x={n.x} y={n.y + 28} textAnchor="middle" fill={dark ? "#94a3b8" : "#475569"} style={{ fontSize: 8 }}>{n.label}</text>
                    </g>
                  ))}
                </svg>
              </div>
              <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: "#fbbf24" + "40" }}>
                <h3 className="text-sm font-bold text-amber-500 mb-1">{node.label}</h3>
                <p className={`text-xs ${dark ? "text-slate-300" : "text-slate-600"}`}><span className="font-bold">Caractère:</span> {node.trait}</p>
              </div>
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