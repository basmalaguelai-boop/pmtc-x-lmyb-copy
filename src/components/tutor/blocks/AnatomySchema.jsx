import React, { useState } from "react";
import BlockShell from "./BlockShell";

// Schéma légendé (coupe, anatomie, organe) : les repères sont positionnés en
// pourcentage par l'IA, les numéros et la légende sont rendus par le code.
// Survol d'un repère ou d'une ligne de légende → description affichée.
export default function AnatomySchema({ data }) {
  const { titre, sous_titre, parties = [] } = data || {};
  const [hover, setHover] = useState(null);

  return (
    <BlockShell title={titre || "Schéma légendé"} subtitle={sous_titre || ""}>
      <div
        className="relative w-full rounded-2xl overflow-hidden"
        style={{
          aspectRatio: "4 / 3",
          background: "radial-gradient(circle at 30% 25%, #FDF4FF 0%, #F5F3FF 55%, #EEF2FF 100%)",
          border: "1px solid #E9E2FA",
        }}
      >
        <svg viewBox="0 0 100 75" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <g opacity="0.5">
            <ellipse cx="50" cy="38" rx="34" ry="26" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="0.4" />
            <ellipse cx="50" cy="38" rx="24" ry="17" fill="#FAF5FF" stroke="#E9D5FF" strokeWidth="0.3" />
          </g>
        </svg>

        {parties.map((p, i) => {
          const active = hover === i;
          return (
            <button
              key={i}
              type="button"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setHover(active ? null : i)}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition"
              style={{
                left: `${Math.min(96, Math.max(4, p.x))}%`,
                top: `${Math.min(94, Math.max(6, p.y))}%`,
                width: active ? 30 : 24,
                height: active ? 30 : 24,
                background: active ? "#7C3AED" : "#FFFFFF",
                color: active ? "#FFFFFF" : "#6D28D9",
                border: "2px solid #7C3AED",
                boxShadow: active ? "0 6px 16px rgba(124,58,237,0.35)" : "0 1px 3px rgba(0,0,0,0.10)",
                fontSize: 11,
                fontWeight: 700,
              }}
              aria-label={p.label}
            >
              {i + 1}
            </button>
          );
        })}

        {hover !== null && parties[hover]?.description && (
          <div
            className="absolute left-2 right-2 bottom-2 rounded-xl px-2.5 py-1.5"
            style={{ background: "rgba(255,255,255,0.96)", border: "1px solid #E9E2FA" }}
          >
            <p className="font-body text-[11px] leading-snug" style={{ color: "#2A1F45" }}>
              <b style={{ color: "#6D28D9" }}>{parties[hover].label}</b> — {parties[hover].description}
            </p>
          </div>
        )}
      </div>

      <div className="mt-2 grid sm:grid-cols-2 gap-x-3 gap-y-1">
        {parties.map((p, i) => (
          <button
            key={i}
            type="button"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className="flex items-start gap-1.5 text-left rounded-lg px-1 py-0.5 transition"
            style={{ background: hover === i ? "#F5F3FF" : "transparent" }}
          >
            <span
              className="mt-[1px] w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0"
              style={{ background: hover === i ? "#7C3AED" : "#EDE9FE", color: hover === i ? "#FFFFFF" : "#7C3AED" }}
            >
              {i + 1}
            </span>
            <span className="text-[11.5px] font-body leading-snug" style={{ color: "#2A1F45" }}>{p.label}</span>
          </button>
        ))}
      </div>
    </BlockShell>
  );
}