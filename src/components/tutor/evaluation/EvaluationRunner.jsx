import { useState } from "react";
import { Loader2, CheckCircle2, XCircle, AlertCircle, RotateCcw, ChevronRight, Sparkles, HelpCircle } from "lucide-react";
import { gradeAnswer } from "@/lib/evaluation";
import { typesetBlock, typesetInline } from "@/lib/evaluationDocument";
import ExerciseDocument from "@/components/tutor/evaluation/ExerciseDocument";

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const STATUTS = {
  juste: { label: "Juste", color: "#15803D", bg: "#ECFDF5", border: "#A7F3D0", Icon: CheckCircle2 },
  partielle: { label: "Partiel", color: "#B45309", bg: "#FFFBEB", border: "#FDE68A", Icon: AlertCircle },
  erronee: { label: "Faux", color: "#B91C1C", bg: "#FEF2F2", border: "#FECACA", Icon: XCircle },
  a_verifier: { label: "À vérifier", color: "#1D4ED8", bg: "#EFF6FF", border: "#BFDBFE", Icon: HelpCircle },
};

const MANQUE = {
  partielle: "Une partie est juste : il manque quelque chose dans le raisonnement.",
  erronee: "Ce n'est pas encore ça. Reprends l'étape qui cloche.",
  a_verifier: "Je ne tranche pas sans ton raisonnement complet : voici la correction de référence.",
};

const MAX_TRIES = 2;

// L'indice de la bonne proposition est calculé en code à la génération ; s'il
// manque, on le retrouve par comparaison stricte, jamais par supposition.
function correctIndexOf(question) {
  if (Number.isInteger(question?.correct_index) && question.correct_index >= 0) return question.correct_index;
  return (question?.choix || []).findIndex((c) => norm(c) === norm(question?.reponse));
}

