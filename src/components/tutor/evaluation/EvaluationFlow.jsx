import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ClipboardList, FileText, ListChecks, Camera, PenLine, Timer, Loader2, Download, ArrowLeft, AlertTriangle } from "lucide-react";
import { generateEvaluation, guessSubject } from "@/lib/evaluation";
import EvalSettings, { defaultExerciseTypes } from "@/components/tutor/evaluation/EvalSettings";
import { buildEvaluationPdf } from "@/lib/evaluationPdf";
import { typesetBlock } from "@/lib/evaluationDocument";
import EvaluationRunner from "@/components/tutor/evaluation/EvaluationRunner";
import PaperCorrection from "@/components/tutor/evaluation/PaperCorrection";
import MyCopyCorrection from "@/components/tutor/evaluation/MyCopyCorrection";
import ExamSession from "@/components/tutor/evaluation/ExamSession";

const MODES = [
  {
    id: "mine",
    Icon: PenLine,
    title: "Corriger mon évaluation",
    subtitle: "Sujet + ma copie, plusieurs fichiers",
    detail: "Dépose le sujet (PDF ou photo) et ta copie (une ou plusieurs photos) : je corrige directement sur ta copie.",
  },
  {
    id: "exam",
    Icon: Timer,
    title: "Évaluation en conditions d'examen",
    subtitle: "Chronomètre",
    detail: "Je prépare le sujet et je lance le chrono. Tu réponds au clavier, à la voix, en photo ou en PDF, puis je corrige.",
  },
  {
    id: "pdf",
    Icon: FileText,
    title: "Sujet + corrigé en PDF",
    subtitle: "Pour réviser en autonomie",
    detail: "Le sujet complet et son corrigé détaillé, à faire puis à relire à ton rythme.",
  },
  {
    id: "interactive",
    Icon: ListChecks,
    title: "Évaluation interactive",
    subtitle: "Une question à la fois",
    detail: "Tu réponds, je corrige tout de suite, puis j'enchaîne sur l'exercice suivant.",
  },
  {
    id: "paper",
    Icon: Camera,
    title: "Sur papier, puis photo",
    subtitle: "Je corrige ta copie",
    detail: "Tu fais l'évaluation sur papier, tu photographies tes réponses, je corrige chaque exercice.",
  },
];

