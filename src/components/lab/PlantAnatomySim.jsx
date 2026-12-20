// svt_plant_anatomy — Plant anatomy: flower parts interactive.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, InfoDot } from "./LabUI";
import LabSchema from "./LabSchema";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Quel est le rôle des étamines?", options: ["Attirer les insectes", "Produire le pollen (partie mâle)", "Produire les ovules", "Faire la photosynthèse"], correct: 1, explanation: "Les étamines sont la partie mâle de la fleur. Elles produisent le pollen." },
  { question: "Où se trouvent les ovules?", options: ["Dans les pétales", "Dans le pistil (ovaire)", "Dans les étamines", "Dans la tige"], correct: 1, explanation: "Les ovules sont dans l'ovaire, qui fait partie du pistil (appareil femelle)." },
  { question: "Quel est le rôle des pétales colorés?", options: ["Faire la photosynthèse", "Attirer les pollinisateurs", "Produire des graines", "Stocker l'eau"], correct: 1, explanation: "Les pétales colorés attirent les insectes pollinisateurs (abeilles, papillons)." },
];

export default function PlantAnatomySim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <LabShell title="Morphologie des plantes à fleurs" description="Anatomie de la fleur interactive" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {!showQuiz ? (
            <>
              <div className="absolute top-2 right-2 z-10">
                <InfoDot title="La fleur" description="La fleur est l'organe reproducteur des plantes à fleurs (angiospermes). Elle contient les parties mâles et femelles." color="#ec4899" dark={dark} />
              </div>
              <LabSchema
                title="Anatomie de la fleur"
                dark={dark}
                accent="#ec4899"
                parts={[
                  { id: "petal", label: "Pétale", description: "Les pétales sont les feuilles colorées qui attirent les pollinisateurs (abeilles, papillons).", color: "#ec4899" },
                  { id: "sepal", label: "Sépale", description: "Les sépales sont les petites feuilles vertes qui protègent la fleur avant l'éclosion.", color: "#10b981" },
                  { id: "stamen", label: "Étamine", description: "L'étamine est l'organe mâle: elle produit le pollen. Composée du filet et de l'anthère.", color: "#f59e0b" },
                  { id: "pistil", label: "Pistil (Ovaire)", description: "Le pistil est l'organe femelle. Il contient l'ovaire avec les ovules qui deviendront des graines.", color: "#8b5cf6" },
                  { id: "stem", label: "Tige", description: "La tige supporte la fleur et transporte l'eau et les nutriments depuis les racines.", color: "#84cc16" },
                ]}
                svgContent={({ selected, setSelected, dark, accent }) => (
                  <>
                    {/* Stem */}
                    <line x1="160" y1="240" x2="160" y2="140" stroke="#84cc16" strokeWidth="4" />
                    {/* Sepals */}
                    <path d="M130,140 Q160,130 190,140 L180,155 L140,155 Z" fill="#10b981" opacity="0.7" />
                    {/* Petals */}
                    {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                      <motion.ellipse key={i}
                        cx={160 + Math.cos(angle * Math.PI / 180) * 40}
                        cy={100 + Math.sin(angle * Math.PI / 180) * 40}
                        rx="35" ry="20" fill="#ec4899" opacity="0.6"
                        transform={`rotate(${angle} ${160 + Math.cos(angle * Math.PI / 180) * 40} ${100 + Math.sin(angle * Math.PI / 180) * 40})`}
                        animate={{ scale: selected?.id === "petal" ? 1.1 : 1 }}
                      />
                    ))}
                    {/* Stamens */}
                    {[0, 72, 144, 216, 288].map((angle, i) => (
                      <g key={i} onClick={() => setSelected({ id: "stamen" })} style={{ cursor: "pointer" }}>
                        <line x1="160" y1="100" x2={160 + Math.cos(angle * Math.PI / 180) * 20} y2={100 + Math.sin(angle * Math.PI / 180) * 20} stroke="#f59e0b" strokeWidth="2" />
                        <circle cx={160 + Math.cos(angle * Math.PI / 180) * 20} cy={100 + Math.sin(angle * Math.PI / 180) * 20} r="4" fill="#f59e0b" />
                      </g>
                    ))}
                    {/* Pistil (center) */}
                    <circle cx="160" cy="100" r="15" fill="#8b5cf6" opacity="0.8" onClick={() => setSelected({ id: "pistil" })} style={{ cursor: "pointer" }} />
                    {/* Clickable zones */}
                    <circle cx="160" cy="60" r="25" fill="transparent" onClick={() => setSelected({ id: "petal" })} style={{ cursor: "pointer" }} />
                    <circle cx="160" cy="240" r="15" fill="transparent" onClick={() => setSelected({ id: "stem" })} style={{ cursor: "pointer" }} />
                  </>
                )}
              />
              <Button label="📝 Quiz de validation" color="#ec4899" dark={dark} onClick={() => setShowQuiz(true)} />
            </>
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}