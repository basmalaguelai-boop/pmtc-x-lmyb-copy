import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Animation « comme si j'avais 5 ans » ────────────────────────────────────────
// Une petite scène vectorielle jouée en boucle, scène par scène : un personnage
// tombe (gravité), des bananes augmentent (croissance), plusieurs personnages
// racontent une histoire… Les mots-clés du cours restent affichés au-dessus.
// L'IA ne fournit que des acteurs et des actions ; le dessin est du code.

const SCENE_MS = 2600;
const STAGE_W = 300;
const STAGE_H = 168;
const GROUND = 138;
const INK = "#3B2E63";

// Chaque action est une boucle : la scène se rejoue jusqu'à la suivante.
const ACTIONS = {
  tombe: { animate: { y: [-64, 0] }, transition: { duration: 0.85, ease: "easeIn" } },
  monte: { animate: { y: [0, -64] }, transition: { duration: 1.1, ease: "easeOut" } },
  grandit: { animate: { scale: [0.55, 1.35] }, transition: { duration: 1.2, ease: "easeOut" } },
  retrecit: { animate: { scale: [1.35, 0.55] }, transition: { duration: 1.2, ease: "easeInOut" } },
  avance: { animate: { x: [-44, 0] }, transition: { duration: 1.1, ease: "easeInOut" } },
  recule: { animate: { x: [0, -44] }, transition: { duration: 1.1, ease: "easeInOut" } },
  tourne: { animate: { rotate: [0, 360] }, transition: { duration: 1.8, ease: "linear" } },
  saute: { animate: { y: [0, -30, 0] }, transition: { duration: 0.9, ease: "easeInOut" } },
  apparait: { animate: { opacity: [0, 1], scale: [0.4, 1] }, transition: { duration: 0.6 } },
  disparait: { animate: { opacity: [1, 0], scale: [1, 0.55] }, transition: { duration: 1.1, ease: "easeIn" } },
};

// Un acteur, dessiné debout sur l'origine (les pieds à y = 0).
function Figure({ kind }) {
  if (kind === "ballon") {
    return (
      <g>
        <circle cx="0" cy="-15" r="14" fill="#F9A8D4" stroke={INK} strokeWidth="2" />
        <ellipse cx="-4" cy="-20" rx="4" ry="3" fill="#FFFFFF" opacity="0.75" />
      </g>
    );
  }
  if (kind === "banane") {
    return <path d="M-13,-24 C-8,-6 8,-6 14,-24 C8,-10 -6,-10 -13,-24 Z" fill="#FDE047" stroke={INK} strokeWidth="2" strokeLinejoin="round" />;
  }
  if (kind === "pomme") {
    return (
      <g>
        <circle cx="0" cy="-15" r="13" fill="#F87171" stroke={INK} strokeWidth="2" />
        <path d="M0,-28 q2,-6 6,-7" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
        <ellipse cx="5" cy="-31" rx="5" ry="3" fill="#4ADE80" transform="rotate(-20 5 -31)" />
      </g>
    );
  }
  if (kind === "soleil") {
    return (
      <g>
        {Array.from({ length: 8 }).map((_, i) => (
          <line
            key={i}
            x1="0" y1="-15" x2="0" y2="-30"
            stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round"
            transform={`rotate(${i * 45} 0 -15)`}
          />
        ))}
        <circle cx="0" cy="-15" r="11" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
      </g>
    );
  }
  if (kind === "terre") {
    return (
      <g>
        <circle cx="0" cy="-16" r="14" fill="#93C5FD" stroke={INK} strokeWidth="2" />
        <path d="M-9,-22 q6,-4 10,1 q-5,5 -10,-1 Z" fill="#4ADE80" />
        <path d="M-4,-9 q7,-3 9,3 q-6,3 -9,-3 Z" fill="#4ADE80" />
      </g>
    );
  }
  if (kind === "fusee") {
    return (
      <g>
        <path d="M0,-40 q9,12 9,24 h-18 q0,-12 9,-24 Z" fill="#E5E7EB" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="0" cy="-24" r="4" fill="#60A5FA" stroke={INK} strokeWidth="1.5" />
        <path d="M-9,-16 l-6,8 h6 Z" fill="#F87171" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M9,-16 l6,8 h-6 Z" fill="#F87171" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M-4,-14 q4,12 8,0 Z" fill="#FDBA74" />
      </g>
    );
  }
  if (kind === "voiture") {
    return (
      <g>
        <rect x="-16" y="-18" width="32" height="13" rx="4" fill="#A78BFA" stroke={INK} strokeWidth="2" />
        <path d="M-9,-18 q3,-8 9,-8 q6,0 9,8 Z" fill="#C4B5FD" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="-8" cy="-4" r="4" fill={INK} />
        <circle cx="8" cy="-4" r="4" fill={INK} />
      </g>
    );
  }
  if (kind === "coeur") {
    return <path d="M0,-6 C-16,-16 -14,-30 -6,-30 C-2,-30 0,-26 0,-24 C0,-26 2,-30 6,-30 C14,-30 16,-16 0,-6 Z" fill="#FB7185" stroke={INK} strokeWidth="2" strokeLinejoin="round" />;
  }
  if (kind === "brique") {
    return <rect x="-15" y="-22" width="30" height="22" rx="3" fill="#FDBA74" stroke={INK} strokeWidth="2" />;
  }
  // Par défaut : le personnage bâton.
  return (
    <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
      <circle cx="0" cy="-33" r="7" fill="#FFFFFF" />
      <line x1="0" y1="-26" x2="0" y2="-11" />
      <line x1="-10" y1="-21" x2="10" y2="-21" />
      <line x1="0" y1="-11" x2="-8" y2="0" />
      <line x1="0" y1="-11" x2="8" y2="0" />
    </g>
  );
}

