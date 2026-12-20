import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Hover preview — shows a pastel tooltip for 5s on hover, then fades out gently.
export default function ModePreviewTooltip({ label, children }) {
  const [show, setShow] = useState(false);
  const timer = useRef(null);

  function onEnter() {
    setShow(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setShow(false), 5000);
  }
  function onLeave() {
    setShow(false);
    if (timer.current) clearTimeout(timer.current);
  }

  return (
    <div className="relative" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.25 }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 w-60 p-3 rounded-2xl bg-white border-2 border-[#DCD6F7] shadow-xl pointer-events-none"
          >
            <p className="text-xs text-[#2A1F45] font-body leading-relaxed">{label}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}