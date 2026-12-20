// LabFramework — AI-driven step-by-step guidance in a fixed sidebar.
// Sequential gameloop: Manipulation → Question → Feedback → Next step.
// Simulator stays centered with maximal space.

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check, Lightbulb, ArrowRight, Save, Hand, HelpCircle, AlertCircle, MousePointerClick, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { DownloadIcon, HintIcon, EyeIcon } from "./LabIcons";
import { Award, CheckCircle2 } from "lucide-react";
import { exportElementToPdf } from "@/lib/exportToPdf";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import LabIntroModal from "./LabIntroModal";
import LabValidationQuiz from "./LabValidationQuiz";

function saveKey(chapter) {
  return `labtutor_${(chapter || "").replace(/\s+/g, "_").toLowerCase()}`;
}
function loadProgress(chapter) {
  try { return JSON.parse(localStorage.getItem(saveKey(chapter)) || "null"); } catch { return null; }
}
function saveProgress(chapter, data) {
  localStorage.setItem(saveKey(chapter), JSON.stringify(data));
}

export default function LabFramework({ steps: providedSteps, recapContent = null, recapTitle = "Labo", children, intro, chapter, concept, subject }) {
  const useProvided = providedSteps && providedSteps.length > 0;
  const [aiSteps, setAiSteps] = useState(useProvided ? providedSteps : null);
  const [loading, setLoading] = useState(!useProvided);
  const [current, setCurrent] = useState(0);
  const [phase, setPhase] = useState("manip"); // "manip" → "question" → "feedback"
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [evaluating, setEvaluating] = useState(false);
  const [done, setDone] = useState([]);
  const [errorSteps, setErrorSteps] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [showRecap, setShowRecap] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizDone, setQuizDone] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const simContainerRef = useRef(null);
  const warningTimerRef = useRef(null);

  // Generate AI steps
  useEffect(() => {
    if (useProvided) return;
    let cancelled = false;
    async function gen() {
      setLoading(true);
      const savedProgress = loadProgress(chapter);
      try {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `Tu es un professeur de sciences (matière : ${subject || "sciences"}) guidant un élève pas-à-pas dans un labo interactif sur le chapitre : "${chapter || recapTitle}".
Génère 4 étapes pédagogiques progressives. Pour chaque étape : un titre court, une instruction claire (ce que l'élève doit manipuler/observer sur le simulateur), une question de validation ouverte, la réponse attendue, et un indice.
Réponds UNIQUEMENT en JSON.`,
          response_json_schema: {
            type: "object",
            properties: {
              steps: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    instruction: { type: "string" },
                    question: { type: "string" },
                    answer: { type: "string" },
                    hint: { type: "string" },
                  },
                },
              },
            },
          },
        });
        if (cancelled) return;
        const list = res?.steps || [];
        setAiSteps(list);
        if (savedProgress && savedProgress.done && savedProgress.current < list.length) {
          setCurrent(savedProgress.current);
          setDone(savedProgress.done || []);
          setErrorSteps(savedProgress.errorSteps || []);
          setPhase(savedProgress.phase || "manip");
        }
      } catch {
        setAiSteps([]);
      }
      setLoading(false);
    }
    gen();
    return () => { cancelled = true; };
  }, [chapter, subject, recapTitle, useProvided]);

  const persist = useCallback((nextCurrent, nextDone, nextPhase, nextErrors) => {
    saveProgress(chapter, { current: nextCurrent, done: nextDone, phase: nextPhase || "manip", errorSteps: nextErrors || [] });
    setSaved(true);
    setTimeout(() => setSaved(false), 1200);
  }, [chapter]);

  // Reset interaction flag whenever a new manipulation phase begins
  useEffect(() => {
    if (phase === "manip") setHasInteracted(false);
  }, [phase, current]);

  // Event delegation — detect any interaction with the simulator (slider drag, +/- click, input change)
  useEffect(() => {
    const container = simContainerRef.current;
    if (!container) return;
    function onInteract() { setHasInteracted(true); }
    container.addEventListener("input", onInteract);
    container.addEventListener("change", onInteract);
    container.addEventListener("click", onInteract);
    return () => {
      container.removeEventListener("input", onInteract);
      container.removeEventListener("change", onInteract);
      container.removeEventListener("click", onInteract);
    };
  }, []);

  // Cleanup warning timer on unmount
  useEffect(() => {
    return () => { if (warningTimerRef.current) clearTimeout(warningTimerRef.current); };
  }, []);

  function confirmManip() {
    setPhase("question");
    persist(current, done, "question", errorSteps);
  }

  async function validateStep() {
    const step = aiSteps[current];
    if (!step) return;
    setEvaluating(true);
    let correct = false;
    let explanation = "";
    let model = step.answer || "";
    try {
      const ev = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un professeur bienveillant (matière : ${subject || "sciences"}). Évalue la réponse de l'élève à une étape du labo. IGNORE l'orthographe, juge uniquement le raisonnement et les notions scientifiques.\n\nÉtape : ${step.title}\nInstruction : ${step.instruction}\nQuestion : ${step.question}\nRéponse attendue : ${step.answer}\nRéponse de l'élève : ${answer}\n\nRéponds en JSON.`,
        response_json_schema: {
          type: "object",
          properties: {
            correct: { type: "boolean" },
            appreciation: { type: "string" },
            model_answer: { type: "string" },
          },
        },
      });
      correct = !!ev.correct;
      if (ev.appreciation) explanation = ev.appreciation;
      if (ev.model_answer) model = ev.model_answer;
    } catch {
      correct = false;
      explanation = "Évaluation indisponible.";
    }
    setFeedback({ correct, explanation, model });
    setPhase("feedback");
    if (correct) {
      const nextDone = [...new Set([...done, current])];
      const nextErrors = errorSteps.filter(i => i !== current);
      setDone(nextDone);
      setErrorSteps(nextErrors);
      persist(current, nextDone, "feedback", nextErrors);
    } else {
      const nextErrors = [...new Set([...errorSteps, current])];
      setErrorSteps(nextErrors);
      persist(current, done, "feedback", nextErrors);
    }
    setEvaluating(false);
  }

  function retryAnswer() {
    setPhase("question");
    setFeedback(null);
    setAnswer("");
  }

  function nextStep() {
    if (current + 1 >= aiSteps.length) { setShowQuiz(true); return; }
    const n = current + 1;
    setCurrent(n);
    setPhase("manip");
    setAnswer("");
    setFeedback(null);
    setShowHint(false);
    persist(n, done, "manip", errorSteps);
  }

  function pursueStep() {
    if (current + 1 >= aiSteps.length) { setShowQuiz(true); return; }
    const n = current + 1;
    setCurrent(n);
    setPhase("manip");
    setAnswer("");
    setFeedback(null);
    setShowHint(false);
    persist(n, done, "manip", errorSteps);
  }

  function goToStep(i) {
    setCurrent(i);
    setPhase(done.includes(i) ? "feedback" : "manip");
    setAnswer("");
    setFeedback(null);
    setShowHint(false);
  }

  async function handleDownloadRecap() {
    setExporting(true);
    try {
      const recapEl = document.getElementById("lab-recap-content");
      if (recapEl) await exportElementToPdf(recapEl, `Recap_${recapTitle.replace(/\s/g, "_")}.pdf`);
    } catch { /* let it bubble */ }
    setExporting(false);
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-purple-500" />
          <p className="text-xs text-muted-foreground font-body">Préparation du guidage pas-à-pas…</p>
        </div>
      </div>
    );
  }

  const step = aiSteps?.[current];
  const isLastStep = current + 1 >= (aiSteps?.length || 0);

  return (
    <div className="flex flex-col md:flex-row h-full">
      {intro !== false && (
        <LabIntroModal
          title={recapTitle}
          chapter={chapter || intro?.chapter}
          concept={concept || intro?.concept}
          subject={subject}
        />
      )}

      {/* ═══ Simulateur (centre, espace maximal) ═══ */}
      <div className="flex-1 min-h-0 min-w-0 relative">
        <div
          ref={simContainerRef}
          className={`absolute inset-0 overflow-auto merci-scroll ${phase === "manip" && !hasInteracted && step ? "lab-manip-pulse" : ""}`}
        >
          {children}
        </div>
        {/* Floating hint — guides the student to manipulate the simulator */}
        <AnimatePresence>
          {phase === "manip" && !hasInteracted && step && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full bg-purple-500/90 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 pointer-events-none"
            >
              <MousePointerClick className="w-3.5 h-3.5" /> Modifie le simulateur pour continuer
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ═══ Sidebar de protocole (droite, fixe) ═══ */}
      {aiSteps && aiSteps.length > 0 && (
        <aside className="w-full md:w-[340px] md:flex-shrink-0 flex flex-col border-l border-purple-200/50 bg-gradient-to-b from-purple-50/80 to-pink-50/60 max-h-[40vh] md:max-h-none">
          {/* ── Header sidebar ── */}
          <div className="px-3 py-2.5 border-b border-purple-200/50 flex items-center justify-between flex-shrink-0">
            <h3 className="font-heading font-bold text-xs text-purple-800 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" /> Protocole guidé
            </h3>
            <span className={`flex items-center gap-1 text-[9px] font-bold ${saved ? "text-purple-600" : "text-muted-foreground"}`}>
              <Save className="w-2.5 h-2.5" /> {saved ? "Sauvegardé" : "Auto"}
            </span>
          </div>

          {/* ── Barre de progression (pills) ── */}
          <div className="px-3 py-2 flex items-center gap-1 overflow-x-auto scrollbar-hide flex-shrink-0 border-b border-purple-100/50">
            {aiSteps.map((s, i) => {
              const isDone = done.includes(i);
              const isError = errorSteps.includes(i);
              const isActive = i === current;
              return (
                <button key={i} onClick={() => goToStep(i)}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-bold whitespace-nowrap transition ${
                    isActive ? "bg-purple-300 text-purple-900 shadow-sm"
                    : isDone ? "bg-emerald-100 text-emerald-600"
                    : isError ? "bg-amber-100 text-amber-600"
                    : "bg-white/60 text-slate-400"
                  }`}>
                  <span className="w-4 h-4 rounded-full flex items-center justify-center text-[8px]">{isDone ? "✓" : isError ? "!" : i + 1}</span>
                  <span className="hidden lg:inline">{s.title}</span>
                </button>
              );
            })}
          </div>

          {/* ── Contenu défilant : étape courante ── */}
          <div className="flex-1 overflow-y-auto merci-scroll px-3 py-3">
            {step && (
              <div>
                {/* Titre étape */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-7 h-7 rounded-full bg-purple-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{current + 1}</span>
                  <h4 className="font-heading font-bold text-sm text-foreground">{step.title}</h4>
                </div>

                {/* ── Phase 1: Manipulation ── */}
                <AnimatePresence mode="wait">
                  {phase === "manip" && (
                    <motion.div key="manip" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                      <div className="rounded-xl p-3 bg-white/70 border-2 border-purple-200 mb-2">
                        <p className="text-[10px] font-bold text-purple-600 mb-1 flex items-center gap-1">
                          <Hand className="w-3 h-3" /> ACTION À RÉALISER
                        </p>
                        <p className="text-xs text-foreground font-body leading-relaxed">{step.instruction}</p>
                      </div>
                      <button onClick={confirmManip}
                        className="w-full py-2.5 rounded-xl font-bold text-xs shadow transition flex items-center justify-center gap-1.5 bg-purple-500 text-white hover:scale-[1.02]">
                        <Check className="w-3.5 h-3.5" /> J'ai fait la manipulation
                      </button>
                      <p className="text-[10px] text-center mt-1.5">
                        {hasInteracted
                          ? <span className="text-emerald-600 font-bold">✓ Manipulation détectée — tu peux valider !</span>
                          : <span className="text-muted-foreground">Manipule d'abord le simulateur, puis valide.</span>}
                      </p>
                    </motion.div>
                  )}

                  {/* ── Phase 2: Question ── */}
                  {phase === "question" && (
                    <motion.div key="question" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                      <div className="rounded-xl p-3 bg-emerald-50/70 border-2 border-emerald-200 mb-2">
                        <p className="text-[10px] font-bold text-emerald-600 mb-1">🎯 QUESTION D'OBSERVATION</p>
                        <p className="text-xs text-foreground font-body leading-relaxed">{step.question}</p>
                      </div>
                      <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Ta réponse / observation…"
                        rows={3} className="w-full px-3 py-2 rounded-xl text-xs font-body border-2 border-purple-200 focus:border-purple-400 outline-none resize-none bg-white mb-2" />
                      <button onClick={validateStep} disabled={!answer.trim() || evaluating}
                        className="w-full py-2.5 rounded-xl font-bold text-xs text-white shadow transition hover:scale-[1.02] disabled:opacity-40 flex items-center justify-center gap-1.5 bg-purple-500">
                        {evaluating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />} Valider ma réponse
                      </button>
                    </motion.div>
                  )}

                  {/* ── Phase 3: Feedback ── */}
                  {phase === "feedback" && feedback && (
                    <motion.div key="feedback" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                      <div className={`flex items-start gap-2 p-2.5 rounded-xl mb-2 ${feedback.correct ? "bg-emerald-50 border-2 border-emerald-200" : "bg-amber-50 border-2 border-amber-200"}`}>
                        {feedback.correct ? <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" /> : <Lightbulb className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />}
                        <p className={`text-xs font-bold ${feedback.correct ? "text-emerald-600" : "text-amber-600"}`}>{feedback.explanation || (feedback.correct ? "Étape validée ! 🎉" : "Presque ! Précise ta réponse.")}</p>
                      </div>
                      <div className="rounded-xl p-2.5 bg-white border-2 border-purple-100 mb-2">
                        <p className="text-[11px] font-bold text-purple-600 mb-0.5">📝 Réponse attendue</p>
                        <p className="text-xs text-foreground font-body">{feedback.model}</p>
                      </div>
                      {feedback.correct ? (
                        <button onClick={nextStep} className="w-full py-2.5 rounded-xl font-bold text-xs text-white shadow transition hover:scale-[1.01] bg-purple-500 flex items-center justify-center gap-1.5">
                          {isLastStep ? "Quiz de validation 🎯" : "Étape suivante"} <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button onClick={retryAnswer} className="flex-1 py-2.5 rounded-xl font-bold text-xs text-white shadow transition hover:scale-[1.01] bg-amber-500 flex items-center justify-center gap-1.5">
                            <RefreshCw className="w-3.5 h-3.5" /> Réessayer
                          </button>
                          <button onClick={pursueStep} className="flex-1 py-2.5 rounded-xl font-bold text-xs text-white shadow transition hover:scale-[1.01] bg-purple-500 flex items-center justify-center gap-1.5">
                            Poursuivre <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Indice ( SOS) */}
                <AnimatePresence>
                  {showHint && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                      className="mt-2 px-3 py-2 rounded-xl bg-yellow-50 border-2 border-yellow-200">
                      <p className="text-xs text-yellow-800 font-body leading-relaxed flex items-start gap-1.5">
                        <HintIcon size={12} className="shrink-0 mt-0.5" />
                        <span>{step.hint || step.instruction}</span>
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* ── Footer sidebar : actions ── */}
          <div className="px-3 py-2.5 border-t border-purple-200/50 flex-shrink-0 space-y-1.5">
            <button onClick={() => setShowHint(!showHint)} className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-yellow-200 text-yellow-800 text-[11px] font-bold hover:bg-yellow-300 transition">
              <HintIcon size={12} /> Indice
            </button>
            <div className="flex gap-1.5">
              <button onClick={() => setShowQuiz(true)} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-bold transition ${quizDone ? "bg-emerald-200 text-emerald-900" : "bg-purple-200 text-purple-900 hover:bg-purple-300"}`}>
                {quizDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Award className="w-3.5 h-3.5" />} {quizDone ? "Quiz validé" : "Quiz"}
              </button>
              <button onClick={() => setShowRecap(true)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-pink-200 text-pink-900 text-[11px] font-bold hover:bg-pink-300 transition">
                <EyeIcon size={12} /> Récap
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Validation quiz modal */}
      <Dialog open={showQuiz} onOpenChange={(open) => { setShowQuiz(open); if (!open) setQuizDone(true); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-purple-700">🎯 Quiz de Validation — {recapTitle}</DialogTitle>
          </DialogHeader>
          <LabValidationQuiz
            title={recapTitle}
            chapter={chapter}
            subject={subject}
            onClose={() => { setShowQuiz(false); setQuizDone(true); setShowRecap(true); }}
          />
        </DialogContent>
      </Dialog>

      {/* Recap modal */}
      <Dialog open={showRecap} onOpenChange={setShowRecap}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-pink-800">📋 Récap — {recapTitle}</DialogTitle>
          </DialogHeader>
          <div className="mt-2">
            {recapContent || <p className="text-slate-500 text-sm">Aucun récap disponible.</p>}
          </div>
          <div className="flex justify-end gap-2 mt-4 pt-3 border-t">
            <button onClick={() => setShowRecap(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold hover:bg-slate-200 transition">Fermer</button>
            <button onClick={handleDownloadRecap} disabled={exporting} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-200 text-yellow-800 text-xs font-bold hover:bg-yellow-300 transition disabled:opacity-50">
              <DownloadIcon size={14} /> {exporting ? "…" : "Télécharger le PDF"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Hidden recap content for PDF export */}
      {recapContent && (
        <div id="lab-recap-content" style={{ position: "absolute", left: "-9999px", top: 0, width: "800px" }}>
          {recapContent}
        </div>
      )}

      {/* Toast warning — manipulation not done */}
      <AnimatePresence>
        {showWarning && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-xl bg-amber-500 text-white text-sm font-bold shadow-2xl flex items-center gap-2 max-w-[90vw]"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            Tu n'as pas encore manipulé le simulateur ! Modifie les contrôles pour continuer.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}