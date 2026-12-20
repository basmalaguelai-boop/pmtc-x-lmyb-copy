// DraggablePanel — a wall panel the student can reposition by dragging a handle.
// Position (left/top in %) persists to localStorage per panel id, so the room
// layout stays personalized. Content is provided as children (editable text, etc.).

import { useRef, useState, useEffect } from "react";
import { Move, Pencil } from "lucide-react";

const POS_KEY = (id) => `s1_panel_pos_${id}`;

export function DraggablePanel({ id, defaultPos, width, minWidth, maxWidth, accent, border, fill = "rgba(255,255,255,0.96)", variant = "clean", tilt = 0, children }) {
  const [pos, setPos] = useState(() => {
    const saved = localStorage.getItem(POS_KEY(id));
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return defaultPos;
  });
  const [dragging, setDragging] = useState(false);
  const handleRef = useRef(null);
  const panelRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(POS_KEY(id), JSON.stringify(pos));
  }, [pos, id]);

  function onPointerDown(e) {
    // Only start drag from the handle
    if (e.button !== 0) return;
    const card = panelRef.current?.offsetParent;
    if (!card) return;
    const cardRect = card.getBoundingClientRect();
    const panelRect = panelRef.current.getBoundingClientRect();
    startRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      leftPx: panelRect.left - cardRect.left,
      topPx: panelRect.top - cardRect.top,
      cardW: cardRect.width,
      cardH: cardRect.height,
    };
    setDragging(true);
    handleRef.current?.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (!dragging || !startRef.current) return;
    const s = startRef.current;
    const dx = e.clientX - s.pointerX;
    const dy = e.clientY - s.pointerY;
    const newLeftPx = s.leftPx + dx;
    const newTopPx = s.topPx + dy;
    const leftPct = Math.max(0, Math.min(92, (newLeftPx / s.cardW) * 100));
    const topPct = Math.max(0, Math.min(88, (newTopPx / s.cardH) * 100));
    setPos({ left: leftPct, top: topPct });
  }

  function onPointerUp(e) {
    setDragging(false);
    startRef.current = null;
    handleRef.current?.releasePointerCapture?.(e.pointerId);
  }

  return (
    <div
      ref={panelRef}
      className="absolute z-[40] group"
      style={{
        left: `${pos.left}%`,
        top: `${pos.top}%`,
        width,
        minWidth,
        maxWidth,
        transition: dragging ? "none" : "box-shadow .2s, transform .2s",
      }}
    >
      <div
        className={`relative overflow-hidden transition-all ${variant === "doodle" ? "rounded-[1.6rem] hover:-translate-y-1 hover:rotate-0" : "rounded-2xl hover:-translate-y-0.5"}`}
        style={{
          background: fill,
          border: variant === "doodle" ? `3px solid ${border}` : `2px solid ${border}`,
          borderRadius: variant === "doodle" ? "1.6rem" : undefined,
          boxShadow: variant === "doodle"
            ? "0 10px 0 -2px rgba(38,70,83,0.18), 0 14px 28px -8px rgba(38,70,83,0.35)"
            : "0 10px 30px -8px rgba(45,74,133,0.35)",
          backdropFilter: "blur(2px)",
          transform: tilt ? `rotate(${tilt}deg)` : undefined,
        }}
      >
        {variant === "doodle" && (
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.06] mix-blend-multiply"
            style={{ backgroundImage: "radial-gradient(circle, #264653 1px, transparent 1px)", backgroundSize: "6px 6px" }}
          />
        )}
        {/* Colored accent bar */}
        <div className={`w-full ${variant === "doodle" ? "h-2" : "h-1.5"}`} style={{ background: accent, borderRadius: variant === "doodle" ? "0 0 50% 50% / 0 0 100% 100%" : undefined }} />

        {/* Drag handle — grab to move the panel anywhere */}
        <div
          ref={handleRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`flex items-center justify-center gap-1 ${variant === "doodle" ? "py-1.5" : "py-1"} cursor-grab active:cursor-grabbing select-none`}
          style={{ touchAction: "none" }}
          title="Glisser pour déplacer"
        >
          <Move className="w-3 h-3 opacity-30 group-hover:opacity-70 transition" style={{ color: border }} />
          <span className="h-[3px] w-8 rounded-full" style={{ background: border, opacity: 0.25 }} />
          <Move className="w-3 h-3 opacity-30 group-hover:opacity-70 transition scale-x-[-1]" style={{ color: border }} />
        </div>

        <div className="px-4 pb-3 pt-0.5">
          {children}
          <EditBadge />
        </div>
      </div>
    </div>
  );
}

// Edit indicator — discreet pencil badge top-right; brightens on hover.
function EditBadge() {
  return (
    <span
      title="Cliquer pour modifier le texte"
      className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] font-bold opacity-30 group-hover:opacity-100 transition-opacity"
      style={{ background: "#FEF3C7", color: "#92400E" }}
    >
      <Pencil className="w-2.5 h-2.5" /> Modifier
    </span>
  );
}