export default function Eli5Animation({ data }) {
  const scenes = Array.isArray(data?.scenes) && data.scenes.length ? data.scenes : [];
  const [index, setIndex] = useState(0);
  const signature = useMemo(() => JSON.stringify(scenes), [scenes]);

  useEffect(() => {
    setIndex(0);
  }, [signature]);

  useEffect(() => {
    if (scenes.length < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % scenes.length), SCENE_MS);
    return () => clearInterval(timer);
  }, [scenes.length, signature]);

  if (!scenes.length) return null;
  const scene = scenes[Math.min(index, scenes.length - 1)] || {};
  const count = Math.max(1, Math.min(6, Number(scene.nombre) || 1));
  const spacing = Math.min(50, 210 / count);
  const startX = STAGE_W / 2 - ((count - 1) * spacing) / 2;
  const action = ACTIONS[scene.action] || ACTIONS.apparait;

  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#EADFF7] bg-white">
      {data?.titre ? (
        <p className="px-2.5 pt-2 font-heading text-[11px] font-bold leading-tight text-[#2A1F45]">{data.titre}</p>
      ) : null}

      {data?.mots_cles?.length ? (
        <div className="flex flex-wrap gap-1 px-2.5 pt-1.5">
          {data.mots_cles.map((m) => (
            <span key={m} className="rounded-full bg-[#F5F0FF] px-2 py-0.5 text-[9px] font-bold text-[#6D28D9]">
              {m}
            </span>
          ))}
        </div>
      ) : null}

      <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} className="block w-full" role="img" aria-label={data?.titre || "Animation"}>
        <rect width={STAGE_W} height={STAGE_H} fill="#FFFDF7" />
        <line x1="16" y1={GROUND + 2} x2={STAGE_W - 16} y2={GROUND + 2} stroke="#E7E1F5" strokeWidth="3" strokeLinecap="round" />
        <g key={index}>
          {Array.from({ length: count }).map((_, i) => (
            <g key={i} transform={`translate(${startX + i * spacing}, ${GROUND})`}>
              <motion.g
                animate={action.animate}
                transition={{ ...action.transition, repeat: Infinity, repeatDelay: 0.35 }}
                style={{ transformOrigin: "0px -18px" }}
              >
                <Figure kind={scene.acteur} />
              </motion.g>
            </g>
          ))}
        </g>
      </svg>

      <div className="px-2.5 pb-2 pt-1">
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="text-[11px] leading-snug text-[#4B4368]"
          >
            {scene.texte}
          </motion.p>
        </AnimatePresence>
        {scenes.length > 1 && (
          <div className="mt-1.5 flex items-center gap-1">
            {scenes.map((_, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: i === index ? 14 : 6,
                  background: i === index ? "#7C3AED" : "#E2D9F3",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}