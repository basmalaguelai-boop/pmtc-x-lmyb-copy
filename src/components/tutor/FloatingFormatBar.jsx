// FloatingFormatBar — appears above a text selection inside a whiteboard
// contentEditable ([data-editable]). Provides Bold, Underline and a font
// switcher (Quicksand / Fredoka / JetBrains Mono / Caveat) using the
// Selection API + execCommand so formatting persists in the stored HTML.

import { useEffect, useRef, useState } from "react";
import { Bold, Underline } from "lucide-react";

const FONTS = [
  { v: "Quicksand", label: "Quicksand" },
  { v: "Fredoka", label: "Fredoka" },
  { v: "JetBrains Mono", label: "Code (Mono)" },
  { v: "Caveat", label: "Manuscrit" },
];

export default function FloatingFormatBar() {
  const [pos, setPos] = useState(null);
  const [font, setFont] = useState("Quicksand");
  const savedRange = useRef(null);

  useEffect(() => {
    const handler = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) { setPos(null); return; }
      const range = sel.getRangeAt(0);
      let node = range.commonAncestorContainer;
      if (node.nodeType === 3) node = node.parentElement;
      const editable = node && node.closest && node.closest("[data-editable]");
      if (!editable) { setPos(null); return; }
      savedRange.current = range.cloneRange();
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) { setPos(null); return; }
      setPos({ x: rect.left + rect.width / 2, y: rect.top });
    };
    document.addEventListener("selectionchange", handler);
    return () => document.removeEventListener("selectionchange", handler);
  }, []);

  function restore() {
    const sel = window.getSelection();
    if (!sel || !savedRange.current) return;
    sel.removeAllRanges();
    sel.addRange(savedRange.current);
  }
  function run(cmd, val) {
    restore();
    try { document.execCommand(cmd, false, val); } catch {}
  }
  function onFont(v) {
    setFont(v);
    run("fontName", v);
  }

  if (!pos) return null;
  return (
    <div
      className="fixed z-[60] flex items-center gap-0.5 bg-white border border-slate-200 rounded-xl shadow-lg p-1"
      style={{ left: pos.x, top: pos.y - 46, transform: "translate(-50%, 0)" }}
    >
      <button onMouseDown={(e) => e.preventDefault()} onClick={() => run("bold")}
        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700" title="Gras (B)">
        <Bold className="w-3.5 h-3.5" />
      </button>
      <button onMouseDown={(e) => e.preventDefault()} onClick={() => run("underline")}
        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-700" title="Souligner (U)">
        <Underline className="w-3.5 h-3.5" />
      </button>
      <div className="w-px h-5 bg-slate-200 mx-0.5" />
      <select
        value={font}
        onChange={(e) => onFont(e.target.value)}
        className="text-xs bg-transparent outline-none rounded-lg px-1.5 py-1 hover:bg-slate-100 cursor-pointer text-slate-700 max-w-[120px]"
        title="Police"
      >
        {FONTS.map((f) => (
          <option key={f.v} value={f.v}>{f.label}</option>
        ))}
      </select>
    </div>
  );
}