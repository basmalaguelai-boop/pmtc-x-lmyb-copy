import { motion } from "framer-motion";

// Distortions visuelles ludiques — ondes organiques douces en arrière-plan
export default function VisualDistortions() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden dyslexia-hide" style={{ zIndex: 0 }}>
      <motion.div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-20"
        style={{ background: "radial-gradient(circle, #A78BFA, transparent 70%)" }}
        animate={{ x: [0, 50, 0], y: [0, 30, 0], scale: [1, 1.15, 1] }}
        transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 -right-32 w-80 h-80 rounded-full opacity-15"
        style={{ background: "radial-gradient(circle, #FBBF24, transparent 70%)" }}
        animate={{ x: [0, -40, 0], y: [0, 50, 0], scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-32 left-1/4 w-72 h-72 rounded-full opacity-15"
        style={{ background: "radial-gradient(circle, #34D399, transparent 70%)" }}
        animate={{ x: [0, 30, 0], y: [0, -40, 0], scale: [1, 1.18, 1] }}
        transition={{ repeat: Infinity, duration: 20, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full opacity-10"
        style={{ background: "radial-gradient(circle, #F472B6, transparent 70%)" }}
        animate={{ x: [0, -30, 0], y: [0, -20, 0], scale: [1, 1.25, 1] }}
        transition={{ repeat: Infinity, duration: 22, ease: "easeInOut" }}
      />
    </div>
  );
}