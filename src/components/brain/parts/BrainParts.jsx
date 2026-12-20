// BrainParts — articulated SVG layers for the brain mascot.
// Based on the OFFICIAL Canva mascot reference image:
//   - Fluffy horizontal brain body (wider than tall) with bumpy lobes all around
//   - Long thin stylized legs (~40% of height) with flat oval feet
//   - Thin arms with hands, in medium magenta-pink (#E84A78) — distinct from body
//   - Large round BLACK eyes with 2 white highlights (large 10-o'clock + small 4-o'clock)
//   - Thin black circular glasses with white curved reflection highlights
//   - Wide D-shaped joyful open mouth in deep berry-pink (#C23B64)
//   - Pale cream ground shadow (#FFF3D0)

import { motion } from "framer-motion";

// ── Body (fluffy brain — bumpy outline + interior fold lines) ──
export function BrainBody() {
  return (
    <g>
      {/* Fluffy brain outline — cloud-like bumpy perimeter */}
      <path
        d="M 38,38 C 30,22 48,15 58,20 C 52,10 72,10 80,16 C 74,6 92,6 100,12 C 108,6 126,10 120,16 C 128,10 148,15 142,20 C 152,15 170,22 162,38 C 176,30 184,50 176,56 C 186,62 186,76 176,82 C 184,90 172,106 158,100 C 166,112 148,118 140,110 C 146,120 126,122 120,112 C 124,120 104,120 100,112 C 96,120 76,122 80,112 C 74,122 54,120 60,110 C 52,118 34,112 42,100 C 28,106 16,90 24,82 C 14,76 14,62 24,56 C 16,50 24,30 38,38 Z"
        fill="var(--mascot-body)"
        stroke="var(--mascot-outline)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Interior brain fold lines (gyri/sulci) */}
      <g fill="none" stroke="var(--mascot-body-dark)" strokeWidth="2.5" strokeLinecap="round">
        <path d="M 100,15 L 100,55" />
        <path d="M 68,30 Q 74,45 66,58" />
        <path d="M 56,50 Q 62,65 56,78" />
        <path d="M 72,62 Q 78,78 70,90" />
        <path d="M 132,30 Q 126,45 134,58" />
        <path d="M 144,50 Q 138,65 144,78" />
        <path d="M 128,62 Q 122,78 130,90" />
        <path d="M 76,90 Q 86,100 78,110" />
        <path d="M 124,90 Q 114,100 122,110" />
      </g>
    </g>
  );
}

// ── Legs (long thin rods ~40% height, flat oval feet) ──
export function BrainLegs() {
  return (
    <g>
      <path d="M 83,110 L 82,182 L 86,182 L 87,110 Z" fill="var(--mascot-limbs)" stroke="var(--mascot-outline)" strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="84" cy="188" rx="11" ry="4" fill="var(--mascot-limbs)" stroke="var(--mascot-outline)" strokeWidth="2.5" />
      <path d="M 113,110 L 114,182 L 118,182 L 117,110 Z" fill="var(--mascot-limbs)" stroke="var(--mascot-outline)" strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="116" cy="188" rx="11" ry="4" fill="var(--mascot-limbs)" stroke="var(--mascot-outline)" strokeWidth="2.5" />
    </g>
  );
}

// ── Arms (thin rods with hands — articulated at shoulders) ──
export function BrainArms({ leftRotation = 0, rightRotation = 0 }) {
  return (
    <>
      <motion.g
        style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}
        animate={{ rotate: leftRotation }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        <path d="M 24,68 L 20,104 L 26,104 L 28,68 Z" fill="var(--mascot-limbs)" stroke="var(--mascot-outline)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="23" cy="108" r="5" fill="var(--mascot-limbs)" stroke="var(--mascot-outline)" strokeWidth="2.5" />
      </motion.g>
      <motion.g
        style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}
        animate={{ rotate: rightRotation }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        <path d="M 176,68 L 174,104 L 180,104 L 178,68 Z" fill="var(--mascot-limbs)" stroke="var(--mascot-outline)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="177" cy="108" r="5" fill="var(--mascot-limbs)" stroke="var(--mascot-outline)" strokeWidth="2.5" />
      </motion.g>
    </>
  );
}

// ── Eyes (large black circles with 2 white highlights each) ──
export function BrainEyes({ offset = { x: 0, y: 0 }, eyesClosed = false }) {
  if (eyesClosed) {
    return (
      <g stroke="var(--mascot-outline)" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M 69,62 L 91,62" />
        <path d="M 109,62 L 131,62" />
      </g>
    );
  }
  return (
    <motion.g animate={{ x: offset.x, y: offset.y }} transition={{ type: "spring", stiffness: 150, damping: 20 }}>
      {/* Left eye — black with large highlight (10-o'clock) + small highlight (4-o'clock) */}
      <circle cx="80" cy="62" r="11" fill="#000000" />
      <circle cx="76" cy="58" r="3.5" fill="white" />
      <circle cx="84" cy="66" r="2" fill="white" />
      {/* Right eye */}
      <circle cx="120" cy="62" r="11" fill="#000000" />
      <circle cx="116" cy="58" r="3.5" fill="white" />
      <circle cx="124" cy="66" r="2" fill="white" />
    </motion.g>
  );
}

