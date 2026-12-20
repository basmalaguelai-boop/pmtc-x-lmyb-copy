// MoleculeBuilder — Drag-and-drop atom builder + quiz.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Check } from "lucide-react";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const ATOMS = {
  H: { name: "Hydrogène", color: "#f0f0f0", textColor: "#333", valence: 1 },
  O: { name: "Oxygène", color: "#ef4444", textColor: "#fff", valence: 2 },
  C: { name: "Carbone", color: "#1e293b", textColor: "#fff", valence: 4 },
  N: { name: "Azote", color: "#3b82f6", textColor: "#fff", valence: 3 },
};

const TARGETS = [
  { name: "Eau", formula: "H₂O", atoms: [{ el: "O", pos: [150, 150] }, { el: "H", pos: [110, 120] }, { el: "H", pos: [190, 120] }] },
  { name: "Dioxyde de carbone", formula: "CO₂", atoms: [{ el: "C", pos: [150, 150] }, { el: "O", pos: [100, 150] }, { el: "O", pos: [200, 150] }] },
  { name: "Méthane", formula: "CH₄", atoms: [{ el: "C", pos: [150, 150] }, { el: "H", pos: [120, 120] }, { el: "H", pos: [180, 120] }, { el: "H", pos: [120, 180] }, { el: "H", pos: [180, 180] }] },
];

const QUIZ = [
  { question: "Une molécule est:", options: ["Un atome unique", "Un assemblage d'atomes liés", "Un gaz", "Rien"], correct: 1, explanation: "Une molécule = assemblage d'atomes liés par des liaisons covalentes (ex: H₂O)." },
  { question: "La valence d'un atome est:", options: ["Sa masse", "Le nombre de liaisons qu'il peut former", "Sa couleur", "Sa taille"], correct: 1, explanation: "La valence = nombre de liaisons qu'un atome peut former. H: 1, O: 2, N: 3, C: 4." },
  { question: "La formule de l'eau est:", options: ["H₂O (2H + 1O)", "HO₂", "H₃O", "OH"], correct: 0, explanation: "L'eau = H₂O: 2 atomes d'hydrogène liés à 1 atome d'oxygène." },
];

