import { motion, AnimatePresence } from "framer-motion";

// Animated cute robot avatar with speaking mouth sync
export default function RobotAvatar({ speaking, loading, expression = "normal" }) {
  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <div className="relative">
        {/* Thinking gears when loading */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute -top-8 left-1/2 -translate-x-1/2 flex gap-1"
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                className="text-lg"
              >⚙️</motion.span>
              <motion.span
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="text-sm mt-1"
              >⚙️</motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Robot body */}
        <motion.div
          animate={speaking ? { y: [0, -3, 0] } : { y: 0 }}
          transition={{ repeat: speaking ? Infinity : 0, duration: 0.5 }}
          className="relative"
        >
          {/* Head */}
          <div className="relative w-28 h-28 mx-auto">
            {/* Head shape */}
            <div className="absolute inset-0 bg-gradient-to-b from-sky-200 to-sky-300 rounded-3xl border-4 border-sky-400 shadow-xl shadow-sky-200">
              {/* Antenna */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
                <motion.div
                  animate={{ scale: speaking ? [1, 1.3, 1] : 1 }}
                  transition={{ repeat: speaking ? Infinity : 0, duration: 0.4 }}
                  className="w-3 h-3 rounded-full bg-yellow-400 border-2 border-yellow-500 shadow-sm shadow-yellow-300"
                />
                <div className="w-1.5 h-3 bg-sky-400 rounded-full" />
              </div>

              {/* Eyes */}
              <div className="flex justify-center gap-3 pt-5 px-3">
                <motion.div
                  animate={expression === "wink" ? { scaleY: [1, 0.1, 1] } : {}}
                  transition={{ duration: 0.3 }}
                  className="w-7 h-7 rounded-full bg-white border-2 border-sky-500 flex items-center justify-center overflow-hidden"
                >
                  <motion.div
                    animate={speaking ? { y: [0, 1, 0] } : {}}
                    transition={{ repeat: Infinity, duration: 0.3 }}
                    className="w-3.5 h-3.5 rounded-full bg-indigo-700"
                  >
                    <div className="w-1 h-1 rounded-full bg-white ml-1 mt-0.5" />
                  </motion.div>
                </motion.div>
                <div className="w-7 h-7 rounded-full bg-white border-2 border-sky-500 flex items-center justify-center overflow-hidden">
                  <motion.div
                    animate={speaking ? { y: [0, 1, 0] } : {}}
                    transition={{ repeat: Infinity, duration: 0.3, delay: 0.05 }}
                    className="w-3.5 h-3.5 rounded-full bg-indigo-700"
                  >
                    <div className="w-1 h-1 rounded-full bg-white ml-1 mt-0.5" />
                  </motion.div>
                </div>
              </div>

              {/* Mouth */}
              <div className="flex justify-center mt-2">
                <motion.div
                  animate={
                    speaking
                      ? { scaleY: [0.3, 1, 0.3, 0.8, 0.2, 1, 0.4], scaleX: [1, 1.1, 0.9, 1] }
                      : { scaleY: 0.3 }
                  }
                  transition={{ repeat: speaking ? Infinity : 0, duration: 0.35, ease: "easeInOut" }}
                  className="w-10 h-5 bg-white rounded-full border-2 border-sky-500 flex items-center justify-center overflow-hidden"
                >
                  {speaking && (
                    <motion.div
                      animate={{ scaleY: [1, 0.3, 1] }}
                      transition={{ repeat: Infinity, duration: 0.2 }}
                      className="w-6 h-2 bg-pink-400 rounded-full"
                    />
                  )}
                  {!speaking && <div className="w-5 h-0.5 bg-sky-400 rounded-full" />}
                </motion.div>
              </div>

              {/* Cheeks */}
              <div className="flex justify-between px-2 mt-1">
                <div className="w-4 h-2.5 rounded-full bg-pink-300 opacity-70" />
                <div className="w-4 h-2.5 rounded-full bg-pink-300 opacity-70" />
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="relative w-20 mx-auto -mt-1">
            <div className="h-12 bg-gradient-to-b from-indigo-300 to-indigo-400 rounded-2xl border-4 border-indigo-400 flex items-center justify-center shadow-lg">
              {/* Chest display */}
              <motion.div
                animate={{ opacity: speaking ? [0.6, 1, 0.6] : 1 }}
                transition={{ repeat: Infinity, duration: 1 }}
                className={`w-8 h-5 rounded-lg ${speaking ? "bg-green-300" : "bg-sky-200"} flex items-center justify-center gap-0.5`}
              >
                {speaking && [0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    animate={{ height: ["2px", "8px", "2px"] }}
                    transition={{ repeat: Infinity, duration: 0.4, delay: i * 0.1 }}
                    className="w-1 bg-green-600 rounded-full"
                    style={{ height: "2px" }}
                  />
                ))}
                {!speaking && <div className="text-[8px] text-sky-600 font-bold">AI</div>}
              </motion.div>
            </div>

            {/* Arms */}
            <div className="absolute -left-4 top-1">
              <motion.div
                animate={speaking ? { rotate: [0, 10, -10, 0] } : {}}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="w-3 h-8 bg-indigo-300 rounded-full border-2 border-indigo-400"
              />
            </div>
            <div className="absolute -right-4 top-1">
              <motion.div
                animate={speaking ? { rotate: [0, -10, 10, 0] } : {}}
                transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }}
                className="w-3 h-8 bg-indigo-300 rounded-full border-2 border-indigo-400"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Status label */}
      <motion.div
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className={`text-xs font-semibold px-3 py-1 rounded-full mt-1 ${
          loading ? "bg-yellow-100 text-yellow-700" :
          speaking ? "bg-green-100 text-green-700" :
          "bg-sky-100 text-sky-700"
        }`}
      >
        {loading ? "⚙️ Je réfléchis…" : speaking ? "🔊 Je parle…" : "😊 À toi !"}
      </motion.div>
    </div>
  );
}