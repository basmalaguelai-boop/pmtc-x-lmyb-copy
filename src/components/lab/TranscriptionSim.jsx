// svt_transcription — DNA → RNA → Protein synthesis interactive.
import { useState } from "react";
import { motion } from "framer-motion";
import LabShell from "./LabShell";
import { Button, StepControls, Panel, InfoDot } from "./LabUI";

const STEPS = [
  { label: "ADN (gène)", desc: "Le gène est un fragment d'ADN qui code pour une protéine. Séquence: ATG-GAA-CCC-TAA." },
  { label: "Transcription (ARNm)", desc: "Dans le noyau, l'ARN polymérase copie le gène en ARN messager. Les T sont remplacés par des U." },
  { label: "Traduction (ribosome)", desc: "Le ribosome lit l'ARNm par codons (3 bases) et assemble les acides aminés correspondants." },
  { label: "Protéine", desc: "La protéine est formée: Met-Glu-Pro. Elle se replie pour remplir sa fonction dans la cellule." },
];

const CODONS = [
  { dna: "ATG", rna: "AUG", aa: "Met", color: "#ef4444" },
  { dna: "GAA", rna: "GAA", aa: "Glu", color: "#f59e0b" },
  { dna: "CCC", rna: "CCC", aa: "Pro", color: "#10b981" },
  { dna: "TAA", rna: "UAA", aa: "Stop", color: "#64748b" },
];

export default function TranscriptionSim({ chapter, onBack }) {
  const [step, setStep] = useState(0);

  return (
    <LabShell title="De la transcription à la traduction" description="Synthèse des protéines" onBack={onBack} subject="svt">
      {({ dark }) => (
        <div className={`p-4 space-y-4 ${dark ? "text-white" : "text-slate-900"}`}>
          {/* Visualization */}
          <div className={`relative rounded-2xl border-2 p-4 ${dark ? "bg-slate-800/50 border-slate-700" : "bg-white border-slate-200"}`}>
            <div className="absolute top-2 right-2">
              <InfoDot title="Expression du patrimoine génétique" description="L'ADN ne quitte jamais le noyau. L'ARN messager transporte l'information jusqu'au ribosome qui fabrique la protéine." color="#8b5cf6" dark={dark} />
            </div>
            <div className="space-y-3">
              {/* DNA */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold w-16 text-cyan-500">ADN</span>
                <div className="flex gap-1">
                  {CODONS.map((c, i) => (
                    <motion.div key={i} className="px-2 py-1 rounded-lg text-xs font-bold"
                      style={{ background: c.color + "30", color: c.color, border: `1px solid ${c.color}` }}>
                      {c.dna}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Arrow */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold w-16 text-slate-400"></span>
                <motion.div animate={{ opacity: step >= 1 ? [0.4, 1, 0.4] : 0.3 }} transition={{ repeat: Infinity, duration: 1.5 }} className="text-xs text-slate-400">↓ Transcription (noyau)</motion.div>
              </div>

              {/* mRNA */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold w-16 text-amber-500">ARNm</span>
                <div className="flex gap-1">
                  {CODONS.map((c, i) => (
                    <motion.div key={i} className="px-2 py-1 rounded-lg text-xs font-bold"
                      initial={{ opacity: 0.3, scale: 0.9 }}
                      animate={{ opacity: step >= 1 ? 1 : 0.3, scale: step >= 1 ? 1 : 0.9 }}
                      style={{ background: c.color + "30", color: c.color, border: `1px solid ${c.color}` }}>
                      {step >= 1 ? c.rna : "???"}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Arrow */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold w-16 text-slate-400"></span>
                <motion.div animate={{ opacity: step >= 2 ? [0.4, 1, 0.4] : 0.3 }} transition={{ repeat: Infinity, duration: 1.5 }} className="text-xs text-slate-400">↓ Traduction (ribosome)</motion.div>
              </div>

              {/* Protein */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold w-16 text-emerald-500">Protéine</span>
                <div className="flex gap-1">
                  {CODONS.map((c, i) => (
                    <motion.div key={i} className="px-2 py-1 rounded-lg text-xs font-bold"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: step >= 3 ? 1 : 0, y: step >= 3 ? 0 : -10 }}
                      transition={{ delay: i * 0.15 }}
                      style={{ background: c.color + "40", color: c.color, border: `1.5px solid ${c.color}` }}>
                      {c.aa}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Step controls */}
          <Panel dark={dark} color="#8b5cf6">
            <StepControls step={step} totalSteps={STEPS.length} onPrev={() => setStep(Math.max(0, step - 1))} onNext={() => setStep(Math.min(STEPS.length - 1, step + 1))} labels={STEPS.map(s => s.label)} dark={dark} color="#8b5cf6" />
          </Panel>

          {/* Info */}
          <div className={`p-4 rounded-2xl border-2 border-violet-500/40 ${dark ? "bg-slate-800/50" : "bg-white"}`}>
            <h3 className="text-sm font-bold text-violet-500 mb-1">{STEPS[step].label}</h3>
            <p className={`text-xs leading-relaxed ${dark ? "text-slate-300" : "text-slate-600"}`}>{STEPS[step].desc}</p>
          </div>
        </div>
      )}
    </LabShell>
  );
}