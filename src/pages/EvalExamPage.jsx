import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Timer, Download, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { generateEvaluation, gradePaperCopy } from "@/lib/evaluation";
import { buildEvaluationPdf } from "@/lib/evaluationPdf";
import { fileToCopyImages } from "@/lib/copyImages";
import { uploadCopyImage } from "@/lib/copyUpload";
import { saveCorrection } from "@/lib/correctionHistory";
import EvalSettings, { defaultExerciseTypes } from "@/components/tutor/evaluation/EvalSettings";
import CorrectionHistory from "@/components/tutor/evaluation/CorrectionHistory";
import ExamPaper from "@/components/tutor/evaluation/ExamPaper";
import ExamTimer from "@/components/tutor/evaluation/ExamTimer";
import ExamAnswerSheet from "@/components/tutor/evaluation/ExamAnswerSheet";
import AnnotatedPages from "@/components/tutor/evaluation/AnnotatedPages";
import CopyCorrectionResult from "@/components/tutor/evaluation/CopyCorrectionResult";
import * as FR from "@/lib/curriculum";
import * as US from "@/lib/curriculumUS";

const FALLBACK_SUBJECTS = ["Mathématiques", "Français", "Histoire-Géographie", "SVT", "Physique-Chimie", "Philosophie", "Anglais", "SES"];

