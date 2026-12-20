import { useState, useEffect } from "react";
import { Palette, ChevronDown, X } from "lucide-react";

const THEMES = [
  { id: "default", label: "☀️ Défaut" },
  { id: "dark", label: "🌙 Mode Sombre" },
  { id: "pastel", label: "🌸 Pastel" },
  { id: "nature", label: "🌿 Nature" },
  { id: "minimal", label: "⬜ Minimaliste" },
];

// Compact palette button for the Tutor header — replicates AccessibilityBar
// theme switching using the same localStorage key + data-theme attribute.
export default function TutorPaletteButton() {
  const [showPanel, setShowPanel] = useState(false);
  const [currentTheme, setCurrentTheme] = useState(
    () => localStorage.getItem("visual_theme") || "default"
  );

  useEffect(() => {
    const root = document.documentElement;
    if (currentTheme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    root.setAttribute("data-theme", currentTheme);
    localStorage.setItem("visual_theme", currentTheme);
  }, [currentTheme]);

  return (
    <div className="relative flex-shrink-0">
      <button
        onClick={() => setShowPanel(v => !v)}
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border-2 border-violet-200 bg-white text-violet-700 hover:bg-violet-50 text-xs font-bold transition"
        title="Personnalisation & Thèmes"
      >
        <Palette className="w-3.5 h-3.5" />
        <ChevronDown className={`w-3 h-3 transition-transform ${showPanel ? "rotate-180" : ""}`} />
      </button>
      {showPanel && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowPanel(false)} />
          <div className="absolute top-full right-0 mt-1 z-50 bg-white rounded-2xl border-2 border-violet-200 shadow-2xl p-2 w-44 space-y-0.5">
            <div className="flex items-center justify-between px-2 py-1 mb-1">
              <p className="text-[10px] font-bold text-slate-500 uppercase">🎨 Thème</p>
              <button onClick={() => setShowPanel(false)}><X className="w-3 h-3 text-slate-400" /></button>
            </div>
            {THEMES.map(t => (
              <button
                key={t.id}
                onClick={() => { setCurrentTheme(t.id); }}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition flex items-center justify-between
                  ${currentTheme === t.id
                    ? "bg-violet-100 border border-violet-300 font-bold text-violet-800"
                    : "hover:bg-slate-50 border border-transparent text-slate-700"
                  }`}
              >
                <span>{t.label}</span>
                {currentTheme === t.id && <span className="text-violet-500">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}