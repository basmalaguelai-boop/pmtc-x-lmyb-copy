import { ArrowLeft, Search, X } from "lucide-react";
import { LEVELS } from "@/lib/gameCatalog";
import { cn } from "@/lib/utils";

// En-tête du hub : titre officiel, niveau, recherche globale et retour.
export default function HubHeader({ level, onLevel, query, onQuery, onBack, backLabel, showLevel = true }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-pink-100 text-[12px] font-bold text-pink-900 hover:bg-pink-50 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            {backLabel || "Retour"}
          </button>
        )}
        <div className="min-w-0">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-pink-950 leading-tight">Jeu et Quiz</h1>
          <p className="text-[12px] text-pink-900/50">
            Entraînement, jeux et préparation aux examens — un seul espace.
          </p>
        </div>
        {showLevel && (
          <div className="ml-auto flex items-center gap-2">
            <label className="text-[10px] font-bold uppercase tracking-wide text-pink-900/40 hidden sm:block">
              Niveau
            </label>
            <select
              value={level}
              onChange={(e) => onLevel(e.target.value)}
              className="h-9 rounded-xl border border-pink-100 bg-white px-2 text-[12px] font-bold text-pink-950 outline-none focus:border-violet-400"
            >
              {LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-pink-900/30 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Rechercher un chapitre, une matière, une activité…"
          className={cn(
            "w-full h-11 rounded-2xl bg-white border border-pink-100 pl-9 pr-9 text-[13px] text-pink-950",
            "placeholder:text-pink-900/30 outline-none focus:border-violet-400"
          )}
        />
        {query && (
          <button
            onClick={() => onQuery("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-pink-900/30 hover:text-pink-900"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}