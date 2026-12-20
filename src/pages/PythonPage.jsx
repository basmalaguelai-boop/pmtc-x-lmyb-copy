import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Award, ChevronRight, RefreshCw, Loader2, Lightbulb, Wand2, KeyRound, Replace, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { LEVELS } from "@/lib/pythonCurriculum";
import { friendlyError } from "@/lib/pythonErrors";
import { usePyodide } from "@/hooks/usePyodide";
import CodeEditor from "@/components/python/CodeEditor";
import LessonPanel from "@/components/python/LessonPanel";
import ExercisePanel from "@/components/python/ExercisePanel";
import PythonTerminal from "@/components/python/PythonTerminal";
import CorrectionCompare from "@/components/python/CorrectionCompare";
import { useLanguage } from "@/lib/LanguageContext";

function normalize(s) {
  const lines = (s || "").replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+$/, ""));
  while (lines.length && lines[lines.length - 1] === "") lines.pop();
  return lines.join("\n");
}

export default function PythonPage() {
  const { t } = useLanguage();
  const [currentId, setCurrentId] = useState(() => localStorage.getItem("python_current") || LEVELS[0].id);
  const level = useMemo(() => LEVELS.find((l) => l.id === currentId) || LEVELS[0], [currentId]);

  const [exerciseIndex, setExerciseIndex] = useState(0);
  const exercise = level.exercises[exerciseIndex];

  const [step, setStep] = useState("lesson");
  const [code, setCode] = useState(() => localStorage.getItem(`python_code_${currentId}_0`) || exercise.starter);
  const [output, setOutput] = useState(null);
  const [verdict, setVerdict] = useState(null);
  const [hints, setHints] = useState(0);
  const [quizPassed, setQuizPassed] = useState(() => localStorage.getItem(`python_quiz_${currentId}`) === "1");
  const [solved, setSolved] = useState(() => { try { return JSON.parse(localStorage.getItem("python_solved") || "{}"); } catch { return {}; } });
  const [attempts, setAttempts] = useState(0);
  const [hintsInjected, setHintsInjected] = useState(false);
  const [injecting, setInjecting] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [studentSnapshot, setStudentSnapshot] = useState("");
  const [lastErrorLine, setLastErrorLine] = useState(null);
  const [lastErrorRaw, setLastErrorRaw] = useState(null);

  const py = usePyodide();

  const solvedKey = `${level.id}:${exerciseIndex}`;
  const currentSolved = !!solved[solvedKey];
  const completedLevels = useMemo(
    () => LEVELS.filter((l) => l.exercises.every((_, i) => solved[`${l.id}:${i}`])).map((l) => l.id),
    [solved]
  );

  // On level change: back to lesson, first sub-exercise, reset quiz state.
  useEffect(() => {
    setStep("lesson");
    setExerciseIndex(0);
    setQuizPassed(localStorage.getItem(`python_quiz_${level.id}`) === "1");
    localStorage.setItem("python_current", level.id);
  }, [level.id]);

  // On (level, exercise) change: reset workspace + load saved/starter code.
  useEffect(() => {
    const ex = level.exercises[exerciseIndex];
    setCode(localStorage.getItem(`python_code_${level.id}_${exerciseIndex}`) || ex.starter);
    setOutput(null);
    setVerdict(null);
    setHints(0);
    setAttempts(0);
    setHintsInjected(false);
    setCompareMode(false);
    setStudentSnapshot("");
    setLastErrorLine(null);
    setLastErrorRaw(null);
  }, [level.id, exerciseIndex]);

  function persistCode(next) {
    setCode(next);
    localStorage.setItem(`python_code_${level.id}_${exerciseIndex}`, next);
  }

  function setSolvedKey(key, val) {
    const ns = { ...solved, [key]: val };
    setSolved(ns);
    localStorage.setItem("python_solved", JSON.stringify(ns));
  }

  function onQuizPass() {
    setQuizPassed(true);
    localStorage.setItem(`python_quiz_${level.id}`, "1");
  }

  function onHint() {
    setHints((h) => Math.min(h + 1, exercise.hints.length));
  }

  // Single Exécuter: runs the code and validates the output silently.
  async function handleRun() {
    const lineCount = code.split("\n").length;
    setOutput({ status: "loading", text: "⏳ Lancement de l'interpréteur Python…" });
    const res = await py.run(code);
    if (res.error) {
      const { line } = friendlyError(res.error);
      setOutput({ status: "error", text: res.output, rawError: res.error, lineCount });
      setLastErrorLine(line && (!lineCount || line <= lineCount) ? line : null);
      setLastErrorRaw(res.error);
      setVerdict(null);
      setAttempts((a) => a + 1);
      return;
    }
    setOutput({ status: "ok", text: res.output || "(aucune sortie)" });
    setLastErrorLine(null);
    setLastErrorRaw(null);
    const got = normalize(res.output);
    const want = normalize(exercise.expected);
    if (got === want) {
      setVerdict("success");
      setAttempts(0);
      confetti({ particleCount: 130, spread: 75, origin: { y: 0.6 } });
      setSolvedKey(solvedKey, true);
    } else {
      setVerdict("wrong");
      setAttempts((a) => a + 1);
    }
  }

  // Dynamic inline hints: ask the LLM to analyze the student's actual code and
  // the real error, and return a per-line hint for EACH faulty line. No canned
  // text — the hints reflect the real mistake.
  async function injectInlineHint() {
    setInjecting(true);
    const numbered = code.split("\n").map((l, i) => `${i + 1}: ${l}`).join("\n");
    const errorContext = lastErrorRaw
      ? `Erreur Python : ${lastErrorRaw}`
      : "Aucune erreur d'exécution, mais la sortie est incorrecte.";
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un tuteur Python bienveillant pour un élève. Analyse le code ci-dessous et l'erreur réelle, puis génère des indices dynamiques.

Code de l'élève (numéroté) :
${numbered}

${errorContext}
Sortie attendue : ${exercise.expected}

Identifie TOUTES les lignes fautes (numéros à partir de 1). Pour chaque ligne fautive, donne un indice court, simple, en français, qui guide vers la correction SANS donner la réponse exacte (pas de code complet). Un indice par ligne fautive.

Réponds en JSON : { "hints": [ { "line": 3, "hint": "..." } ] }`,
        response_json_schema: {
          type: "object",
          properties: {
            hints: {
              type: "array",
              items: {
                type: "object",
                properties: { line: { type: "number" }, hint: { type: "string" } },
                required: ["line", "hint"],
              },
            },
          },
          required: ["hints"],
        },
      });
      const hintsArr = Array.isArray(res?.hints) ? res.hints : [];
      const lines = code.split("\n");
      let changed = false;
      hintsArr.forEach(({ line, hint }) => {
        const idx = (line || 0) - 1;
        if (idx >= 0 && idx < lines.length && !lines[idx].includes("# 💡 INDICE") && hint) {
          lines[idx] = `${lines[idx]}  # 💡 INDICE : ${hint}`;
          changed = true;
        }
      });
      if (changed) persistCode(lines.join("\n"));
    } catch {
      // Fallback: annotate using the REAL error detail (still dynamic, not canned).
      if (lastErrorRaw) {
        const { line, type, detail } = friendlyError(lastErrorRaw);
        const target = (line && line <= code.split("\n").length ? line : null);
        if (target) {
          const lines = code.split("\n");
          if (!lines[target - 1].includes("# 💡 INDICE")) {
            lines[target - 1] = `${lines[target - 1]}  # 💡 INDICE : ${type} — ${detail}`;
            persistCode(lines.join("\n"));
          }
        }
      }
    }
    setHintsInjected(true);
    setInjecting(false);
  }

  // Last resort: open the side-by-side correction view (does NOT overwrite code).
  function showCorrection() {
    setStudentSnapshot(code);
    setCompareMode(true);
    setVerdict("corrected");
    setSolvedKey(solvedKey, true);
  }

  // Replace the student's code with the clean solution.
  function replaceWithSolution() {
    persistCode(exercise.solution);
    setCompareMode(false);
    setVerdict("corrected");
  }

  // Functional "next": next sub-exercise, or next level when last exercise done.
  function next() {
    if (exerciseIndex < level.exercises.length - 1) {
      setExerciseIndex(exerciseIndex + 1);
    } else {
      const idx = LEVELS.findIndex((l) => l.id === currentId);
      if (idx < LEVELS.length - 1) {
        setCurrentId(LEVELS[idx + 1].id);
        setExerciseIndex(0);
      }
    }
  }

  function resetCode() {
    persistCode(exercise.starter);
    setOutput(null);
    setVerdict(null);
    setAttempts(0);
    setHintsInjected(false);
    setCompareMode(false);
    setStudentSnapshot("");
    setLastErrorLine(null);
    setLastErrorRaw(null);
  }

  const isLastLevel = LEVELS.findIndex((l) => l.id === currentId) === LEVELS.length - 1;
  const isLastExercise = exerciseIndex === level.exercises.length - 1;
  const canAdvance = currentSolved || verdict === "success" || verdict === "corrected";
  const canShowHints = attempts >= 3 && !hintsInjected && !compareMode;
  const canShowCorrection = hintsInjected && attempts >= 4 && !compareMode;

  return (
    <div className="min-h-full bg-background">
      {/* Header + level tabs */}
      <div className="px-4 lg:px-6 py-4 border-b border-border bg-card/80 backdrop-blur">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="font-heading text-xl lg:text-2xl font-bold text-foreground">{t("page.python.title")}</h1>
            <p className="text-xs text-muted-foreground font-body">{t("page.python.subtitle")}</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full" style={{ background: "hsl(var(--warning) / 0.15)", color: "hsl(var(--warning))" }}>
            <Award className="w-3.5 h-3.5" /> {completedLevels.length}/{LEVELS.length} {t("page.python.completed")}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {LEVELS.map((l) => {
            const done = completedLevels.includes(l.id);
            const active = l.id === currentId;
            return (
              <button
                key={l.id}
                onClick={() => setCurrentId(l.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition border-2 ${
                  active
                    ? "bg-primary text-primary-foreground border-primary shadow"
                    : done
                    ? "bg-success/10 text-foreground border-success/30 hover:bg-success/20"
                    : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                }`}
              >
                <span>{l.emoji}</span>
                {l.order}. {l.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1 — Course + Quiz */}
      {step === "lesson" && (
        <div className="max-w-2xl mx-auto p-4 lg:p-6">
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <LessonPanel
              level={level}
              quizPassed={quizPassed}
              onQuizPass={onQuizPass}
              onContinue={() => setStep("exercise")}
            />
          </div>
        </div>
      )}

      {/* STEP 2 — Exercise workspace */}
      {step === "exercise" && (
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-3 p-3 lg:p-4 h-[calc(100vh-150px)]">
          {/* Left — instructions + manual hints */}
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden min-h-[200px] lg:min-h-0">
            <ExercisePanel
              exercise={exercise}
              index={exerciseIndex}
              total={level.exercises.length}
              level={level}
              hints={hints}
              onHint={onHint}
              onBack={() => setStep("lesson")}
            />
          </div>

          {/* Right — editor/compare + terminal + sticky action footer */}
          <div className="flex flex-col gap-2 min-h-[200px] h-full">
            <div className="flex items-center justify-between px-1 flex-shrink-0">
              <p className="text-xs font-bold text-muted-foreground">
                {compareMode
                  ? `${t("page.python.correctionMode")} — ${level.title}`
                  : `${t("page.python.editor")} — ${level.title} · ${t("page.python.exercise")} ${exerciseIndex + 1}/${level.exercises.length}`}
              </p>
              <div className="flex items-center gap-3">
                {py.status === "loading" && (
                  <span className="flex items-center gap-1 text-xs text-warning font-body">
                    <Loader2 className="w-3 h-3 animate-spin" /> Pyodide…
                  </span>
                )}
                {!compareMode && (
                  <button onClick={resetCode} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary font-body">
                    <RefreshCw className="w-3 h-3" /> {t("page.python.reset")}
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable workspace */}
            <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
              {compareMode ? (
                <div className="flex-1 min-h-[300px]">
                  <CorrectionCompare
                    studentCode={studentSnapshot}
                    solutionCode={exercise.solution}
                    explanation={exercise.explanation}
                  />
                </div>
              ) : (
                <>
                  <div className="min-h-[260px] flex-1">
                    <CodeEditor value={code} onChange={persistCode} />
                  </div>

                  {/* Dynamic inline hint injection (after 3 failures) */}
                  {canShowHints && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-300 flex-shrink-0"
                    >
                      <p className="text-xs text-amber-800 font-body flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5" /> {t("page.python.hintPrompt")}
                      </p>
                      <button
                        onClick={injectInlineHint}
                        disabled={injecting}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow disabled:opacity-60"
                      >
                        {injecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                        {injecting ? t("page.python.analyzing") : t("page.python.injectHint")}
                      </button>
                    </motion.div>
                  )}

                  {/* Last-resort correction */}
                  {canShowCorrection && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-300 flex-shrink-0"
                    >
                      <p className="text-xs text-rose-800 font-body">{t("page.python.correctionPrompt")}</p>
                      <button
                        onClick={showCorrection}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold transition shadow"
                      >
                        <KeyRound className="w-3.5 h-3.5" /> {t("page.python.viewCorrection")}
                      </button>
                    </motion.div>
                  )}

                  {/* Terminal (raw output / raw error) */}
                  <div className="h-[220px] min-h-[200px] flex-shrink-0">
                    <PythonTerminal output={output} onRun={handleRun} />
                  </div>
                </>
              )}
            </div>

            {/* Sticky action footer — always visible & clickable */}
            <div className="flex-shrink-0 border-t border-border bg-card/80 backdrop-blur px-2 py-2 flex items-center justify-between gap-2 rounded-b-xl">
              <div className="min-w-0">
                {verdict === "success" && <p className="text-xs font-bold text-success truncate">{t("page.python.success")}</p>}
                {verdict === "wrong" && <p className="text-xs font-bold text-warning truncate">{t("page.python.wrong")}</p>}
                {verdict === "corrected" && <p className="text-xs font-bold text-primary truncate">{t("page.python.corrected")}</p>}
                {!verdict && <p className="text-xs text-muted-foreground truncate">{t("page.python.runPrompt")}</p>}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {compareMode && (
                  <button
                    onClick={replaceWithSolution}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition shadow"
                  >
                    <Replace className="w-3.5 h-3.5" /> {t("page.python.replace")}
                  </button>
                )}
                {canAdvance && !(isLastLevel && isLastExercise) && (
                  <button
                    onClick={next}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:opacity-90 text-primary-foreground text-sm font-bold transition shadow"
                  >
                    {isLastExercise ? t("page.python.nextLevel") : t("page.python.nextExercise")} <ChevronRight className="w-4 h-4" />
                  </button>
                )}
                {canAdvance && isLastLevel && isLastExercise && (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-success px-2">
                    <Check className="w-3.5 h-3.5" /> {t("page.python.allDone")}
                  </span>
                )}
              </div>
            </div>

            {py.status === "error" && (
              <p className="text-xs text-destructive font-body px-1">⚠️ Impossible de charger Pyodide (vérifie ta connexion). Réessaie en exécutant.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}