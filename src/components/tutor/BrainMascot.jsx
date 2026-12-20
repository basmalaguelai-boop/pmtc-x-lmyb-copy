import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── 5 Frames of the Brain mascot ───
// F1: Face, eyes open, mouth closed         → IDLE default (Option 1 / Face)
// F2: Profile, eyes open, mouth open        → SPEAKING (Option 2 / Profile)
// F3: Face, eyes closed, mouth closed       → Blink (Option 1 / Face)
// F4: Profile, eyes closed, mouth closed    → SPEAKING silence hold (Option 2 / Profile)
// F5: Profile, eyes closed, mouth open     → SPEAKING (Option 2 / Profile)
const FRAMES = {
  F1: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/92f984a01_Cerveau_front_openeyes.png",
  F2: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/555f1fa2f_cerveau_side.png",
  F3: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/ae406144a_cerveau_closed_eyes_closed_mouth_front.png",
  F4: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/86ce7b64c_cerveau_closed_eyes_closed_mouth_side.png",
  F5: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/1c2cbd8b2_cerveau_closed_eyes_side.png",
};

// OPTION 2 — Profile speaking cycle: F2 → F5 → F4 (looped at audio rhythm)
const SPEAK_CYCLE = [FRAMES.F2, FRAMES.F5, FRAMES.F4];
const VOLUME_THRESHOLD = 0.04;

// ── Réactions animées (GIF officiels de la mascotte) ──
// Affichées aux moments clés de la conversation, quand Georgie ne parle pas :
// réussite, erreur/blocage, réflexion, indice, clin d'œil. Pendant la parole et
// le chargement, on garde les images fixes du lip-sync.
const MOOD_GIFS = {
  neutre:    "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/ae289dae5_mascottewinkmalicieux.gif",
  content:   "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/6f04fa81b_mascottethumbsup.gif",
  inquiet:   "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/d038c77e4_Mascottesurchauffe.gif",
  endormi:   "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/26a3173fb_mascottemeditation.gif",
  surpris:   "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/21e80c5cf_mascotteidee.gif",
  victoire:  "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/9c17e3aac_mascootereussite.gif",
};

// ── Réaction émotionnelle (mood) — badge emoji + halo coloré ──
// Affiché UNIQUEMENT quand Georgie ne parle pas et ne charge pas, pour ne pas
// masquer le lip-sync. Le mood vient du parent (TutorSessionPage) → persiste
// au basculement entre Carte mentale et Tableau.
const MOOD_OVERLAY = {
  victoire:   { emoji: "🎉", color: "#10B981" },
  content:    { emoji: "👍", color: "#22C55E" },
  emerveille: { emoji: "🌟", color: "#F59E0B" },
  surpris:    { emoji: "💡", color: "#F59E0B" },
  idee:       { emoji: "💡", color: "#F59E0B" },
  inquiet:    { emoji: "😟", color: "#EF4444" },
  surchauffe: { emoji: "🔥", color: "#EF4444" },
  endormi:    { emoji: "😴", color: "#3B82F6" },
  meditation: { emoji: "🧘", color: "#3B82F6" },
  neutre:     { emoji: "😉", color: "#8B5CF6" },
  wink:       { emoji: "😉", color: "#8B5CF6" },
};

/**
 * BrainMascot — audio-reactive mascot with two animation modes.
 *
 * OPTION 1 — FACE mode (not speaking): F1 default; blink to F3 every ~4s (150ms).
 * OPTION 2 — PROFILE mode (speaking): cycle F2→F5→F4 at audio rhythm.
 *   - Volume > threshold → advance through the cycle (~120-200ms per frame).
 *   - Volume = 0 (pause/silence) → hold F4 (profile, mouth closed).
 *   - No analyser available → timer-based fallback cycle.
 *
 * Props:
 *  - speaking: boolean
 *  - loading: boolean
 *  - analyserRef: React ref to an AnalyserNode (optional)
 *  - size: number (default 140)
 */
