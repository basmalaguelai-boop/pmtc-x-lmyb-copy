// EmptyState — welcoming empty state with illustration, message, and CTA.
// Reusable across the app for lists, carnets, citations, tasks, etc.

import { motion } from "framer-motion";

export default function EmptyState({
  emoji = "📭",
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction,
  accent = "hsl(var(--primary))",
  compact = false,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center justify-center text-center ${compact ? "py-6 px-4" : "py-12 px-6"}`}
      role="status"
    >
      <div className={`${compact ? "text-3xl mb-2" : "text-5xl mb-4"}`} aria-hidden="true">
        {Icon ? <Icon size={compact ? 32 : 48} strokeWidth={1.5} style={{ color: accent }} /> : emoji}
      </div>
      <h3 className={`font-heading ${compact ? "text-sm" : "text-lg"} font-bold mb-1.5`} style={{ color: accent }}>
        {title}
      </h3>
      {message && (
        <p className={`text-sm text-muted-foreground mb-4 max-w-xs ${compact ? "text-xs" : ""}`}>
          {message}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-md transition hover:scale-105 active:scale-95 min-h-[44px] flex items-center gap-2"
          style={{ background: accent }}
          aria-label={actionLabel}
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
}