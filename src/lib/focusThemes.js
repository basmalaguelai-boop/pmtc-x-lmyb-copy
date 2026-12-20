// Focus mode theme configurations — each theme defines a complete ambient environment.
// Used by FocusMode and SessionSummary for background, accent colors, and decorative vibes.

export const THEMES = [
  {
    id: "cyberpunk",
    name: "Cyberpunk Grid",
    emoji: "🌃",
    bg: "linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 50%, #0a1a2e 100%)",
    accent: "#00FFFF",
    accent2: "#FF00FF",
    widgetBg: "linear-gradient(135deg, #0a0a1a, #1a0a2e)",
    subtitle: "Néon et grille futuriste",
  },
  {
    id: "forest",
    name: "Rainy Forest",
    emoji: "🌧️",
    bg: "linear-gradient(135deg, #0a1f0a 0%, #1a3a1a 50%, #0a2a1a 100%)",
    accent: "#4ADE80",
    accent2: "#60A5FA",
    widgetBg: "linear-gradient(135deg, #0a1f0a, #1a3a1a)",
    subtitle: "Pluie et forêt apaisante",
  },
  {
    id: "coffee",
    name: "Coffee Shop",
    emoji: "☕",
    bg: "linear-gradient(135deg, #2a1a0a 0%, #3a2a1a 50%, #2a2010 100%)",
    accent: "#FBBF24",
    accent2: "#D97706",
    widgetBg: "linear-gradient(135deg, #2a1a0a, #3a2a1a)",
    subtitle: "Chaleur et café cosy",
  },
  {
    id: "lofi",
    name: "Lo-Fi Space",
    emoji: "🌌",
    bg: "linear-gradient(135deg, #0a0a2e 0%, #1a1a4e 50%, #0a1a3e 100%)",
    accent: "#A78BFA",
    accent2: "#60A5FA",
    widgetBg: "linear-gradient(135deg, #1e1b4b, #312e81)",
    subtitle: "Étoiles et chill",
  },
];

export function getTheme(id) {
  return THEMES.find(t => t.id === id) || THEMES[3];
}