import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff, Lightbulb, Loader2, Sparkles, ArrowLeft, Maximize2, Minimize2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import GeometryCanvas from "@/components/matieres/GeometryCanvas";

function getLiveFeedback(objects, exercise, currentStep) {
  const { points, segments, circles, strokes } = objects;
  const solution = exercise.solution;
  const step = exercise.steps[currentStep];
  const total = points.length + segments.length + circles.length + strokes.length;

  if (total === 0) {
    return { type: "info", icon: "🎯", message: `Étape ${currentStep + 1} : ${step.title}. Ajoute un outil et commence à tracer.` };
  }

  const matchedPoints = solution.points.filter(sp =>
    points.some(p => Math.hypot(p.x - sp.x, p.y - sp.y) < 50)
  );

  if (matchedPoints.length === solution.points.length && points.length >= solution.points.length) {
    return { type: "success", icon: "✅", message: "Tous les points attendus sont placés ! Clique sur « Vérifier cette étape »." };
  }

  if (matchedPoints.length > 0) {
    return { type: "info", icon: "📍", message: `${matchedPoints.length}/${solution.points.length} points bien placés. Continue !` };
  }

  if (points.length > 0) {
    const allFar = points.every(p =>
      solution.points.every(sp => Math.hypot(p.x - sp.x, p.y - sp.y) > 120)
    );
    if (allFar) {
      return { type: "warning", icon: "⚠️", message: "Tes points semblent éloignés de la solution attendue. Consulte l'indice de l'étape pour te guider." };
    }
  }

  if (segments.length > 0 || strokes.length > 0) {
    return { type: "info", icon: "✏️", message: "Bonne progression ! Continue ta construction." };
  }

  return { type: "info", icon: "✏️", message: "Continue ta construction..." };
}

