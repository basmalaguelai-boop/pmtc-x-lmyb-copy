// Segmented control des trois vues du planning.
import { CalendarDays, Sunset, TrendingUp } from "lucide-react";

const TABS = [
  { id: "planning", label: "Planning", icon: CalendarDays },
  { id: "today", label: "Aujourd'hui", icon: Sunset },
  { id: "week", label: "Progression de la semaine", icon: TrendingUp },
];

export default function PlannerTabs({ value, onChange }) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-white border border-pink-100 p-1 shadow-sm">
      {TABS.map(({ id, label, icon: Icon }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition ${
              active ? "bg-pink-100 text-pink-700 shadow-sm" : "text-muted-foreground hover:bg-pink-50/70"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}