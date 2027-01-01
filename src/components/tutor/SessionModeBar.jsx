// SessionModeBar — les modes de séance, accessibles en un clic au-dessus du
// champ de saisie. Le mode choisi est transmis au tuteur pour les messages
// suivants ; la séance, la carte et les acquis ne sont jamais réinitialisés.
// « Comme si j'avais 5 ans » et « Écoute (sans questions) » se cumulent.

import { PEDAGO_MODES, DEFAULT_PEDAGO_MODE } from "@/lib/tutorModes";

const COMBINABLE = new Set(["eli5", "ecoute"]);

export default function SessionModeBar({ value, onChange }) {
  const activeIds = String(value || "").split("+").filter(Boolean);

  // Les deux intentions cumulables se cochent ; les autres restent exclusives.
  const toggle = (id) => {
    if (!COMBINABLE.has(id)) {
      onChange(id);
      return;
    }
    const others = activeIds.filter((x) => COMBINABLE.has(x) && x !== id);
    const next = activeIds.includes(id) ? others : [...others, id];
    onChange(next.length ? next.join("+") : DEFAULT_PEDAGO_MODE);
  };

  return (
    <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1.5">
      {PEDAGO_MODES.map((m) => {
        const active = activeIds.includes(m.id);
        return (
          <button
            key={m.id}
            onClick={() => toggle(m.id)}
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