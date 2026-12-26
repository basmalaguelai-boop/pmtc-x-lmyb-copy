import { Info, ChevronRight } from "lucide-react";

// SI = Section Internationale : une OPTION linguistique de l'établissement,
// jamais une spécialité. Le contenu vit directement dans la page du classeur.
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

export default function BinderSectionInternationale({ onOpenSubject }) {
  return (
    <div className="space-y-4">
      <h3 className="font-patrick text-2xl text-slate-700">Section Internationale</h3>

      <div className="flex items-start gap-2 p-3 rounded-xl bg-sky-50/70 border border-sky-100">
        <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
        <p className="font-body text-[11.5px] leading-relaxed text-slate-600">
          La SI est une <strong>option</strong>, pas une spécialité : elle ne remplace aucune spécialité et ne change pas
          ton programme. Elle ajoute un volume horaire renforcé en langue étrangère.
        </p>
      </div>

      {SECTIONS.map((section) => (
        <div
          key={section.id}
          className="rounded-xl bg-white/75 border p-3"
          style={{ borderColor: `${section.color}33`, boxShadow: "0 1px 3px rgba(80,50,60,0.06)" }}
        >
          <p className="font-patrick text-lg leading-none mb-1" style={{ color: section.color }}>
            {section.title}
          </p>
          <p className="font-body text-[10.5px] font-bold text-slate-600 mb-1">{section.hours}</p>
          <p className="font-body text-[11.5px] leading-relaxed text-slate-500">{section.goal}</p>
        </div>
      ))}

      <div>
        <p className="font-patrick text-lg text-slate-600 mb-1">Ce qu'il faut savoir</p>
        <ul className="space-y-1 font-body text-[11.5px] leading-relaxed text-slate-500">
          <li>• Un test de langue est proposé à l'inscription en section internationale.</li>
          <li>• L'orientation peut être revue en cours de scolarité, selon les recommandations des professeurs.</li>
          <li>• Aux Émirats, l'arabe et l'éducation islamique s'ajoutent selon l'éligibilité.</li>
        </ul>
        <p className="font-body text-[9px] text-slate-400 italic mt-2">
          Source : Lycée Français International Georges Pompidou — section internationale.
        </p>
      </div>

      <div>
        <p className="font-patrick text-lg text-slate-600 mb-1.5">Continuer dans tes espaces</p>
        <div className="space-y-1">
          {LIENS.map((lien) => (
            <button
              key={lien.id}
              onClick={() => onOpenSubject({ id: lien.id })}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/70 hover:bg-white transition text-left"
            >
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: lien.color }} />
              <span className="flex-1 font-patrick text-[15px] text-slate-600">{lien.label}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}