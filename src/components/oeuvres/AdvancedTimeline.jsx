import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

const PASTEL = [
  { bg: "#EDE9FE", border: "#C4B5FD", dot: "#8B5CF6", text: "#5B21B6" },
  { bg: "#FCE7F3", border: "#F9A8D4", dot: "#EC4899", text: "#9D174D" },
  { bg: "#DBEAFE", border: "#93C5FD", dot: "#3B82F6", text: "#1E40AF" },
  { bg: "#D1FAE5", border: "#6EE7B7", dot: "#10B981", text: "#065F46" },
  { bg: "#FEF3C7", border: "#FCD34D", dot: "#F59E0B", text: "#92400E" },
  { bg: "#FFE4E6", border: "#FDA4AF", dot: "#F43F5E", text: "#9F1239" },
  { bg: "#E0E7FF", border: "#A5B4FC", dot: "#6366F1", text: "#3730A3" },
  { bg: "#CCFBF1", border: "#5EEAD4", dot: "#14B8A6", text: "#115E59" },
];

export default function AdvancedTimeline({ events = [] }) {
  const [activeEvent, setActiveEvent] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const scrollRef = useRef(null);

  if (!events.length) return null;

  const scrollBy = (dir) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir * 340, behavior: "smooth" });
    }
  };

  return (
    <div className="relative w-full">
      {/* Navigation arrows */}
      <button
        onClick={() => scrollBy(-1)}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 shadow-lg flex items-center justify-center hover:scale-110 transition border border-violet-100"
        aria-label="Précédent"
      >
        <ChevronLeft className="w-5 h-5 text-violet-600" />
      </button>
      <button
        onClick={() => scrollBy(1)}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 shadow-lg flex items-center justify-center hover:scale-110 transition border border-violet-100"
        aria-label="Suivant"
      >
        <ChevronRight className="w-5 h-5 text-violet-600" />
      </button>

      {/* Scrollable timeline cards */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-3 px-6 scrollbar-hide"
      >
        {events.map((ev, i) => {
          const color = PASTEL[i % PASTEL.length];
          const isHovered = hoveredIdx === i;
          return (
            <motion.button
              key={ev.id || i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.06, 0.4) }}
              onClick={() => setActiveEvent(ev)}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              whileHover={{ y: -6 }}
              className="flex-shrink-0 w-[190px] rounded-2xl p-4 text-left border-2 transition"
              style={{
                background: color.bg,
                borderColor: isHovered ? color.dot : color.border,
              }}
            >
              {/* Number + emoji */}
              <div className="flex items-center justify-between mb-3">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs"
                  style={{ background: color.dot, color: "#fff" }}
                >
                  {i + 1}
                </span>
                <span className="text-2xl">{ev.emoji}</span>
              </div>

              {/* Chapter badge */}
              <span
                className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-2"
                style={{ background: color.dot + "20", color: color.text }}
              >
                {ev.chapter}
              </span>

              {/* Label — no truncation */}
              <p
                className="font-heading font-bold text-sm leading-snug mb-1 break-words"
                style={{ color: color.text }}
              >
                {ev.label}
              </p>

              {/* Character */}
              <p className="text-[11px] font-semibold" style={{ color: color.dot }}>
                {ev.character}
              </p>
              <p className="text-[10px] italic mt-0.5" style={{ color: color.text + "99" }}>
                → {ev.action}
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* Event detail modal */}
      <AnimatePresence>
        {activeEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm"
            onClick={() => setActiveEvent(null)}
          >
            <motion.div
              initial={{ scale: 0.8, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className="relative bg-white rounded-3xl shadow-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setActiveEvent(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4 text-slate-400" />
              </button>

              {/* Emoji */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="text-6xl mb-3 text-center"
              >
                {activeEvent.emoji}
              </motion.div>

              {/* Chapter badge */}
              <div className="text-center mb-2">
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-violet-100 text-violet-700">
                  {activeEvent.chapter}
                </span>
              </div>

              {/* Label */}
              <h4 className="font-heading font-bold text-lg text-center text-slate-800 mb-2">
                {activeEvent.label}
              </h4>

              {/* Character + action */}
              <div className="flex items-center justify-center gap-2 mb-3 flex-wrap">
                <span className="text-sm font-bold text-violet-600">
                  {activeEvent.character}
                </span>
                <span className="text-slate-300">→</span>
                <span className="text-sm text-slate-600 italic">
                  {activeEvent.action}
                </span>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-600 font-body leading-relaxed text-center">
                {activeEvent.description}
              </p>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-5">
                <button
                  onClick={() => {
                    const idx = events.findIndex((e) => e === activeEvent);
                    if (idx > 0) setActiveEvent(events[idx - 1]);
                  }}
                  disabled={events.findIndex((e) => e === activeEvent) === 0}
                  className="p-2 rounded-xl hover:bg-slate-100 transition disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-500" />
                </button>
                <span className="text-xs text-slate-400 font-body">
                  {events.findIndex((e) => e === activeEvent) + 1} / {events.length}
                </span>
                <button
                  onClick={() => {
                    const idx = events.findIndex((e) => e === activeEvent);
                    if (idx < events.length - 1) setActiveEvent(events[idx + 1]);
                  }}
                  disabled={events.findIndex((e) => e === activeEvent) === events.length - 1}
                  className="p-2 rounded-xl hover:bg-slate-100 transition disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4 text-slate-500" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}