export default function MoleculeBuilder({ chapter, onBack }) {
  const [atoms, setAtoms] = useState([]);
  const [bonds, setBonds] = useState([]);
  const [selectedAtom, setSelectedAtom] = useState(null);
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  function addAtom(el, x, y) { const id = Date.now() + Math.random(); setAtoms([...atoms, { id, el, x, y }]); }
  function handleCanvasClick(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (selectedAtom) {
      const clicked = atoms.find(a => Math.hypot(a.x - x, a.y - y) < 25);
      if (clicked && clicked.id !== selectedAtom) setBonds([...bonds, { a: selectedAtom, b: clicked.id }]);
      setSelectedAtom(null);
    }
  }
  function checkMolecule() {
    if (!selectedTarget) return;
    const targetAtomCount = {};
    selectedTarget.atoms.forEach(a => { targetAtomCount[a.el] = (targetAtomCount[a.el] || 0) + 1; });
    const myAtomCount = {};
    atoms.forEach(a => { myAtomCount[a.el] = (myAtomCount[a.el] || 0) + 1; });
    const match = Object.keys(targetAtomCount).every(el => myAtomCount[el] === targetAtomCount[el]) && Object.keys(myAtomCount).every(el => targetAtomCount[el] === myAtomCount[el]);
    if (match && bonds.length >= selectedTarget.atoms.length - 1) { setShowSuccess(true); setTimeout(() => setShowSuccess(false), 3000); }
  }
  function reset() { setAtoms([]); setBonds([]); setSelectedAtom(null); setShowSuccess(false); }

  const atomCounts = {};
  atoms.forEach(a => { atomCounts[a.el] = (atomCounts[a.el] || 0) + 1; });
  const formula = Object.entries(atomCounts).map(([el, n]) => `${el}${n > 1 ? n : ""}`).join("");

  return (
    <LabShell title="Constructeur de Molécules" description="Assembler des atomes et des liaisons" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les molécules" description="Place des atomes et clique sur 2 atomes pour les lier. Construis la molécule cible!" color="#10b981" dark={dark} /></div>
                <div className="flex gap-4">
                  <div className="flex flex-col gap-2">
                    {Object.entries(ATOMS).map(([k, v]) => (
                      <button key={k} onClick={() => addAtom(k, 150 + Math.random() * 100, 150 + Math.random() * 100)} className={`flex flex-col items-center gap-1 px-2 py-2 rounded-lg border-2 transition ${dark ? "border-slate-600 bg-slate-700/30" : "border-slate-200 bg-slate-50"}`}>
                        <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: v.color, color: v.textColor }}>{k}</span>
                        <span className={`text-[8px] font-bold ${dark ? "text-slate-200" : "text-slate-700"}`}>{v.name}</span>
                      </button>
                    ))}
                    <Button label="↺" color="#64748b" dark={dark} onClick={reset} />
                  </div>
                  <div className="flex-1 relative overflow-hidden" onClick={handleCanvasClick} style={{ minHeight: 250 }}>
                    <svg className="absolute inset-0 w-full h-full">
                      {bonds.map((bond, i) => {
                        const a = atoms.find(at => at.id === bond.a);
                        const b = atoms.find(at => at.id === bond.b);
                        if (!a || !b) return null;
                        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={dark ? "#94a3b8" : "#475569"} strokeWidth="4" strokeLinecap="round" />;
                      })}
                      {atoms.map(a => {
                        const info = ATOMS[a.el];
                        const isSel = selectedAtom === a.id;
                        return (
                          <g key={a.id} onClick={(e) => { e.stopPropagation(); setSelectedAtom(selectedAtom ? null : a.id); }} className="cursor-pointer">
                            <motion.circle cx={a.x} cy={a.y} r="18" fill={info.color} stroke={isSel ? "#fbbf24" : "none"} strokeWidth="3"
                              animate={{ scale: isSel ? [1, 1.15, 1] : 1 }} />
                            <text x={a.x} y={a.y + 5} textAnchor="middle" fill={info.textColor} style={{ fontSize: 14, fontWeight: 700, pointerEvents: "none" }}>{a.el}</text>
                          </g>
                        );
                      })}
                    </svg>
                    {atoms.length > 0 && (
                      <div className={`absolute top-2 right-2 px-3 py-1.5 rounded-lg text-sm font-bold ${dark ? "bg-slate-800 text-white" : "bg-white text-slate-800"} shadow-lg`}>Formule: {formula || "—"}</div>
                    )}
                    <AnimatePresence>
                      {showSuccess && (
                        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                          className="absolute inset-0 flex items-center justify-center bg-emerald-500/20">
                          <div className={`px-6 py-4 rounded-2xl ${dark ? "bg-slate-800" : "bg-white"} shadow-2xl flex items-center gap-3`}>
                            <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center"><Check className="w-7 h-7 text-white" /></div>
                            <div><p className="font-bold text-lg">Bravo! 🎉</p><p className="text-xs">Tu as construit {selectedTarget?.name} ({selectedTarget?.formula})!</p></div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {TARGETS.map(t => (
                  <Button key={t.formula} label={`🎯 ${t.name} (${t.formula})`} active={selectedTarget?.formula === t.formula} color="#fbbf24" dark={dark} onClick={() => { setSelectedTarget(t); reset(); }} />
                ))}
              </div>
              {selectedTarget && (
                <div className="flex items-center justify-between">
                  <span className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>Cible: {selectedTarget.name} — {atoms.length}/{selectedTarget.atoms.length} atomes</span>
                  <Button label="✓ Vérifier" color="#10b981" dark={dark} onClick={checkMolecule} />
                </div>
              )}
              <Button label="📝 Quiz de validation" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}