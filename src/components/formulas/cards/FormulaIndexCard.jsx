import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Sparkles, AlertTriangle, GraduationCap, ArrowUpRight } from "lucide-react";
import KTex from "@/components/formulas/KTex";

// Fiche cartonnée recto/verso avec retournement 3D.
const IMPORTANCE_META = {
  bac: { label: "Essentiel Bac", color: "#92400E", bg: "#FDE9B8" },
  trap: { label: "Piège classique", color: "#9F1239", bg: "#FFD9DF" },
};

const CARD_RADIUS = 16;
const CARD_SHADOW = "0 8px 24px rgba(0,0,0,0.05)";

// La formule reste lisible sur une seule ligne : on réduit légèrement le corps
// quand l'expression est longue (sinon elle déborde de la fiche).
function equationSize(latex = "") {
  if (latex.length > 40) return 14;
  if (latex.length > 30) return 16;
  return 19;
}

export default function FormulaIndexCard({ card, selfTest, onOpenDetail }) {
  const [flipped, setFlipped] = useState(false);
  const { pastel } = card.theme;
  const badge = card.importance ? IMPORTANCE_META[card.importance] : null;
  const faceStyle = {
    borderRadius: CARD_RADIUS,
    background: pastel.paper,
    border: `1px solid ${pastel.line}`,
    boxShadow: CARD_SHADOW,
  };

  return (
    <div className="[perspective:1400px]" style={{ height: 296 }}>
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={`${card.name} — ${flipped ? "verso" : "recto"}`}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlipped((f) => !f); }
        }}
        whileHover={{ y: -4 }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 210, damping: 24 }}
        className="relative w-full h-full cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
        style={{ transformStyle: "preserve-3d", WebkitTransformStyle: "preserve-3d", borderRadius: CARD_RADIUS }}
      >
        {/* ── RECTO ── */}
        <div
          className="absolute inset-0 overflow-hidden flex flex-col p-4"
          style={{
            ...faceStyle,
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        >
          {/* Ruban de papier collé en haut à gauche */}
          <span
            className="absolute pointer-events-none"
            style={{
              top: -5,
              left: 14,
              width: 38,
              height: 13,
              borderRadius: 2,
              background: pastel.ink + "24",
              transform: "rotate(-6deg)",
            }}
          />

          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3
                className="font-patrick text-[19px] leading-tight"
                style={{ fontWeight: 600, color: pastel.ink }}
              >
                {card.name}
              </h3>
              {/* Trait de surligneur sous le titre */}
              <span
                className="block mt-1 rounded-full"
                style={{ width: 46, height: 4, background: pastel.ink + "3D" }}
              />
            </div>
            {/* Badge de classe façon petit sticker collé */}
            <span
              className="shrink-0 text-[10px] font-body font-bold px-2 py-0.5 rounded-md"
              style={{
                background: "#FFFFFF",
                color: pastel.ink,
                border: `1px solid ${pastel.line}`,
                boxShadow: "0 1px 2px rgba(0,0,0,0.07)",
                transform: "rotate(-4deg)",
              }}
            >
              {card.level}
            </span>
          </div>

          <span
            className="self-start mt-1.5 text-[10px] font-body font-semibold px-2 py-0.5 rounded-full"
            style={{ background: "rgba(255,255,255,0.75)", color: pastel.ink }}
          >
            {card.theme.title}
          </span>

          {/* Équation — à même le papier pastel, avec une marge confortable */}
          <div className="flex-1 flex items-center justify-center py-2">
            {selfTest && !flipped ? (
              <div
                className="w-full text-center rounded-xl border border-dashed py-6"
                style={{ borderColor: pastel.ink + "55" }}
              >
                <p className="text-2xl font-heading font-bold" style={{ color: pastel.ink }}>?</p>
                <p className="text-[10px] font-body mt-1" style={{ color: pastel.ink }}>Révèle la formule</p>
              </div>
            ) : (
              <div
                className="w-full overflow-x-auto scrollbar-hide flex items-center justify-center"
                style={{
                  padding: "10px 14px",
                  fontSize: equationSize(card.latex),
                  lineHeight: 1.6,
                }}
              >
                <KTex math={card.latex} display />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-[10px] font-body" style={{ color: pastel.ink }}>
            <span className="truncate">{card.chapter}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              {badge && (
                <span
                  className="text-[10px] font-body font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1"
                  style={{ background: badge.bg, color: badge.color }}
                >
                  {card.importance === "bac" ? <GraduationCap className="w-2.5 h-2.5" /> : <AlertTriangle className="w-2.5 h-2.5" />}
                  {badge.label}
                </span>
              )}
              <RotateCcw className="w-3 h-3 opacity-70" />
            </div>
          </div>
        </div>

        {/* ── VERSO ── */}
        <div
          className="absolute inset-0 overflow-hidden flex flex-col p-4"
          style={{
            ...faceStyle,
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div className="text-center pb-2 border-b" style={{ borderColor: pastel.line }}>
            <p className="font-patrick text-sm text-foreground/80 truncate">{card.name}</p>
            <div className="overflow-x-auto scrollbar-hide mt-1" style={{ fontSize: 16 }}>
              <KTex math={card.latex} />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-hide py-2 space-y-1">
            {(card.variables || []).map((v, i) => (
              <div key={i} className="flex items-baseline gap-1.5 text-[11px] font-body leading-snug">
                <span className="min-w-[38px] text-foreground" style={{ color: pastel.ink }}>
                  <KTex math={v.symbol} />
                </span>
                <span className="flex-1 text-foreground/80">{v.desc}</span>
                <span className="shrink-0 text-[9px] px-1.5 py-0.5 rounded bg-white text-foreground/70">{v.unit}</span>
              </div>
            ))}
          </div>

          {card.mainUnit && (
            <div className="flex items-center gap-1.5 text-[10px] font-body mb-1.5" style={{ color: pastel.ink }}>
              <span className="font-semibold uppercase tracking-wide">Unité</span>
              <span className="px-1.5 py-0.5 rounded bg-white">{card.mainUnit}</span>
            </div>
          )}

          <div className="rounded-lg bg-white px-2 py-1.5">
            <p className="text-[10px] font-body italic leading-snug text-foreground/80 line-clamp-2">
              <Sparkles className="w-2.5 h-2.5 inline mr-1" style={{ color: pastel.ink }} />
              {card.usage}
            </p>
          </div>

          {onOpenDetail && (
            <button
              onClick={(e) => { e.stopPropagation(); onOpenDetail(card); }}
              className="mt-1.5 self-end inline-flex items-center gap-1 text-[10px] font-body font-semibold px-2 py-1 rounded-full bg-white hover:bg-white/80 transition"
              style={{ color: pastel.ink }}
            >
              Fiche complète <ArrowUpRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}