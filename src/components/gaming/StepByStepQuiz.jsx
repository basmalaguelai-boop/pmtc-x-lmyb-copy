import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Loader2, Check, X, Lightbulb, ArrowRight, ArrowLeft, RefreshCw, Eye, ChevronDown, Download, BookOpen } from "lucide-react";
import { jsPDF } from "jspdf";

const SUBJECT_NAMES = { maths: "mathématiques", spc: "sciences physiques et chimiques", physique: "physique-chimie", svt: "sciences de la vie et de la Terre" };

function downloadExercisePDF(q, level, subject, mode) {
  const doc = new jsPDF();
  let y = 20;
  doc.setFontSize(16); doc.setFont(undefined, "bold");
  doc.text("Exercice Type " + (mode === "bac" ? "Bac" : "Brevet") + " — " + level.name, 20, y); y += 8;
  doc.setFontSize(10); doc.setFont(undefined, "normal");
  doc.text("Matiere: " + (SUBJECT_NAMES[subject] || subject), 20, y); y += 6;
  if (q.source) { doc.text("Source: " + q.source, 20, y); y += 6; }
  y += 4;
  doc.setFontSize(12); doc.setFont(undefined, "bold");
  doc.text("Enonce:", 20, y); y += 7;
  doc.setFontSize(10); doc.setFont(undefined, "normal");
  const exLines = doc.splitTextToSize(q.question, 170);
  doc.text(exLines, 20, y); y += exLines.length * 5 + 6;
  doc.setFontSize(12); doc.setFont(undefined, "bold");
  doc.text("Correction:", 20, y); y += 7;
  doc.setFontSize(10); doc.setFont(undefined, "normal");
  q.steps.forEach((step, i) => {
    const sLines = doc.splitTextToSize("Etape " + (i + 1) + ": " + step, 170);
    if (y + sLines.length * 5 > 280) { doc.addPage(); y = 20; }
    doc.text(sLines, 20, y); y += sLines.length * 5 + 3;
  });
  y += 4;
  doc.setFontSize(11); doc.setFont(undefined, "bold");
  doc.text("Reponse finale: " + q.answer, 20, y);
  doc.save("brevet_" + level.id + ".pdf");
}

