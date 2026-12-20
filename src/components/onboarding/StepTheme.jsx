// StepTheme — visual theme picker with live preview (applies instantly to the whole page).

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

const THEMES = [
  { id: "default", emoji: "☀️", preview: { bg: "#FAF5E8", card: "#F0E6CC", primary: "#E8975A", text: "#3D2E1E" } },
  { id: "nature",  emoji: "🌿", preview: { bg: "#E8F5E9", card: "#D4E8D6", primary: "#2D6A3E", text: "#1A3D24" } },
  { id: "pastel",  emoji: "🌸", preview: { bg: "#FCE4EC", card: "#F8D0DD", primary: "#E84A78", text: "#4A1A30" } },
  { id: "dark",    emoji: "🌙", preview: { bg: "#15151F", card: "#252540", primary: "#9D7CF7", text: "#FFFFFF" } },
];

const TEXTS = {
  french: {
    title: "Ton thème visuel",
    subtitle: "Choisis l'ambiance — aperçu en direct sur tout l'écran !",
    labels: { default: { label: "Défaut", desc: "Jaune chaleureux" }, nature: { label: "Nature", desc: "Vert frais" }, pastel: { label: "Pastel", desc: "Rose doux" }, dark: { label: "Sombre", desc: "Sombre reposant" } },
  },
  american: {
    title: "Your visual theme",
    subtitle: "Pick the vibe — live preview across the whole screen!",
    labels: { default: { label: "Default", desc: "Warm yellow" }, nature: { label: "Nature", desc: "Fresh green" }, pastel: { label: "Pastel", desc: "Soft pink" }, dark: { label: "Dark", desc: "Restful dark" } },
  },
};

export default function StepTheme({ value, onChange, system = "french" }) {
  const L = TEXTS[system] || TEXTS.french;
  useEffect(() => {
    const root = document.documentElement;
    if (value === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    root.setAttribute("data-theme", value);
  }, [value]);

  return (
    <div>
      <h2 className="font-heading text-xl font-bold text-foreground mb-1">{L.title}</h2>
      <p className="text-sm text-muted-foreground font-body mb-5">{L.subtitle}</p>
      <div className="grid grid-cols-2 gap-3">
        {THEMES.map((th, i) => {
          const active = value === th.id;
          const lbl = L.labels[th.id];
          return (
            <motion.button key={th.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4, scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => onChange(th.id)}
              className={`relative rounded-2xl border-2 overflow-hidden transition-all ${active ? "border-primary shadow-lg ring-2 ring-primary/30" : "border-border"}`}
              style={{ background: th.preview.bg }}>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">{th.emoji}</span>
                  <div>
                    <p className="font-heading font-bold text-sm" style={{ color: th.preview.text }}>{lbl.label}</p>
                    <p className="text-[10px]" style={{ color: th.preview.text + "99" }}>{lbl.desc}</p>
                  </div>
                </div>
                <div className="rounded-xl p-2.5 mb-2" style={{ background: th.preview.card }}>
                  <div className="h-2 rounded-full mb-1.5" style={{ background: th.preview.primary, width: "60%" }} />
                  <div className="h-1.5 rounded-full" style={{ background: th.preview.text + "22", width: "80%" }} />
                </div>
                <div className="flex gap-1.5">
                  <div className="h-6 rounded-lg flex-1" style={{ background: th.preview.primary }} />
                  <div className="h-6 w-6 rounded-lg" style={{ background: th.preview.card }} />
                </div>
              </div>
              {active && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center shadow-lg">
                  <Check className="w-3.5 h-3.5 text-primary-foreground" strokeWidth={3} />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}