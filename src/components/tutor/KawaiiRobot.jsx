import { motion, AnimatePresence } from "framer-motion";
import BrainMascot from "./BrainMascot";

export default function KawaiiRobot({ speaking, loading, expression = "normal", newBranch = false }) {
  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="relative">

        {/* Thinking bubbles */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-1"
            >
              {["💭","✨","💭"].map((e, i) => (
                <motion.span key={i}
                  animate={{ y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 0.85, delay: i * 0.2 }}
                  className="text-lg"
                >{e}</motion.span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Music notes when speaking */}
        <AnimatePresence>
          {speaking && !loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute -top-8 right-0">
              <motion.span
                animate={{ y: [-2, -16], opacity: [1, 0], rotate: [0, 20] }}
                transition={{ repeat: Infinity, duration: 1.0 }}
                className="text-base absolute">🎵</motion.span>
              <motion.span
                animate={{ y: [-2, -11], opacity: [1, 0], rotate: [0, -12] }}
                transition={{ repeat: Infinity, duration: 1.3, delay: 0.45 }}
                className="text-sm absolute left-5">🎶</motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Brain mascot — animated frame-switching Cerveau */}
        <motion.div
          animate={
            speaking
              ? { y: [0, -4, 0] }
              : { y: [0, -3, 0] }
          }
          transition={{
            repeat: Infinity,
            duration: speaking ? 0.4 : 2.8,
            ease: "easeInOut",
          }}
        >
          <BrainMascot speaking={speaking} loading={loading} size={150} />
        </motion.div>
      </div>

      {/* Status badge */}
      <motion.div
        animate={{ opacity: [0.8, 1, 0.8] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className={`text-xs font-bold px-4 py-1.5 rounded-full font-body shadow-sm ${
          loading    ? "bg-yellow-100 text-yellow-700 border border-yellow-300" :
          speaking   ? "bg-violet-100 text-violet-700 border border-violet-300" :
          expression === "happy" ? "bg-pink-100 text-pink-700 border border-pink-300" :
          "bg-indigo-100 text-indigo-700 border border-indigo-300"
        }`}
      >
        {loading ? "💭 Je cogite…" : speaking ? "🔊 Je parle…" : expression === "happy" ? "🎉 Super !" : "🧠 À toi !"}
      </motion.div>
    </div>
  );
}