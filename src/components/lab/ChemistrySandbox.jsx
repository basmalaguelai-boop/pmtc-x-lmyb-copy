// ChemistrySandbox — live reaction sandbox with pH, gas, precipitate.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const REACTANTS = [
  { id: "water", name: "Eau", formula: "H₂O", color: "#06b6d4", effect: "water", ph: 7 },
  { id: "oil", name: "Huile", formula: "lipide", color: "#fbbf24", effect: "oil", ph: null },
  { id: "acid", name: "Acide", formula: "HCl", color: "#ef4444", effect: "acid", ph: 1 },
  { id: "base", name: "Base", formula: "NaOH", color: "#8b5cf6", effect: "base", ph: 13 },
  { id: "carbonate", name: "Carbonate", formula: "CaCO₃", color: "#94a3b8", effect: "carbonate", ph: null },
  { id: "copper", name: "Cuivre", formula: "CuSO₄", color: "#3b82f6", effect: "copper", ph: null },
];

const QUIZ = [
  { question: "Un acide a un pH:", options: ["< 7", "> 7", "= 7", "= 14"], correct: 0, explanation: "Un acide a un pH < 7. Plus le pH est bas, plus l'acide est fort." },
  { question: "Acide + Base →", options: ["Un gaz", "Un sel + eau (neutralisation)", "Rien", "Une explosion"], correct: 1, explanation: "Neutralisation: Acide + Base → Sel + Eau. Ex: HCl + NaOH → NaCl + H₂O." },
  { question: "Acide + Carbonate →", options: ["Rien", "Dégagement de CO₂ (effervescence)", "Une base", "Du sel uniquement"], correct: 1, explanation: "Acide + Carbonate → Sel + Eau + CO₂. Le CO₂ se dégaze (effervescence)." },
];

function calculatePH(contents) {
  const acids = contents.filter(c => c.effect === "acid").length;
  const bases = contents.filter(c => c.effect === "base").length;
  const water = contents.filter(c => c.effect === "water").length;
  let ph = 7 + (bases - acids) * 2;
  if (water > 0) ph = ph + (7 - ph) * Math.min(water * 0.15, 0.5);
  return Math.max(0, Math.min(14, ph));
}

function phToColor(ph) {
  if (ph < 3) return "rgba(220,38,38,0.55)";
  if (ph < 5) return "rgba(249,115,22,0.55)";
  if (ph < 6.5) return "rgba(250,204,21,0.55)";
  if (ph < 7.5) return "rgba(34,197,94,0.5)";
  if (ph < 9) return "rgba(59,130,246,0.55)";
  if (ph < 11) return "rgba(99,102,241,0.55)";
  return "rgba(139,92,246,0.6)";
}

