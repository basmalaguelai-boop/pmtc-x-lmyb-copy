// AnimatedCorrectionViewer — "Writing-With-Me" step-by-step solution animator.
// Features: typewriter reveal with pen cursor, LLM-generated teacher commentary,
// color-coded term badges, animated SVG arrows (distribution/equation/factoring),
// chalkboard dot-grid background, AI deep-dive drawer with bullet points & rule card.

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, SkipBack, SkipForward, HelpCircle, X, Loader2, PenLine, Sparkles, MessageSquare } from "lucide-react";
import { base44 } from "@/api/base44Client";
import MathText from "@/components/matieres/MathText";
import DistributionAnimation from "@/components/matieres/DistributionAnimation";
import ProbabilityTreeAnimation from "@/components/matieres/ProbabilityTreeAnimation";

const SPEEDS = [0.6, 1, 1.5, 2];

// Detect color-coded key terms in the step text
function getColorCodedTerms(stepText, subject) {
  const terms = [];
  const lower = stepText.toLowerCase();

  if (subject === "Mathématiques") {
    if (lower.includes("distribue") || lower.includes("développe") || lower.includes("developpe")) {
      terms.push({ label: "Multiplicateur", color: "#3b82f6" });
      terms.push({ label: "Terme 1", color: "#f59e0b" });
      terms.push({ label: "Terme 2", color: "#ec4899" });
    }
    if (lower.includes("factorise") || lower.includes("facteur commun")) {
      terms.push({ label: "Facteur commun", color: "#22c55e" });
      terms.push({ label: "Reste", color: "#a855f7" });
    }
    if (lower.includes("isole") || lower.includes("transpose") || lower.includes("passe de l'autre")) {
      terms.push({ label: "Variable (x)", color: "#8b5cf6" });
      terms.push({ label: "Constante", color: "#ef4444" });
    }
  } else {
    // SVT / Physique-Chimie
    if (lower.includes("combustible")) terms.push({ label: "Combustible", color: "#22c55e" });
    if (lower.includes("comburant")) terms.push({ label: "Comburant", color: "#3b82f6" });
    if (lower.includes("dioxygène") || lower.includes("o₂") || lower.includes("o2")) terms.push({ label: "O₂", color: "#3b82f6" });
    if (lower.includes("réactif") || lower.includes("reactif")) terms.push({ label: "Réactif", color: "#f59e0b" });
    if (lower.includes("produit")) terms.push({ label: "Produit", color: "#ec4899" });
    if (lower.includes("eau") || lower.includes("h₂o")) terms.push({ label: "H₂O", color: "#06b6d4" });
    if (lower.includes("co₂") || lower.includes("co2") || lower.includes("dioxyde")) terms.push({ label: "CO₂", color: "#64748b" });
    if (lower.includes("énergie") || lower.includes("energie")) terms.push({ label: "Énergie", color: "#f59e0b" });
    if (lower.includes("atome")) terms.push({ label: "Atome", color: "#8b5cf6" });
    if (lower.includes("molécule") || lower.includes("molecule")) terms.push({ label: "Molécule", color: "#a855f7" });
    if (lower.includes("ion")) terms.push({ label: "Ion", color: "#06b6d4" });
    if (lower.includes("ph")) terms.push({ label: "pH", color: "#ec4899" });
    if (lower.includes("réaction") || lower.includes("reaction")) terms.push({ label: "Réaction", color: "#ef4444" });
  }

  return terms;
}

