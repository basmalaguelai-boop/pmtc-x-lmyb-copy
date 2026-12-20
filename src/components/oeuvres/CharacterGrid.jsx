import { motion } from "framer-motion";

const CATEGORIES = [
  { id: "principal", label: "Personnages principaux", icon: "⭐", bg: "accent" },
  { id: "secondaire", label: "Personnages secondaires", icon: "🎭", bg: "subtext" },
  { id: "symbolique", label: "Figures allégoriques & Éléments symboliques", icon: "🔮", bg: "accent" },
];

export default function CharacterGrid({ characters, accent, style, loading, onRegenerate }) {
  if (loading && !characters?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: accent + "33", borderTopColor: accent }} />
        <p className="text-sm font-body" style={{ color: style.subtext }}>Génération des fiches personnages…</p>
      </div>
    );
  }

  if (!characters?.length) {
    return (
      <div className="rounded-2xl p-6 text-center" style={{ background: "#FEF2F2", border: "1px solid #FECACA" }}>
        <p className="text-sm text-red-700 mb-3">Personnages indisponibles.</p>
        <button onClick={onRegenerate} className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-500 hover:scale-105 transition">Régénérer</button>
      </div>
    );
  }

  // Group by category
  const grouped = CATEGORIES.map(cat => ({
    ...cat,
    items: characters.filter(c => (c.category || "principal") === cat.id),
  })).filter(g => g.items.length > 0);

  return (
    <div className="space-y-6">
      {grouped.map(group => (
        <div key={group.id}>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">{group.icon}</span>
            <h3 className="font-heading font-bold text-sm uppercase tracking-wide" style={{ color: style.text }}>
              {group.label}
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: accent + "15", color: accent }}>
              {group.items.length}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {group.items.map((char, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-2xl p-4 flex gap-3 transition hover:shadow-md"
                style={{ background: style.panel, border: `1px solid ${accent}22`, borderLeft: `3px solid ${accent}` }}
              >
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 2.5, delay: i * 0.2 }}
                  className="text-3xl flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl"
                  style={{ background: accent + "11" }}
                >
                  {char.emoji || "👤"}
                </motion.div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-heading font-bold text-sm" style={{ color: style.text }}>{char.name}</h4>
                  <p className="text-[11px] mb-1.5 font-semibold" style={{ color: accent }}>{char.role}</p>
                  <p className="text-xs font-body leading-relaxed mb-2" style={{ color: style.subtext }}>{char.description}</p>
                  <div className="flex gap-1 flex-wrap">
                    {char.traits?.map((t, j) => (
                      <span key={j} className="text-[10px] px-2 py-0.5 rounded-full font-medium" style={{ background: accent + "12", color: accent }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}