// ── Glasses (thin black circular frames with white curved highlights) ──
export function BrainGlasses() {
  return (
    <g fill="none" stroke="var(--mascot-glasses)" strokeLinecap="round">
      <circle cx="80" cy="62" r="14" strokeWidth="2.5" />
      <circle cx="120" cy="62" r="14" strokeWidth="2.5" />
      <path d="M 94,62 L 106,62" strokeWidth="2.5" />
      <path d="M 66,59 L 56,55" strokeWidth="2" />
      <path d="M 134,59 L 144,55" strokeWidth="2" />
      {/* White curved highlights — top-right & bottom-left on each lens */}
      <path d="M 84,52 Q 89,53 88,58" stroke="white" strokeWidth="2.5" opacity="0.85" />
      <path d="M 76,72 Q 71,71 72,66" stroke="white" strokeWidth="2" opacity="0.6" />
      <path d="M 124,52 Q 129,53 128,58" stroke="white" strokeWidth="2.5" opacity="0.85" />
      <path d="M 116,72 Q 111,71 112,66" stroke="white" strokeWidth="2" opacity="0.6" />
    </g>
  );
}

// ── Brows (conditional — worried & thinking) ──
export function BrainBrows({ mood }) {
  if (mood === "worried") {
    return (
      <g stroke="var(--mascot-outline)" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M 66,46 Q 76,42 86,46" />
        <path d="M 114,46 Q 124,42 134,46" />
      </g>
    );
  }
  if (mood === "thinking") {
    return (
      <g stroke="var(--mascot-outline)" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M 66,48 L 86,46" />
        <path d="M 114,42 Q 124,38 134,44" />
      </g>
    );
  }
  return null;
}

// ── Mouth (wide D-shaped open mouth — morphable filled shapes) ──
const FILLED_MOUTHS = {
  neutral:  "M 78,82 Q 100,78 122,82 Q 120,100 100,103 Q 80,100 78,82 Z",
  happy:    "M 74,80 Q 100,74 126,80 Q 124,104 100,108 Q 76,104 74,80 Z",
  thinking: "M 88,86 Q 100,84 112,86 Q 110,94 100,95 Q 90,94 88,86 Z",
  worried:  "M 82,90 Q 100,86 118,90 Q 116,80 100,78 Q 84,80 82,90 Z",
  sleeping: "M 90,88 Q 100,90 110,88 Q 108,92 100,93 Q 92,92 90,88 Z",
};

export function BrainMouth({ mood, speaking = false }) {
  if (speaking) {
    return (
      <motion.ellipse
        cx="100" cy="92" rx="7" ry="5"
        fill="var(--mascot-mouth)"
        animate={{ ry: [2, 6, 2], cx: [100, 98, 102, 100] }}
        transition={{ repeat: Infinity, duration: 0.3, ease: "easeInOut" }}
      />
    );
  }
  if (mood === "surprised") {
    return <ellipse cx="100" cy="92" rx="8" ry="10" fill="var(--mascot-mouth)" stroke="var(--mascot-outline)" strokeWidth="2" />;
  }
  if (mood === "victory") {
    return (
      <g>
        <path d="M 72,80 Q 100,112 128,80 Q 124,104 100,108 Q 76,104 72,80 Z" fill="var(--mascot-mouth)" stroke="var(--mascot-outline)" strokeWidth="2" />
        <path d="M 90,98 Q 100,106 110,98 Q 110,106 100,108 Q 90,106 90,98 Z" fill="#FF6B6B" stroke="var(--mascot-outline)" strokeWidth="1.5" />
      </g>
    );
  }
  const targetD = FILLED_MOUTHS[mood] || FILLED_MOUTHS.neutral;
  return (
    <motion.path
      fill="var(--mascot-mouth)"
      stroke="var(--mascot-outline)"
      strokeWidth="2"
      strokeLinejoin="round"
      animate={{ d: targetD }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    />
  );
}

// ── Sweat drop (worried mood) ──
export function BrainSweat() {
  return (
    <motion.path
      d="M 148,42 Q 144,50 148,55 Q 152,55 152,50 Q 152,45 148,42 Z"
      fill="#7DD3FC"
      stroke="var(--mascot-outline)"
      strokeWidth="2"
      animate={{ y: [0, 10, 0], opacity: [1, 0.7, 0] }}
      transition={{ repeat: Infinity, duration: 1.5, ease: "easeIn" }}
    />
  );
}

// ── Z's (sleeping mood) ──
export function BrainZZ() {
  return (
    <motion.g
      animate={{ y: [0, -12, 0], opacity: [0.6, 1, 0.6] }}
      transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
    >
      <text x="150" y="28" fontSize="13" fontWeight="bold" fill="var(--mascot-outline)" fontFamily="Outfit, sans-serif">z</text>
      <text x="160" y="18" fontSize="17" fontWeight="bold" fill="var(--mascot-outline)" fontFamily="Outfit, sans-serif">Z</text>
    </motion.g>
  );
}