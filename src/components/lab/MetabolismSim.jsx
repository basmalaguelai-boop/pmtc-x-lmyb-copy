// svt_metabolism — Cell metabolism: respiration vs fermentation.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Slider, Display, Button, Panel, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Qu'est-ce que la respiration cellulaire produit?", options: ["32-36 ATP + CO₂ + H₂O", "2 ATP + acide lactique", "Seulement de l'O₂", "Rien"], correct: 0, explanation: "La respiration aérobie produit 32-36 ATP par molécule de glucose, avec du CO₂ et de l'eau." },
  { question: "Quand la fermentation a-t-elle lieu?", options: ["Toujours", "En présence d'O₂", "En absence d'O₂", "Jamais"], correct: 2, explanation: "La fermentation (anaérobie) a lieu sans O₂. Elle ne produit que 2 ATP + acide lactique ou éthanol." },
  { question: "Combien d'ATP la fermentation produit-elle?", options: ["36 ATP", "2 ATP", "0 ATP", "100 ATP"], correct: 1, explanation: "La fermentation ne produit que 2 ATP par glucose, contre 32-36 pour la respiration." },
];

export default function MetabolismSim({ chapter, onBack }) {
  const [oxygen, setOxygen] = useState(100);
  const [glucose, setGlucose] = useState(100);
  const [showQuiz, setShowQuiz] = useState(false);

  const isAerobic = oxygen > 20;
  const atp = isAerobic ? 36 : 2;
  const products = isAerobic ? ["CO₂", "H₂O"] : ["Acide lactique"];
  const efficiency = isAerobic ? "90%" : "5%";

  return (
    <LabShell title="Métabolisme cellulaire" description="Respiration et fermentation" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              {/* Cell visualization */}
              <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
                <div className="absolute top-2 right-2">
                  <InfoDot title="Le métabolisme cellulaire" description="Les cellules produisent de l'ATP (énergie) à partir du glucose. Avec O₂ = respiration (efficace). Sans O₂ = fermentation (peu efficace)." color="#10b981" dark={dark} />
                </div>
                <svg viewBox="0 0 320 200" className="w-full h-48">
                  {/* Cell */}
                  <ellipse cx="160" cy="100" rx="120" ry="80" fill={dark ? "#1e293b" : "#f8fafc"} stroke="#10b981" strokeWidth="2" />
                  {/* Mitochondria */}
                  <motion.ellipse cx="100" cy="80" rx="25" ry="15" fill="#f59e0b" opacity="0.5"
                    animate={{ scale: isAerobic ? [1, 1.1, 1] : 1 }} transition={{ repeat: Infinity, duration: 1 }} />
                  <text x="100" y="84" textAnchor="middle" fill="#f59e0b" fontSize="7" fontWeight="bold">Mitochondrie</text>
                  {/* Glucose */}
                  <motion.circle cx="220" cy="80" r="10" fill="#3b82f6"
                    animate={{ cx: [220, 100], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 2 }} />
                  <text x="220" y="84" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">G</text>
                  {/* O₂ */}
                  {oxygen > 20 && (
                    <motion.circle cx="60" cy="120" r="8" fill="#06b6d4"
                      animate={{ cx: [60, 100], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 2 }} />
                  )}
                  <text x="60" y="124" textAnchor="middle" fill="#06b6d4" fontSize="7" fontWeight="bold">O₂</text>
                  {/* ATP output */}
                  <motion.text x="160" y="160" fill="#10b981" fontSize="10" fontWeight="bold"
                    animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                    ⚡ ATP: {atp}
                  </motion.text>
                  {/* Products */}
                  <text x="260" y="120" fill="#94a3b8" fontSize="7" fontWeight="bold">{products.join(" + ")}</text>
                </svg>
              </div>

              {/* Controls */}
              <Slider label="Taux d'oxygène (O₂)" value={oxygen} min={0} max={100} unit="%" onChange={setOxygen} color="#06b6d4" dark={dark}
                info="Avec assez d'O₂: respiration (36 ATP). Sans O₂: fermentation (2 ATP + acide lactique)." />
              <Slider label="Glucose disponible" value={glucose} min={0} max={100} unit="%" onChange={setGlucose} color="#3b82f6" dark={dark}
                info="Le glucose est le carburant. Il est transformé en ATP par la cellule." />

              {/* Pathway indicator */}
              <Panel title="Voie métabolique active" dark={dark} color={isAerobic ? "#10b981" : "#f59e0b"}>
                <div className={`p-3 rounded-xl text-center ${isAerobic ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
                  <p className="text-sm font-bold" style={{ color: isAerobic ? "#10b981" : "#f59e0b" }}>
                    {isAerobic ? "🫁 Respiration aérobie" : "🍺 Fermentation anaérobie"}
                  </p>
                  <p className={`text-xs mt-1 ${dark ? "text-slate-400" : "text-slate-500"}`}>
                    {isAerobic ? "Glucose + O₂ → 36 ATP + CO₂ + H₂O" : "Glucose → 2 ATP + acide lactique"}
                  </p>
                </div>
              </Panel>

              {/* Data */}
              <div className="grid grid-cols-3 gap-2">
                <Display label="ATP produit" value={atp} color="#10b981" dark={dark} info="L'ATP est la molécule d'énergie de la cellule." />
                <Display label="Efficacité" value={efficiency} color="#f59e0b" dark={dark} info="La respiration est 18× plus efficace que la fermentation." />
                <Display label="Produits" value={products.length} color="#06b6d4" dark={dark} info="Respiration: CO₂+H₂O. Fermentation: acide lactique." />
              </div>

              <Button label="📝 Faire le quiz" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}