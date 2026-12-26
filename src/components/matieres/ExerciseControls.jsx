import { Loader2, Download, Plus, Sparkles } from "lucide-react";

// Barre de contrôle de la séance d'exercices : difficulté choisie avant
// génération, exercices supplémentaires, récapitulatif téléchargeable.
export const DIFFICULTIES = [
  { id: "facile", label: "Facile", hint: "découverte" },
  { id: "moyen", label: "Moyen", hint: "niveau du cours" },
  { id: "difficile", label: "Difficile", hint: "type épreuve" },
];

export default function ExerciseControls({
  difficulty,
  onDifficultyChange,
  onLoadMore,
  loadingMore,
  onExportRecap,
  exportingRecap,
  canExport,
  accentColor = "#3B82F6",
}) {
  return (
    <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 mb-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" style={{ color: accentColor }} />
          <span className="text-xs font-bold text-slate-600">Difficulté</span>
        </div>
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100">
          {DIFFICULTIES.map((d) => {
            const active = difficulty === d.id;
            return (
              <button
                key={d.id}
                onClick={() => onDifficultyChange(d.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${active ? "text-white shadow-sm" : "text-slate-500 hover:bg-white"}`}
                style={active ? { background: accentColor } : {}}
                title={d.hint}
              >
                {d.label}
              </button>
            );
          })}
        </div>
        <div className="flex-1" />
        <button
          onClick={onLoadMore}
          disabled={loadingMore}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border-2 transition hover:scale-[1.02] disabled:opacity-50"
          style={{ borderColor: `${accentColor}40`, color: accentColor, background: `${accentColor}0D` }}
        >
          {loadingMore ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          Plus d'exercices
        </button>
        <button
          onClick={onExportRecap}
          disabled={!canExport || exportingRecap}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white transition hover:scale-[1.02] disabled:opacity-40"
          style={{ background: accentColor }}
          title="Télécharger un PDF avec tous les exercices, tes réponses et les corrections"
        >
          {exportingRecap ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
          Récapitulatif PDF
        </button>
      </div>
      <p className="text-[11px] text-slate-400 font-body mt-2">
        La difficulté s'applique aux prochains exercices générés.
      </p>
    </div>
  );
}