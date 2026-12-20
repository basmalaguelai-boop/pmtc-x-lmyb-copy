// AtomModelSim — Bohr model. Select element, see protons/neutrons/electrons in shells.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const ELEMENTS = {
  H:  { name: "Hydrogène",  protons: 1,  neutrons: 0,  shells: [1] },
  He: { name: "Hélium",     protons: 2,  neutrons: 2,  shells: [2] },
  Li: { name: "Lithium",    protons: 3,  neutrons: 4,  shells: [2, 1] },
  C:  { name: "Carbone",    protons: 6,  neutrons: 6,  shells: [2, 4] },
  N:  { name: "Azote",      protons: 7,  neutrons: 7,  shells: [2, 5] },
  O:  { name: "Oxygène",    protons: 8,  neutrons: 8,  shells: [2, 6] },
  Na: { name: "Sodium",     protons: 11, neutrons: 12, shells: [2, 8, 1] },
  Cl: { name: "Chlore",     protons: 17, neutrons: 18, shells: [2, 8, 7] },
};

const QUIZ = [
  { question: "Le noyau contient:", options: ["Les électrons", "Les protons et neutrons", "Rien", "Les ions"], correct: 1, explanation: "Le noyau contient les protons (+) et les neutrons. Les électrons (-) gravitent autour." },
  { question: "Les électrons se répartissent:", options: ["Aléatoirement", "En couches (K, L, M)", "Tous sur la même couche", "Dans le noyau"], correct: 1, explanation: "Les électrons se répartissent en couches: K (2 max), L (8 max), M (8 max)." },
  { question: "La couche externe détermine:", options: ["La couleur", "La réactivité chimique", "La masse", "Rien"], correct: 1, explanation: "La couche externe (dernière couche) détermine la réactivité. Si elle est pleine: stable (gaz rares)." },
];

export default function AtomModelSim({ chapter, onBack }) {
  const [element, setElement] = useState("O");
  const [showQuiz, setShowQuiz] = useState(false);
  const el = ELEMENTS[element];
  const shellRadii = [40, 70, 100];

  return (
    <LabShell title="Modèle de l'Atome — Bohr" description="Protons, neutrons et électrons" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le modèle de Bohr" description="Le noyau (protons + neutrons) est au centre. Les électrons orbitent en couches K, L, M." color="#fbbf24" dark={dark} /></div>
                <svg viewBox="0 0 250 250" className="w-full max-w-sm mx-auto">
                  {el.shells.map((count, si) => (
                    <motion.circle key={si} cx="125" cy="125" r={shellRadii[si]} fill="none" stroke={dark ? "#334155" : "#cbd5e1"} strokeWidth="1" strokeDasharray="3 3"
                      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: si * 0.1 }} />
                  ))}
                  {el.shells.map((count, si) =>
                    Array.from({ length: count }).map((_, ei) => {
                      const angle = (ei / count) * 2 * Math.PI;
                      return (
                        <motion.circle key={`e-${si}-${ei}`} cx={125 + shellRadii[si] * Math.cos(angle)} cy={125 + shellRadii[si] * Math.sin(angle)} r="5" fill="#3b82f6"
                          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: si * 0.1 + ei * 0.05 }} />
                      );
                    })
                  )}
                  <motion.circle cx="125" cy="125" r="20" fill="#fbbf24" animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
                  {Array.from({ length: Math.min(el.protons, 6) }).map((_, i) => {
                    const a = (i / el.protons) * 2 * Math.PI;
                    return <circle key={`p-${i}`} cx={125 + 8 * Math.cos(a)} cy={125 + 8 * Math.sin(a)} r="4" fill="#ef4444" />;
                  })}
                  {Array.from({ length: Math.min(el.neutrons, 6) }).map((_, i) => {
                    const a = (i / el.neutrons) * 2 * Math.PI + 0.5;
                    return <circle key={`n-${i}`} cx={125 + 5 * Math.cos(a)} cy={125 + 5 * Math.sin(a)} r="3" fill="#64748b" />;
                  })}
                </svg>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(ELEMENTS).map(([sym, info]) => (
                  <Button key={sym} label={sym} active={element === sym} color="#fbbf24" dark={dark} onClick={() => setElement(sym)} />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Display label="Protons" value={el.protons} color="#ef4444" dark={dark} info="Les protons (+) déterminent l'élément. Z = nombre de protons." />
                <Display label="Neutrons" value={el.neutrons} color="#64748b" dark={dark} info="Les neutrons sont neutres. A = protons + neutrons (masse)." />
                <Display label="Électrons" value={el.shells.reduce((a, b) => a + b, 0)} color="#3b82f6" dark={dark} info="Les électrons (-) = protons dans un atome neutre." />
              </div>
              <div className={`p-3 rounded-xl text-center ${dark ? "bg-slate-800/50" : "bg-slate-50"}`}>
                <p className="text-sm font-bold text-amber-500">{el.name}</p>
                <p className={`text-[10px] ${dark ? "text-slate-400" : "text-slate-500"}`}>Couches: {el.shells.join(" / ")}</p>
              </div>
              <Button label="📝 Quiz de validation" color="#fbbf24" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}