// Évaluation d'entraînement proposée après l'explication : sujet adapté à la
// matière, au chapitre et au niveau, dans le format choisi par l'élève.
export default function EvaluationFlow({ open, onClose, subject, level, chapter, courseExcerpt, onAskTutor, initialMode = null }) {
  const [step, setStep] = useState("choice");
  const [evaluation, setEvaluation] = useState(null);
  const [error, setError] = useState(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [evalType, setEvalType] = useState("formative");
  const [difficulty, setDifficulty] = useState("moyen");
  // Une séance ouverte depuis un cours n'a pas de matière déclarée : on la
  // déduit du chapitre pour proposer les exercices de la bonne discipline.
  const inferredSubject = subject || guessSubject(chapter, courseExcerpt);
  const [exerciseTypes, setExerciseTypes] = useState(() =>
    defaultExerciseTypes(inferredSubject, { level, evalType: "formative" }),
  );
  const [course, setCourse] = useState(courseExcerpt || "");
  const autoModeRef = useRef(null);
  const typesTouchedRef = useRef(false);

  // La matière n'est connue qu'une fois le chapitre chargé : les types
  // d'exercices proposés suivent alors la discipline réelle, tant que l'élève
  // ne les a pas choisis lui-même.
  useEffect(() => {
    if (typesTouchedRef.current) return;
    setExerciseTypes(defaultExerciseTypes(inferredSubject, { level, evalType: "formative" }));
  }, [inferredSubject, level]);

  useEffect(() => {
    if (open) return;
    setStep("choice");
    setEvaluation(null);
    setError(null);
    setPdfBusy(false);
    autoModeRef.current = null;
  }, [open]);

  // Le tuteur peut ouvrir directement « corriger ma copie » ou « examen
  // chronométré » depuis son accueil, sans repasser par le choix du format.
  useEffect(() => {
    if (!open || !initialMode || autoModeRef.current === initialMode) return;
    autoModeRef.current = initialMode;
    prepare(initialMode);
  }, [open, initialMode]);

  async function prepare(mode) {
    setError(null);
    // L'élève apporte sa propre évaluation : aucun sujet à générer.
    if (mode === "mine") {
      setEvaluation(null);
      setStep("mine");
      return;
    }
    setStep("loading");
    try {
      const generated = await generateEvaluation({
        subject,
        level,
        chapter,
        courseExcerpt: course.trim() || courseExcerpt,
        difficulty,
        evalType,
        exerciseTypes,
      });
      setEvaluation(generated);
      setStep(mode);
    } catch {
      setError("Je n'ai pas pu préparer l'évaluation. Réessaie dans un instant.");
      setStep("choice");
    }
  }

  function restart() {
    setEvaluation(null);
    setError(null);
    setStep("choice");
  }

  async function download(withCorrige) {
    if (!evaluation) return;
    setPdfBusy(true);
    try {
      await buildEvaluationPdf({
        evaluation,
        includeSujet: true,
        includeCorrige: withCorrige,
        fileName: `${evaluation.titre}${withCorrige ? "-sujet-et-corrige" : "-sujet"}`,
      });
    } finally {
      setPdfBusy(false);
    }
  }

  const context = [subject, chapter, level].filter(Boolean).join(" · ");

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose?.()}>
      <DialogContent
        className={`max-h-[88vh] overflow-y-auto merci-scroll ${
          step === "mine" || step === "exam" ? "max-w-4xl" : "max-w-2xl"
        }`}
      >
        <DialogHeader>
          <DialogTitle className="font-heading text-[#2A1F45] flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#7C3AED]" /> Évaluation type
          </DialogTitle>
        </DialogHeader>

        {context && <p className="text-[11px] text-[#9575E8] font-body -mt-1">{context}</p>}

        {error && (
          <div className="flex items-start gap-1.5 rounded-xl border-2 border-rose-200 bg-rose-50 p-2.5">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-rose-700 font-body leading-snug">{error}</p>
          </div>
        )}

        {step === "choice" && (
          <div className="space-y-2">
            <EvalSettings
              subject={inferredSubject}
              level={level}
              evalType={evalType}
              onEvalType={setEvalType}
              difficulty={difficulty}
              onDifficulty={setDifficulty}
              exerciseTypes={exerciseTypes}
              onExerciseTypes={(v) => {
                typesTouchedRef.current = true;
                setExerciseTypes(v);
              }}
              course={course}
              onCourse={setCourse}
            />
            <p className="text-xs font-body text-[#4B3F63] leading-snug">
              On vérifie que la notion est bien passée. Choisis ta façon de t'entraîner :
            </p>
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => prepare(m.id)}
                className="w-full text-left flex items-start gap-2.5 px-3 py-2.5 rounded-2xl bg-white border-2 border-[#DCD6F7] hover:border-[#A685E2] hover:bg-[#F8F5FF] transition"
              >
                <span className="w-8 h-8 rounded-xl bg-[#EDE9FE] flex items-center justify-center flex-shrink-0">
                  <m.Icon className="w-4 h-4 text-[#7C3AED]" />
                </span>
                <span className="min-w-0">
                  <span className="block font-heading font-bold text-xs text-[#2A1F45]">{m.title}</span>
                  <span className="block text-[10px] font-bold text-[#9575E8] uppercase tracking-wide">{m.subtitle}</span>
                  <span className="block text-[11px] font-body text-[#4B3F63] leading-snug mt-0.5">{m.detail}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {step === "loading" && (
          <div className="flex flex-col items-center gap-2 py-8">
            <Loader2 className="w-7 h-7 text-[#A685E2] animate-spin" />
            <p className="text-xs font-body text-[#4B3F63]">Je prépare une évaluation sur ce chapitre…</p>
          </div>
        )}

        {step !== "choice" && step !== "loading" && (evaluation || step === "mine") && (
          <button onClick={restart} className="flex items-center gap-1 text-[11px] font-bold text-[#7251b8] hover:text-[#2A1F45]">
            <ArrowLeft className="w-3.5 h-3.5" /> Changer de format
          </button>
        )}

        {step === "pdf" && evaluation && (
          <div className="space-y-3">
            <div className="rounded-2xl border-2 border-[#DCD6F7] bg-[#F8F5FF] p-3">
              <p className="font-heading font-bold text-sm text-[#2A1F45]">{evaluation.titre}</p>
              <p className="text-[11px] text-[#6C5C8A] font-body mt-0.5">
                {evaluation.questions.length} exercices · barème {evaluation.bareme_total} points · {evaluation.duree_minutes} min conseillées
              </p>
            </div>
            <div className="space-y-1.5">
              {evaluation.questions.map((q) => (
                <div key={q.id} className="rounded-xl border border-[#E5E0F0] bg-white px-2.5 py-2">
                  <p className="text-[11px] font-bold text-[#2A1F45]">Exercice {q.numero} · {q.points} pt{q.points > 1 ? "s" : ""}</p>
                  <div
                    className="text-[11px] text-[#4B3F63] font-body leading-snug mt-0.5 [&_p]:mb-1"
                    dangerouslySetInnerHTML={{ __html: typesetBlock(q.enonce) }}
                  />
                </div>
              ))}
            </div>
            <button
              onClick={() => download(true)}
              disabled={pdfBusy}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#2A1F45] text-white text-xs font-bold hover:bg-[#3B2C63] transition disabled:opacity-50"
            >
              {pdfBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Télécharger le sujet + le corrigé (PDF)
            </button>
            <button
              onClick={() => download(false)}
              disabled={pdfBusy}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white text-[#2A1F45] text-xs font-bold border-2 border-[#DCD6F7] hover:bg-[#F5F0FF] transition disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" /> Sujet seul (sans corrigé)
            </button>
            <p className="text-[10px] text-[#8B7FA8] font-body leading-snug text-center">
              La fenêtre d'impression s'ouvre : choisis « Enregistrer au format PDF ». Le sujet est composé comme une vraie feuille d'examen, corrigé sur une page séparée.
            </p>
          </div>
        )}

        {step === "interactive" && evaluation && (
          <EvaluationRunner
            evaluation={evaluation}
            subject={subject}
            level={level}
            onAskTutor={onAskTutor}
            onRestart={restart}
          />
        )}

        {step === "mine" && (
          <MyCopyCorrection
            subject={subject}
            level={level}
            onAskTutor={onAskTutor}
          />
        )}

        {step === "exam" && evaluation && (
          <ExamSession
            evaluation={evaluation}
            subject={subject}
            level={level}
            onAskTutor={onAskTutor}
            onRestart={restart}
          />
        )}

        {step === "paper" && evaluation && (
          <PaperCorrection
            evaluation={evaluation}
            subject={subject}
            level={level}
            onAskTutor={onAskTutor}
            onRestart={restart}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}