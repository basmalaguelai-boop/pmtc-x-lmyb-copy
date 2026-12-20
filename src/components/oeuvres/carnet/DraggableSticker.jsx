// DraggableSticker — freely draggable, resizable & rotatable sticker/image/icon.
// Uses manual pointer events for reliable free placement.

import { useState, useRef } from "react";
import { RotateCw, Maximize2, X, Quote } from "lucide-react";
import { ICON_MAP } from "./iconLibrary";
import { CLIP_PATHS } from "./frameShapes";
import InlineText from "./InlineText";

const CITATION_COLORS = ["#7C3AED", "#E63E6D", "#2563EB", "#059669", "#D97706", "#1F2937"];

export default function DraggableSticker({ sticker, onChange, onRemove, themeAccent }) {
  const [selected, setSelected] = useState(false);
  const dragState = useRef(null);

  const size = sticker.size || 36;
  const rotation = sticker.rotation || 0;

  function handlePointerDown(e) {
    if (e.target.isContentEditable) return; // let user edit citation text
    e.stopPropagation();
    setSelected(true);
    dragState.current = { startX: e.clientX, startY: e.clientY, origX: sticker.x, origY: sticker.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!dragState.current) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    onChange({ ...sticker, x: dragState.current.origX + dx, y: dragState.current.origY + dy });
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
    const startX = e.clientX;
    const startSize = size;
    const onMove = (ev) => {
      onChange({ ...sticker, size: Math.max(20, Math.min(400, startSize + (ev.clientX - startX))) });
    };
    const onUp = () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function startRotate(e) {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startRot = rotation;
    const onMove = (ev) => {
      onChange({ ...sticker, rotation: startRot + (ev.clientX - startX) });
    };
    const onUp = () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  const Icon = sticker.isIcon ? ICON_MAP[sticker.iconName] : null;

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="absolute cursor-grab active:cursor-grabbing select-none"
      style={{ left: sticker.x, top: sticker.y, zIndex: 30, touchAction: "none" }}
      role="button"
      tabIndex={0}
      aria-label={sticker.isCitation ? "Citation draggable" : sticker.isImage ? "Image draggable" : sticker.isIcon ? "Icône draggable" : "Sticker draggable"}
      aria-roledescription="Élément déplaçable — glisse pour repositionner"
    >
      <div
        style={{
          fontSize: size,
          transform: `rotate(${rotation}deg)`,
          filter: selected ? `drop-shadow(0 0 3px ${themeAccent})` : "drop-shadow(0 2px 4px rgba(0,0,0,0.15))",
          transition: "filter 0.15s",
        }}
        className="leading-none"
      >
        {sticker.isCitation ? (
          <div
            className="rounded-lg p-3 shadow-md"
            style={{
              width: size,
              background: "#fff",
              border: `2px solid ${sticker.citation?.color || themeAccent}`,
              borderLeft: `4px solid ${sticker.citation?.color || themeAccent}`,
              pointerEvents: "auto",
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-1 mb-1.5">
              <Quote className="w-3 h-3 flex-shrink-0" style={{ color: sticker.citation?.color || themeAccent }} />
              <span className="text-[9px] font-bold uppercase tracking-wide" style={{ color: sticker.citation?.color || themeAccent }}>
                Citation · {sticker.citation?.page || ""}
              </span>
            </div>
            <InlineText
              value={sticker.citation?.text || ""}
              onChange={(v) => onChange({ ...sticker, citation: { ...sticker.citation, text: v } })}
              multiline
              placeholder="Texte de la citation…"
              style={{ fontSize: 12, fontStyle: "italic", color: "#333", lineHeight: 1.5, fontFamily: "Georgia, serif" }}
            />
            <div className="mt-2 pt-2" style={{ borderTop: `1px dashed ${(sticker.citation?.color || themeAccent) + "44"}` }}>
              <p className="text-[8px] font-bold uppercase mb-0.5" style={{ color: sticker.citation?.color || themeAccent }}>Mon analyse</p>
              <InlineText
                value={sticker.citation?.analysis || ""}
                onChange={(v) => onChange({ ...sticker, citation: { ...sticker.citation, analysis: v } })}
                multiline
                placeholder="Ma réaction, mon analyse…"
                style={{ fontSize: 11, color: "#555", lineHeight: 1.4 }}
              />
            </div>
          </div>
        ) : sticker.isImage ? (
          sticker.frameShape && sticker.frameShape !== "none" ? (
            sticker.frameShape === "polaroid" ? (
              <div style={{ background: "#fff", padding: "6px 6px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.15)", pointerEvents: "none" }}>
                <img src={sticker.url} alt="Image importée dans le carnet" style={{ width: size, height: "auto", display: "block" }} draggable={false} />
              </div>
            ) : (
              <img src={sticker.url} alt="Image importée dans le carnet" style={{ width: size, height: "auto", clipPath: CLIP_PATHS[sticker.frameShape], pointerEvents: "none", display: "block" }} draggable={false} />
            )
          ) : (
            <img src={sticker.url} alt="Image importée dans le carnet" style={{ width: size, height: "auto", borderRadius: 6, pointerEvents: "none", display: "block" }} draggable={false} />
          )
        ) : sticker.isIcon && Icon ? (
          <Icon size={size} strokeWidth={1.5} style={{ pointerEvents: "none", display: "block", color: sticker.color || themeAccent }} />
        ) : (
          <span style={{ pointerEvents: "none", display: "block" }}>{sticker.emoji}</span>
        )}
      </div>

      {selected && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center gap-0.5 bg-white rounded-full shadow-lg px-1 py-0.5 border" style={{ borderColor: themeAccent }}>
          {sticker.isCitation && (
            <div className="flex items-center gap-0.5 pr-1" style={{ borderRight: `1px solid ${themeAccent}22` }}>
              {CITATION_COLORS.map((c) => (
                <button
                  key={c}
                  onPointerDown={(e) => { e.stopPropagation(); onChange({ ...sticker, citation: { ...sticker.citation, color: c } }); }}
                  className="w-11 h-11 rounded-full transition hover:scale-125 flex items-center justify-center"
                  style={{ background: "transparent" }}
                  aria-label={`Choisir la couleur ${c} pour le cadre de la citation`}
                  title="Couleur du cadre"
                >
                  <span className="w-5 h-5 rounded-full" style={{ background: c, ...(sticker.citation?.color === c ? { boxShadow: `0 0 0 2px ${themeAccent}` } : {}) }} />
                </button>
              ))}
            </div>
          )}
          <button onPointerDown={startRotate} className="w-11 h-11 rounded-full hover:bg-gray-100 flex items-center justify-center" title="Pivoter" aria-label="Pivoter l'élément">
            <RotateCw className="w-3 h-3" style={{ color: themeAccent }} aria-hidden="true" />
          </button>
          <button onPointerDown={startResize} className="w-11 h-11 rounded-full hover:bg-gray-100 flex items-center justify-center" title="Redimensionner" aria-label="Redimensionner l'élément">
            <Maximize2 className="w-3 h-3" style={{ color: themeAccent }} aria-hidden="true" />
          </button>
          <button onPointerDown={(e) => { e.stopPropagation(); onRemove(); }} className="w-11 h-11 rounded-full hover:bg-red-100 flex items-center justify-center" title="Supprimer" aria-label="Supprimer l'élément">
            <X className="w-3 h-3 text-red-500" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}