// Évaluation interactive : une seule question affichée, un essai avant la
// correction. Le corrigé ne s'affiche pas après une erreur : l'élève reçoit un
// indice, peut retravailler sa réponse, puis demande la correction s'il bloque.
export default function EvaluationRunner({ evaluation, subject, level, onAskTutor, onRestart }) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [choice, setChoice] = useState(null);
  const [grading, setGrading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [tries, setTries] = useState(0);
  const [results, setResults] = useState([]);

  const questions = evaluation?.questions || [];
  const question = questions[index];
  const finished = index >= questions.length;

  async function validate() {
    if (!question || grading) return;
    const chosenText =
      question.type === "qcm" && question.choix?.length
        ? choice != null
          ? question.choix[choice]
          : ""
        : answer.trim();
    if (!chosenText) return;
    setGrading(true);
    try {
      const correctIndex = correctIndexOf(question);
      let result;
      if (question.type === "qcm" && question.choix?.length && correctIndex >= 0 && choice != null) {
        const ok = choice === correctIndex;
        result = {
          statut: ok ? "juste" : "erronee",
          explication: ok ? question.methode || "Bonne réponse." : "Ce n'est pas la bonne proposition.",
          indice: ok ? "" : question.methode || "Relis chaque proposition en la confrontant à la définition du cours.",
          index_juste: correctIndex,
        };
      } else {
        result = await gradeAnswer({ question, answer: chosenText, subject, level });
      }
      const attempt = tries + 1;
      const statut = result.statut;
      setTries(attempt);
      setRevealed(statut === "juste" || statut === "a_verifier" || attempt >= MAX_TRIES);
      setFeedback({ ...result, given: chosenText, attempt });
    } catch {
      setFeedback({
        statut: "partielle",
        explication: "Je n'ai pas pu corriger cette réponse. Vérifie ta connexion puis réessaie.",
        indice: "",
        given: chosenText,
        attempt: tries + 1,
      });
      setTries((t) => t + 1);
    } finally {
      setGrading(false);
    }
  }

  function retry() {
    setFeedback(null);
  }

  function next() {
    if (feedback) {
      setResults((prev) => [
        ...prev,
        {
          numero: question.numero,
          enonce: question.enonce,
          methode: question.methode,
          points: question.points,
          ...feedback,
        },
      ]);
    }
    setFeedback(null);
    setRevealed(false);
    setTries(0);
    setAnswer("");
    setChoice(null);
    setIndex((i) => i + 1);
  }

  if (finished) {
    const earned = results.reduce(
      (s, r) => s + (r.statut === "juste" ? r.points : r.statut === "partielle" || r.statut === "a_verifier" ? r.points / 2 : 0),
      0,
    );
    const toFix = results.filter((r) => r.statut !== "juste");
    const notions = toFix.map((r) => r.methode || r.enonce).filter(Boolean).slice(0, 4);
    return (
      <div className="space-y-3">
        <div className="rounded-2xl border-2 border-[#DCD6F7] bg-[#F8F5FF] p-4 text-center">
          <p className="font-heading font-bold text-[#2A1F45] text-base">
            {Math.round(earned)} / {evaluation?.bareme_total || 20}
          </p>
          <p className="text-xs text-[#6C5C8A] font-body mt-1">
            {toFix.length === 0
              ? "Tout est juste : tu peux passer à un chapitre plus exigeant."
              : `${toFix.length} exercice${toFix.length > 1 ? "s" : ""} à retravailler — le détail est juste en dessous.`}
          </p>
        </div>

        {toFix.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-[#9575E8] uppercase tracking-wide">Erreurs récurrentes et notions à revoir</p>
            {toFix.map((r) => {
              const s = STATUTS[r.statut] || STATUTS.partielle;
              return (
                <div key={r.numero} className="rounded-xl border-2 p-2.5" style={{ background: s.bg, borderColor: s.border }}>
                  <p className="text-[11px] font-bold" style={{ color: s.color }}>
                    Exercice {r.numero} · {s.label}
                    {r.attempt > 1 ? ` · ${r.attempt} essais` : ""}
                  </p>
                  <p
                    className="text-[11px] text-[#2A1F45] font-body leading-snug mt-0.5"
                    dangerouslySetInnerHTML={{ __html: typesetInline(r.enonce) }}
                  />
                  <p className="text-[11px] text-[#4B3F63] font-body leading-snug mt-1">{r.explication}</p>
                  {r.methode && <p className="text-[11px] text-[#5B21B6] font-body leading-snug mt-1">À retenir : {r.methode}</p>}
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {notions.length > 0 && onAskTutor && (
            <button
              onClick={() => onAskTutor(`Peux-tu me réexpliquer ces points, avec un exemple simple puis un exercice proche ? ${notions.join(" ; ")}`)}
              className="flex-1 min-w-[180px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] transition"
            >
              <Sparkles className="w-3.5 h-3.5" /> Travailler ces points avec le tuteur
            </button>
          )}
          {onRestart && (
            <button
              onClick={onRestart}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white text-[#2A1F45] text-xs font-bold border-2 border-[#DCD6F7] hover:bg-[#F5F0FF] transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Autre évaluation
            </button>
          )}
        </div>
      </div>
    );
  }

  const s = feedback ? STATUTS[feedback.statut] || STATUTS.partielle : null;
  const hasChoices = question.type === "qcm" && question.choix?.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-[#9575E8]">
          Exercice {index + 1} / {questions.length} · {question.points} pt{question.points > 1 ? "s" : ""}
        </p>
        <div className="h-1.5 w-24 rounded-full bg-[#EDE7F9] overflow-hidden">
          <div className="h-full bg-[#A685E2] transition-all" style={{ width: `${(index / questions.length) * 100}%` }} />
        </div>
      </div>

      <div
        className="font-body text-sm text-[#2A1F45] leading-relaxed [&_p]:mb-1"
        dangerouslySetInnerHTML={{ __html: typesetBlock(question.enonce) }}
      />

      <ExerciseDocument doc={question.document} />

      {!feedback && hasChoices && (
        <div className="space-y-1.5">
          {question.choix.map((c, i) => (
            <button
              key={i}
              onClick={() => setChoice(i)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-body border-2 transition ${
                choice === i ? "bg-[#EDE9FE] border-[#A685E2] text-[#2A1F45]" : "bg-white border-[#DCD6F7] text-[#3F3358] hover:bg-[#F8F5FF]"
              }`}
            >
              <span className="font-bold mr-1.5">{String.fromCharCode(97 + i)})</span>
              <span dangerouslySetInnerHTML={{ __html: typesetInline(c) }} />
            </button>
          ))}
        </div>
      )}

      {!feedback && !hasChoices && (
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={3}
          placeholder="Écris ta réponse et ton raisonnement…"
          className="w-full text-xs font-body p-2.5 rounded-xl border-2 border-[#D3C5F3] focus:outline-none focus:border-[#BCA6F1] resize-none"
        />
      )}

      {feedback && s && (
        <div className="rounded-2xl border-2 p-3 space-y-1.5" style={{ background: s.bg, borderColor: s.border }}>
          <p className="flex items-center gap-1.5 text-xs font-bold" style={{ color: s.color }}>
            <s.Icon className="w-4 h-4" /> {s.label}
            {feedback.attempt > 1 && !revealed ? ` · essai ${feedback.attempt}` : ""}
          </p>
          <p className="text-[11px] text-[#4B3F63] font-body leading-snug">
            <strong>Ta réponse :</strong>{" "}
            <span dangerouslySetInnerHTML={{ __html: typesetInline(feedback.given) }} />
          </p>

          {revealed ? (
            <>
              {feedback.statut !== "juste" && feedback.index_juste >= 0 && question.choix?.[feedback.index_juste] && (
                <p className="text-[11px] text-[#4B3F63] font-body leading-snug">
                  <strong>Bonne proposition :</strong>{" "}
                  <span dangerouslySetInnerHTML={{ __html: typesetInline(question.choix[feedback.index_juste]) }} />
                </p>
              )}
              {question.reponse && (
                <p className="text-[11px] text-[#4B3F63] font-body leading-snug">
                  <strong>Réponse attendue :</strong>{" "}
                  <span dangerouslySetInnerHTML={{ __html: typesetInline(question.reponse) }} />
                </p>
              )}
              <p className="text-[11px] text-[#4B3F63] font-body leading-snug">
                <span dangerouslySetInnerHTML={{ __html: typesetInline(feedback.explication) }} />
              </p>
              <div className="text-[11px] text-[#2A1F45] font-body leading-snug [&_p]:mb-1">
                <strong>Corrigé :</strong>
                <div dangerouslySetInnerHTML={{ __html: typesetBlock(question.corrige) }} />
              </div>
            </>
          ) : (
            <>
              <p className="text-[11px] text-[#4B3F63] font-body leading-snug">
                {MANQUE[feedback.statut] || MANQUE.partielle}
              </p>
              {feedback.indice && (
                <p className="text-[11px] text-[#5B21B6] font-body leading-snug">
                  <strong>Indice :</strong>{" "}
                  <span dangerouslySetInnerHTML={{ __html: typesetInline(feedback.indice) }} />
                </p>
              )}
            </>
          )}
        </div>
      )}

      {feedback && !revealed ? (
        <div className="flex gap-2">
          <button
            onClick={retry}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] transition"
          >
            <RotateCcw className="w-4 h-4" /> Réessayer
          </button>
          <button
            onClick={() => setRevealed(true)}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white text-[#2A1F45] text-xs font-bold border-2 border-[#DCD6F7] hover:bg-[#F5F0FF] transition"
          >
            Voir la correction
          </button>
        </div>
      ) : feedback ? (
        <button
          onClick={next}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] transition"
        >
          {index + 1 >= questions.length ? "Voir mon bilan" : "Exercice suivant"} <ChevronRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          onClick={validate}
          disabled={grading || (hasChoices ? choice == null : !answer.trim())}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#2A1F45] text-white text-xs font-bold hover:bg-[#3B2C63] transition disabled:opacity-40"
        >
          {grading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {grading ? "Je corrige…" : "Valider ma réponse"}
        </button>
      )}
    </div>
  );
}