// CarnetStyleCustomizer — panneau de personnalisation manuelle de l'esthétique
// du Carnet Dynamique : couleur de fond, couleur & taille du texte, police.
// Les 23 thèmes visuels par défaut restent intacts ; l'élève superpose ses
// réglages par-dessus, et peut réinitialiser en un clic.

import { motion } from "framer-motion";
import { Palette, Type, RotateCcw, Check } from "lucide-react";

// ── Palettes prédéfinies douces / pastels / sombres ──
const BG_PRESETS = [
  { label: "Blanc", val: "#FFFFFF" },
  { label: "Crème", val: "#FAF7F2" },
  { label: "Rose poudre", val: "#FFF5F7" },
  { label: "Lavande", val: "#F3EFF9" },
  { label: "Ambre doux", val: "#FEF3C7" },
  { label: "Ciel pastel", val: "#E0F2FE" },
  { label: "Kraft", val: "#F5F0EB" },
  { label: "Ardoise", val: "#1F2937" },
  { label: "Nuit", val: "#0F172A" },
  { label: "Encre", val: "#1A1F2E" },
];

const TEXT_PRESETS = [
  { label: "Encre", val: "#1A2332" },
  { label: "Bordeaux", val: "#5C0020" },
  { label: "Violet", val: "#2E1065" },
  { label: "Marron", val: "#451A03" },
  { label: "Ardoise", val: "#1E293B" },
  { label: "Or", val: "#B45309" },
  { label: "Ivoire", val: "#FDE68A" },
  { label: "Gris clair", val: "#E5E5E5" },
];

const SIZE_PRESETS = [
  { label: "S", val: 0.9 },
  { label: "M", val: 1 },
  { label: "L", val: 1.15 },
  { label: "XL", val: 1.3 },
];

function SwatchRow({ presets, current, onPick }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {presets.map((p) => (
        <button
          key={p.val}
          onClick={() => onPick(p.val)}
          title={p.label}
          aria-label={p.label}
          aria-pressed={current === p.val}
          className="w-7 h-7 rounded-full border-2 transition hover:scale-110 active:scale-95 flex items-center justify-center"
          style={{ background: p.val, borderColor: current === p.val ? "#7C3AED" : "#E5E7EB" }}
        >
          {current === p.val && <Check className="w-3.5 h-3.5" style={{ color: "#7C3AED" }} />}
        </button>
      ))}
    </div>
  );
}

export default function CarnetStyleCustomizer({ theme, customStyle, fonts, onSet, onReset }) {
  const cs = customStyle || {};
  // Ajoute l'option Dyslexique (Verdana) à la liste des polices
  const fontOptions = [
    ...fonts,
    { id: "Verdana, Arial, sans-serif", label: "Dyslexique (Verdana)" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="p-4 rounded-2xl shadow-lg bg-white border border-gray-100 space-y-4"
    >
      {/* ── Couleur de fond ── */}
      <div>
        <p className="text-xs font-bold mb-2 text-gray-500 flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5" /> Couleur de fond
        </p>
        <SwatchRow presets={BG_PRESETS} current={cs.pageBg} onPick={(v) => onSet({ pageBg: v })} />
        <div className="flex items-center gap-2 mt-2">
          <input
            type="color"
            value={cs.pageBg || theme.pageBg}
            onChange={(e) => onSet({ pageBg: e.target.value })}
            aria-label="Couleur de fond personnalisée"
            className="w-8 h-8 rounded-lg border border-gray-200 cursor-pointer p-0"
          />
          <span className="text-[10px] text-gray-400">Couleur libre</span>
        </div>
      </div>

      {/* ── Couleur du texte ── */}
      <div>
        <p className="text-xs font-bold mb-2 text-gray-500 flex items-center gap-1.5">
          <Type className="w-3.5 h-3.5" /> Couleur du texte
        </p>
        <SwatchRow presets={TEXT_PRESETS} current={cs.textColor} onPick={(v) => onSet({ textColor: v })} />
        <div className="flex items-center gap-2 mt-2">
          <input
            type="color"
            value={cs.textColor || theme.textColor}
            onChange={(e) => onSet({ textColor: e.target.value })}
            aria-label="Couleur de texte personnalisée"
            className="w-8 h-8 rounded-lg border border-gray-200 cursor-pointer p-0"
          />
          <span className="text-[10px] text-gray-400">Couleur libre</span>
        </div>
      </div>

      {/* ── Taille du texte ── */}
      <div>
        <p className="text-xs font-bold mb-2 text-gray-500">Taille du texte</p>
        <div className="flex gap-1.5">
          {SIZE_PRESETS.map((s) => (
            <button
              key={s.val}
              onClick={() => onSet({ fontScale: s.val })}
              aria-pressed={(cs.fontScale || 1) === s.val}
              className="flex-1 px-3 py-1.5 rounded-xl text-xs font-bold transition hover:scale-105 active:scale-95 border-2 min-h-[36px]"
              style={{
                borderColor: (cs.fontScale || 1) === s.val ? "#7C3AED" : "#E5E7EB",
                background: (cs.fontScale || 1) === s.val ? "#F5F0FF" : "#F9FAFB",
                color: "#1A2332",
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Police du contenu ── */}
      <div>
        <p className="text-xs font-bold mb-2 text-gray-500">Police du contenu</p>
        <select
          value={cs.font || theme.font}
          onChange={(e) => onSet({ font: e.target.value })}
          aria-label="Police du contenu"
          className="w-full px-3 py-2 rounded-xl text-xs font-bold outline-none cursor-pointer min-h-[44px]"
          style={{ border: "1px solid #E5E7EB", background: "#F9FAFB", color: "#1A2332" }}
        >
          {fontOptions.map((f) => (
            <option key={f.id} value={f.id} style={{ fontFamily: f.id }}>{f.label}</option>
          ))}
        </select>
        <p className="text-xs font-bold mb-2 mt-3 text-gray-500">Police des titres</p>
        <select
          value={cs.titleFont || theme.titleFont}
          onChange={(e) => onSet({ titleFont: e.target.value })}
          aria-label="Police des titres"
          className="w-full px-3 py-2 rounded-xl text-xs font-bold outline-none cursor-pointer min-h-[44px]"
          style={{ border: "1px solid #E5E7EB", background: "#F9FAFB", color: "#1A2332" }}
        >
          {fontOptions.map((f) => (
            <option key={f.id} value={f.id} style={{ fontFamily: f.id }}>{f.label}</option>
          ))}
        </select>
      </div>

      {/* ── Réinitialiser le thème d'origine ── */}
      <button
        onClick={onReset}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition hover:scale-[1.02] active:scale-95 w-full justify-center"
        style={{ background: "#FEF3C7", color: "#92400E", border: "1px solid #FCD34D" }}
      >
        <RotateCcw className="w-3.5 h-3.5" /> Réinitialiser le thème d'origine
      </button>
    </motion.div>
  );
}