import { motion } from "framer-motion";

const SUBJECT_COLORS = {
  "Mathématiques": { bg: "bg-violet-100", border: "border-violet-300", text: "text-violet-800", dot: "bg-violet-400" },
  "SPC": { bg: "bg-teal-100", border: "border-teal-300", text: "text-teal-800", dot: "bg-teal-400" },
  "Histoire": { bg: "bg-amber-100", border: "border-amber-300", text: "text-amber-800", dot: "bg-amber-400" },
  "Français": { bg: "bg-pink-100", border: "border-pink-300", text: "text-pink-800", dot: "bg-pink-400" },
  "Anglais": { bg: "bg-sky-100", border: "border-sky-300", text: "text-sky-800", dot: "bg-sky-400" },
  "default": { bg: "bg-indigo-100", border: "border-indigo-300", text: "text-indigo-800", dot: "bg-indigo-400" },
};

function getColor(subject) {
  return SUBJECT_COLORS[subject] || SUBJECT_COLORS.default;
}

export default function CalendarView({ plan, onHighPriorityFilter }) {
  if (!plan?.days) return null;

  return (
    <div className="rounded-3xl bg-white border-2 border-violet-200 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-violet-50 to-indigo-50 border-b-2 border-violet-100 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📅</span>
          <div>
            <h3 className="font-heading font-bold text-violet-800 text-lg">Mon Emploi du Temps</h3>
            <p className="text-xs text-violet-500">Planning optimisé par l'IA ✨</p>
          </div>
        </div>
        <button
          onClick={onHighPriorityFilter}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-orange-400 to-red-500 text-white text-sm font-bold shadow-md hover:shadow-lg hover:scale-105 transition-all"
        >
          ⚡ Générer mon temps fort
        </button>
      </div>

      {/* Calendar grid */}
      <div className="overflow-x-auto">
        <div className="flex min-w-[600px]">
          {plan.days.map((day, di) => (
            <motion.div
              key={di}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: di * 0.08 }}
              className="flex-1 min-w-[120px] border-r last:border-r-0 border-violet-100"
            >
              {/* Day header */}
              <div className="px-3 py-3 bg-gradient-to-b from-violet-50 to-white border-b border-violet-100 text-center">
                <p className="font-heading font-bold text-sm text-violet-700">{day.day_name}</p>
                <p className="text-xs text-gray-400">{day.date}</p>
              </div>

              {/* Sessions */}
              <div className="p-2 space-y-2 min-h-[200px]">
                {(day.sessions || []).map((session, si) => {
                  const c = getColor(session.subject);
                  return (
                    <motion.div
                      key={si}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: di * 0.08 + si * 0.05 }}
                      className={`rounded-xl border-2 ${c.bg} ${c.border} p-2 cursor-default hover:shadow-md transition-shadow`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <div className={`w-1.5 h-1.5 rounded-full ${c.dot} shrink-0`} />
                        <span className="text-[10px] font-bold text-gray-500">{session.time}</span>
                        <span className="text-[10px] text-gray-400 ml-auto">{session.duration}</span>
                      </div>
                      <p className={`text-xs font-bold ${c.text} leading-tight`}>{session.subject}</p>
                      <p className="text-[10px] text-gray-600 mt-0.5 leading-tight line-clamp-2">{session.task}</p>
                    </motion.div>
                  );
                })}
                {(!day.sessions || day.sessions.length === 0) && (
                  <div className="flex items-center justify-center h-20 text-xs text-gray-300">Libre 🌟</div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Tips */}
      {plan.tips && (
        <div className="px-6 py-4 bg-amber-50 border-t border-amber-200">
          <p className="text-xs text-amber-800 font-body leading-relaxed">
            <span className="font-bold">💡 Conseil IA : </span>{plan.tips}
          </p>
        </div>
      )}
    </div>
  );
}