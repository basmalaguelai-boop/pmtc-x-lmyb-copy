import { useState } from "react";
import { ChevronDown, ChevronUp, Palette } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";

const ALL_SUBJECTS = [
  "Mathématiques", "Français", "Histoire-Géographie", "SVT",
  "Physique-Chimie", "Anglais", "Technologie", "SES", "Philosophie",
];

const DEFAULT_COLORS = {
  "Mathématiques": "#3B82F6",
  "Physique-Chimie": "#8B5CF6",
  "SVT": "#10B981",
  "Histoire-Géographie": "#F59E0B",
  "Français": "#EC4899",
  "Anglais": "#0EA5E9",
  "SES": "#14B8A6",
  "Philosophie": "#D946EF",
  "Technologie": "#6366F1",
};

export default function SubjectColorPicker({ subjectColors, onChange }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  function handleColor(subject, color) {
    onChange({ ...subjectColors, [subject]: color });
  }

  function getColor(subject) {
    return subjectColors[subject] || DEFAULT_COLORS[subject] || "#6366F1";
  }

  return (
    <div className="mb-4 rounded-2xl border-2 border-pink-100 bg-white overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-5 py-3 hover:bg-pink-50 transition"
      >
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-pink-500" />
          <span className="font-heading font-bold text-sm text-pink-900">{t("pl.subjectColors")}</span>
          <div className="flex gap-1 ml-2">
            {ALL_SUBJECTS.slice(0, 6).map(s => (
              <span key={s} className="w-3 h-3 rounded-full" style={{ background: getColor(s) }} />
            ))}
          </div>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-pink-400" /> : <ChevronDown className="w-4 h-4 text-pink-400" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 py-4 grid grid-cols-2 sm:grid-cols-3 gap-3 border-t border-pink-100">
              {ALL_SUBJECTS.map(subject => (
                <div key={subject} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={getColor(subject)}
                    onChange={e => handleColor(subject, e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer border-2 border-gray-200 p-0.5"
                    title={subject}
                  />
                  <span className="text-xs font-semibold text-slate-600 truncate">{subject}</span>
                </div>
              ))}
            </div>
            <div className="px-5 pb-3">
              <button
                onClick={() => onChange({})}
                className="text-xs text-gray-400 hover:text-red-500 transition underline"
              >
                {t("pl.resetColors")}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}