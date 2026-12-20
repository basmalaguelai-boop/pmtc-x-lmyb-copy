import { Gamepad2, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCurriculum } from "@/hooks/useCurriculum";

export default function QuizCard({ quiz, onPlay }) {
  const { SUBJECT_COLORS } = useCurriculum();
  const gradient = SUBJECT_COLORS[quiz.subject] || "from-gray-500 to-slate-600";
  const questionCount = quiz.questions?.length || 0;

  return (
    <div className="group rounded-2xl bg-card border border-border hover:border-primary/20 hover:shadow-lg transition-all duration-300 overflow-hidden">
      <div className={`h-1.5 bg-gradient-to-r ${gradient}`} />
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0`}>
            <Gamepad2 className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-heading font-semibold text-base group-hover:text-primary transition-colors line-clamp-2">
              {quiz.title}
            </h3>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <Badge variant="secondary" className="text-xs">{quiz.level}</Badge>
              {quiz.subject && <Badge variant="secondary" className="text-xs">{quiz.subject}</Badge>}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            {questionCount} question{questionCount > 1 ? "s" : ""}
          </span>
          <Button size="sm" onClick={onPlay} className="gap-1.5">
            Jouer
          </Button>
        </div>
      </div>
    </div>
  );
}