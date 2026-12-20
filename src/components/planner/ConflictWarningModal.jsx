// ConflictWarningModal — friendly mascot popup shown when a session is moved/edited
// onto a conflicting slot (blocked slot, school hours, or too late at night).
// Two gentle choices: keep the change ("C'est pas grave, je continue") or revert it
// ("OK, je décale à un autre créneau").
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Lock, School, Moon } from "lucide-react";
import BrainAvatar from "@/components/brain/BrainAvatar";
import { useLanguage } from "@/lib/LanguageContext";

function iconFor(type) {
  if (type === "late") return <Moon className="w-4 h-4 text-indigo-500" />;
  if (type === "blocked") return <Lock className="w-4 h-4 text-amber-500" />;
  if (type === "school") return <School className="w-4 h-4 text-sky-500" />;
  return <Clock className="w-4 h-4 text-rose-400" />;
}

export default function ConflictWarningModal({ open, conflicts = [], onKeep, onRevert }) {
  const { t } = useLanguage();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4"
          onClick={onKeep}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              animate={{ y: [0, -6, 0], rotate: [0, -3, 3, 0] }}
              transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
              className="flex justify-center mb-3"
            >
              <BrainAvatar mood="neutral" size={88} showMood={false} float={false} />
            </motion.div>

            <h3 className="font-heading font-bold text-lg text-pink-900 mb-1">
              {t("pl.reminderTitle")}
            </h3>
            <p className="text-xs text-slate-500 font-body mb-4">
              {t("pl.reminderChecked")}
            </p>

            <div className="space-y-2 mb-5 text-left">
              {conflicts.map((c, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-3 py-2"
                >
                  <span className="mt-0.5 shrink-0">{iconFor(c.type)}</span>
                  <span className="text-xs text-amber-800 font-body leading-snug">
                    {c.message}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={onKeep}
                className="w-full py-3 rounded-2xl bg-pink-100 hover:bg-pink-200 text-pink-800 text-sm font-bold transition border border-pink-200"
              >
                {t("pl.conflictKeepFull")}
              </button>
              <button
                onClick={onRevert}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-amber-400 text-white text-sm font-bold transition shadow-md hover:shadow-lg"
              >
                {t("pl.conflictShift")}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 font-body mt-3">
              {t("pl.conflictControl")}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}