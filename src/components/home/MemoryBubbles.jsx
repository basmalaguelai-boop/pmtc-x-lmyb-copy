// MemoryBubbles — horizontal carousel of notion cards. Theme-aware.
// ALL cards are clickable (even mastered) and open an inline MiniQuizModal.
// Card backgrounds use bg-card so they adapt to every theme (dark, nature, pastel).

import { useState, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Zap, Sparkles } from "lucide-react";
import MiniQuizModal from "@/components/home/MiniQuizModal";
import EmptyState from "@/components/ui/EmptyState";

// Semantic state colors — universal status indicators (not theme decorative colors)
const STATE_STYLES = {
  mastered: { color: "#10B981", badge: "Maîtrisé" },
  learning: { color: "#3B82F6", badge: "En cours" },
  fragile: { color: "#F59E0B", badge: "À réviser" },
  critical: { color: "#EF4444", badge: "Urgent" },
};

function NotionCard({ bubble, index, onClick }) {
  const style = STATE_STYLES[bubble.state];

  return (
    <motion.button
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + index * 0.06 }}
      onClick={() => onClick(bubble)}
      whileHover={{ y: -4, scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className="flex-shrink-0 w-32 text-left rounded-2xl p-3 bg-card border border-border shadow-sm hover:shadow-md transition-all cursor-pointer relative overflow-hidden"
      style={{ borderTop: `3px solid ${style.color}` }}
    >
      {/* Colored glow accent — subtle, adapts to dark mode */}
      <div className="absolute inset-0 opacity-[0.06]" style={{ background: `radial-gradient(circle at top, ${style.color}, transparent 70%)` }} />
      {/* Subject + State badge */}
      <div className="relative flex items-center justify-between mb-1.5">
        <span className="text-[9px] font-bold uppercase tracking-wide truncate" style={{ color: style.color }}>
          {bubble.subject}
        </span>
        <span
          className="text-[8px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap flex-shrink-0 ml-1"
          style={{ background: style.color + "22", color: style.color }}
        >
          {style.badge}
        </span>
      </div>

      {/* Notion name */}
      <p className="relative text-xs font-heading font-bold leading-tight text-foreground mb-2 min-h-[2rem]">
        {bubble.name}
      </p>

      {/* Progress bar + percentage */}
      <div className="relative flex items-center gap-1.5 mb-2">
        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${bubble.liveStrength}%` }}
            transition={{ delay: 0.4 + index * 0.06, duration: 0.6 }}
            className="h-full rounded-full"
            style={{ background: style.color }}
          />
        </div>
        <span className="text-[9px] font-bold tabular-nums" style={{ color: style.color }}>
          {bubble.liveStrength}%
        </span>
      </div>

      {/* CTA — state-colored, theme-aware */}
      <div className="relative flex items-center justify-center gap-1 py-1 rounded-lg text-[9px] font-bold transition"
        style={{ background: style.color + "20", color: style.color }}>
        <Zap className="w-2.5 h-2.5" />
        {bubble.state === "mastered" ? "Réviser" : "Quiz"}
      </div>
    </motion.button>
  );
}

const PRIORITY = { critical: 0, fragile: 1, learning: 2, mastered: 3 };

export default function MemoryBubbles({ bubbles, mascotSize, onReview }) {
  const [activeBubble, setActiveBubble] = useState(null);
  const scrollRef = useRef(null);

  if (!bubbles.length) {
    return (
      <EmptyState
        emoji="🫧"
        title="Aucune notion pour le moment"
        message="Fais un quiz ou une session de révision pour voir tes notions apparaître ici et suivre leur mémorisation !"
        accent="hsl(var(--primary))"
        compact
      />
    );
  }

  // Sort by urgency — most critical notions first, scroll to see the rest
  const sorted = [...bubbles].sort((a, b) => (PRIORITY[a.state] || 9) - (PRIORITY[b.state] || 9));

  function scrollLeft() {
    scrollRef.current?.scrollBy({ left: -280, behavior: "smooth" });
  }

  function scrollRight() {
    scrollRef.current?.scrollBy({ left: 280, behavior: "smooth" });
  }

  return (
    <>
      <div className="relative">
        {/* Left arrow */}
        <button
          onClick={scrollLeft}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-card border border-border shadow-md flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:scale-110 transition active:scale-95"
          aria-label="Notions précédentes"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
        </button>

        {/* Horizontal carousel — compact, pr-6 so last card isn't cut off */}
        <div
          ref={scrollRef}
          className="flex gap-2.5 overflow-x-auto scrollbar-hide pb-2 px-1 pr-6 scroll-smooth"
        >
          {sorted.map((bubble, i) => (
            <NotionCard key={bubble.id} bubble={bubble} index={i} onClick={setActiveBubble} />
          ))}
        </div>

        {/* Right arrow */}
        <button
          onClick={scrollRight}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-card border border-border shadow-md flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:scale-110 transition active:scale-95"
          aria-label="Notions suivantes"
        >
          <ChevronRight className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>

      {/* Inline Mini-Quiz Modal — works on ALL cards */}
      <AnimatePresence>
        {activeBubble && (
          <MiniQuizModal
            key={activeBubble.id}
            bubble={activeBubble}
            onClose={() => setActiveBubble(null)}
            onReview={onReview}
          />
        )}
      </AnimatePresence>
    </>
  );
}