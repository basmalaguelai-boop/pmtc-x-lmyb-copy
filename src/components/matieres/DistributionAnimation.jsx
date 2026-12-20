// DistributionAnimation — animated SVG showing distributivity: k(a+b) → k×a + k×b
// Curved arrows from multiplier to each term, color-coded pastel terms.

import { motion } from "framer-motion";

export default function DistributionAnimation({ play = true, accentColor = "#3B82F6" }) {
  return (
    <svg viewBox="0 0 360 100" className="w-full max-w-md mt-4">
      {/* Expression: k (a + b) */}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <motion.circle cx="25" cy="20" r="14" fill="#3b82f6" opacity="0.15" stroke="#3b82f6" strokeWidth="1.5"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1 }} />
        <text x="25" y="25" textAnchor="middle" fontSize="13" fill="#3b82f6" fontWeight="bold">k</text>
        <text x="50" y="25" fontSize="16" fill="#64748b" fontWeight="bold">(</text>
        <motion.rect x="62" y="8" width="28" height="24" rx="5" fill="#f59e0b" opacity="0.15" stroke="#f59e0b" strokeWidth="1.5"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }} />
        <text x="76" y="25" textAnchor="middle" fontSize="13" fill="#f59e0b" fontWeight="bold">a</text>
        <text x="100" y="25" fontSize="13" fill="#64748b">+</text>
        <motion.rect x="115" y="8" width="28" height="24" rx="5" fill="#ec4899" opacity="0.15" stroke="#ec4899" strokeWidth="1.5"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 }} />
        <text x="129" y="25" textAnchor="middle" fontSize="13" fill="#ec4899" fontWeight="bold">b</text>
        <text x="150" y="25" fontSize="16" fill="#64748b" fontWeight="bold">)</text>
      </motion.g>

      {/* Curved arrows from k to a and k to b */}
      {play && (
        <>
          <motion.path d="M 25 36 Q 45 60 76 36" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round"
            strokeDasharray="4 3"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }} />
          <motion.polygon points="71,33 80,36 72,40" fill="#f59e0b"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} />
          <motion.path d="M 25 36 Q 65 70 129 36" fill="none" stroke="#ec4899" strokeWidth="2.5" strokeLinecap="round"
            strokeDasharray="4 3"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.1 }} />
          <motion.polygon points="124,33 133,36 125,40" fill="#ec4899"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.7 }} />
        </>
      )}

      {/* Result: k×a + k×b */}
      <motion.g initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 2 }}>
        <text x="25" y="80" textAnchor="middle" fontSize="12" fill="#3b82f6" fontWeight="bold">k</text>
        <text x="40" y="80" fontSize="10" fill="#64748b">×</text>
        <text x="55" y="80" textAnchor="middle" fontSize="12" fill="#f59e0b" fontWeight="bold">a</text>
        <text x="75" y="80" fontSize="12" fill="#64748b">+</text>
        <text x="95" y="80" textAnchor="middle" fontSize="12" fill="#3b82f6" fontWeight="bold">k</text>
        <text x="110" y="80" fontSize="10" fill="#64748b">×</text>
        <text x="125" y="80" textAnchor="middle" fontSize="12" fill="#ec4899" fontWeight="bold">b</text>
      </motion.g>
    </svg>
  );
}