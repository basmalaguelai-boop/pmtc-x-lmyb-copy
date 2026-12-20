import { motion } from "framer-motion";

// Entrée du tuteur en pastille ronde : une icône, un mot, et la précision qui
// se glisse sous la pastille au survol. Calme, sans grande carte à lire.
export default function ModeBubble({ icon: Icon, label, description, tint, onClick, delay = 0 }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: "easeOut" }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.96 }}
      className="group relative flex w-[108px] flex-col items-center gap-2 focus:outline-none"
      aria-label={`${label} — ${description}`}
    >
      <span
        className="flex h-[78px] w-[78px] items-center justify-center rounded-full border-2 shadow-[0_10px_24px_-16px_rgba(42,31,69,0.6)] transition-shadow duration-200 group-hover:shadow-[0_16px_28px_-14px_rgba(42,31,69,0.45)]"
        style={{ borderColor: tint.border, background: tint.surface }}
      >
        <Icon className="h-7 w-7" style={{ color: tint.icon }} strokeWidth={2.2} />
      </span>
      <span className="font-heading text-[12px] font-bold leading-tight text-foreground">{label}</span>

      <span className="pointer-events-none absolute top-full z-20 mt-1 w-[190px] rounded-2xl border border-[#EDE9F7] bg-white px-3 py-2 text-[11px] font-body leading-snug text-muted-foreground opacity-0 shadow-[0_12px_28px_-16px_rgba(42,31,69,0.5)] transition-opacity duration-200 group-hover:opacity-100">
        {description}
      </span>
    </motion.button>
  );
}