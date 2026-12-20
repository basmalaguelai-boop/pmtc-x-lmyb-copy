import { X, GripHorizontal } from "lucide-react";

// Couleurs des sticky notes — pastel doux, texte lisible.
export const STICKY_COLORS = {
  yellow: { bg: "#FEF3C7", border: "#F59E0B", text: "#78350F" },
  pink: { bg: "#FBCFE8", border: "#EC4899", text: "#831843" },
  blue: { bg: "#BFDBFE", border: "#3B82F6", text: "#1E3A8A" },
  green: { bg: "#BBF7D0", border: "#22C55E", text: "#14532D" },
};

// Note adhésive repositionnable — en-tête déplaçable, zone de texte éditable, bouton supprimer.
export default function StickyNote({ note, onUpdate, onDelete, onDragStart }) {
  const color = STICKY_COLORS[note.color] || STICKY_COLORS.yellow;
  return (
    <div
      className="absolute z-20 select-none"
      style={{ left: note.x, top: note.y, width: 180 }}
    >
      <div className="rounded-lg shadow-lg border-2" style={{ background: color.bg, borderColor: color.border }}>
        <div
          className="flex items-center justify-between px-2 py-1 cursor-move"
          style={{ background: color.border + "33" }}
          onMouseDown={(e) => onDragStart(note, e)}
        >
          <GripHorizontal className="w-4 h-4" style={{ color: color.text }} />
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
            onMouseDown={(e) => e.stopPropagation()}
            className="p-0.5 rounded hover:bg-black/10"
            style={{ color: color.text }}
            title="Supprimer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <textarea
          value={note.text}
          onChange={(e) => onUpdate(note.id, { text: e.target.value })}
          onMouseDown={(e) => e.stopPropagation()}
          placeholder="Note…"
          className="w-full bg-transparent resize-none outline-none px-2 py-1.5 text-sm font-hand leading-snug"
          style={{ color: color.text, minHeight: 70 }}
          rows={4}
        />
      </div>
    </div>
  );
}