export default function AnimatedCorrectionViewer({
  steps = [],
  subject = "Mathématiques",
  level = "",
  chapter = "",
  explanation = "",
  accentColor = "#3B82F6",
}) {
  const [open, setOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(0.6);
  const [revealPct, setRevealPct] = useState(100);
  const [aiStep, setAiStep] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [commentaries, setCommentaries] = useState([]);
  const [commentaryLoading, setCommentaryLoading] = useState(false);
  const rafRef = useRef(null);
  const advanceRef = useRef(null);
  const lastGeneratedStepsRef = useRef(null);

  const totalSteps = steps.length;
  const stepText = steps[currentStep] || "";

  // Detect operation type for SVG annotations
  const stepLower = stepText.toLowerCase();
  const isDistribution = stepLower.includes("distribue") || stepLower.includes("développe") || stepLower.includes("developpe");
  const isEquation = stepLower.includes("isole") || stepLower.includes("passe de l'autre") || stepLower.includes("transpose");
  const isFactoring = stepLower.includes("factorise") || stepLower.includes("facteur commun");
  const isProbability = stepLower.includes("probabilité") || stepLower.includes("probabilite") || stepLower.includes("arbre") || stepLower.includes("branche");

  const colorTerms = getColorCodedTerms(stepText, subject);

  // Writing animation — clip-path wipe left-to-right (slowed ~45% for readability)
  useEffect(() => {
    if (!open || !isPlaying) return;
    setRevealPct(0);
    const duration = Math.max(1800, (stepText.length * 45) / speed);
    const startTime = performance.now();
    let lastPct = 0;

    const animate = (now) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / duration) * 100);
      if (pct - lastPct >= 0.5 || pct >= 100) {
        setRevealPct(pct);
        lastPct = pct;
      }
      if (pct < 100) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        advanceRef.current = setTimeout(() => {
          if (currentStep < totalSteps - 1) {
            setCurrentStep((p) => p + 1);
          } else {
            setIsPlaying(false);
          }
        }, 800);
      }
    };
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(advanceRef.current);
    };
  }, [currentStep, isPlaying, speed, open, stepText, totalSteps]);

  // Reset on open + generate teacher commentaries
  useEffect(() => {
    if (open) {
      setCurrentStep(0);
      setIsPlaying(false);
      setRevealPct(100);
      if (steps.length > 0 && lastGeneratedStepsRef.current !== steps) {
        lastGeneratedStepsRef.current = steps;
        generateCommentaries();
      }
    }
  }, [open]);

  async function generateCommentaries() {
    setCommentaryLoading(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un professeur bienveillant et pédagogue. Pour chaque étape de cette résolution en ${subject} (niveau ${level}), génère un commentaire oral court (1-2 phrases conversationnelles) qui EXPLIQUE POURQUOI ou COMMENT on fait cette étape — comme si tu parlais à l'élève à côté de toi.

RÈGLE ABSOLUE: Ne répète JAMAIS le texte de l'étape. Explique le RAISONNEMENT, donne un CONSEIL, ou pose une question de guidage.

Exemples:
- Étape: "Le dioxygène est le comburant"
- Bon commentaire: "💡 Rappel : dans une combustion, le comburant est la substance qui fait brûler le réactif. Ici, c'est l'oxygène de l'air !"

- Étape: "On distribue: 5(x + 3) = 5x + 15"
- Bon commentaire: "🔑 On utilise la distributivité : le 5 se multiplie avec chaque terme dans la parenthèse — d'abord 5×x, puis 5×3."

Étapes à commenter:
${steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}

IMPORTANT: N'utilise pas de markdown (** ou *). Utilise du LaTeX pour les formules ($\\times$ pas *).

Réponds en JSON avec un array "commentaries" (une phrase par étape, dans l'ordre):`,
        response_json_schema: {
          type: "object",
          properties: {
            commentaries: {
              type: "array",
              items: { type: "string" },
            },
          },
        },
      });
      setCommentaries(result?.commentaries || []);
    } catch {
      setCommentaries([]);
    }
    setCommentaryLoading(false);
  }

  async function explainStep(stepIndex) {
    setAiStep(stepIndex);
    setAiLoading(true);
    setAiData(null);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un tuteur pédagogique bienveillant. L'élève ne comprend pas une étape d'une résolution en ${subject} (chapitre: "${chapter}", niveau: ${level}).

Étape concernée:
"${steps[stepIndex]}"

Étapes complètes de la résolution:
${steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}

Explique cette étape spécifique de façon visuelle et structurée:
1. Donne 3 à 5 points clés courts (une phrase chacun) avec un emoji et un terme clé en gras
2. Identifie les éléments mathématiques avec des tags colorés (ex: 🟦 Multiplicateur, 🟧 Terme, 🟥 Constante, 🟩 Variable) — utilise des codes couleur hex
3. Donne la règle/propriété mathématique utilisée (une formule ou règle courte)
4. Donne un mini-exemple concret

IMPORTANT: N'utilise pas de markdown (** ou *). Utilise du LaTeX pour les formules ($\\times$ pas *).

Réponds en JSON:`,
        response_json_schema: {
          type: "object",
          properties: {
            bulletPoints: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  emoji: { type: "string" },
                  text: { type: "string" },
                },
              },
            },
            colorTags: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  color: { type: "string" },
                  label: { type: "string" },
                  value: { type: "string" },
                },
              },
            },
            rule: { type: "string" },
            miniExample: { type: "string" },
          },
        },
      });
      setAiData(result);
    } catch {
      setAiData({
        bulletPoints: [{ emoji: "❌", text: "Désolé, je n'ai pas pu générer une explication. Réessaie !" }],
        colorTags: [],
        rule: "",
        miniExample: "",
      });
    }
    setAiLoading(false);
  }

  function goToStep(idx) {
    setCurrentStep(idx);
    setIsPlaying(false);
    setRevealPct(100);
  }

  if (totalSteps === 0) return null;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition hover:scale-[1.01]"
        style={{ background: `${accentColor}15`, color: accentColor, border: `1.5px solid ${accentColor}40` }}
      >
        <PenLine className="w-4 h-4" /> 🎬 Voir la correction animée
      </button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      className="rounded-2xl border-2 overflow-hidden"
      style={{ borderColor: `${accentColor}30`, background: `${accentColor}08` }}
    >
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between" style={{ background: `${accentColor}12` }}>
        <div className="flex items-center gap-2">
          <PenLine className="w-4 h-4" style={{ color: accentColor }} />
          <span className="font-bold text-sm" style={{ color: accentColor }}>Correction animée pas à pas</span>
        </div>
        <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/50 transition">
          <X className="w-4 h-4 text-slate-500" />
        </button>
      </div>

      {/* Progress label + bar */}
      <div className="px-4 pt-3">
        <div className="flex items-center justify-between text-xs font-body">
          <span className="font-bold text-slate-700">Étape {currentStep + 1} sur {totalSteps}</span>
          <span className="text-slate-500">{subject}</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{ width: `${((currentStep + revealPct / 100) / totalSteps) * 100}%`, background: accentColor }}
          />
        </div>
      </div>

      {/* Step content — the "chalkboard whiteboard" with dot-grid background */}
      <div
        className="relative px-4 py-6 min-h-[140px]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(148,163,184,0.12) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className="w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ background: accentColor }}>
                {currentStep + 1}
              </span>
              <span className="text-xs font-bold text-slate-400">Étape {currentStep + 1}</span>
              {isDistribution && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">🔄 Distribution</span>}
              {isEquation && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-600">⚖️ Équation</span>}
              {isFactoring && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600">🎯 Factorisation</span>}
            </div>

            {/* Writing content with clip-path reveal */}
            <div className="relative inline-block max-w-full">
              <div className="text-lg font-chalk text-slate-800 leading-relaxed" style={{ clipPath: `inset(0 ${100 - revealPct}% 0 0)` }}>
                <MathText>{stepText}</MathText>
              </div>
              {/* Pen cursor — animated writing effect */}
              {isPlaying && revealPct < 100 && (
                <motion.div
                  className="absolute top-1 bottom-1 w-0.5 rounded-full pointer-events-none"
                  style={{ background: accentColor, left: `${revealPct}%` }}
                  animate={{ opacity: [1, 0.3, 1], scaleY: [1, 0.8, 1] }}
                  transition={{ duration: 0.3, repeat: Infinity }}
                >
                  <motion.div
                    className="absolute -top-2 -left-1.5 w-3 h-3 rounded-full"
                    style={{ background: accentColor }}
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 0.3, repeat: Infinity }}
                  />
                </motion.div>
              )}
            </div>

            {/* Distribution animation — curved arrows from multiplier to terms */}
            {isDistribution && revealPct >= 50 && (
              <DistributionAnimation play={isPlaying} accentColor={accentColor} />
            )}

            {/* SVG for Equation — term sliding across = with sign flip */}
            {isEquation && revealPct >= 50 && (
              <motion.svg
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 w-full max-w-sm h-14"
                viewBox="0 0 320 50"
              >
                <motion.g
                  initial={{ x: 0 }}
                  animate={{ x: [0, 100, 100] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.5 }}
                >
                  <rect x="10" y="12" width="50" height="22" rx="5" fill="#8b5cf6" opacity="0.2" stroke="#8b5cf6" strokeWidth="1.5" />
                  <text x="35" y="27" textAnchor="middle" fontSize="11" fill="#8b5cf6" fontWeight="bold">+a</text>
                </motion.g>
                <text x="140" y="28" fontSize="16" fill="#64748b" fontWeight="bold">=</text>
                <motion.g
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.5 }}
                >
                  <rect x="170" y="12" width="50" height="22" rx="5" fill="#ef4444" opacity="0.2" stroke="#ef4444" strokeWidth="1.5" />
                  <text x="195" y="27" textAnchor="middle" fontSize="11" fill="#ef4444" fontWeight="bold">−a</text>
                </motion.g>
                <motion.text
                  x="240" y="28" fontSize="9" fill="#ef4444" fontWeight="bold"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0, 1] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 0.5 }}
                >
                  ↩ signe change
                </motion.text>
              </motion.svg>
            )}

            {/* SVG for Factoring — grouping with brackets */}
            {isFactoring && revealPct >= 50 && (
              <motion.svg
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 w-full max-w-sm h-14"
                viewBox="0 0 320 50"
              >
                <motion.rect x="40" y="10" width="80" height="28" rx="4" fill="none" stroke="#22c55e" strokeWidth="2" strokeDasharray="5 3"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8 }}
                />
                <text x="80" y="28" textAnchor="middle" fontSize="11" fill="#22c55e" fontWeight="bold">Facteur commun</text>
                <motion.path d="M 130 24 L 170 24" stroke="#a855f7" strokeWidth="2" strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                />
                <motion.polygon points="165,20 175,24 165,28" fill="#a855f7"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} />
                <text x="220" y="28" fontSize="11" fill="#a855f7" fontWeight="bold">Reste</text>
              </motion.svg>
            )}

            {/* Probability tree animation — dynamic branches */}
            {isProbability && revealPct >= 50 && (
              <ProbabilityTreeAnimation play={isPlaying} accentColor={accentColor} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* "Explique-moi cette étape" button */}
        <button
          onClick={() => explainStep(currentStep)}
          className="mt-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition hover:scale-105"
          style={{ background: `${accentColor}10`, color: accentColor, border: `1px solid ${accentColor}30` }}
        >
          <HelpCircle className="w-3.5 h-3.5" /> Explique-moi cette étape
        </button>
      </div>

      {/* Color-coded term badges */}
      {colorTerms.length > 0 && (
        <div className="px-4 pb-2 flex items-center gap-1.5 flex-wrap">
          {colorTerms.map((term, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold"
              style={{ background: `${term.color}15`, border: `1px solid ${term.color}40`, color: term.color }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: term.color }} />
              {term.label}
            </motion.div>
          ))}
        </div>
      )}

      {/* Live teacher commentary subtitle bar — LLM-generated, NOT a duplicate of step text */}
      <div className="px-4 pb-3">
        <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50/60 border border-amber-200/60">
          <MessageSquare className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="text-[10px] font-bold text-amber-500 block mb-0.5">💬 Prof dit :</span>
            {commentaryLoading ? (
              <div className="flex items-center gap-1.5">
                <Loader2 className="w-3 h-3 animate-spin text-amber-400" />
                <span className="text-xs text-amber-400 font-body">Préparation du commentaire…</span>
              </div>
            ) : (
              <p className="text-xs text-slate-600 font-body leading-relaxed">
                {commentaries[currentStep] || "💡 Observe bien la transformation ci-dessus — que remarques-tu ?"}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Step dots — clickable */}
      <div className="px-4 pb-3 flex items-center gap-1.5 flex-wrap">
        {steps.map((_, i) => (
          <button
            key={i}
            onClick={() => goToStep(i)}
            className={`w-2.5 h-2.5 rounded-full transition ${i === currentStep ? "scale-125" : "opacity-40 hover:opacity-80"}`}
            style={{ background: i <= currentStep ? accentColor : "#cbd5e1" }}
            title={`Étape ${i + 1}`}
          />
        ))}
      </div>

      {/* Timeline controller */}
      <div className="px-4 py-3 flex items-center justify-between gap-3 border-t" style={{ borderColor: `${accentColor}20`, background: `${accentColor}08` }}>
        <div className="flex items-center gap-2">
          <button onClick={() => goToStep(Math.max(0, currentStep - 1))} disabled={currentStep === 0} className="p-2 rounded-lg transition hover:bg-white/60 disabled:opacity-30">
            <SkipBack className="w-4 h-4" style={{ color: accentColor }} />
          </button>
          <button onClick={() => setIsPlaying(!isPlaying)} className="p-2.5 rounded-xl text-white shadow-md transition hover:scale-105" style={{ background: accentColor }}>
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          <button onClick={() => goToStep(Math.min(totalSteps - 1, currentStep + 1))} disabled={currentStep === totalSteps - 1} className="p-2 rounded-lg transition hover:bg-white/60 disabled:opacity-30">
            <SkipForward className="w-4 h-4" style={{ color: accentColor }} />
          </button>
        </div>
        <div className="flex items-center gap-1">
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${speed === s ? "text-white" : "text-slate-500 hover:bg-white/50"}`}
              style={speed === s ? { background: accentColor } : {}}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>

      {/* Final explanation removed — teacher commentary covers it */}

      {/* AI Deep-Dive Drawer — redesigned with bullet points & color-coded tags */}
      <AnimatePresence>
        {aiStep !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex justify-end" onClick={() => setAiStep(null)}>
            <div className="absolute inset-0 bg-black/30" />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative w-full max-w-md h-full bg-white shadow-2xl overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 px-5 py-4 flex items-center justify-between border-b" style={{ background: `${accentColor}10` }}>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: accentColor }}>
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-800">Explique-moi cette étape</p>
                    <p className="text-[10px] text-slate-500">Étape {aiStep + 1} · {subject}</p>
                  </div>
                </div>
                <button onClick={() => setAiStep(null)} className="p-1.5 rounded-lg hover:bg-white/60 transition">
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 mb-1">L'étape qui pose problème:</p>
                  <p className="text-sm text-slate-700 font-body"><MathText>{steps[aiStep]}</MathText></p>
                </div>

                {aiLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin mb-3" style={{ color: accentColor }} />
                    <p className="text-sm text-slate-500 font-body">Georgie réfléchit…</p>
                  </div>
                ) : aiData ? (
                  <>
                    {aiData.colorTags?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {aiData.colorTags.map((tag, i) => (
                          <div key={i} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold" style={{ background: `${tag.color}15`, border: `1px solid ${tag.color}40` }}>
                            <span className="w-2 h-2 rounded-full" style={{ background: tag.color }} />
                            <span style={{ color: tag.color }}>{tag.label}</span>
                            <span className="text-slate-600 font-body font-normal"><MathText>{tag.value}</MathText></span>
                          </div>
                        ))}
                      </div>
                    )}

                    {aiData.bulletPoints?.length > 0 && (
                      <div className="space-y-2">
                        {aiData.bulletPoints.map((bp, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.15 }}
                            className="flex items-start gap-2.5 p-3 rounded-xl border-2"
                            style={{ borderColor: `${accentColor}20`, background: `${accentColor}05` }}
                          >
                            <span className="text-lg shrink-0">{bp.emoji}</span>
                            <p className="text-sm text-slate-700 font-body leading-relaxed"><MathText>{bp.text}</MathText></p>
                          </motion.div>
                        ))}
                      </div>
                    )}

                    {aiData.rule && (
                      <div className="p-4 rounded-2xl" style={{ background: `${accentColor}08`, border: `2px solid ${accentColor}25` }}>
                        <p className="text-xs font-bold mb-2 flex items-center gap-1.5" style={{ color: accentColor }}>
                          📐 Règle utilisée
                        </p>
                        <div className="p-3 rounded-xl bg-white border border-slate-200">
                          <p className="text-sm text-slate-700 font-body text-center"><MathText>{aiData.rule}</MathText></p>
                        </div>
                      </div>
                    )}

                    {aiData.miniExample && (
                      <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200">
                        <p className="text-xs font-bold text-amber-700 mb-2">✏️ Mini-exemple</p>
                        <p className="text-sm text-amber-800 font-body leading-relaxed"><MathText>{aiData.miniExample}</MathText></p>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}