export default function StepByStepQuiz({ level, subject, mode, gradeLevel, onComplete, onBack }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showSteps, setShowSteps] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState(null);
  const [evaluating, setEvaluating] = useState(false);
  const [score, setScore] = useState(0);
  const isAnnalesMode = mode === "brevet" || mode === "bac";
  const examLabel = mode === "bac" ? "Bac" : "Brevet";

  useEffect(() => { generate(); }, []);

  async function generate() {
    setLoading(true);
    try {
      const isAnnales = mode === "brevet" || mode === "bac";
      const examType = mode === "bac" ? "Bac" : "Brevet";
      const gradeLabel = gradeLevel === "2nde" ? "2nde" : gradeLevel === "1re" || gradeLevel === "Ter" ? "Terminale" : gradeLevel || "3e";
      const prompt = isAnnales
        ? `Recherche sur Internet des EXERCICES TYPE ${examType.toUpperCase()} REELS (annales officielles, sujets d'examen) de niveau ${gradeLabel} sur: ${level.topics.join(", ")}. Pour chaque exercice: l'enonce complet d'un vrai sujet d'examen, la source (annee et origine), une correction detaillee etape par etape, et la reponse finale. Reponds UNIQUEMENT en JSON:`
        : `Tu es un professeur de ${SUBJECT_NAMES[subject]} pour des élèves de niveau ${gradeLabel}. Génère 8 QUESTIONS sur: ${level.topics.join(", ")}. Difficulté: ${level.difficulty}. Pour chaque question: un énoncé clair adapté au niveau ${gradeLabel}, la réponse finale, et les étapes de raisonnement intermédiaires (3-5 étapes). Réponds UNIQUEMENT en JSON:`;

      const res = await base44.integrations.Core.InvokeLLM({
        prompt,
        add_context_from_internet: isAnnales,
        model: isAnnales ? "gemini_3_flash" : undefined,
        response_json_schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  answer: { type: "string" },
                  steps: { type: "array", items: { type: "string" } },
                  hint: { type: "string" },
                  source: { type: "string" },
                },
              },
            },
          },
        },
      });
      setQuestions(res.questions || []);
    } catch { setQuestions([]); }
    setLoading(false);
  }

  function normalize(s) {
    return String(s || "").toLowerCase().trim().replace(/\s+/g, " ").replace(/[.,;!?]$/g, "");
  }

  async function checkAnswer() {
    const q = questions[currentQ];
    if (!q) return;
    if (mode === "ai") {
      setEvaluating(true);
      try {
        const ev = await base44.integrations.Core.InvokeLLM({
          prompt: `Tu es un professeur bienveillant de ${SUBJECT_NAMES[subject]} (niveau ${gradeLevel || "3e"}). Évalue la réponse de l'élève ci-dessous. IGNORE les fautes d'orthographe, juge uniquement le fond, le raisonnement et les notions scientifiques/mathématiques.\n\nQuestion: ${q.question}\nRéponse attendue (référence): ${q.answer}\nRéponse de l'élève: ${answer}\n\nRends une appréciation constructive et un score /100. "validated" = les bons éléments et notions trouvés par l'élève, "missing" = les mots-clés ou arguments manquants pour avoir 100% au Brevet, "model_answer" = une formulation parfaite, claire et synthétique. Réponds en JSON.`,
          response_json_schema: {
            type: "object",
            properties: {
              score: { type: "number" },
              correct: { type: "boolean" },
              appreciation: { type: "string" },
              validated: { type: "array", items: { type: "string" } },
              missing: { type: "array", items: { type: "string" } },
              model_answer: { type: "string" },
            },
          },
        });
        setResult(ev);
        if (ev.correct) setScore(s => s + 1);
      } catch {
        setResult({ correct: false, score: 0, appreciation: "Évaluation indisponible.", validated: [], missing: ["Réessaie ou consulte l'étape par étape."], model_answer: q.answer });
      }
      setEvaluating(false);
    } else {
      const correct = normalize(answer) === normalize(q.answer) ||
        (parseFloat(answer) && Math.abs(parseFloat(answer) - parseFloat(q.answer)) < 0.01);
      setResult(correct ? "correct" : "wrong");
      if (correct) setScore(s => s + 1);
    }
  }

  function nextQuestion() {
    if (currentQ + 1 >= questions.length) {
      // Level complete if score >= 2 out of 3 (66%)
      if (score >= Math.ceil(questions.length * 0.6)) onComplete();
      else {
        // Failed — reset
        setCurrentQ(0); setAnswer(""); setResult(null); setShowSteps(false); setShowHint(false); setScore(0);
        generate();
      }
      return;
    }
    setCurrentQ(i => i + 1);
    setAnswer(""); setResult(null); setShowSteps(false); setShowHint(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin mb-3" style={{ color: level.color }} />
          <p className="text-sm font-body text-muted-foreground">{isAnnalesMode ? `Recherche d'annales ${examLabel} réelles…` : "Génération de questions IA…"}</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-4">Impossible de générer les questions. Réessaie.</p>
          <button onClick={onBack} className="px-5 py-3 rounded-2xl font-bold text-sm bg-card border-2 border-border text-muted-foreground">Retour</button>
        </div>
      </div>
    );
  }

  const q = questions[currentQ];
  const isLast = currentQ + 1 >= questions.length;

  return (
    <div className="min-h-screen p-6 lg:p-10">
      <div className="max-w-2xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-4 bg-card border-2 border-border hover:border-slate-300 text-muted-foreground transition">
          <ArrowLeft className="w-4 h-4" /> Changer de mode
        </button>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-4">
          {questions.map((_, i) => (
            <div key={i} className="flex-1 h-2 rounded-full" style={{ background: i < currentQ ? level.color : i === currentQ ? level.color + "60" : "hsl(var(--muted))" }} />
          ))}
        </div>
        <p className="text-xs text-muted-foreground font-body mb-4">Question {currentQ + 1} / {questions.length} · Score : {score}</p>

        {/* Question card */}
        <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="rounded-3xl bg-card shadow-xl border-2 border-border p-6">
          <div className="flex items-start gap-2 mb-4">
            <span className="text-2xl flex-shrink-0">{level.emoji}</span>
            <p className="text-sm font-body text-foreground leading-relaxed">{q.question}</p>
          </div>

          {/* Answer input */}
          {mode === "ai" && !result && (
            <div className="space-y-3">
              <textarea
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                placeholder="Écris ta réponse en toute liberté — l'IA évaluera ton raisonnement, pas l'orthographe."
                rows={3}
                className="w-full px-4 py-3 rounded-2xl text-sm font-body border-2 border-border focus:border-primary outline-none resize-none bg-card"
                autoFocus
              />
              <div className="flex gap-2">
                <button onClick={checkAnswer} disabled={!answer.trim() || evaluating} className="flex-1 py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02] disabled:opacity-40 flex items-center justify-center gap-2" style={{ background: level.color }}>
                  {evaluating ? <><Loader2 className="w-4 h-4 animate-spin" /> Évaluation IA…</> : "Valider ma réponse"}
                </button>
                <button onClick={() => setShowHint(!showHint)} className="px-4 py-3 rounded-2xl font-bold text-sm bg-amber-50 text-amber-600 border-2 border-amber-200 transition">
                  <Lightbulb className="w-4 h-4" />
                </button>
              </div>
              {showHint && q.hint && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="rounded-2xl p-3 bg-amber-50 border-2 border-amber-200">
                  <p className="text-xs font-body text-amber-700">💡 {q.hint}</p>
                </motion.div>
              )}
            </div>
          )}

          {/* Result — évaluation IA (3 points : validé / à ajouter / exemple parfait) */}
          {result && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-3">
              {(() => {
                const ev = typeof result === "object" ? result : null;
                if (ev) {
                  return (
                    <>
                      <div className={`flex items-center gap-2 p-3 rounded-2xl ${ev.correct ? "bg-green-500/10 border-2 border-green-500/30" : "bg-amber-500/10 border-2 border-amber-500/30"}`}>
                        {ev.correct ? <Check className="w-5 h-5 text-green-500" /> : <Lightbulb className="w-5 h-5 text-amber-500" />}
                        <p className={`text-sm font-bold ${ev.correct ? "text-green-600" : "text-amber-600"}`}>
                          {ev.appreciation || (ev.correct ? "Bonne réponse ! 🎉" : "Presque ! Construis ta réponse.")}
                        </p>
                        <span className="ml-auto text-xs font-bold px-2 py-1 rounded-full" style={{ background: level.color + "22", color: level.color }}>{ev.score ?? 0}/100</span>
                      </div>
                      <div className="rounded-2xl p-3 bg-card border-2 border-green-500/20">
                        <p className="text-xs font-bold text-green-600 mb-1">✅ Ce qui est validé</p>
                        <ul className="text-xs font-body text-foreground list-disc pl-4 space-y-0.5">
                          {(ev.validated || []).length ? ev.validated.map((v, i) => <li key={i}>{v}</li>) : <li className="text-muted-foreground">Rien encore — précise ta réponse.</li>}
                        </ul>
                      </div>
                      <div className="rounded-2xl p-3 bg-card border-2 border-amber-500/20">
                        <p className="text-xs font-bold text-amber-600 mb-1">💡 Ce qu'il faut ajouter</p>
                        <ul className="text-xs font-body text-foreground list-disc pl-4 space-y-0.5">
                          {(ev.missing || []).length ? ev.missing.map((v, i) => <li key={i}>{v}</li>) : <li className="text-muted-foreground">Rien à ajouter, bravo !</li>}
                        </ul>
                      </div>
                      <div className="rounded-2xl p-3 bg-card border-2 border-primary/20">
                        <p className="text-xs font-bold mb-1" style={{ color: level.color }}>📝 Exemple de réponse parfaite</p>
                        <p className="text-xs font-body text-foreground leading-relaxed">{ev.model_answer || q.answer}</p>
                      </div>
                    </>
                  );
                }
                return (
                  <div className={`flex items-center gap-2 p-3 rounded-2xl ${result === "correct" ? "bg-green-500/10 border-2 border-green-500/30" : "bg-red-500/10 border-2 border-red-500/30"}`}>
                    {result === "correct" ? <Check className="w-5 h-5 text-green-500" /> : <X className="w-5 h-5 text-red-500" />}
                    <p className={`text-sm font-bold ${result === "correct" ? "text-green-600" : "text-red-600"}`}>{result === "correct" ? "Correct ! 🎉" : "Pas tout à fait…"}</p>
                  </div>
                );
              })()}
              <button onClick={nextQuestion} className="w-full py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02]" style={{ background: level.color }}>
                {isLast ? (score >= Math.ceil(questions.length * 0.6) ? "Terminer le niveau 🏆" : "Recommencer") : "Question suivante →"}
              </button>
            </motion.div>
          )}

          {/* Brevet mode — real exam exercises with source, correction + PDF download */}
          {isAnnalesMode && !result && (
            <div className="space-y-3">
              {q.source && (
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200">
                  <BookOpen className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                  <p className="text-[11px] font-body text-amber-700">Source : {q.source}</p>
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={() => setShowSteps(!showSteps)} className="flex-1 py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02] flex items-center justify-center gap-1.5" style={{ background: level.color }}>
                  <Eye className="w-4 h-4" /> {showSteps ? "Masquer" : "Voir la correction"}
                </button>
                <button onClick={() => downloadExercisePDF(q, level, subject, mode)} className="px-4 py-3 rounded-2xl font-bold text-sm bg-muted text-muted-foreground border-2 border-border transition hover:scale-[1.02] flex items-center gap-1.5">
                  <Download className="w-4 h-4" /> PDF
                </button>
              </div>
              {showSteps && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-2">
                  {q.steps.map((step, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.2 }} className="rounded-xl p-3 bg-muted border border-border">
                      <p className="text-xs font-body text-muted-foreground"><strong className="text-violet-600">Étape {i + 1}:</strong> {step}</p>
                    </motion.div>
                  ))}
                  <div className="rounded-xl p-3 bg-green-50 border border-green-200">
                    <p className="text-xs font-body text-muted-foreground"><strong className="text-green-600">Réponse finale:</strong> {q.answer}</p>
                  </div>
                </motion.div>
              )}
              <button onClick={nextQuestion} className="w-full py-3 rounded-2xl font-bold text-sm bg-green-500 text-white shadow-lg transition hover:scale-[1.02]">
                {isLast ? "J'ai compris — Terminer 🏆" : "Exercice suivant →"}
              </button>
            </div>
          )}

          {/* Step-by-step for AI mode */}
          {mode === "ai" && !result && (
            <button onClick={() => setShowSteps(!showSteps)} className="mt-3 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-2xl text-xs font-bold text-violet-600 bg-violet-50 border-2 border-violet-100 hover:bg-violet-100 transition">
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSteps ? "rotate-180" : ""}`} />
              Voir l'étape par étape
            </button>
          )}
          {mode === "ai" && showSteps && !result && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-2 space-y-2">
              {q.steps.map((step, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }} className="rounded-xl p-3 bg-muted border border-border">
                  <p className="text-xs font-body text-muted-foreground"><strong className="text-violet-600">Étape {i + 1}:</strong> {step}</p>
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}