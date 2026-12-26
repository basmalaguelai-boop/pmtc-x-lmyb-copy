import { forwardRef } from "react";
import MathText from "@/components/matieres/MathText";

// Récapitulatif de séance d'exercices : sujet, réponse de l'élève et correction
// détaillée de chaque exercice. Rendu hors écran, puis exporté en PDF par la page.
const letter = (i) => String.fromCharCode(65 + i);

function studentAnswerText(ex, index, answers, reasoning, subAnswers) {
  const type = ex.type || "qcm";
  if (type === "qcm") {
    const chosen = answers[index];
    if (chosen === undefined || chosen === null) return "Aucune réponse";
    return `${letter(chosen)}. ${ex.options?.[chosen] ?? ""}`;
  }
  if (type === "problem_set") {
    return (ex.subQuestions || [])
      .map((sub) => `${sub.id}) ${subAnswers[`${index}:${sub.id}`] || "non répondu"}`)
      .join(" · ");
  }
  return reasoning[index] || "Aucune réponse rédigée";
}

function correctionText(ex, index, answers) {
  const type = ex.type || "qcm";
  if (type === "qcm" && ex.correct_index !== undefined && ex.correct_index !== null) {
    return `${letter(ex.correct_index)}. ${ex.options?.[ex.correct_index] ?? ""}`;
  }
  if (type === "problem_set") {
    return (ex.subQuestions || []).map((sub) => `${sub.id}) ${sub.answer || ""}`).join(" · ");
  }
  return ex.explanation || "";
}

const ExerciseRecapSheet = forwardRef(function ExerciseRecapSheet(
  { subject, chapter, level, exercises = [], answers = {}, validated = {}, reasoning = {}, subAnswers = {} },
  ref
) {
  const qcmIndexes = exercises.map((ex, i) => ({ ex, i })).filter(({ ex }) => (ex.type || "qcm") === "qcm");
  const correct = qcmIndexes.filter(({ ex, i }) => validated[i] && answers[i] === ex.correct_index).length;

  return (
    <div
      ref={ref}
      style={{
        width: 800,
        padding: 40,
        background: "#ffffff",
        color: "#111827",
        fontFamily: "Arial, Helvetica, sans-serif",
        fontSize: 13,
        lineHeight: 1.55,
      }}
    >
      <div style={{ borderBottom: "2px solid #111827", paddingBottom: 10, marginBottom: 18 }}>
        <p style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>
          Récapitulatif d'exercices — {chapter}
        </p>
        <p style={{ margin: "4px 0 0", color: "#4b5563" }}>
          {subject} · {level} · {new Date().toLocaleDateString("fr-FR")}
        </p>
        {qcmIndexes.length > 0 && (
          <p style={{ margin: "4px 0 0", color: "#4b5563" }}>
            Score QCM : {correct}/{qcmIndexes.length}
          </p>
        )}
      </div>

      {exercises.map((ex, i) => {
        const type = ex.type || "qcm";
        const steps = type === "problem_set"
          ? []
          : ex.solutionSteps || (ex.explanation ? [ex.explanation] : []);
        return (
          <div key={i} style={{ marginBottom: 22, pageBreakInside: "avoid" }}>
            <p style={{ margin: 0, fontWeight: 700 }}>
              Exercice {i + 1}
              {type !== "qcm" && (
                <span style={{ fontWeight: 400, color: "#6b7280" }}>
                  {" "}— {type === "demonstration" ? "démonstration" : type === "problem_set" ? "problème structuré" : "réponse rédigée"}
                </span>
              )}
            </p>
            <div style={{ margin: "4px 0 8px" }}>
              <MathText>{ex.question}</MathText>
            </div>

            {type === "qcm" && (
              <ul style={{ margin: "0 0 8px 18px", padding: 0 }}>
                {(ex.options || []).map((opt, oi) => (
                  <li key={oi} style={{ marginBottom: 2 }}>
                    {letter(oi)}. <MathText>{opt}</MathText>
                  </li>
                ))}
              </ul>
            )}

            <div style={{ background: "#f3f4f6", padding: "8px 10px", borderRadius: 6, marginBottom: 6 }}>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#4b5563" }}>Ta réponse</p>
              <div style={{ marginTop: 2 }}>
                <MathText>{studentAnswerText(ex, i, answers, reasoning, subAnswers)}</MathText>
              </div>
            </div>

            <div style={{ background: "#ecfdf5", padding: "8px 10px", borderRadius: 6 }}>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#047857" }}>Correction</p>
              {correctionText(ex, i, answers) && (
                <div style={{ marginTop: 2 }}>
                  <MathText>{correctionText(ex, i, answers)}</MathText>
                </div>
              )}
              {steps.length > 0 && (
                <ol style={{ margin: "4px 0 0 18px", padding: 0 }}>
                  {steps.map((s, si) => (
                    <li key={si} style={{ marginBottom: 2 }}>
                      <MathText>{s}</MathText>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});

export default ExerciseRecapSheet;