// Espace examen : le sujet s'affiche en grand comme une vraie feuille, le
// chronomètre tourne à côté, l'élève répond exercice par exercice (clavier ou
// voix) ou photographie sa copie à la fin. La correction repart du sujet.
export default function EvalExamPage() {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  const level = profile?.level || "";
  const data = profile?.school_system === "american" ? US : FR;

  const [step, setStep] = useState("setup");
  const [subject, setSubject] = useState("");
  const [chapter, setChapter] = useState("");
  const [pap, setPap] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [answers, setAnswers] = useState({});
  const [files, setFiles] = useState([]);
  const [pages, setPages] = useState([]);
  const [result, setResult] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [error, setError] = useState(null);
  const [evalType, setEvalType] = useState("sommative");
  const [difficulty, setDifficulty] = useState("moyen");
  const [course, setCourse] = useState("");
  const [exerciseTypes, setExerciseTypes] = useState(() =>
    defaultExerciseTypes("", { level, evalType: "sommative", schoolSystem: profile?.school_system }),
  );
  const [histKey, setHistKey] = useState(0);

  const subjects = (level && data.getSubjectsForLevel(level)) || FALLBACK_SUBJECTS;
  const chapters = subject ? data.getChaptersForSubject(subject, level) || [] : [];

  useEffect(() => {
    if (step !== "exam" || result || remaining <= 0) return;
    const t = setTimeout(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearTimeout(t);
  }, [step, remaining, result]);

  async function start() {
    if (!subject || busy) return;
    setBusy(true);
    setError(null);
    setStep("loading");
    try {
      const ev = await generateEvaluation({
        subject,
        level,
        chapter: chapter.trim(),
        courseExcerpt: course.trim(),
        difficulty,
        evalType,
        exerciseTypes,
        schoolSystem: profile?.school_system || "french",
      });
      const secs = Math.round((ev.duree_minutes || 30) * 60 * (pap ? 4 / 3 : 1));
      setEvaluation(ev);
      setAnswers({});
      setFiles([]);
      setPages([]);
      setResult(null);
      setTotal(secs);
      setRemaining(secs);
      setStep("exam");
    } catch {
      setError("Je n'ai pas pu préparer le sujet. Réessaie dans un instant.");
      setStep("setup");
    } finally {
      setBusy(false);
    }
  }

  function focusQuestion(numero) {
    const el = document.getElementById(`answer-${numero}`);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    el?.focus({ preventScroll: true });
  }

  function answer(numero, text, append = false) {
    setAnswers((prev) => ({
      ...prev,
      [numero]: append ? `${prev[numero] ? `${prev[numero]} ` : ""}${text}` : text,
    }));
  }

  async function download() {
    if (!evaluation) return;
    setPdfBusy(true);
    try {
      await buildEvaluationPdf({
        evaluation,
        includeSujet: true,
        includeCorrige: false,
        fileName: `${evaluation.titre}-sujet`,
      });
    } finally {
      setPdfBusy(false);
    }
  }

  async function submit() {
    if (busy) return;
    const answersText = (evaluation?.questions || [])
      .filter((q) => answers[q.numero]?.trim())
      .map((q) => `Exercice ${q.numero} : ${answers[q.numero].trim()}`)
      .join("\n\n");
    if (!answersText && !files.length) {
      setError("Réponds à au moins un exercice, ou photographie ta copie, avant de rendre.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const urls = [];
      const uris = [];
      const display = [];
      for (const file of files) {
        for (const image of await fileToCopyImages(file)) {
          const up = await uploadCopyImage(image);
          urls.push(up.url);
          uris.push(up.uri);
          display.push({ url: URL.createObjectURL(image), page: urls.length });
        }
      }
      setPages(display);
      const res = await gradePaperCopy({
        fileUris: urls,
        evaluation,
        subject,
        level,
        answersText,
        schoolSystem: profile?.school_system || "french",
      });
      setResult(res);
      setStep("done");
      await saveCorrection({
        title: evaluation?.titre || `Examen — ${subject}`,
        kind: "examen",
        evalType: evaluation?.eval_type || evalType,
        difficulty: evaluation?.difficulty || difficulty,
        subject,
        level,
        chapter,
        pageUris: uris,
        result: res,
      }).catch(() => null);
      setHistKey((k) => k + 1);
      if (!res.lisible) setError("Je ne lis pas assez bien tes réponses pour les corriger sans deviner.");
    } catch (e) {
      setError(
        String(e?.message || "").includes("FORMAT_NON_LISIBLE")
          ? "Ce format de fichier n'est pas lisible. Envoie un JPG, un PNG ou un PDF."
          : "La correction n'a pas abouti. Réessaie dans un instant.",
      );
    } finally {
      setBusy(false);
    }
  }

  function askTutor(prompt) {
    sessionStorage.setItem("tutor_auto_message", prompt);
    navigate("/tutor");
  }

  function reset() {
    setStep("setup");
    setEvaluation(null);
    setResult(null);
    setAnswers({});
    setFiles([]);
    setPages([]);
    setError(null);
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-[#FFF8E7] via-background to-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <div className="rounded-3xl border border-[#EDE9F7] bg-white p-4 shadow-[0_18px_44px_-34px_rgba(42,31,69,0.6)] sm:p-5">
          <div className="flex items-start gap-3">
            <Link
              to="/tutor"
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#EDE9F7] bg-[#FAF8FF] px-3 py-1.5 text-xs font-bold text-[#2A1F45] transition hover:border-[#D3C5F3] hover:bg-[#F2EDFF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Retour
            </Link>
            <div className="min-w-0">
              <h1 className="font-heading text-2xl font-bold leading-tight tracking-tight text-[#2A1F45]">
                Évaluation en conditions d'examen
              </h1>
              <p className="mt-1 font-body text-sm leading-snug text-[#6B6480]">
                Je prépare le sujet, il s'affiche en grand, le chronomètre tourne. Tu rends à la fin, je corrige.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-1.5 rounded-xl border-2 border-amber-200 bg-amber-50 p-2.5">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <p className="text-[11px] leading-snug text-amber-800 font-body">{error}</p>
          </div>
        )}

        {step === "setup" && (
          <div className="mx-auto mt-5 w-full max-w-2xl rounded-3xl border border-[#EDE9F7] bg-white p-4 shadow-sm sm:p-6">
            <p className="font-body text-[10px] font-bold uppercase tracking-[0.12em] text-[#7C6FA0]">
              Matière de l'examen
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {subjects.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSubject(s);
                    setChapter("");
                    setExerciseTypes(defaultExerciseTypes(s, { level, evalType, schoolSystem: profile?.school_system }));
                  }}
                  className={`rounded-full border-2 px-3 py-1.5 font-body text-[11px] font-semibold transition ${
                    subject === s
                      ? "border-[#7C3AED] bg-[#F2EDFF] text-[#4C1D95] shadow-sm"
                      : "border-[#EDE9F7] bg-white text-[#4B4560] hover:border-[#D3C5F3]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {subject && (
              <div className="mt-4">
                <p className="font-body text-[10px] font-bold uppercase tracking-[0.12em] text-[#7C6FA0]">
                  Chapitre (facultatif)
                </p>
                {chapters.length > 0 && (
                  <div className="merci-scroll mt-2 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1">
                    {chapters.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setChapter(chapter === c ? "" : c)}
                        className={`rounded-full border-2 px-3 py-1.5 text-left font-body text-[11px] font-semibold transition ${
                          chapter === c
                            ? "border-[#7C3AED] bg-[#F2EDFF] text-[#4C1D95] shadow-sm"
                            : "border-[#EDE9F7] bg-white text-[#4B4560] hover:border-[#D3C5F3]"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
                <input
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="Ou écris le chapitre…"
                  className="mt-2 h-10 w-full rounded-xl border-2 border-[#EDE9F7] bg-[#FBFAFE] px-3 font-body text-sm text-[#2A1F45] transition placeholder:text-[#A9A2BE] focus:border-[#BCA6F1] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setPap((v) => !v)}
              className={`mt-4 flex w-full items-center gap-2.5 rounded-2xl border-2 px-3.5 py-2.5 text-left transition ${
                pap ? "border-[#7C3AED] bg-[#F2EDFF]" : "border-[#EDE9F7] bg-white hover:border-[#D3C5F3]"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                  pap ? "border-[#7C3AED] bg-[#7C3AED]" : "border-[#C9C3DA] bg-white"
                }`}
              >
                {pap && <CheckCircle2 className="h-3.5 w-3.5 text-white" />}
              </span>
              <span className="min-w-0">
                <span className="block font-heading text-sm font-bold text-[#2A1F45]">J'ai un PAP : +1/3 de temps</span>
                <span className="mt-0.5 block font-body text-[11px] leading-snug text-[#6B6480]">
                  Le chronomètre est rallongé d'un tiers sur toute l'épreuve.
                </span>
              </span>
            </button>

            <div className="mt-4">
              <EvalSettings
                subject={subject}
                level={level}
                schoolSystem={profile?.school_system || "french"}
                evalType={evalType}
                onEvalType={setEvalType}
                difficulty={difficulty}
                onDifficulty={setDifficulty}
                exerciseTypes={exerciseTypes}
                onExerciseTypes={setExerciseTypes}
                course={course}
                onCourse={setCourse}
              />
            </div>

            <button
              type="button"
              onClick={start}
              disabled={!subject || busy}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#A685E2] py-3 font-heading text-sm font-bold text-white shadow-[0_14px_30px_-14px_rgba(124,58,237,0.75)] transition hover:from-[#6D28D9] hover:to-[#9575E8] disabled:opacity-40 disabled:shadow-none"
            >
              <Timer className="h-4 w-4" /> Générer le sujet et lancer le chrono
            </button>
          </div>
        )}

        {step === "setup" && (
          <div className="mx-auto mt-4 w-full max-w-2xl">
            <CorrectionHistory refreshKey={histKey} />
          </div>
        )}

        {step === "loading" && (
          <div className="flex flex-col items-center gap-3 py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[#7C3AED]" />
            <p className="text-sm font-body text-[#4B3F63]">Je prépare le sujet sur {chapter || subject}…</p>
          </div>
        )}

        {step === "exam" && evaluation && (
          <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0">
              {evaluation.references?.length > 0 && (
                <p className="mb-2 text-[11px] font-body leading-snug text-[#6B6480]">
                  D'après : {evaluation.references.map((r) => r.label).join(" · ")}
                </p>
              )}
              <div className="mb-2 flex justify-end">
                <button
                  onClick={download}
                  disabled={pdfBusy}
                  className="flex items-center gap-1.5 rounded-xl border-2 border-[#E6E1F5] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#4B4560] hover:bg-[#F7F4FE] disabled:opacity-50"
                >
                  {pdfBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                  Télécharger le sujet (PDF)
                </button>
              </div>
              <ExamPaper evaluation={evaluation} onFocusQuestion={focusQuestion} />
            </div>
            <div className="space-y-3 self-start lg:sticky lg:top-4">
              <ExamTimer remaining={remaining} total={total} pap={pap} />
              <ExamAnswerSheet
                evaluation={evaluation}
                answers={answers}
                onAnswer={answer}
                files={files}
                onFilesChange={setFiles}
                onSubmit={submit}
                busy={busy}
              />
            </div>
          </div>
        )}

        {step === "done" && result && (
          <div className="mx-auto mt-5 w-full max-w-3xl space-y-3">
            {pages.length > 0 && (
              <AnnotatedPages
                pages={pages}
                annotations={(result.questions || []).flatMap((q) => q.annotations || [])}
              />
            )}
            <CopyCorrectionResult
              result={result}
              subject={subject}
              level={level}
              onAskTutor={askTutor}
              onRestart={reset}
              restartLabel="Nouvelle évaluation"
            />
          </div>
        )}
      </div>
    </div>
  );
}