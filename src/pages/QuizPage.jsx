import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Gamepad2, Loader2, PlayCircle, BookOpen, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import GlassLevelGrid from "@/components/ui/GlassLevelGrid";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useCurriculum } from "@/hooks/useCurriculum";
import QuizCard from "@/components/quiz/QuizCard";
import QuizGame from "@/components/quiz/QuizGame";

export default function QuizPage({ initialLevel = "", allowedSubjectCodes = null }) {
  const { LEVELS, getSubjectsForLevel } = useCurriculum();
  const [level, setLevel] = useState(initialLevel);
  const [subject, setSubject] = useState("");
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState(null);

  useEffect(() => {
    if (level) loadQuizzes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, subject, allowedSubjectCodes?.length]);

  async function loadQuizzes() {
    setLoading(true);
    const filters = { status: "approved" };
    if (level) filters.level = level;
    if (subject) filters.subject = subject;
    // Restriction au parcours réel de l'élève (spécialités et options incluses).
    else if (allowedSubjectCodes?.length) filters.subject_code = { $in: allowedSubjectCodes };
    const data = await base44.entities.Quiz.filter(filters, "-created_date", 120);
    setQuizzes(data);
    setLoading(false);
  }

  // Les questions dont la correction n'a pas pu être établie sont retirées du
  // jeu, même si le quiz reste approuvé par ailleurs.
  function playQuiz(quiz) {
    const suspended = new Set(quiz.suspended_questions || []);
    const questions = (quiz.questions || []).filter((_, i) => !suspended.has(i));
    if (questions.length) setActiveQuiz({ ...quiz, questions });
  }

  if (activeQuiz) {
    return <QuizGame quiz={activeQuiz} onBack={() => setActiveQuiz(null)} />;
  }

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Gamepad2 className="w-5 h-5 text-white" />
          </div>
          Quiz intelligent
        </h1>
        <p className="text-muted-foreground mt-1">Entraînements par niveau, matière et chapitre.</p>
      </div>

      {/* Subject filter + change-level (only after level chosen) */}
      {level && (
        <div className="flex items-end gap-3 mb-6">
          <button onClick={() => { setLevel(""); setSubject(""); }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-white/50 backdrop-blur-md border border-pink-200/50 text-pink-700 transition hover:scale-105">
            <ArrowLeft className="w-4 h-4" /> Niveau
          </button>
          <div className="flex-1 max-w-xs">
            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Matière</Label>
            <Select value={subject || "all"} onValueChange={(v) => { setSubject(v === "all" ? "" : v); }}>
              <SelectTrigger className="bg-card">
                <SelectValue placeholder="Toutes les matières" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les matières</SelectItem>
                {getSubjectsForLevel(level).map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Level picker — glassmorphism cards */}
      {!level ? (
        <div className="py-6">
          <h3 className="font-heading font-bold text-lg mb-1 text-center">Choisis ton niveau</h3>
          <p className="text-muted-foreground text-sm text-center mb-6">Sélectionne un niveau pour voir les quiz disponibles.</p>
          <GlassLevelGrid levels={LEVELS} onSelect={setLevel} />
        </div>
      ) : loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : quizzes.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-heading font-semibold text-lg mb-2">Pas encore de quiz</h3>
          <p className="text-muted-foreground text-sm">Les quiz pour cette sélection arrivent bientôt !</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} onPlay={() => playQuiz(quiz)} />
          ))}
        </div>
      )}
    </div>
  );
}