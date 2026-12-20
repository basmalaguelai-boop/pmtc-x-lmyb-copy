import { motion } from "framer-motion";

// Carte enfant lisible (min 280px, texte 14-15px) — le texte complet s'ouvre dans le tiroir latéral.
export default function PhiloChildCard({ item, color, onClick, index = 0 }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}
      whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-[280px] min-w-[280px] text-left px-4 py-3 rounded-xl bg-white shadow-sm transition hover:shadow-md"
      style={{ border: `1.5px solid ${color}35` }}
    >
      {item.tag && (
        <span className="text-[11px] font-bold uppercase tracking-wide block mb-1" style={{ color: `${color}cc` }}>{item.tag}</span>
      )}
      <span className="font-patrick font-bold block text-[16px] leading-tight mb-1" style={{ color }}>{item.title}</span>
      {item.detail && <span className="text-[14px] text-slate-600 block line-clamp-2 leading-snug">{item.detail}</span>}
    </motion.button>
  );
}