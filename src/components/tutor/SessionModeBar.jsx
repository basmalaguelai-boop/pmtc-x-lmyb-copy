// SessionModeBar — les cinq modes de séance, accessibles en un clic au-dessus
// du champ de saisie. Le mode choisi est transmis au tuteur pour les messages
// suivants ; la séance, la carte et les acquis ne sont jamais réinitialisés.

import { PEDAGO_MODES } from "@/lib/tutorModes";

export default function SessionModeBar({ value, onChange }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1.5">
      {PEDAGO_MODES.map((m) => {
        const active = m.id === value;
        return (
          <button
            key={m.id}
            onClick={() => onChange(m.id)}
            title={m.hint}
            className={`flex-shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
              active
                ? "bg-[#7C3AED] text-white border-[#7C3AED]"
                : "bg-white text-[#7251b8] border-[#D3C5F3] hover:bg-[#F5F0FF]"
            }`}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
}