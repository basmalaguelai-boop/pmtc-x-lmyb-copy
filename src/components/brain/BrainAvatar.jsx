// Reusable Tamagotchi-style brain avatar — uses REAL brain character images.
// The brain character changes pose based on mood: jumping (energized), walking (happy),
// tired (sluggish), zen (calm). Used by MonCerveauRoom and BrainMarketplace.
// When `editable` is true (room view), equipped hat & glasses become draggable
// so the student can adjust them precisely on the head/face; offsets are
// persisted by the parent via onAccessoryOffset(cat, {x,y}).

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SHOP_ITEMS, MOOD_CONFIG, getMoodImage } from "@/lib/brainShopData";

export default function BrainAvatar({ equipped, mood = "neutral", size = 120, showMood = true, float = true, showPet = true, pose, glasses, editable = false, accessoryOffsets = {}, onAccessoryOffset }) {
  const equippedHat = SHOP_ITEMS.find(i => i.id === equipped?.hat);
  const equippedPet = SHOP_ITEMS.find(i => i.id === equipped?.pet);
  const equippedSkin = SHOP_ITEMS.find(i => i.id === equipped?.skin);
  // Optional glasses — either from equipped inventory (full id "glasses_pink") or
  // forced via prop (e.g. Summer brain, short name "pink").
  const glassesId = glasses || equipped?.glasses;
  const equippedGlasses = SHOP_ITEMS.find(i => i.id === glassesId || i.id === `glasses_${glassesId}`);
  const mc = MOOD_CONFIG[mood] || MOOD_CONFIG.neutral;
  // Official détoured asset — rotates daily across all poses for this mood,
  // unless a fixed `pose` URL is provided (e.g. the sitting pose for the pouf).
  // mix-blend-mode: screen renders the black background transparent over the room.
  const brainImg = pose || getMoodImage(mood);

  const [drag, setDrag] = useState(null);

  useEffect(() => {
    if (!drag) return;
    const move = (e) => {
      e.preventDefault();
      const dx = e.clientX - drag.lastX, dy = e.clientY - drag.lastY;
      const cur = accessoryOffsets[drag.cat] || { x: 0, y: 0 };
      onAccessoryOffset?.(drag.cat, { x: cur.x + dx, y: cur.y + dy });
      drag.lastX = e.clientX; drag.lastY = e.clientY;
    };
    const up = () => setDrag(null);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  }, [drag, accessoryOffsets, onAccessoryOffset]);

  function onAccDown(e, cat) {
    e.stopPropagation();
    setDrag({ cat, lastX: e.clientX, lastY: e.clientY });
  }

  const hatOff = accessoryOffsets.hat || { x: 0, y: 0 };
  const glassesOff = accessoryOffsets.glasses || { x: 0, y: 0 };

  // Subtle float — adds life without conflicting with the character's static pose
  const moodAnimation = {
    energized: { y: [0, -10, 0] },
    happy: { y: [0, -8, 0] },
    neutral: { y: [0, -6, 0] },
    sluggish: { y: [0, 2, 0] },
    sad: { y: [0, 2, 0] },
    zen: { y: [0, -4, 0] },
  };
  const moodTransition = {
    energized: { repeat: Infinity, duration: 1.5, ease: "easeInOut" },
    happy: { repeat: Infinity, duration: 2, ease: "easeInOut" },
    neutral: { repeat: Infinity, duration: 3, ease: "easeInOut" },
    sluggish: { repeat: Infinity, duration: 5, ease: "easeInOut" },
    sad: { repeat: Infinity, duration: 4, ease: "easeInOut" },
    zen: { repeat: Infinity, duration: 4.5, ease: "easeInOut" },
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        {/* Equipped hat — draggable when editable */}
        {equippedHat && (
          <span
            className="absolute z-30 select-none"
            style={{
              left: `calc(50% + ${hatOff.x}px)`,
              top: -size * 0.05 + hatOff.y,
              fontSize: size * 0.28,
              transform: "translateX(-50%)",
              cursor: editable ? "grab" : "default",
              touchAction: "none",
            }}
            onPointerDown={editable ? (e) => onAccDown(e, "hat") : undefined}
          >
            {equippedHat.imageUrl
              ? <img src={equippedHat.imageUrl} alt={equippedHat.name} className="object-contain" style={{ width: "1.4em", height: "1.4em", filter: equippedHat.hue ? `hue-rotate(${equippedHat.hue}deg)` : "none" }} draggable={false} />
              : <span style={{ filter: equippedHat.hue ? `hue-rotate(${equippedHat.hue}deg)` : "none", display: "inline-block" }}>{equippedHat.emoji}</span>}
          </span>
        )}

        {/* Brain character — official détoured asset, pose changes with mood.
            mix-blend-mode: screen makes the black background transparent. */}
        <motion.div
          animate={float ? moodAnimation[mood] : {}}
          transition={float ? moodTransition[mood] : {}}
          className="absolute inset-0 z-10 flex items-end justify-center"
          style={{ mixBlendMode: "screen", filter: equippedSkin?.hue ? `hue-rotate(${equippedSkin.hue}deg)` : "none" }}
        >
          <img src={brainImg} alt="Cerveau" className="w-full h-full object-contain" style={{ mixBlendMode: "screen", objectPosition: "bottom center" }} />
        </motion.div>

        {/* Equipped pet */}
        {showPet && equippedPet && (
          <motion.span
            animate={{ y: [0, -4, 0] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
            className="absolute z-25"
            style={{ bottom: -size * 0.05, right: -size * 0.1, fontSize: size * 0.25 }}
          >
            {equippedPet.imageUrl
              ? <img src={equippedPet.imageUrl} alt={equippedPet.name} className="object-contain" style={{ width: "1.3em", height: "1.3em", filter: equippedPet.hue ? `hue-rotate(${equippedPet.hue}deg)` : "none" }} draggable={false} />
              : equippedPet.emoji}
          </motion.span>
        )}

        {/* Equipped glasses — sit directly on the eyes; draggable when editable */}
        {equippedGlasses && (
          <span
            className="absolute z-30 select-none"
            style={{
              left: `calc(50% + ${glassesOff.x}px)`,
              top: size * 0.34 + glassesOff.y,
              fontSize: size * 0.36,
              transform: "translateX(-50%)",
              cursor: editable ? "grab" : "default",
              touchAction: "none",
            }}
            onPointerDown={editable ? (e) => onAccDown(e, "glasses") : undefined}
          >
            {equippedGlasses.imageUrl
              ? <img src={equippedGlasses.imageUrl} alt={equippedGlasses.name} className="object-contain" style={{ width: "1.2em", height: "1.2em", filter: equippedGlasses.hue ? `hue-rotate(${equippedGlasses.hue}deg)` : "none" }} draggable={false} />
              : <span style={{ filter: equippedGlasses.hue ? `hue-rotate(${equippedGlasses.hue}deg)` : "none", display: "inline-block" }}>{equippedGlasses.emoji}</span>}
          </span>
        )}

        {/* Mood aura — subtle glow ring */}
        <motion.div
          className="absolute inset-0 rounded-full -z-10"
          animate={{ opacity: [0.12, 0.25, 0.12], scale: [1, 1.08, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          style={{ background: `radial-gradient(circle, ${mc.color}40, transparent 70%)` }}
        />
      </div>

      {showMood && (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold" style={{ background: mc.color + "20", color: mc.color }}>
          <span>{mc.emoji}</span> {mc.label}
        </div>
      )}
    </div>
  );
}