import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";

// Section Internationale : le studio de dissertation, en deux disciplines.
const OPTIONS = [
  {
    id: "hisgeo",
    title: "HisGeo",
    subtitle: "Composition — en français ou en anglais",
    emoji: "🌍",
    color: "#2563EB",
  },
  {
    id: "english",
    title: "English Literature",
    subtitle: "Essay — close reading and textual evidence",
    emoji: "📖",
    color: "#0EA5E9",
  },
];

export default function BinderSectionInternationale() {
  const navigate = useNavigate();

  return (
    <div className="space-y-3">
      <h3 className="font-patrick text-2xl text-slate-700">Section Internationale</h3>
      <p className="font-body text-[11.5px] text-slate-500">
        Choisis ta discipline : le studio s'ouvre en grand écran.
      </p>

      {OPTIONS.map((option) => (
        <button
          key={option.id}
          onClick={() => navigate(`/essay-studio?discipline=${option.id}`)}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/75 hover:bg-white transition text-left"
          style={{ boxShadow: "0 1px 3px rgba(80,50,60,0.08)", border: `1px solid ${option.color}33` }}
        >
          <span className="text-xl leading-none shrink-0">{option.emoji}</span>
          <span className="flex-1 min-w-0">
            <span className="block font-patrick text-lg text-slate-700 leading-tight">{option.title}</span>
            <span className="block font-body text-[10.5px] text-slate-400">{option.subtitle}</span>
          </span>
          <ChevronRight className="w-4 h-4 shrink-0" style={{ color: option.color }} />
        </button>
      ))}
    </div>
  );
}