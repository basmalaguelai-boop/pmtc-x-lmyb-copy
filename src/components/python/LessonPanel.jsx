import { useState } from "react";
import { CheckCircle2, BookOpen, HelpCircle, ChevronRight } from "lucide-react";

// Step 1 — course theory + validation mini-quiz only.
export default function LessonPanel({ level, quizPassed, onQuizPass, onContinue }) {
  const [quizAnswers, setQuizAnswers] = useState({});

  return (
    <div className="flex flex-col h-full overflow-y-auto p-5 lg:p-6 space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-primary">
          Niveau {level.order} · {level.emoji}
        </p>
        <h2 className="font-heading text-2xl font-bold text-foreground mt-0.5">{level.title}</h2>
      </div>

      {/* Theory */}
      <section className="space-y-3">
        <p className="text-xs font-bold text-muted-foreground flex items-center gap-1">
          <BookOpen className="w-3.5 h-3.5" /> Le cours
        </p>
        {level.theory.map((t, i) => (
          <div key={i} className="rounded-2xl bg-muted/50 border border-border p-4">
            <p className="text-sm font-bold text-foreground">{t.title}</p>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{t.text}</p>
            {t.code && (
              <pre className="mt-2 bg-[#1e1e2e] text-emerald-300 text-xs rounded-lg p-2.5 overflow-x-auto font-code">
                {t.code}
              </pre>
            )}
          </div>
        ))}
      </section>

      {/* Mini-quiz */}
      <section className="space-y-2">
        <p className="text-xs font-bold text-muted-foreground flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5" /> Mini-Quiz de validation
        </p>
        {level.quiz.map((q, qi) => (
          <QuizItem
            key={qi}
            q={q}
            answered={quizAnswers[qi]}
            onAnswer={(idx) => {
              const next = { ...quizAnswers, [qi]: idx };
              setQuizAnswers(next);
              if (idx === q.correct) onQuizPass();
            }}
          />
        ))}
        {quizPassed && (
          <p className="text-xs text-success font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Quiz validé — tu peux passer à l'exercice !
          </p>
        )}
      </section>

      {/* Continue button */}
      <div className="pt-2 mt-auto sticky bottom-0 bg-gradient-to-t from-card via-card to-transparent pb-1">
        <button
          onClick={onContinue}
          disabled={!quizPassed}
          className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition shadow-lg ${
            quizPassed
              ? "bg-primary hover:opacity-90 text-primary-foreground"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
        >
          Suivant : Passer à l'exercice <ChevronRight className="w-4 h-4" />
        </button>
        {!quizPassed && (
          <p className="text-xs text-muted-foreground text-center mt-1.5 font-body">
            Réussis le mini-quiz pour déverrouiller l'exercice.
          </p>
        )}
      </div>
    </div>
  );
}

function QuizItem({ q, answered, onAnswer }) {
  return (
    <div className="rounded-2xl bg-muted/40 border border-border p-4">
      <p className="text-sm font-semibold text-foreground mb-2">{q.q}</p>
      <div className="space-y-1.5">
        {q.options.map((o, i) => {
          const sel = answered === i;
          const correct = answered != null && i === q.correct;
          return (
            <button
              key={i}
              onClick={() => onAnswer(i)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border transition ${
                correct
                  ? "bg-success/15 border-success/50 text-foreground"
                  : sel
                  ? "bg-destructive/15 border-destructive/50 text-foreground"
                  : "bg-card border-border hover:border-primary/40 text-muted-foreground hover:text-foreground"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}