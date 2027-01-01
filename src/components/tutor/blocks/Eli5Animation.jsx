import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { speechProgress, currentSpeechTurn } from "@/lib/tutorSpeechProgress";
import { sceneStarts } from "@/lib/eli5Timing";

// ── Animation « comme si j'avais 5 ans » ────────────────────────────────────────
// Le dessin est recalculé à chaque image et suit la voix du tuteur :
// - la scène change au moment EXACT où il prononce la phrase de cette scène
//   (les phrases sont retrouvées dans le texte réellement lu) ;
// - à l'intérieur d'une scène, le geste (chute, montée, déplacement…) se joue
//   en ~1,3 s, comme dans une vidéo explicative : il se passe quelque chose,
//   puis l'objet reste vivant pendant que la voix continue.
// Aucune boucle, aucune image fixe qui attend.
// L'IA ne fournit que des acteurs et des actions ; le mouvement est du code.

const STAGE_W = 300;
const STAGE_H = 168;
const GROUND = 138;
const INK = "#3B2E63";
const ENTRY_MS = 1300; // durée d'un geste
const FADE_MS = 220; // entrée de la scène : jamais une coupure sèche
const REPLAY_MS = 2200; // durée d'une scène pendant « Rejouer »
const FALLBACK_MS = 3200; // durée d'une scène quand la voix ne pilote pas
const WAIT_MS = 1400; // on laisse la voix démarrer avant de jouer seul

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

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
  const scenes = useMemo(
    () => (Array.isArray(data?.scenes) ? data.scenes.filter(Boolean) : []),
    [data?.scenes]
  );
  const total = scenes.length;
  // Nombre d'acteurs maximal de l'histoire : la scène ne change plus que leurs
  // mouvements, jamais les éléments affichés → une seule animation continue.
  const maxCount = useMemo(
    () => Math.min(6, Math.max(1, ...scenes.map((s) => Number(s?.nombre) || 1))),
    [scenes]
  );

  const [index, setIndex] = useState(0);
  const [live, setLive] = useState(false);

  const objRefs = useRef([]);
  const barRef = useRef(null);
  const scenesRef = useRef(scenes);
  scenesRef.current = scenes;
  const turnRef = useRef(currentSpeechTurn());
  const followedRef = useRef(false);
  const replayRef = useRef(false);
  const replayStartRef = useRef(0);
  const alignRef = useRef({ text: null, starts: [] });
  const signature = useMemo(() => JSON.stringify(scenes), [scenes]);

  useEffect(() => {
    setIndex(0);
    followedRef.current = false;
    replayRef.current = false;
    turnRef.current = currentSpeechTurn();
  }, [signature]);

  // ── Boucle unique : la voix donne la position, le dessin en découle ──
  useEffect(() => {
    if (!total) return undefined;
    let raf = 0;
    const mounted = performance.now();
    let lastLive = null;
    let lastIndex = -1;
    let lastPainted = -1;
    let enteredAt = mounted;

    // Début de chaque scène dans le texte réellement prononcé.
    const getStarts = () => {
      const text = speechProgress.text || "";
      if (alignRef.current.text !== text) {
        alignRef.current = { text, starts: sceneStarts(scenesRef.current, text) };
      }
      return alignRef.current.starts;
    };

    const paint = (scene, entryT, spread, alpha, now) => {
      const count = Math.max(1, Math.min(maxCount, Number(scene?.nombre) || 1));
      const action = scene?.action || "apparait";
      const spacing = Math.min(48, 224 / maxCount);
      const startX = STAGE_W / 2 - ((maxCount - 1) * spacing) / 2;
      const breath = Math.sin(now / 430) * 1.6; // respiration : jamais figé

      for (let i = 0; i < maxCount; i++) {
        const el = objRefs.current[i];
        if (!el) continue;
        if (i >= count) {
          el.setAttribute("opacity", "0");
          continue;
        }
        // Un seul objet : le geste se joue en ~1,3 s. Plusieurs objets : ils
        // arrivent un par un au rythme de la voix (il est en train de les compter).
        const k = count > 1 ? clamp(spread * count - i) : clamp(entryT);
        let dx = 0;
        let dy = breath;
        let s = 1;
        let sy = 1;
        let rot = 0;
        let o = 1;

        if (action === "tombe") {
          dy += -84 * (1 - easeOut(k));
        } else if (action === "monte") {
          dy += -84 * easeOut(k);
        } else if (action === "saute") {
          dy += -34 * Math.sin(Math.PI * k);
        } else if (action === "grandit") {
          s = 0.55 + 0.95 * easeOut(k);
        } else if (action === "retrecit") {
          s = 1.45 - 0.9 * k;
        } else if (action === "avance") {
          dx = -46 * (1 - easeInOut(k));
        } else if (action === "recule") {
          dx = -46 * easeInOut(k);
        } else if (action === "tourne") {
          rot = 360 * k;
        } else if (action === "pousse") {
          sy = 0.08 + 0.92 * easeOut(k);
        } else if (action === "disparait") {
          o = 1 - clamp((spread - 0.55) / 0.45);
        } else {
          o = k;
          s = 0.5 + 0.5 * k;
        }

        if (count > 1 && action !== "disparait") {
          o = Math.min(o, k);
          s *= 0.55 + 0.45 * k;
        }

        el.setAttribute("opacity", String(Math.round(alpha * o * 1000) / 1000));
        el.setAttribute(
          "transform",
          `translate(${(startX + i * spacing + dx).toFixed(2)}, ${(GROUND + dy).toFixed(2)}) ` +
            `scale(${s.toFixed(3)}, ${(s * sy).toFixed(3)}) rotate(${rot.toFixed(2)} 0 -18)`
        );
      }
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const sp = speechProgress;
      // L'animation peut apparaître juste avant que la voix démarre : elle
      // rejoint alors le tour de parole qui commence, une seule fois.
      if (!followedRef.current && sp.turn === turnRef.current + 1) turnRef.current = sp.turn;
      const sameTurn = sp.turn === turnRef.current;
      const textLen = Math.max(1, (sp.text || "").length);

      let p = 1;
      let charPos = textLen;
      let isLive = false;
      if (replayRef.current) {
        const d = (now - replayStartRef.current) / (total * REPLAY_MS);
        p = clamp(d);
        charPos = Math.round(p * textLen);
        isLive = d < 1;
        if (d >= 1) replayRef.current = false;
      } else if (sameTurn && sp.value > 0) {
        followedRef.current = true;
        p = clamp(sp.value);
        charPos = Math.max(sp.pos || 0, Math.round(p * textLen));
        isLive = sp.value < 1;
      } else if (!followedRef.current) {
        // Voix pas encore là (ou coupée) : l'histoire se joue une seule fois.
        const d = (now - mounted - WAIT_MS) / (total * FALLBACK_MS);
        p = clamp(d);
        charPos = Math.round(p * textLen);
        isLive = d >= 0 && d < 1;
      }

      const starts = getStarts();
      let idx = Math.min(total - 1, Math.floor(p * total));
      if (starts.length === total && starts.every((v) => v !== null)) {
        let found = 0;
        for (let i = 0; i < total; i += 1) if (charPos >= starts[i]) found = i;
        idx = found;
      }
      const from = starts[idx] ?? 0;
      const to = starts[idx + 1] ?? textLen;
      const spread = clamp((charPos - from) / Math.max(1, to - from));

      if (isLive !== lastLive) {
        lastLive = isLive;
        setLive(isLive);
      }
      if (barRef.current) barRef.current.style.width = `${Math.round(p * 100)}%`;
      // Une fois l'histoire terminée, le dessin se fige : on ne redessine plus
      // (la boucle reste active uniquement pour repérer la prochaine prise de parole).
      const changedScene = idx !== lastIndex;
      if (changedScene) {
        lastIndex = idx;
        enteredAt = now;
        setIndex(idx);
      }
      if (changedScene || isLive || replayRef.current || Math.abs(p - lastPainted) > 0.004) {
        lastPainted = p;
        paint(scenesRef.current[idx] || {}, clamp((now - enteredAt) / ENTRY_MS), spread, clamp((now - enteredAt) / FADE_MS), now);
      }
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [total, maxCount, signature]);

  if (!total) return null;
  const scene = scenes[Math.min(index, total - 1)] || {};

  return (
    <div className="w-full overflow-hidden rounded-xl border border-[#EADFF7] bg-white">
      <div className={`flex items-center gap-1 px-2.5 pt-2 ${data?.titre ? "" : "justify-end"}`}>
        {data?.titre ? (
          <p className="mr-auto font-heading text-[11px] font-bold leading-tight text-[#2A1F45]">{data.titre}</p>
        ) : null}
        {!live && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              replayStartRef.current = performance.now();
              replayRef.current = true;
              setIndex(0);
            }}
            title="Rejouer l'animation"
            className="flex shrink-0 items-center gap-1 rounded-full border border-[#E2D9F3] bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#6D28D9] transition hover:bg-[#F5F0FF]"
          >
            <RotateCcw className="h-2.5 w-2.5" /> Rejouer
          </button>
        )}
      </div>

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
        {Array.from({ length: maxCount }).map((_, i) => (
          <g key={i} ref={(el) => (objRefs.current[i] = el)}>
            <Figure kind={scene.acteur} />
          </g>
        ))}
      </svg>

      <div className="px-2.5 pb-2 pt-1">
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="text-[11px] leading-snug text-[#4B4368]"
          >
            {scene.texte}
          </motion.p>
        </AnimatePresence>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#F0EBFA]">
          <div ref={barRef} className="h-full rounded-full bg-[#7C3AED]" />
        </div>
      </div>
    </div>
  );
}