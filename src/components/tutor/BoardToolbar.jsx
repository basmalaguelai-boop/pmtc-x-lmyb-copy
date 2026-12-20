import { Highlighter, StickyNote as StickyNoteIcon, MousePointer2 } from "lucide-react";
import { STICKY_COLORS } from "@/components/tutor/StickyNote";

const HIGHLIGHTER_COLORS = [
  { id: "yellow", hex: "#FDE047" },
  { id: "pink", hex: "#F9A8D4" },
  { id: "green", hex: "#86EFAC" },
  { id: "blue", hex: "#93C5FD" },
];

// Barre d'outils flottante du Tableau Blanc — sélection, surligneur (ligne droite), sticky notes.
export default function BoardToolbar({ tool, setTool, highlighterColor, setHighlighterColor, stickyColor, setStickyColor }) {
  return (
    <div className="absolute top-14 left-4 z-40 flex items-center gap-1 bg-white/80 backdrop-blur-md rounded-xl p-1 shadow-md border border-gray-200/50">
      <button
        onClick={() => setTool("none")}
        className={`p-2 rounded-lg transition ${tool === "none" ? "bg-violet-100 text-violet-700" : "text-gray-500 hover:bg-gray-100"}`}
        title="Sélection"
      >
        <MousePointer2 className="w-4 h-4" />
      </button>

      <div className="w-px h-6 bg-gray-200" />

      <button
        onClick={() => setTool("highlighter")}
        className={`p-2 rounded-lg transition ${tool === "highlighter" ? "bg-violet-100 text-violet-700" : "text-gray-500 hover:bg-gray-100"}`}
        title="Surligneur (ligne droite)"
      >
        <Highlighter className="w-4 h-4" />
      </button>
      {tool === "highlighter" && (
        <div className="flex items-center gap-1 pl-1">
          {HIGHLIGHTER_COLORS.map((c) => (
            <button
              key={c.id}
              onClick={() => setHighlighterColor(c.id)}
              className={`w-6 h-6 rounded-full border-2 transition ${highlighterColor === c.id ? "border-violet-600 scale-110" : "border-white"}`}
              style={{ background: c.hex }}
              title={c.id}
            />
          ))}
        </div>
      )}

      <div className="w-px h-6 bg-gray-200" />

      <button
        onClick={() => setTool("sticky")}
        className={`p-2 rounded-lg transition ${tool === "sticky" ? "bg-violet-100 text-violet-700" : "text-gray-500 hover:bg-gray-100"}`}
        title="Sticky note"
      >
        <StickyNoteIcon className="w-4 h-4" />
      </button>
      {tool === "sticky" && (
        <div className="flex items-center gap-1 pl-1">
          {Object.entries(STICKY_COLORS).map(([id, c]) => (
            <button
              key={id}
              onClick={() => setStickyColor(id)}
              className={`w-6 h-6 rounded-full border-2 transition ${stickyColor === id ? "border-violet-600 scale-110" : "border-white"}`}
              style={{ background: c.bg }}
              title={id}
            />
          ))}
        </div>
      )}
    </div>
  );
}