export default function ChemistrySandbox({ chapter, onBack }) {
  const [contents, setContents] = useState([]);
  const [bubbles, setBubbles] = useState([]);
  const [precipitate, setPrecipitate] = useState(null);
  const [reaction, setReaction] = useState("");
  const [showQuiz, setShowQuiz] = useState(false);

  const hasOil = contents.some(c => c.effect === "oil");
  const hasNonOil = contents.some(c => c.effect !== "oil");
  const ph = calculatePH(contents);
  const liquidColor = hasNonOil ? phToColor(ph) : "rgba(252,211,77,0.6)";
  const fillLevel = Math.min(contents.length * 12, 80);
  const oilHeight = Math.min(contents.filter(c => c.effect === "oil").length * 8, 25);

  function addReactant(r) {
    const next = [...contents, r];
    setContents(next);
    const a = next.some(c => c.effect === "acid");
    const b = next.some(c => c.effect === "base");
    const carb = next.some(c => c.effect === "carbonate");
    const cu = next.some(c => c.effect === "copper");
    if (a && carb) { setReaction("🫧 Effervescence! Dégagement de CO₂"); spawnBubbles(12); }
    else if (cu && b) { setReaction("⬇️ Précipité bleu: Cu(OH)₂"); setPrecipitate("rgba(37,99,235,0.85)"); }
    else if (a && b) { setReaction("⚗️ Neutralisation: Acide + Base → Sel + Eau"); }
    else if (hasOil && contents.some(c => c.effect === "water")) { setReaction("🛢️ Immiscibilité: l'huile flotte sur l'eau"); }
    else setReaction("");
  }

  function spawnBubbles(count) {
    const nb = Array.from({ length: count }, (_, i) => ({ id: Date.now() + i, left: 15 + Math.random() * 70, delay: Math.random() * 1.5, size: 6 + Math.random() * 8 }));
    setBubbles(p => [...p, ...nb]);
    setTimeout(() => setBubbles(p => p.filter(b => !nb.find(n => n.id === b.id))), 3500);
  }

  function reset() { setContents([]); setBubbles([]); setPrecipitate(null); setReaction(""); }

  return (
    <LabShell title="Bac à Sable — Réactions en Direct" description="Mélange et observe les réactions" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Les réactions chimiques" description="Mélange des réactifs pour observer: changement de couleur (pH), dégagement gazeux (CO₂), précipité." color={ph < 7 ? "#ef4444" : ph > 7 ? "#8b5cf6" : "#10b981"} dark={dark} /></div>
                <div className="flex justify-center">
                  <div className="relative" style={{ width: 180, height: 240 }}>
                    <div className={`absolute inset-0 rounded-b-3xl rounded-t-lg border-2 ${dark ? "border-slate-500" : "border-slate-400"} overflow-hidden`} style={{ background: dark ? "rgba(30,41,59,0.3)" : "rgba(255,255,255,0.3)" }}>
                      {contents.length > 0 && (
                        <div className="absolute bottom-0 left-0 right-0 transition-all duration-500" style={{ height: `${fillLevel}%`, background: liquidColor }}>
                          {hasOil && <div className="absolute top-0 left-0 right-0 transition-all duration-500" style={{ height: `${oilHeight}%`, background: "rgba(252,211,77,0.7)" }} />}
                          {bubbles.map(b => (
                            <motion.div key={b.id} className="absolute bottom-0 rounded-full bg-white/60" style={{ left: `${b.left}%`, width: b.size, height: b.size }}
                              initial={{ y: 0, opacity: 0.8 }} animate={{ y: -180, opacity: 0 }} transition={{ duration: 2.5, delay: b.delay, ease: "easeOut" }} />
                          ))}
                        </div>
                      )}
                      {precipitate && <div className="absolute bottom-0 left-0 right-0 transition-all duration-700" style={{ height: "15%", background: precipitate }} />}
                    </div>
                  </div>
                </div>
                <AnimatePresence>
                  {reaction && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                      className={`absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl text-sm font-bold z-10 ${dark ? "bg-slate-700 text-white" : "bg-white text-slate-800"} shadow-lg`}>
                      {reaction}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="flex flex-wrap gap-2">
                {REACTANTS.map(r => (
                  <Button key={r.id} label={`${r.name} (${r.formula})`} color={r.color} dark={dark} onClick={() => addReactant(r)} />
                ))}
              </div>
              <div className="flex gap-2">
                <Button label="↺ Vider le bécher" color="#64748b" dark={dark} onClick={reset} />
                <Button label="📝 Quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
              </div>
              {contents.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  <Display label="pH" value={ph.toFixed(1)} color={ph < 7 ? "#ef4444" : ph > 7 ? "#8b5cf6" : "#10b981"} dark={dark} info="pH < 7: acide. pH = 7: neutre. pH > 7: basique." />
                  <Display label="Type" value={ph < 7 ? "Acide" : ph > 7 ? "Basique" : "Neutre"} color={ph < 7 ? "#ef4444" : ph > 7 ? "#8b5cf6" : "#10b981"} dark={dark} />
                </div>
              )}
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}