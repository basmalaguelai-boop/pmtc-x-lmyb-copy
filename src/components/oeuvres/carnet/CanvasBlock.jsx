// CanvasBlock — absolutely positioned, draggable & resizable block on the page canvas.
// Uses manual pointer events for reliable free placement. Skips drag when editing text.

import { useRef } from "react";

export default function CanvasBlock({ block, onChange, onSelect, selected, theme, children }) {
  const dragState = useRef(null);
  const rotation = block.rotation || 0;

  function handlePointerDown(e) {
    if (e.target.isContentEditable) return; // let user edit text
    if (e.target.closest("button")) return; // let user click buttons inside block
    onSelect?.();
    dragState.current = { startX: e.clientX, startY: e.clientY, origX: block.x, origY: block.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!dragState.current) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    onChange({ ...block, x: dragState.current.origX + dx, y: dragState.current.origY + dy });
  }

  function handlePointerUp(e) {
    if (dragState.current) {
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
      dragState.current = null;
    }
  }

  function startResize(e) {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX, startY = e.clientY;
    const startW = block.w, startH = block.h;
    const onMove = (ev) => {
      onChange({ ...block, w: Math.max(80, startW + (ev.clientX - startX)), h: Math.max(40, startH + (ev.clientY - startY)) });
    };
    const onUp = () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={e => e.stopPropagation()}
      className="absolute select-none"
      style={{
        left: block.x, top: block.y, width: block.w, minHeight: block.h,
        transform: rotation ? `rotate(${rotation}deg)` : undefined,
        transformOrigin: "center center",
        touchAction: "none",
        zIndex: selected ? 20 : 10,
        cursor: "grab",
        outline: selected ? `2px dashed ${theme.accent}88` : "none",
        outlineOffset: "2px",
        borderRadius: theme.blockStyle?.borderRadius ?? 4,
        boxShadow: selected ? "none" : (theme.blockStyle?.shadow || "none"),
      }}
      role="group"
      aria-label={`Bloc de contenu — glisse pour déplacer${selected ? ", poignée bas-droite pour redimensionner" : ""}`}
    >
      {children}
      {selected && (
        <div
          onPointerDown={startResize}
          className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-white border-2 cursor-se-resize shadow-md z-50 flex items-center justify-center"
          style={{ borderColor: theme.accent }}
          role="slider"
          aria-label="Redimensionner le bloc"
          aria-valuetext="Taille du bloc"
        />
      )}
    </div>
  );
}