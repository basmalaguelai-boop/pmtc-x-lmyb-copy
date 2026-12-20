import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Palette, ChevronDown, X, Moon, Sun, Type } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

const THEMES = [
  { id: "default", label: "☀️ Défaut", desc: "Jaune pastel chaleureux" },
  { id: "dark", label: "🌙 Mode Sombre", desc: "Sombre & reposant" },
  { id: "pastel", label: "🌸 Pastel", desc: "Rose & doux" },
  { id: "nature", label: "🌿 Nature", desc: "Vert & frais" },
  { id: "minimal", label: "⬜ Minimaliste", desc: "Épuré & calme" },
];

export default function AccessibilityBar() {
  const { t } = useLanguage();
  const [confortLecture, setConfortLecture] = useState(
    () => localStorage.getItem("dyslexia_mode") === "true"
  );
  const [currentTheme, setCurrentTheme] = useState(
    () => localStorage.getItem("visual_theme") || "default"
  );
  const [showPanel, setShowPanel] = useState(false);

  // Apply Confort de lecture (formerly dyslexia mode)
  useEffect(() => {
    const root = document.documentElement;
    if (confortLecture) {
      root.style.setProperty("--font-body", "'OpenDyslexic', 'Comic Sans MS', cursive");
      root.style.setProperty("--font-heading", "'OpenDyslexic', 'Comic Sans MS', cursive");
      root.style.letterSpacing = "0.08em";
      root.style.lineHeight = "2.0";
      root.classList.add("dyslexia-mode");
    } else {
      root.style.removeProperty("--font-body");
      root.style.removeProperty("--font-heading");
      root.style.letterSpacing = "";
      root.style.lineHeight = "";
      root.classList.remove("dyslexia-mode");
    }
    localStorage.setItem("dyslexia_mode", confortLecture);
  }, [confortLecture]);

  // Apply theme globally via data-theme attribute — CSS blocks in index.css
  // handle all variables symmetrically for every theme. Zero JS var injection.
  useEffect(() => {
    const root = document.documentElement;
    if (currentTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.setAttribute("data-theme", currentTheme);
    localStorage.setItem("visual_theme", currentTheme);
  }, [currentTheme]);

  // Restore on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("visual_theme") || "default";
    setCurrentTheme(savedTheme);
  }, []);

  const activeTheme = THEMES.find(t => t.id === currentTheme);
  const location = useLocation();
  const isOnTutorSession = location.pathname === "/tutor-session";

  return (
    <>
      <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/opendyslexic" crossOrigin="anonymous" />

      {!isOnTutorSession && (
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">

        {/* Personalization dropdown — themes + Confort de lecture */}
        {showPanel && (
          <div className="bg-popover rounded-2xl border-2 border-border shadow-2xl p-3 w-56 space-y-1">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-foreground">🎨 {t("accessibility.title")}</p>
              <button onClick={() => setShowPanel(false)}><X className="w-3.5 h-3.5 text-muted-foreground" /></button>
            </div>

            {/* Confort de lecture — integrated in personalization dropdown */}
            <div className="mb-2 pb-2 border-b border-border">
              <button
                onClick={() => setConfortLecture(v => !v)}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all flex items-center justify-between
                  ${confortLecture
                    ? "bg-blue-100 border-2 border-blue-300 font-bold text-blue-800"
                    : "hover:bg-muted border-2 border-transparent text-foreground"
                  }`}
              >
                <span className="flex items-center gap-2">
                  <Type className="w-4 h-4" />
                  {t("accessibility.confort")}
                </span>
                {confortLecture && <span className="text-blue-500 text-xs">✓</span>}
              </button>
              <p className="text-[10px] text-muted-foreground px-3 mt-1 font-body">
                {t("accessibility.confortDesc")}
              </p>
            </div>

            {/* Visual themes */}
            <p className="text-[10px] font-bold text-muted-foreground uppercase px-3 mb-1">{t("accessibility.theme")}</p>
            {THEMES.map(t => (
              <button
                key={t.id}
                onClick={() => { setCurrentTheme(t.id); }}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all flex items-center justify-between
                  ${currentTheme === t.id
                    ? "bg-violet-100 border-2 border-violet-300 font-bold text-violet-800"
                    : "hover:bg-muted border-2 border-transparent text-foreground"
                  }`}
              >
                <span>{t.label}</span>
                {currentTheme === t.id && <span className="text-violet-500 text-xs">✓</span>}
              </button>
            ))}
          </div>
        )}

        {/* Buttons row */}
        <div className="flex items-center gap-2">
          {/* Personalization button */}
          <button
            onClick={() => setShowPanel(v => !v)}
            title="Personnalisation & Confort de lecture"
            className={`flex items-center gap-2 px-3 py-2.5 rounded-2xl text-sm font-bold border-2 shadow-lg transition-all hover:scale-105
              ${showPanel
                ? "bg-violet-500 border-violet-600 text-white shadow-violet-200"
                : "bg-white border-violet-300 text-violet-700 hover:border-violet-400"
              }`}
          >
            <Palette className="w-4 h-4" />
            <span className="hidden sm:inline">{activeTheme?.label?.split(" ")[0] || "Personnaliser"}</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${showPanel ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
      )}

      <style>{`
        .dyslexia-mode * {
          letter-spacing: 0.06em !important;
          word-spacing: 0.2em !important;
          line-height: 2.0 !important;
        }
        .dyslexia-mode body {
          filter: sepia(8%) saturate(80%);
        }
        .dyslexia-mode .dyslexia-hide,
        .dyslexia-mode .dyslexia-mascot,
        .dyslexia-mode .dyslexia-decor {
          display: none !important;
        }
        .dyslexia-mode .shadow-xl,
        .dyslexia-mode .shadow-2xl,
        .dyslexia-mode .shadow-lg {
          box-shadow: 0 1px 3px rgba(0,0,0,0.06) !important;
        }
      `}</style>
    </>
  );
}