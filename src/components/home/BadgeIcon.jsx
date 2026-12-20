// BadgeIcon — Renders a custom badge icon from the BADGE_ICONS registry.
// Falls back to the original emoji if the URL is missing or fails to load.
// Supports hover animation (scale + slight rotate) and locked state styling.
import { useState } from "react";
import { motion } from "framer-motion";
import { BADGE_ICONS } from "@/lib/badgeIcons";
import { cn } from "@/lib/utils";

export default function BadgeIcon({ badgeId, emoji, size = "w-6 h-6", animated = true, className }) {
  const [error, setError] = useState(false);
  const iconUrl = BADGE_ICONS[badgeId];

  // Fallback to emoji if no URL or image failed to load
  if (!iconUrl || error) {
    return (
      <span className={cn("inline-flex items-center justify-center leading-none", size, className)}>
        {emoji}
      </span>
    );
  }

  return (
    <motion.img
      src={iconUrl}
      alt={badgeId || "badge"}
      className={cn("object-contain select-none", size, className)}
      onError={() => setError(true)}
      whileHover={animated ? { scale: 1.12, rotate: -4 } : undefined}
      transition={{ type: "spring", stiffness: 300, damping: 15 }}
      draggable={false}
    />
  );
}