import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ChevronRight, GraduationCap } from "lucide-react";
import { getUSSubjectGrades, getUSSubjectChapters } from "@/lib/matieresData";

// Matière du système américain : les chapitres viennent de curriculumUS et
// chaque chapitre ouvre une séance de tutorat sur ce chapitre précis.
export default function USSubjectChapters({ subject, globalLevel, onBack }) {
  const navigate = useNavigate();
  const grades = useMemo(() => getUSSubjectGrades(subject.usSubject), [subject.usSubject]);
  const [grade, setGrade] = useState(() =>
    grades.includes(globalLevel) ? globalLevel : grades[grades.length - 1] || ""
  );
  const chapters = getUSSubjectChapters(subject.usSubject, grade);

  function openChapter(chapter) {
    navigate(
      `/tutor-session?name=${encodeURIComponent(chapter)}&subject=${encodeURIComponent(subject.name)}`
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
    >
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105"
        style={{ background: `${subject.color}15`, color: subject.color }}
      >
        <ArrowLeft className="w-4 h-4" /> Toutes les matières
      </button>

      <div className="rounded-3xl bg-white/70 backdrop-blur-xl border border-white/60 shadow-md p-6 mb-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl bg-white/70 shadow-sm shrink-0">
          {subject.emoji}
        </div>
        <div className="flex-1">
          <h2 className="font-heading font-bold text-xl text-slate-800">{subject.name}</h2>
          <p className="text-xs text-slate-500 font-body mt-0.5">
            {chapters.length} chapitres{grade ? ` · ${grade}` : ""}
          </p>
        </div>
      </div>

      {grades.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {grades.map((g) => (
            <button
              key={g}
              onClick={() => setGrade(g)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                g === grade ? "text-white shadow-sm" : "bg-white/70 text-slate-500 hover:bg-white"
              }`}
              style={g === grade ? { background: subject.color } : undefined}
            >
              {g}
            </button>
          ))}
        </div>
      )}

      {chapters.length === 0 ? (
        <div className="rounded-3xl bg-white border-2 border-slate-100 p-10 text-center">
          <GraduationCap className="w-8 h-8 mx-auto mb-3 text-slate-300" />
          <p className="text-sm text-slate-400 font-body">
            Aucun chapitre n'est disponible pour {grade || "ce niveau"}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {chapters.map((chapter, i) => (
            <motion.button
              key={chapter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.4) }}
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => openChapter(chapter)}
              className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-white border border-slate-100 text-left shadow-sm hover:shadow-md transition"
            >
              <span
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                style={{ background: `${subject.color}15`, color: subject.color }}
              >
                {i + 1}
              </span>
              <span className="flex-1 text-sm font-body text-slate-600 group-hover:text-slate-900">
                {chapter}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
            </motion.button>
          ))}
        </div>
      )}
    </motion.div>
  );
}