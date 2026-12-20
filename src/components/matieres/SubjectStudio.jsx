import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Sparkles, Layers, ExternalLink } from "lucide-react";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import StudioCourse from "@/components/matieres/studio/StudioCourse";
import StudioMethodo from "@/components/matieres/studio/StudioMethodo";
import EssayStudio from "@/components/matieres/studio/EssayStudio";

// Atelier d'une matière : cours, entraînement, méthode — la même architecture
// que les autres matières, avec l'atelier d'essai comme salle d'entraînement.
const SECTIONS = [
  { id: "cours", label: "Cours", icon: BookOpen, hint: "Notions & sources fiables" },
  { id: "entrainer", label: "S'entraîner", icon: Sparkles, hint: "Atelier d'essai" },
  { id: "methode", label: "Méthode", icon: Layers, hint: "Fiches & quiz" },
];

export default function SubjectStudio({ studio, globalLevel, onBack, onOpenTree, initialSection = "cours" }) {
  const { profile } = useStudentProfile();
  const levels = studio.levels || [];
  const [section, setSection] = useState(initialSection);
  const [level, setLevel] = useState(
    levels.includes(globalLevel) ? globalLevel : levels.includes(profile?.level) ? profile.level : levels[0],
  );

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}>
      <button
        onClick={onBack}
        className="mb-5 flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition hover:scale-105"
        style={{ background: `${studio.color}15`, color: studio.color }}
      >
        <ArrowLeft className="h-4 w-4" /> Toutes les matières
      </button>

      {/* En-tête */}
      <div className="mb-4 rounded-3xl border-2 bg-white p-4" style={{ borderColor: `${studio.color}22` }}>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl" style={{ background: `${studio.color}15` }}>
            {studio.emoji}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-heading text-lg font-bold text-slate-800">{studio.name}</h2>
            <p className="font-body text-[11.5px] text-slate-500">{studio.tagline}</p>
          </div>
        </div>

        {levels.length > 1 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {levels.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setLevel(lvl)}
                className="rounded-lg border px-2.5 py-1 font-body text-[11px] font-semibold transition"
                style={{
                  borderColor: level === lvl ? studio.color : "#E6E1F5",
                  background: level === lvl ? `${studio.color}15` : "#fff",
                  color: level === lvl ? studio.color : "#4B4560",
                }}
              >
                {lvl}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Les trois parties */}
      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          const on = section === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={`flex items-center gap-2.5 rounded-2xl border-2 p-3 text-left transition ${on ? "shadow-md" : "hover:shadow-sm"}`}
              style={{
                borderColor: on ? studio.color : "#E6E1F5",
                background: on ? `${studio.color}12` : "#fff",
              }}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: on ? studio.color : `${studio.color}15` }}>
                <Icon className="h-4 w-4" style={{ color: on ? "#fff" : studio.color }} />
              </div>
              <div className="min-w-0">
                <p className="font-heading text-sm font-bold" style={{ color: on ? studio.color : "#334155" }}>
                  {s.label}
                </p>
                <p className="font-body text-[10.5px] text-slate-400">{s.hint}</p>
              </div>
            </button>
          );
        })}
      </div>

      {section === "cours" && <StudioCourse studio={studio} level={level} onOpenTree={onOpenTree} />}
      {section === "entrainer" && <EssayStudio studio={studio} level={level} />}
      {section === "methode" && <StudioMethodo studio={studio} level={level} />}

      {/* Sources de référence de la matière */}
      {section !== "methode" && (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white/70 p-3">
          <p className="mb-2 flex items-center gap-1.5 font-body text-[10px] font-bold uppercase tracking-wide text-slate-400">
            <Layers className="h-3 w-3" /> Sources de référence
          </p>
          <div className="flex flex-wrap gap-1.5">
            {studio.sources.map((s) => (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-body text-[11px] text-slate-600 transition hover:text-slate-900"
              >
                {s.label} <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}