// ProbabilityTreeAnimation — animated SVG showing probability tree branches
// drawing step-by-step with probability fractions along the paths.

import { motion } from "framer-motion";

export default function ProbabilityTreeAnimation({ play = true, accentColor = "#3B82F6" }) {
  return (
    <svg viewBox="0 0 300 140" className="w-full max-w-sm mt-4">
      {/* Root node */}
      <motion.circle cx="20" cy="70" r="10" fill={accentColor} opacity="0.2" stroke={accentColor} strokeWidth="1.5"
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.3 }} />

      {/* Branch 1 (top) */}
      <motion.path d="M 28 65 Q 80 40 140 30" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.3 }} />
      <motion.circle cx="145" cy="30" r="8" fill="#22c55e" opacity="0.2" stroke="#22c55e" strokeWidth="1.5"
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8 }} />
      <motion.text x="75" y="42" fontSize="10" fill="#22c55e" fontWeight="bold"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>1/2</motion.text>

      {/* Branch 2 (bottom) */}
      <motion.path d="M 28 75 Q 80 100 140 110" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.5 }} />
      <motion.circle cx="145" cy="110" r="8" fill="#f59e0b" opacity="0.2" stroke="#f59e0b" strokeWidth="1.5"
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1 }} />
      <motion.text x="75" y="105" fontSize="10" fill="#f59e0b" fontWeight="bold"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>1/2</motion.text>

      {/* Sub-branches */}
      {play && (
        <>
          <motion.path d="M 153 26 Q 200 15 250 15" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 1.2 }} />
          <motion.path d="M 153 34 Q 200 45 250 45" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 1.4 }} />
          <motion.path d="M 153 106 Q 200 95 250 95" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 1.6 }} />
          <motion.path d="M 153 114 Q 200 125 250 125" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 1.8 }} />
        </>
      )}
    </svg>
  );
}