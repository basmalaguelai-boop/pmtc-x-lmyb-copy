import { motion } from "framer-motion";

// ── Attitudes du Cerveau selon la difficulté / la matière ──
// cool (🕶️) : bases faciles · study (📖) : intermédiaire · boss (🔥) : difficile · scientist (🧪) : SPC/Chimie
const ATTITUDES = {
  cool: {
    brain: "🧠",
    accessory: "🕶️",
    accStyle: { top: -2, right: -6 },
    anim: { y: [0, -4, 0], rotate: [0, 3, -3, 0] },
    label: "Cerveau cool",
  },
  study: {
    brain: "🧠",
    accessory: "📖",
    accStyle: { bottom: -4, right: -8 },
    anim: { y: [0, -3, 0] },
    label: "Cerveau concentré",
  },
  boss: {
    brain: "🧠",
    accessory: "🔥",
    accStyle: { top: -8, right: -6 },
    anim: { rotate: [0, 5, -5, 0], scale: [1, 1.08, 1] },
    label: "Cerveau Super Saiyan",
  },
  scientist: {
    brain: "🧠",
    accessory: "🧪",
    accStyle: { bottom: -4, right: -8 },
    anim: { y: [0, -4, 0], rotate: [0, 3, -3, 0] },
    label: "Cerveau savant fou",
  },
};

export function getAttitude(level, subject) {
  if (subject === "spc") return "scientist";
  if (level.difficulty === "facile") return "cool";
  if (level.difficulty === "dur") return "boss";
  return "study";
}

export default function LevelMapMascot({ level, subject, size = 50, bounce = false }) {
  const att = ATTITUDES[getAttitude(level, subject)];
  return (
    <motion.div
      className="relative flex items-center justify-center select-none"
      style={{ width: size, height: size }}
      animate={bounce ? { y: [0, -12, 0] } : att.anim}
      transition={
        bounce
          ? { repeat: Infinity, duration: 0.55, ease: "easeInOut" }
          : { repeat: Infinity, duration: 2.6, ease: "easeInOut" }
      }
      title={att.label}
    >
      <span style={{ fontSize: size * 0.72, filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.18))" }}>{att.brain}</span>
      <span className="absolute" style={{ fontSize: size * 0.4, ...att.accStyle }}>
        {att.accessory}
      </span>
    </motion.div>
  );
}