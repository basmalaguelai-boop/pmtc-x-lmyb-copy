// chim_advancement — Reaction advancement table (tableau d'avancement).
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "L'avancement maximal (x_max) correspond:", options: ["Au réactif en excès", "Au réactif limitant", "Aux produits", "À la température"], correct: 1, explanation: "x_max est déterminé par le réactif limitant (celui qui disparaît en premier)." },
  { question: "Le réactif limitant est:", options: ["Le plus abondant", "Celui qui s'épuise en premier", "Le plus lourd", "Le produit"], correct: 1, explanation: "Le réactif limitant est celui qui limite la réaction. Il est entièrement consommé." },
  { question: "Dans le tableau d'avancement, à l'état final:", options: ["Tous les réactifs sont à 0", "Le réactif limitant est à 0", "Les produits sont à 0", "Rien"], correct: 1, explanation: "À l'état final, le réactif limitant vaut 0. Les autres réactifs et produits ont des valeurs résiduelles." },
];

export default function AdvancementSim({ chapter, onBack }) {
  const [nA, setNA] = useState(3);
  const [nB, setNB] = useState(2);
  const [progress, setProgress] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);

  // Reaction: A + 2B → C (stoichiometry 1:2)
  const xMax = Math.min(nA, nB / 2);
  const limiting = nA <= nB / 2 ? "A" : "B";
  const x = (progress / 100) * xMax;
  const remainingA = nA - x;
  const remainingB = nB - 2 * x;
  const productC = x;

  return (
    <LabShell title="Tableau d'avancement" description="Suivi d'une transformation chimique" onBack={onBack} subject="physique">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2"><InfoDot title="Le tableau d'avancement" description="On suit les quantités de matière pendant la réaction. Le réactif limitant détermine x_max." color="#f59e0b" dark={dark} /></div>
                <div className={`text-center mb-3 p-3 rounded-xl font-code text-sm font-bold ${dark ? "bg-slate-900" : "bg-slate-100"}`} style={{ color: "#f59e0b" }}>
                  A + 2B → C
                </div>
                {/* Table */}
                <div className={`overflow-hidden rounded-xl border ${dark ? "border-slate-700" : "border-slate-200"}`}>
                  <div className={`grid grid-cols-4 text-xs font-bold ${dark ? "bg-slate-800" : "bg-slate-100"}`}>
                    <div className="p-2 text-center">État</div>
                    <div className="p-2 text-center text-red-500">n(A)</div>
                    <div className="p-2 text-center text-blue-500">n(B)</div>
                    <div className="p-2 text-center text-emerald-500">n(C)</div>
                  </div>
                  <div className={`grid grid-cols-4 text-xs ${dark ? "bg-slate-900/50" : "bg-white"}`}>
                    <div className="p-2 text-center font-bold">Initial</div>
                    <div className="p-2 text-center">{nA}</div>
                    <div className="p-2 text-center">{nB}</div>
                    <div className="p-2 text-center">0</div>
                  </div>
                  <div className={`grid grid-cols-4 text-xs ${dark ? "bg-slate-800/50" : "bg-slate-50"}`}>
                    <div className="p-2 text-center font-bold">Interm.</div>
                    <div className="p-2 text-center">{(nA - x).toFixed(1)}</div>
                    <div className="p-2 text-center">{(nB - 2 * x).toFixed(1)}</div>
                    <div className="p-2 text-center">{x.toFixed(1)}</div>
                  </div>
                  <div className={`grid grid-cols-4 text-xs ${dark ? "bg-slate-900/50" : "bg-white"}`}>
                    <div className="p-2 text-center font-bold">Final</div>
                    <div className="p-2 text-center">{(nA - xMax).toFixed(1)}</div>
                    <div className="p-2 text-center">{(nB - 2 * xMax).toFixed(1)}</div>
                    <div className="p-2 text-center">{xMax.toFixed(1)}</div>
                  </div>
                </div>
              </div>
              <Slider label="Quantité initiale de A (n_A)" value={nA} min={1} max={10} unit=" mol" onChange={setNA} color="#ef4444" dark={dark} info="A est un réactif. Sa quantité initiale influence le réactif limitant." />
              <Slider label="Quantité initiale de B (n_B)" value={nB} min={1} max={10} unit=" mol" onChange={setNB} color="#3b82f6" dark={dark} info="B est un réactif avec un coefficient stœchiométrique de 2." />
              <Slider label="Avancement (x)" value={progress} min={0} max={100} unit="%" onChange={setProgress} color="#f59e0b" dark={dark} info="x va de 0 à x_max. Au-delà, le réactif limitant est épuisé." />
              <div className="grid grid-cols-2 gap-3">
                <Display label="x_max" value={xMax.toFixed(2)} unit=" mol" color="#f59e0b" dark={dark} info="L'avancement maximal est déterminé par le réactif limitant." />
                <Display label="Réactif limitant" value={limiting} color="#ef4444" dark={dark} info="Le réactif limitant est entièrement consommé à l'état final." />
              </div>
              <Button label="📝 Quiz de validation" color="#f59e0b" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="physique" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}