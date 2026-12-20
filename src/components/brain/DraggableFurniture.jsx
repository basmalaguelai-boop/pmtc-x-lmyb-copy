// DraggableFurniture — furniture/pet item draggable on the room canvas.
// Supports emoji (with hue-rotate) and optional imageUrl.
// Position + size persist to localStorage. Works with mouse AND touch.
// When selected, shows +/- resize controls. z-40 (above brain & speech bubble).

import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

export default function DraggableFurniture({ item, defaultPos, storageKey }) {
  const [pos, setPos] = useState(() => {
    try {
      const s = localStorage.getItem(storageKey);
      if (s) return JSON.parse(s);
    } catch {}
    return defaultPos;
  });
  const [selected, setSelected] = useState(false);
  const dragging = useRef(false);
  const startRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(pos));
  }, [pos, storageKey]);

  // Deselect on outside click
  useEffect(() => {
    if (!selected) return;
    function onDown(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setSelected(false);
      }
    }
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [selected]);

  function onPointerDown(e) {
    e.stopPropagation();
    setSelected(true);
    dragging.current = true;
    panelRef.current?.setPointerCapture?.(e.pointerId);
    const parent = panelRef.current?.offsetParent;
    if (!parent) return;
    const r = parent.getBoundingClientRect();
    const itemRect = panelRef.current.getBoundingClientRect();
    startRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      leftPx: itemRect.left - r.left,
      topPx: itemRect.top - r.top,
      parentW: r.width,
      parentH: r.height,
    };
  }

  function onPointerMove(e) {
    if (!dragging.current || !startRef.current) return;
    e.preventDefault();
    const s = startRef.current;
    const dx = e.clientX - s.pointerX;
    const dy = e.clientY - s.pointerY;
    const newLeftPx = s.leftPx + dx;
    const newTopPx = s.topPx + dy;
    const xPct = Math.max(0, Math.min(90, (newLeftPx / s.parentW) * 100));
    const yPct = Math.max(0, Math.min(85, (newTopPx / s.parentH) * 100));
    setPos(prev => ({ ...prev, x: xPct, y: yPct }));
  }

  function onPointerUp(e) {
    dragging.current = false;
    startRef.current = null;
    panelRef.current?.releasePointerCapture?.(e.pointerId);
  }

  function resize(delta) {
    setPos(prev => {
      const cur = prev.size || defaultPos.size || 50;
      const newSize = Math.max(20, Math.min(200, cur + delta));
      return { ...prev, size: newSize };
    });
  }

  const size = pos.size || defaultPos.size || 50;

  return (
    <motion.div
      ref={panelRef}
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`absolute z-40 select-none ${selected ? "ring-2 ring-violet-500 ring-offset-2 rounded-full" : ""}`}
      style={{
        left: `${pos.x}%`,
        top: `${pos.y}%`,
        width: size,
        height: size,
        cursor: "grab",
        touchAction: "none",
      }}
      title={item.name}
    >
      {item.imageUrl ? (
        <img
          src={item.imageUrl}
          alt={item.name}
          draggable={false}
          className="w-full h-full object-contain pointer-events-none"
          style={{ filter: `drop-shadow(0 3px 6px rgba(0,0,0,0.25)) ${item.hue ? `hue-rotate(${item.hue}deg)` : ""}` }}
        />
      ) : (
        <span
          className="w-full h-full flex items-center justify-center pointer-events-none"
          style={{
            fontSize: size * 0.7,
            filter: `drop-shadow(0 3px 6px rgba(0,0,0,0.25)) ${item.hue ? `hue-rotate(${item.hue}deg)` : ""}`,
          }}
        >
          {item.emoji}
        </span>
      )}

      {/* Resize controls — visible when selected */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -top-3 -right-3 flex items-center gap-0.5 rounded-full shadow-lg z-50 bg-white border border-slate-200"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); resize(-8); }}
              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-slate-100 transition"
              title="Rétrécir"
            >
              <Minus className="w-3 h-3 text-slate-600" />
            </button>
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); resize(8); }}
              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-slate-100 transition"
              title="Agrandir"
            >
              <Plus className="w-3 h-3 text-slate-600" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}