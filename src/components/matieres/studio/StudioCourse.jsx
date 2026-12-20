import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, ChevronRight, ExternalLink, Sparkles, Layers } from "lucide-react";
import { studioChapters } from "@/lib/subjectStudios";

// Cours d'un atelier : les chapitres du niveau, puis la fiche du chapitre avec
// ses notions et ses sources. Les chapitres déjà couverts par un module de
// l'app (histoire-géo) ouvrent ce module au lieu de dupliquer le contenu.
export default function StudioCourse({ studio, level, onOpenTree }) {
  const navigate = useNavigate();
  const [active, setActive] = useState(null);
  const chapters = studioChapters(studio, level);

  if (active) {
    const chapter = active;
    return (
      <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
        <button
          onClick={() => setActive(null)}
          className="mb-5 flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition hover:scale-105"
          style={{ background: `${studio.color}15`, color: studio.color }}
        >
          <ArrowLeft className="h-4 w-4" /> Les chapitres
        </button>

        <div className="rounded-3xl border-2 bg-white p-5" style={{ borderColor: `${studio.color}33` }}>
          {chapter.family && (
            <span className="mb-2 inline-block rounded-full px-2.5 py-0.5 font-body text-[10px] font-bold uppercase tracking-wide"
              style={{ background: `${chapter.familyColor || studio.color}18`, color: chapter.familyColor || studio.color }}>
              {chapter.family}
            </span>
          )}
          <h3 className="font-heading text-xl font-bold text-slate-800">{chapter.title}</h3>
          {chapter.essentiel && (
            <p className="mt-2 font-body text-sm leading-relaxed text-slate-600">{chapter.essentiel}</p>
          )}

          {!chapter.notions?.length && (
            <p className="mt-3 rounded-xl bg-slate-50 p-3 font-body text-[12px] leading-relaxed text-slate-500">
              Le cours complet (fiches, cartes mentales, documents) s'ouvre dans le classeur de la matière.
            </p>
          )}

          {chapter.notions?.length > 0 && (
            <div className="mt-4 space-y-2">
              {chapter.notions.map((n, i) => (
                <div key={i} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3">
                  <p className="font-heading text-sm font-bold text-slate-800">{n.title}</p>
                  <p className="mt-1 font-body text-[13px] leading-relaxed text-slate-600">{n.text}</p>
                </div>
              ))}
            </div>
          )}

          {chapter.redirect && (
            <button
              onClick={() => navigate(chapter.redirect.path, { state: chapter.redirect.state })}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold text-white transition hover:scale-[1.01]"
              style={{ background: studio.color }}
            >
              <BookOpen className="h-4 w-4" /> Ouvrir le cours complet
            </button>
          )}

          <div className="mt-4">
            <p className="mb-2 flex items-center gap-1.5 font-body text-[10px] font-bold uppercase tracking-wide text-slate-400">
              <Layers className="h-3 w-3" /> Sources fiables
            </p>
            <div className="flex flex-wrap gap-1.5">
              {chapter.sources.map((s) => (
                <a
                  key={s.url + s.label}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-body text-[11px] text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                >
                  {s.label} <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              ))}
            </div>
          </div>

          <button
            onClick={() =>
              navigate(
                `/tutor-session?name=${encodeURIComponent(chapter.title)}&subject=${encodeURIComponent(studio.name)}`,
              )
            }
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 bg-white py-2.5 text-sm font-bold transition hover:bg-slate-50"
            style={{ borderColor: `${studio.color}33`, color: studio.color }}
          >
            <Sparkles className="h-4 w-4" /> Travailler ce chapitre avec le tuteur
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div>
      {onOpenTree && (
        <button
          onClick={onOpenTree}
          className="mb-4 flex items-center gap-2 rounded-2xl border-2 bg-white px-4 py-2.5 font-body text-xs font-bold transition hover:bg-slate-50"
          style={{ borderColor: `${studio.color}33`, color: studio.color }}
        >
          <BookOpen className="h-4 w-4" /> Classeur complet & annales
        </button>
      )}

      {chapters.length === 0 && (
        <p className="rounded-2xl bg-white p-6 text-center font-body text-sm text-slate-400">
          Les chapitres de ce niveau arrivent bientôt.
        </p>
      )}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {chapters.map((chapter, i) => (
          <motion.button
            key={chapter.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            whileHover={{ y: -3 }}
            onClick={() => setActive(chapter)}
            className="flex items-start gap-3 rounded-2xl border-2 bg-white p-4 text-left transition hover:shadow-md"
            style={{ borderColor: `${studio.color}22` }}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: `${studio.color}15` }}>
              <BookOpen className="h-4 w-4" style={{ color: studio.color }} />
            </div>
            <div className="min-w-0 flex-1">
              {chapter.family && (
                <p className="font-body text-[10px] font-bold uppercase tracking-wide text-slate-400">{chapter.family}</p>
              )}
              <p className="font-heading text-sm font-bold leading-snug text-slate-800">{chapter.title}</p>
              <p className="mt-0.5 font-body text-[11px] text-slate-400">
                {chapter.notions?.length
                  ? `${chapter.notions.length} notions · ${chapter.sources.length} sources`
                  : `${chapter.sources.length} sources fiables`}
              </p>
            </div>
            <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-300" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}