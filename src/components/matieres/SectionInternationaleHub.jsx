import { motion } from "framer-motion";
import { ArrowLeft, Info, Globe2, ChevronRight } from "lucide-react";

// SI = Section Internationale : une OPTION linguistique de l'établissement,
// jamais une spécialité du bac. Deux sections possibles, avec leurs volumes
// horaires officiels (source : lfigp.org/fr/section-internationale).
const SECTIONS = [
  {
    id: "anglais",
    title: "Anglais renforcé",
    hours: "9 h d'enseignement en anglais · 12 h en français",
    goal: "Langue, culture et enseignement franco-anglais : l'objectif est d'amener l'élève au bilinguisme et à la bi-culturalité.",
    color: "#0EA5E9",
  },
  {
    id: "francais",
    title: "Français renforcé",
    hours: "15 h en français · 4 h 30 en anglais",
    goal: "Majorité d'enseignements en français, avec un volume horaire d'anglais renforcé.",
    color: "#EC4899",
  },
];

const LIENS = [
  { id: "anglais-lit", label: "Travailler la littérature anglophone", color: "#0EA5E9" },
  { id: "hist-geo", label: "Réviser l'histoire-géographie", color: "#F59E0B" },
  { id: "francais", label: "Aller en Français", color: "#EC4899" },
];

export default function SectionInternationaleHub({ onBack, onOpen }) {
  return (
    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105"
        style={{ background: "#0EA5E915", color: "#0EA5E9" }}
      >
        <ArrowLeft className="w-4 h-4" /> Toutes les matières
      </button>

      <div className="max-w-3xl mx-auto space-y-4">
        <div className="rounded-3xl bg-white border-2 border-sky-100 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-11 h-11 rounded-2xl bg-sky-50 flex items-center justify-center">
              <Globe2 className="w-6 h-6 text-sky-500" />
            </span>
            <div>
              <h2 className="font-heading font-bold text-xl text-slate-800">Section Internationale (SI)</h2>
              <p className="text-xs font-body text-slate-500">Option linguistique de l'établissement</p>
            </div>
          </div>
          <div className="flex items-start gap-2 p-3 rounded-xl bg-sky-50/70 border border-sky-100">
            <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <p className="text-sm font-body text-slate-600">
              La SI est une <strong>option</strong>, pas une spécialité : elle ne remplace aucune spécialité et ne
              change pas ton programme. Elle ajoute un volume horaire renforcé en langue étrangère.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SECTIONS.map((s) => (
            <div key={s.id} className="rounded-2xl bg-white border-2 p-5 shadow-sm" style={{ borderColor: `${s.color}33` }}>
              <h3 className="font-heading font-bold text-sm mb-1" style={{ color: s.color }}>{s.title}</h3>
              <p className="text-xs font-bold text-slate-700 mb-2">{s.hours}</p>
              <p className="text-sm font-body text-slate-600 leading-relaxed">{s.goal}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-white border-2 border-slate-200 p-5 shadow-sm">
          <h3 className="font-heading font-bold text-sm text-slate-700 mb-2">Ce qu'il faut savoir</h3>
          <ul className="space-y-1.5 text-sm font-body text-slate-600">
            <li>• Un test de langue est proposé à l'inscription en section internationale.</li>
            <li>• L'orientation peut être revue au cours de la scolarité, selon les recommandations des professeurs.</li>
            <li>• Aux Émirats, l'arabe (langue maternelle ou langue étrangère) et l'éducation islamique s'ajoutent selon l'éligibilité.</li>
          </ul>
          <p className="text-[10px] text-slate-400 font-body mt-3 italic">Source : Lycée Français International Georges Pompidou — section internationale.</p>
        </div>

        <div className="rounded-2xl bg-white border-2 border-slate-200 p-5 shadow-sm">
          <h3 className="font-heading font-bold text-sm text-slate-700 mb-3">Continuer dans tes espaces</h3>
          <div className="space-y-2">
            {LIENS.map((l) => (
              <button
                key={l.id}
                onClick={() => onOpen({ id: l.id })}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition text-left"
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: l.color }} />
                <span className="flex-1 text-sm font-body text-slate-700">{l.label}</span>
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}