// svt_microbiote — Gut microbiome interactive ecosystem.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, Display, Panel, InfoDot } from "./LabUI";
import LabQuiz from "./LabQuiz";

const QUIZ = [
  { question: "Le microbiote est:", options: ["Un virus", "L'ensemble des micro-organismes du corps", "Une hormone", "Une cellule"], correct: 1, explanation: "Le microbiote = ensemble des micro-organismes (bactéries, champignons) vivant dans le corps (intestin, peau...)." },
  { question: "Les bactéries bénéfiques:", options: ["Sont inutiles", "Aident la digestion et la barrière intestinale", "Sont nocives", "Sont rares"], correct: 1, explanation: "Les bonnes bactéries (Lactobacillus, Bifidobacterium) aident la digestion et protègent contre les pathogènes." },
  { question: "Les antibiotiques:", options: ["Tuent tout", "Détruisent aussi les bonnes bactéries", "Sont inoffensifs", "N'ont aucun effet"], correct: 1, explanation: "Les antibiotiques détruisent les bactéries pathogènes MAIS aussi les bonnes bactéries → déséquilibre." },
];

const BACTERIA = [
  { id: "lacto", name: "Lactobacillus", color: "#10b981", good: true, desc: "Bactérie bénéfique qui produit de l'acide lactique et aide la digestion." },
  { id: "bifido", name: "Bifidobacterium", color: "#06b6d4", good: true, desc: "Fermente les fibres et renforce la barrière intestinale." },
  { id: "e coli", name: "E. coli (pathogène)", color: "#ef4444", good: false, desc: "Certaines souches peuvent causer des infections. Contrôlée par les bonnes bactéries." },
];

const DIETS = [
  { id: "balanced", label: "Équilibré", color: "#10b981", effect: { lacto: 1.2, bifido: 1.1, "e coli": 0.8 }, desc: "Régime riche en fibres, fruits et légumes. Favorise les bonnes bactéries." },
  { id: "junk", label: "Junk food", color: "#ef4444", effect: { lacto: 0.6, bifido: 0.5, "e coli": 1.4 }, desc: "Régime riche en sucre et graisses. Favorise les bactéries pathogènes." },
  { id: "probiotic", label: "Probiotiques", color: "#06b6d4", effect: { lacto: 1.5, bifido: 1.4, "e coli": 0.6 }, desc: "Yaourts et aliments fermentés. Enrichit le microbiote en bonnes bactéries." },
  { id: "antibio", label: "Antibiotiques", color: "#f59e0b", effect: { lacto: 0.3, bifido: 0.3, "e coli": 1.2 }, desc: "Les antibiotiques détruisent les bonnes ET les mauvaises bactéries. Dysbiose." },
];

export default function MicrobioteSim({ chapter, onBack }) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [diet, setDiet] = useState("balanced");
  const current = DIETS.find(d => d.id === diet);

  const counts = BACTERIA.map(b => ({
    ...b,
    count: Math.round(100 * (current.effect[b.id] || 1)),
  }));
  const goodPct = Math.round((counts.filter(c => c.good).reduce((s, c) => s + c.count, 0) / counts.reduce((s, c) => s + c.count, 0)) * 100);

  return (
    <LabShell title="Le microbiote humain" description="L'écosystème bactérien intestinal" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Gut visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Le microbiote" description="Le microbiote intestinal contient ~100 000 milliards de bactéries. Il influence la digestion, l'immunité et même l'humeur." color="#10b981" dark={dark} />
            </div>
            <svg viewBox="0 0 320 180" className="w-full h-44">
              {/* Intestine outline */}
              <path d="M50,90 Q50,40 120,40 Q190,40 190,90 Q190,140 120,140 Q50,140 50,90Z M80,90 Q80,65 120,65 Q160,65 160,90 Q160,115 120,115 Q80,115 80,90Z"
                fill={dark ? "#1e293b" : "#fef3c7"} stroke={dark ? "#475569" : "#d97706"} strokeWidth="2" />
              {/* Bacteria */}
              {counts.map((b, bi) => {
                const total = counts.reduce((s, c) => s + c.count, 0);
                const ratio = b.count / total;
                const count = Math.max(3, Math.round(ratio * 25));
                return Array.from({ length: count }).map((_, i) => {
                  const angle = (i / count) * Math.PI * 2 + bi;
                  const r = 30 + (i % 3) * 15;
                  return (
                    <motion.circle key={`${bi}-${i}`}
                      cx={120 + Math.cos(angle) * r} cy={90 + Math.sin(angle) * r * 0.7}
                      r={4 + (i % 3)} fill={b.color}
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ repeat: Infinity, duration: 2 + i * 0.2, delay: i * 0.1 }}
                    />
                  );
                });
              })}
            </svg>
          </div>

          {/* Diet selection */}
          <Panel title="Régime alimentaire" dark={dark} color={current.color}>
            <div className="flex flex-wrap gap-2">
              {DIETS.map(d => (
                <Button key={d.id} label={d.label} active={diet === d.id} color={d.color} dark={dark} onClick={() => setDiet(d.id)} />
              ))}
            </div>
          </Panel>

          {/* Bacteria counts */}
          <div className="grid grid-cols-3 gap-2">
            {counts.map(c => (
              <Display key={c.id} label={c.name.split(" ")[0]} value={c.count} unit="" color={c.color} dark={dark} info={c.desc} />
            ))}
          </div>

          {/* Health indicator */}
          <div className={`p-4 rounded-2xl border-2 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`} style={{ borderColor: goodPct > 60 ? "#10b981" : "#ef4444" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase">Santé intestinale</span>
              <span className="text-lg font-bold" style={{ color: goodPct > 60 ? "#10b981" : "#ef4444" }}>{goodPct}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: dark ? "#334155" : "#e2e8f0" }}>
              <motion.div className="h-full rounded-full" animate={{ width: `${goodPct}%` }} style={{ background: goodPct > 60 ? "#10b981" : "#ef4444" }} />
            </div>
            <p className={`text-[10px] mt-2 ${dark ? "text-slate-400" : "text-slate-500"}`}>{current.desc}</p>
          </div>

          {!showQuiz ? (
            <Button label="📝 Quiz de validation" color="#10b981" dark={dark} onClick={() => setShowQuiz(true)} />
          ) : (
            <LabQuiz questions={QUIZ} dark={dark} subject="svt" onComplete={() => {}} />
          )}
        </div>
      )}
    </LabShell>
  );
}