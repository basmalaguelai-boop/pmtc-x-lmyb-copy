// RollercoasterSim — Energy conversion Ec ↔ Ep. Slider for height.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";

const G = 9.81;

// Étapes guidées — liées à la manipulation réelle du simulateur.
// Chaque étape demande une action concrète (curseur, lancer) puis pose une question d'observation.
const ROLLERCOASTER_STEPS = [
  {
    title: "Régler la hauteur",
    instruction: "Déplace le curseur « Hauteur initiale » pour monter le wagon à 80 m. Observe comment l'énergie potentielle Ep change sur l'afficheur.",
    question: "Quand tu augmentes la hauteur initiale, que devient l'énergie potentielle Ep ?",
    answer: "Ep augmente, car Ep = m×g×h et la hauteur h est plus grande.",
    hint: "Regarde l'afficheur bleu « Ep » : sa valeur change quand tu bouges le curseur.",
  },
  {
    title: "Lancer le wagon",
    instruction: "Clique sur le bouton « Lancer! » et observe le wagon descendre la piste. Regarde l'évolution des trois énergies.",
    question: "Pendant la descente, que fais l'énergie cinétique Ec ?",
    answer: "Ec augmente : la vitesse du wagon augmente en descendant, donc Ec = ½×m×v² augmente.",
    hint: "Regarde l'afficheur rouge « Ec » pendant que le wagon descend.",
  },
  {
    title: "Observer la conversion",
    instruction: "Relance le wagon et observe en même temps Ep (bleu) et Ec (rouge). Que remarques-tu pour l'énergie mécanique totale Em (vert) ?",
    question: "Pendant la descente, que devient l'énergie mécanique totale Em ?",
    answer: "Em reste constante : l'énergie potentielle se convertit en énergie cinétique, mais le total Em = Ec + Ep ne change pas (sans frottements).",
    hint: "L'afficheur vert « Em » ne change pas pendant la descente — c'est la conservation de l'énergie mécanique.",
  },
  {
    title: "Tester une faible hauteur",
    instruction: "Remets le curseur sur une faible hauteur (ex. 30 m) avec « Reset », puis relance le wagon. Compare la vitesse en bas avec celle obtenue à 80 m.",
    question: "Avec une faible hauteur initiale, que remarques-tu pour la vitesse du wagon en bas de la piste ?",
    answer: "La vitesse en bas est plus faible, car l'énergie potentielle initiale est plus petite, donc moins d'énergie se convertit en énergie cinétique.",
    hint: "Moins de hauteur = moins d'Ep au départ = moins d'Ec en bas = vitesse plus faible.",
  },
];

export default function RollercoasterSim({ chapter, onBack }) {
  const [height, setHeight] = useState(80);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { setRunning(false); return 0; }
        return p + 1.5;
      });
    }, 30);
    return () => clearInterval(id);
  }, [running]);

  const trackY = (x) => 200 - height * Math.sin((x / 400) * Math.PI);
  const cartX = 20 + (progress / 100) * 360;
  const cartY = trackY(cartX);
  const currentH = 200 - cartY;
  const v = Math.sqrt(2 * G * (height - currentH) / 10);
  const Ec = 0.5 * v * v;
  const Ep = G * currentH / 10;
  const Etotal = Ec + Ep;

  return (
    <LabShell title="Montagne Russe — Énergie Cinétique & Potentielle" description="Conversion d'énergie mécanique" onBack={onBack} subject="physique" steps={ROLLERCOASTER_STEPS}>
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2"><InfoDot title="L'énergie mécanique" description="Em = Ec + Ep. Sans frottements, Em est constante. En haut: Ep max. En bas: Ec max." color="#ef4444" dark={dark} /></div>
            <svg viewBox="0 0 400 250" className="w-full h-56">
              <path d={`M 20 ${trackY(20)} ${Array.from({ length: 40 }, (_, i) => { const x = 20 + i * 9.5; return `L ${x} ${trackY(x)}`; }).join(" ")} L 380 ${trackY(380)}`} fill="none" stroke="#64748b" strokeWidth="3" />
              <line x1="0" y1="200" x2="400" y2="200" stroke={dark ? "#334155" : "#cbd5e1"} strokeWidth="1" />
              <motion.rect x={cartX - 8} y={cartY - 15} width="16" height="12" rx="2" fill="#ef4444"
                animate={{ x: cartX - 8, y: cartY - 15 }} />
              <circle cx={cartX - 4} cy={cartY - 1} r="3" fill="#333" />
              <circle cx={cartX + 4} cy={cartY - 1} r="3" fill="#333" />
            </svg>
          </div>
          <Slider label="Hauteur initiale" value={height} min={20} max={120} unit=" m" onChange={setHeight} color="#3b82f6" dark={dark} info="Plus haut = plus d'énergie potentielle (Ep = m×g×h)." />
          <div className="flex gap-2">
            <Button label="▶ Lancer!" active={running} color="#ef4444" dark={dark} onClick={() => setRunning(true)} />
            <Button label="↺ Reset" color="#64748b" dark={dark} onClick={() => { setRunning(false); setProgress(0); }} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Display label="Ep (potentielle)" value={Ep.toFixed(1)} unit=" J" color="#3b82f6" dark={dark} info="Ep = m×g×h. Maximale en haut, nulle en bas." />
            <Display label="Ec (cinétique)" value={Ec.toFixed(1)} unit=" J" color="#ef4444" dark={dark} info="Ec = ½×m×v². Maximale en bas, nulle en haut." />
            <Display label="Em (totale)" value={Etotal.toFixed(1)} unit=" J" color="#10b981" dark={dark} info="Em = Ec + Ep. Constante sans frottements." />
          </div>
        </div>
      )}
    </LabShell>
  );
}