export default function GeometryExerciseView({ chapter, exercise, exerciseNum, totalExercises, hasPrev, hasNext, onPrev, onNext, onBack }) {
  const [objects, setObjects] = useState({ points: [], segments: [], circles: [], strokes: [] });
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(new Set());
  const [expandedSteps, setExpandedSteps] = useState(new Set([0]));
  const [hintShown, setHintShown] = useState(new Set());
  const [feedback, setFeedback] = useState(null);
  const [checking, setChecking] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const handleObjectsChange = useCallback(objs => setObjects(objs), []);
  const allDone = completedSteps.size === exercise.steps.length;
  const liveFeedback = getLiveFeedback(objects, exercise, currentStep);

  useEffect(() => {
    setExpandedSteps(prev => new Set([...prev, currentStep]));
  }, [currentStep]);

  function toggleExpand(i) {
    setExpandedSteps(prev => { const n = new Set(prev); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  }
  function toggleHint(i) {
    setHintShown(prev => { const n = new Set(prev); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  }

  async function handleVerify() {
    if (objects.points.length === 0 && objects.segments.length === 0 && objects.circles.length === 0 && objects.strokes.length === 0) {
      setFeedback({ correct: false, feedback: "Tu n'as encore rien dessiné ! Utilise les instruments (Règle, Compas, Équerre) pour construire ta figure.", canAdvance: false });
      return;
    }
    setChecking(true);
    setFeedback(null);
    try {
      const step = exercise.steps[currentStep];
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un professeur de mathématiques bienveillant analysant la construction géométrique d'un élève de ${chapter.level}.

Exercice : ${exercise.statement}
Étape ${currentStep + 1} : ${step.title}
Consigne : ${step.instruction}

Éléments donnés (canvas 800×560) : ${JSON.stringify(exercise.given)}

Construction de l'élève :
- Points placés : ${JSON.stringify(objects.points.map(p => ({ label: p.label, x: Math.round(p.x), y: Math.round(p.y) })))}
- Segments tracés : ${JSON.stringify(objects.segments.map(s => ({ x1: Math.round(s.x1), y1: Math.round(s.y1), x2: Math.round(s.x2), y2: Math.round(s.y2) })))}
- Cercles tracés : ${JSON.stringify(objects.circles.map(c => ({ cx: Math.round(c.cx), cy: Math.round(c.cy), r: Math.round(c.r) })))}

Solution attendue : ${exercise.solution.description}
Points attendus : ${JSON.stringify(exercise.solution.points)}

Analyse si l'élève a correctement réalisé l'étape ${currentStep + 1}. Tolérance ±35px sur les coordonnées. Sois précis, bienveillant et spécifique. Réponds en français.`,
        response_json_schema: {
          type: "object",
          properties: { correct: { type: "boolean" }, feedback: { type: "string" }, canAdvance: { type: "boolean" } },
        },
      });
      setFeedback(result);
      if (result?.correct) setCompletedSteps(prev => new Set([...prev, currentStep]));
    } catch {
      setFeedback({ correct: false, feedback: "Une erreur est survenue lors de l'analyse. Réessaie !", canAdvance: false });
    }
    setChecking(false);
  }

  function handleNextStep() {
    if (currentStep < exercise.steps.length - 1) { setCurrentStep(s => s + 1); setFeedback(null); }
  }

  const feedbackColors = {
    info: { bg: "#EFF6FF", border: "#BFDBFE", text: "#1E40AF" },
    success: { bg: "#ECFDF5", border: "#A7F3D0", text: "#065F46" },
    warning: { bg: "#FFF7ED", border: "#FED7AA", text: "#9A3412" },
  };
  const fc = feedbackColors[liveFeedback.type];

  return (
    <div>
      {/* ── Header: exercise statement (full width) ── */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition hover:scale-105" style={{ background: `${chapter.color}15`, color: chapter.color }}>
          <ArrowLeft className="w-4 h-4" /> Atelier
        </button>
        <div className="flex items-center gap-2">
          <span className="text-2xl">{chapter.icon}</span>
          <h1 className="font-heading text-xl font-bold" style={{ color: chapter.color }}>{chapter.title}</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-bold">{chapter.level}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onPrev} disabled={!hasPrev} className="p-2 rounded-xl bg-white border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm font-bold text-slate-600">Ex {exerciseNum}/{totalExercises}</span>
          <button onClick={onNext} disabled={!hasNext} className="p-2 rounded-xl bg-white border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="rounded-2xl p-5 border-2 mb-4" style={{ background: `${chapter.color}08`, borderColor: `${chapter.color}33` }}>
        <h3 className="font-heading font-bold text-sm mb-2 flex items-center gap-2" style={{ color: chapter.color }}>📋 Énoncé</h3>
        <p className="text-sm text-slate-700 font-body leading-relaxed">{exercise.statement}</p>
        <div className="mt-3 p-3 rounded-xl bg-white/60 flex items-start gap-2">
          <Sparkles className="w-4 h-4 mt-0.5 shrink-0" style={{ color: chapter.color }} />
          <p className="text-xs text-slate-600 font-body">{exercise.hint}</p>
        </div>
      </div>

      {/* ── Body: two columns ── */}
      <div className="grid lg:grid-cols-[300px_1fr] gap-6">
        {/* Left: steps */}
        <div className="space-y-4 order-2 lg:order-1">
          <div className="rounded-2xl p-4 bg-white border-2 border-slate-200">
            <h3 className="font-heading font-bold text-sm text-slate-700 mb-3 flex items-center gap-2">📝 Étapes guidées</h3>
            <div className="space-y-2">
              {exercise.steps.map((step, i) => {
                const done = completedSteps.has(i);
                const current = i === currentStep;
                const expanded = expandedSteps.has(i);
                const hintVisible = hintShown.has(i);
                return (
                  <div key={i} className={`rounded-xl border transition ${done ? "bg-emerald-50 border-emerald-200" : current ? "border-2" : "bg-slate-50 border-slate-200 opacity-60"}`}
                    style={current && !done ? { borderColor: chapter.color, background: `${chapter.color}08` } : {}}>
                    <button onClick={() => toggleExpand(i)} className="flex items-center gap-2 w-full p-3 text-left">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${done ? "bg-emerald-500 text-white" : current ? "text-white" : "bg-slate-200 text-slate-500"}`}
                        style={current && !done ? { background: chapter.color } : {}}>
                        {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
                      </span>
                      <span className={`text-sm font-bold flex-1 ${done ? "text-emerald-700" : current ? "text-slate-800" : "text-slate-400"}`}>{step.title}</span>
                      {step.subSteps?.length > 0 && <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${expanded ? "rotate-180" : ""}`} />}
                    </button>
                    <AnimatePresence>
                      {expanded && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="px-3 pb-3 ml-8">
                            <p className="text-xs text-slate-600 font-body mb-2">{step.instruction}</p>
                            {step.subSteps?.map((sub, j) => (
                              <p key={j} className="text-xs text-slate-600 font-body flex items-start gap-1.5 mb-1.5">
                                <span className="font-bold shrink-0" style={{ color: chapter.color }}>{j + 1}.</span>
                                <span>{sub}</span>
                              </p>
                            ))}
                            {step.hint && (
                              <div className="mt-2">
                                <button onClick={() => toggleHint(i)} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${hintVisible ? "bg-amber-100 text-amber-700" : "bg-amber-50 text-amber-600 hover:bg-amber-100"}`}>
                                  <Lightbulb className="w-3.5 h-3.5" /> {hintVisible ? "Masquer l'indice" : "Indice / Montrer le mouvement"}
                                </button>
                                <AnimatePresence>
                                  {hintVisible && (
                                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-1.5 p-2.5 rounded-lg bg-amber-50 border border-amber-200">
                                      <p className="text-xs text-amber-800 font-body leading-relaxed">{step.hint}</p>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: canvas + live feedback + verify */}
        <div className="order-1 lg:order-2 space-y-3">
          <div className={`rounded-2xl p-4 bg-white border-2 border-slate-200 shadow-sm ${fullscreen ? "fixed inset-0 z-50 rounded-none border-0 p-6 overflow-auto" : ""}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Canvas interactif</span>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowSolution(!showSolution)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${showSolution ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  {showSolution ? <><EyeOff className="w-3.5 h-3.5" /> Cacher</> : <><Eye className="w-3.5 h-3.5" /> Solution</>}
                </button>
                <button onClick={() => setFullscreen(!fullscreen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-100 text-indigo-700 hover:bg-indigo-200 transition">
                  {fullscreen ? <><Minimize2 className="w-3.5 h-3.5" /> Réduire</> : <><Maximize2 className="w-3.5 h-3.5" /> Plein écran</>}
                </button>
              </div>
            </div>
            <GeometryCanvas
              givenElements={exercise.given}
              onObjectsChange={handleObjectsChange}
              showSolution={showSolution}
              solutionPoints={exercise.solution.points}
            />
          </div>

          {/* Live feedback panel */}
          <motion.div key={liveFeedback.message} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl p-3 flex items-center gap-2.5" style={{ background: fc.bg, border: `1px solid ${fc.border}` }}>
            <span className="text-lg shrink-0">{liveFeedback.icon}</span>
            <p className="text-xs font-body font-medium" style={{ color: fc.text }}>{liveFeedback.message}</p>
          </motion.div>

          {/* AI Verify */}
          <div className="rounded-2xl p-4 bg-white border-2 border-slate-200">
            <button onClick={handleVerify} disabled={checking || allDone}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-sm font-bold transition hover:scale-[1.01] disabled:opacity-50"
              style={{ background: `linear-gradient(135deg, ${chapter.color}, ${chapter.color}DD)` }}>
              {checking ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyse en cours…</> : <><Bot className="w-4 h-4" /> Vérifier cette étape</>}
            </button>
            <AnimatePresence>
              {feedback && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 p-3 rounded-xl text-sm font-body"
                  style={{ background: feedback.correct ? "#ECFDF5" : "#FFF7ED", border: `1px solid ${feedback.correct ? "#A7F3D0" : "#FED7AA"}` }}>
                  <p className="flex items-start gap-2">
                    <span className="text-base shrink-0">{feedback.correct ? "✅" : "💡"}</span>
                    <span className={feedback.correct ? "text-emerald-700" : "text-orange-700"}>{feedback.feedback}</span>
                  </p>
                  {feedback.correct && feedback.canAdvance && currentStep < exercise.steps.length - 1 && (
                    <button onClick={handleNextStep} className="mt-2 w-full py-2 rounded-lg bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition">Étape suivante →</button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            {allDone && (
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="mt-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-bold text-emerald-700 text-sm">Exercice terminé ! 🎉</p>
                {hasNext && <button onClick={onNext} className="mt-2 px-4 py-2 rounded-lg bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition">Exercice suivant →</button>}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Floating step hint in fullscreen */}
      {fullscreen && (
        <div className="fixed bottom-4 left-4 z-10 max-w-sm p-3 rounded-xl bg-white/90 backdrop-blur shadow-lg border border-slate-200">
          <p className="text-xs font-bold" style={{ color: chapter.color }}>Étape {currentStep + 1} : {exercise.steps[currentStep].title}</p>
          <p className="text-xs text-slate-500 mt-1">{exercise.steps[currentStep].instruction}</p>
        </div>
      )}
    </div>
  );
}