export default function BrainMascot({ speaking = false, loading = false, analyserRef = null, size = 140, mood = null }) {
  const [frame, setFrame] = useState(FRAMES.F1);
  const rafRef = useRef(null);
  const timersRef = useRef([]);

  // Réaction animée — uniquement au repos (pas pendant le lip-sync ni le loading).
  // "reflechit" reste l'état neutre : il est rendu par les images fixes + clignement.
  const reactionGif = (!speaking && !loading && mood && mood !== "reflechit") ? MOOD_GIFS[mood] : null;

  // Badge emoji — seulement pour une humeur sans animation dédiée.
  const moodOverlay = (!speaking && !loading && mood && !reactionGif) ? MOOD_OVERLAY[mood] : null;

  function clearTimers() {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }

  // Préchargement de toutes les frames au montage — élimine le flash blanc au premier rendu
  useEffect(() => {
    Object.values(FRAMES).forEach((src) => { const img = new Image(); img.src = src; });
  }, []);

  // ── OPTION 1: IDLE / FACE mode — F1 (2500ms) → F3 blink (150ms) → loop ──
  useEffect(() => {
    clearTimers();
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    if (speaking || loading || reactionGif) return;

    setFrame(FRAMES.F1);

    let cancelled = false;
    function scheduleBlink() {
      if (cancelled) return;
      // Eyes open for 500ms
      const id = setTimeout(() => {
        if (cancelled) return;
        setFrame(FRAMES.F3);
        // Eyes closed for 200ms (blink)
        const id2 = setTimeout(() => {
          if (cancelled) return;
          setFrame(FRAMES.F1);
          scheduleBlink();
        }, 200);
        timersRef.current.push(id2);
      }, 500);
      timersRef.current.push(id);
    }
    scheduleBlink();

    return () => { cancelled = true; clearTimers(); };
  }, [speaking, loading, reactionGif]);

  // ── OPTION 2: SPEAKING / PROFILE mode — cycle F2→F5→F4 ──
  useEffect(() => {
    if (!speaking || loading) {
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
      clearTimers();
      return;
    }

    const analyser = analyserRef?.current;

    // ── Branch A: real audio analyser — drive cycle from volume ──
    if (analyser) {
      let cancelled = false;
      const data = new Uint8Array(analyser.frequencyBinCount);
      let cycleIdx = 0;
      let lastAdvance = 0;

      function tick() {
        if (cancelled) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
        const rms = Math.sqrt(sum / data.length) / 255;
        const now = performance.now();

        if (rms > VOLUME_THRESHOLD) {
          // IA is speaking — advance through F2→F5→F4 cycle every 120-150ms
          if (now - lastAdvance > 120 + Math.random() * 30) {
            cycleIdx = (cycleIdx + 1) % SPEAK_CYCLE.length;
            setFrame(SPEAK_CYCLE[cycleIdx]);
            lastAdvance = now;
          }
        } else {
          // Silence / pause — hold F4 (profile, mouth closed)
          setFrame(FRAMES.F4);
          lastAdvance = now - 200;
        }
        rafRef.current = requestAnimationFrame(tick);
      }

      setFrame(SPEAK_CYCLE[0]);
      rafRef.current = requestAnimationFrame(tick);

      return () => {
        cancelled = true;
        if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
        clearTimers();
      };
    }

    // ── Branch B: fallback rAF-based cycle (no analyser / browser TTS) — fluide, sans saccades ──
    let cancelled = false;
    let cycleIdx = 0;
    let lastAdvance = performance.now();

    function rafTick() {
      if (cancelled) return;
      const now = performance.now();
      if (now - lastAdvance > 120 + Math.random() * 30) {
        setFrame(SPEAK_CYCLE[cycleIdx % SPEAK_CYCLE.length]);
        cycleIdx++;
        lastAdvance = now;
      }
      rafRef.current = requestAnimationFrame(rafTick);
    }

    setFrame(SPEAK_CYCLE[0]);
    rafRef.current = requestAnimationFrame(rafTick);

    return () => { cancelled = true; if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } };
  }, [speaking, loading, analyserRef]);

  return (
    <motion.div
      animate={{ y: [0, -3, 0] }}
      transition={{ repeat: Infinity, duration: speaking ? 1.4 : 3.6, ease: "easeInOut" }}
      style={{
        width: size,
        height: size,
        position: "relative",
        display: "inline-block",
        borderRadius: "50%",
        boxShadow: moodOverlay ? `0 0 0 3px ${moodOverlay.color}33, 0 0 18px ${moodOverlay.color}66` : "none",
      }}
    >
      {/* Badge émotionnel — réaction visible aux bonnes/mauvaises réponses */}
      <AnimatePresence>
        {moodOverlay && (
          <motion.div
            initial={{ scale: 0, y: 6, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute -top-2 -right-2 z-10 flex items-center justify-center rounded-full shadow-lg bg-white"
            style={{
              width: Math.max(24, size * 0.28),
              height: Math.max(24, size * 0.28),
              border: `2px solid ${moodOverlay.color}`,
              fontSize: Math.max(12, size * 0.16),
            }}
            title={mood}
          >
            {moodOverlay.emoji}
          </motion.div>
        )}
      </AnimatePresence>
      {/* Frames empilées — crossfade d'opacité fluide, aucun remontage React.
          Toutes les images sont préchargées en absolu : aucun glitch vertical,
          transitions douces entre chaque expression. */}
      {Object.values(FRAMES).map((src) => (
        <img
          key={src}
          src={src}
          alt="Georgie — mascotte interactive"
          draggable={false}
          aria-hidden={src !== frame}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
            opacity: src === frame && !reactionGif ? 1 : 0,
            pointerEvents: "none",
          }}
        />
      ))}

      {/* Réaction animée du moment (réussite, erreur, réflexion, indice, clin d'œil) */}
      <AnimatePresence>
        {reactionGif && (
          <motion.img
            key={reactionGif}
            src={reactionGif}
            alt="Georgie réagit"
            draggable={false}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
              pointerEvents: "none",
            }}
          />
        )}
      </AnimatePresence>

      {/* Thinking bubbles overlay when loading */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -top-6 left-1/2 -translate-x-1/2 flex gap-1"
          >
            {["💭", "✨", "💭"].map((e, i) => (
              <motion.span
                key={i}
                animate={{ y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 1.1, delay: i * 0.2, ease: "easeInOut" }}
                style={{ fontSize: Math.max(10, size * 0.14) }}
              >
                {e}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}