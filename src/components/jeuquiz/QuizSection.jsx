import { useMemo } from "react";
import QuizPage from "@/pages/QuizPage";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { subjectsForProfile } from "@/lib/curriculum/registry";

// Niveau du hub (« 3e ») → niveau du catalogue de quiz (« 3ème »).
const QUIZ_LEVEL = {
  "6e": "6ème",
  "5e": "5ème",
  "4e": "4ème",
  "3e": "3ème",
  "2nde": "2nde",
  "1re": "1ère",
  Ter: "Terminale",
};

// Le catalogue existant est conservé, mais restreint aux matières que
// l'élève suit réellement (spécialités et options du profil, jamais imposées).
export default function QuizSection({ level }) {
  const { profile } = useStudentProfile();
  const quizLevel = QUIZ_LEVEL[level] || "";

  const allowedSubjectCodes = useMemo(() => {
    if (!profile) return null;
    const scope = subjectsForProfile({ ...profile, level: quizLevel || profile.level });
    return scope.quizScope;
  }, [profile, quizLevel]);

  return <QuizPage initialLevel={quizLevel} allowedSubjectCodes={allowedSubjectCodes} />;
}