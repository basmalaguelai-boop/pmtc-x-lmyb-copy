import { CalendarDays, Lightbulb, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useCurriculum } from "@/hooks/useCurriculum";

export default function PlannerTable({ plan }) {
  const { SUBJECT_COLORS } = useCurriculum();
  if (!plan?.days?.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <h2 className="font-heading font-semibold text-lg flex items-center gap-2">
        <CalendarDays className="w-5 h-5 text-primary" />
        Ton planning personnalisé
      </h2>

      {plan.days.map((day, i) => (
        <div key={i} className="rounded-2xl bg-card border border-border overflow-hidden">
          <div className="px-5 py-3 bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border">
            <h3 className="font-heading font-semibold text-sm">
              📅 {day.day_name} — {day.date}
            </h3>
          </div>
          <div className="divide-y divide-border">
            {day.sessions?.map((session, j) => {
              const gradient = SUBJECT_COLORS[session.subject] || "from-gray-500 to-slate-600";
              return (
                <div key={j} className="flex items-center gap-4 px-5 py-3 hover:bg-muted/30 transition-colors">
                  <span className="text-sm font-mono text-muted-foreground w-16 shrink-0 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {session.time}
                  </span>
                  <div className={`w-1.5 h-8 rounded-full bg-gradient-to-b ${gradient}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{session.task}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="secondary" className="text-xs">{session.subject}</Badge>
                      {session.duration && (
                        <span className="text-xs text-muted-foreground">{session.duration}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {plan.tips && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex gap-3">
          <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-900">{plan.tips}</p>
        </div>
      )}
    </motion.div>
  );
}