import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from "lucide-react";
import ExportPlanButton from "@/components/planner/ExportPlanButton";

const VIEWS = [
  { id: "day", label: "Jour" },
  { id: "week", label: "Semaine" },
  { id: "month", label: "Mois" },
];

export default function CalendarToolbar({ view, setView, onPrev, onNext, onToday, label, hasWeekB, weekType, onToggleWeekType, plan, fullscreen, setFullscreen }) {
  return (
    <div className="px-3 sm:px-4 py-3 bg-gradient-to-r from-pink-50 to-amber-50 border-b border-pink-100 flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1 p-0.5 rounded-xl bg-white border border-pink-200">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            onClick={() => setView(v.id)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
              view === v.id ? "bg-pink-200 text-pink-900 shadow-sm" : "text-pink-700 hover:bg-pink-50"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1">
        <button onClick={onPrev} className="w-7 h-7 rounded-lg bg-white border border-pink-200 text-pink-700 hover:bg-pink-50 flex items-center justify-center" aria-label="Période précédente">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button onClick={onNext} className="w-7 h-7 rounded-lg bg-white border border-pink-200 text-pink-700 hover:bg-pink-50 flex items-center justify-center" aria-label="Période suivante">
          <ChevronRight className="w-4 h-4" />
        </button>
        <button onClick={onToday} className="px-2.5 py-1.5 rounded-lg bg-white border border-pink-200 text-[11px] font-bold text-pink-700 hover:bg-pink-50">
          Aujourd'hui
        </button>
      </div>

      <p className="text-xs font-heading font-bold text-pink-950 capitalize min-w-[140px]">{label}</p>

      <div className="ml-auto flex items-center gap-2 flex-wrap">
        {hasWeekB && (
          <button
            onClick={onToggleWeekType}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border-2 transition ${
              weekType === "A" ? "bg-sky-100 text-sky-700 border-sky-300" : weekType === "B" ? "bg-rose-100 text-rose-700 border-rose-300" : "bg-white text-pink-700 border-pink-200"
            }`}
            title="Définir la semaine A ou B en cours"
          >
            {weekType ? `Semaine ${weekType}` : "Définir A/B"}
          </button>
        )}
        <ExportPlanButton plan={plan} />
        <button
          onClick={() => setFullscreen((f) => !f)}
          className="w-8 h-8 rounded-lg bg-white border border-pink-200 text-pink-700 hover:bg-pink-50 flex items-center justify-center"
          title={fullscreen ? "Réduire" : "Plein écran"}
        >
          {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}