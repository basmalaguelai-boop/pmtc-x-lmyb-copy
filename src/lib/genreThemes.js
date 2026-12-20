// ─────────────────────────────────────────────────────────────────────
//  Carnet Dynamique — 23 thèmes littéraires par genre
//  Chaque thème est compatible avec la structure CARNET_THEMES existante.
//  Au chargement d'une œuvre, le thème s'applique automatiquement.
// ─────────────────────────────────────────────────────────────────────

// Polices additionnelles pour les thèmes de genre (déclarées aussi dans index.css)
export const GENRE_FONTS = [
  { id: "Cinzel", label: "Cinzel (Romain)", className: "font-cinzel" },
  { id: "EB Garamond", label: "EB Garamond (Classique)", className: "font-ebgaramond" },
  { id: "Cormorant Garamond", label: "Cormorant Garamond (Élégant)", className: "font-cormorant-garamond" },
  { id: "Cormorant", label: "Cormorant (Poétique)", className: "font-cormorant" },
  { id: "Courier Prime", label: "Courier Prime (Machine à écrire)", className: "font-courier-prime" },
  { id: "Bodoni Moda", label: "Bodoni Moda (Didot)", className: "font-bodoni" },
  { id: "Merriweather", label: "Merriweather (Lecture)", className: "font-merriweather" },
  { id: "Oswald", label: "Oswald (Condensé)", className: "font-oswald" },
  { id: "Crimson Pro", label: "Crimson Pro (Sériosité)", className: "font-crimson-pro" },
  { id: "Inter", label: "Inter (Moderne)", className: "font-inter" },
  { id: "PT Serif", label: "PT Serif (Sobre)", className: "font-pt-serif" },
  { id: "Libre Baskerville", label: "Libre Baskerville (Officiel)", className: "font-libre-baskerville" },
];

const _BASE = { bg: "#F8F5F0", panel: "#FFFFFF", text: "#1A2332", subtext: "#5B6470" };

// ── Helpers couleur — calcul automatique WCAG AA ──
function hexToRgb(hex) {
  const h = (hex || "#000000").replace("#", "");
  return { r: parseInt(h.substring(0, 2), 16), g: parseInt(h.substring(2, 4), 16), b: parseInt(h.substring(4, 6), 16) };
}
function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
function isDark(hex) { return luminance(hex) < 0.5; }
function lighten(hex, amt) {
  const { r, g, b } = hexToRgb(hex);
  const f = (c) => Math.min(255, Math.round(c + (255 - c) * amt));
  return `#${f(r).toString(16).padStart(2, "0")}${f(g).toString(16).padStart(2, "0")}${f(b).toString(16).padStart(2, "0")}`;
}
function darken(hex, amt) {
  const { r, g, b } = hexToRgb(hex);
  const f = (c) => Math.round(c * (1 - amt));
  return `#${f(r).toString(16).padStart(2, "0")}${f(g).toString(16).padStart(2, "0")}${f(b).toString(16).padStart(2, "0")}`;
}

// ── Décorations thématiques par genre (watermark, coins, bordure) ──
const DECORATIONS = {
  "épopée":               { watermark: "⚓",   corner: "🔱", borderStyle: "double",  borderW: 3 },
  "mythologie":           { watermark: "⚡",   corner: "🔱", borderStyle: "groove",  borderW: 2 },
  "apologue":             { watermark: "🪶",   corner: "🍃", borderStyle: "solid",   borderW: 1 },
  "roman jeunesse":       { watermark: "🎈",   corner: "⭐", borderStyle: "dashed",  borderW: 2 },
  "contes":               { watermark: "🌙",   corner: "✨", borderStyle: "dotted",  borderW: 2 },
  "roman d'aventure":     { watermark: "🗺️",   corner: "🧭", borderStyle: "solid",   borderW: 2 },
  "roman médiéval":       { watermark: "🏰",   corner: "❦",  borderStyle: "double",  borderW: 3 },
  "comédie":              { watermark: "🎭",   corner: "🎪", borderStyle: "solid",   borderW: 2 },
  "roman de chevalerie":  { watermark: "⚔️",   corner: "🛡️", borderStyle: "double",  borderW: 3 },
  "roman":                { watermark: "📖",   corner: "❖",  borderStyle: "solid",   borderW: 1 },
  "tragi-comédie":        { watermark: "🎭",   corner: "💔", borderStyle: "solid",   borderW: 2 },
  "roman social":         { watermark: "📰",   corner: "🏭", borderStyle: "solid",   borderW: 2 },
  "nouvelles":            { watermark: "🕯️",   corner: "🔍", borderStyle: "solid",   borderW: 1 },
  "roman réaliste":       { watermark: "🏭",   corner: "⚙️", borderStyle: "solid",   borderW: 1 },
  "tragédie":             { watermark: null,    corner: "✦",  borderStyle: "double",  borderW: 3 },
  "roman contemporain":   { watermark: "💻",   corner: "◇",  borderStyle: "solid",   borderW: 1 },
  "roman autobiographique": { watermark: "📸", corner: "📌", borderStyle: "solid",   borderW: 2 },
  "texte engagé":         { watermark: "✊",   corner: "📢", borderStyle: "solid",   borderW: 2 },
  "roman naturaliste":    { watermark: "🌿",   corner: "🧬", borderStyle: "solid",   borderW: 1 },
  "poésie":               { watermark: "🌸",   corner: "❀",  borderStyle: "dashed",  borderW: 2 },
  "texte argumentatif":   { watermark: "🏛️",   corner: "🔏", borderStyle: "double",  borderW: 3 },
  "roman épistolaire":    { watermark: "✉️",   corner: "💌", borderStyle: "solid",   borderW: 1 },
  "drame romantique":     { watermark: "💔",   corner: "🌹", borderStyle: "solid",   borderW: 2 },
};

// ── Helper pour construire un thème (avec calcul auto WCAG AA) ──
function t(cfg) {
  const dark = isDark(cfg.cardBg);
  const darkPage = isDark(cfg.pageBg);
  return {
    // Champs standards (compatibles CARNET_THEMES)
    id: cfg.id,
    label: cfg.label,
    emoji: cfg.emoji,
    description: cfg.description,
    layoutStyle: cfg.layoutStyle || "grid",
    pageBg: cfg.pageBg,
    paperBg: cfg.paperBg || cfg.pageBg,
    paperTexture: cfg.paperTexture || "none",
    cardBg: cfg.cardBg,
    accent: cfg.accent,
    accent2: cfg.accent2 || cfg.accent,
    textColor: cfg.textColor,
    titleColor: cfg.titleColor || cfg.textColor,
    borderColor: cfg.borderColor || cfg.accent + "44",
    headerBg: cfg.headerBg || `linear-gradient(135deg, ${cfg.accent}, ${cfg.accent2 || cfg.accent})`,
    font: cfg.font,
    titleFont: cfg.titleFont,
    sticker: cfg.sticker || cfg.emoji,
    blockStyle: cfg.blockStyle || { borderRadius: 8, borderWidth: 1, shadow: "0 2px 8px rgba(0,0,0,0.1)" },
    pagePattern: cfg.pagePattern || "none",
    // Champs étendus spécifiques aux genres
    genreId: cfg.id,
    effect: cfg.effect || "",
    icons: cfg.icons || [],
    // ── Champs WCAG AA calculés automatiquement ──
    // accentOnCard : accent ajusté pour lisibilité sur cardBg (labels, petits textes)
    accentOnCard: cfg.accentOnCard || (dark ? lighten(cfg.accent, 0.35) : cfg.accent),
    // textSecondary : version atténuée du textColor pour sous-titres / placeholders
    textSecondary: cfg.textSecondary || (dark ? lighten(cfg.textColor, 0.2) : darken(cfg.textColor, 0.3)),
    // inputBg : fond de champ légèrement teinté vs cardBg
    inputBg: cfg.inputBg || (dark ? lighten(cfg.cardBg, 0.1) : darken(cfg.cardBg, 0.04)),
    // inputText : texte de champ (toujours contrasté avec inputBg)
    inputText: cfg.inputText || cfg.textColor,
    // inputBorder : bordure de champ visible
    inputBorder: cfg.inputBorder || (dark ? lighten(cfg.cardBg, 0.2) : darken(cfg.cardBg, 0.15)),
    // pageTextOnAccent : texte clair sur accent (pour rubans/badges) — assombri si accent trop clair
    pageTextOnAccent: isDark(cfg.accent) ? "#FFFFFF" : darken(cfg.accent, 0.4),
    // ── Décorations thématiques ──
    decorations: cfg.decorations || DECORATIONS[cfg.id] || {},
  };
}

export const GENRE_THEMES = [
  // 1 — ÉPOPÉE
  t({
    id: "épopée", label: "Épopée", emoji: "🌊", description: "Bleu Méditerranée & Or",
    layoutStyle: "grid",
    pageBg: "#0A3663", paperBg: "#0E4374",
    paperTexture: "radial-gradient(circle at 20% 20%, rgba(212,175,55,0.08), transparent 55%), radial-gradient(circle at 80% 80%, rgba(56,132,199,0.1), transparent 50%)",
    cardBg: "#0F4B80", accent: "#D4AF37", accent2: "#5BA4E0",
    textColor: "#E8D5A3", titleColor: "#F5D77A", borderColor: "#D4AF37",
    headerBg: "linear-gradient(135deg, #0A3663, #D4AF37)",
    font: "EB Garamond", titleFont: "Cinzel", sticker: "🌊",
    blockStyle: { borderRadius: 4, borderWidth: 2, shadow: "0 4px 14px rgba(10,54,99,0.3)" },
    pagePattern: "none",
    effect: "Méditerranée antique — contours dorés, fond bleu profond",
    icons: ["Compass", "Waves", "Ship", "Anchor"],
  }),

  // 2 — MYTHOLOGIE
  t({
    id: "mythologie", label: "Mythologie", emoji: "⚡", description: "Violet Olympe & Bronze",
    layoutStyle: "scatter",
    pageBg: "#4A154B", paperBg: "#5A1A5C",
    paperTexture: "radial-gradient(circle at 25% 20%, rgba(205,127,50,0.1), transparent 55%), radial-gradient(circle at 75% 75%, rgba(255,215,0,0.06), transparent 50%)",
    cardBg: "#5C1A5E", accent: "#CD7F32", accent2: "#FFD700",
    textColor: "#F0D5A3", titleColor: "#FFE08A", borderColor: "#CD7F32",
    headerBg: "linear-gradient(135deg, #4A154B, #CD7F32)",
    font: "Playfair Display", titleFont: "Playfair Display", sticker: "⚡",
    blockStyle: { borderRadius: 6, borderWidth: 1, shadow: "0 3px 12px rgba(205,127,50,0.2), 0 0 20px rgba(255,215,0,0.05)" },
    pagePattern: "none",
    effect: "Lueurs dorées olympiennes — halo bronze sur violet",
    icons: ["Sparkles", "Sun", "Flame", "Zap"],
  }),

  // 3 — APOLOGUE
  t({
    id: "apologue", label: "Apologue", emoji: "🪶", description: "Vert Forêt & Parchemin",
    layoutStyle: "masonry",
    pageBg: "#F5EBE0", paperBg: "#FAF3E8",
    paperTexture: "radial-gradient(circle at 30% 25%, rgba(30,70,32,0.05), transparent 60%), radial-gradient(circle at 70% 75%, rgba(139,115,85,0.06), transparent 50%)",
    cardBg: "#FBF6EC", accent: "#1E4620", accent2: "#4A6741",
    textColor: "#1A2E0F", titleColor: "#1E4620", borderColor: "#4A6741",
    headerBg: "linear-gradient(135deg, #1E4620, #4A6741)",
    font: "EB Garamond", titleFont: "EB Garamond", sticker: "🪶",
    blockStyle: { borderRadius: 2, borderWidth: 1, shadow: "0 2px 8px rgba(30,70,32,0.1)" },
    pagePattern: "none",
    effect: "Parchemin naturel — beige vieilli, encre verte",
    icons: ["Feather", "BookOpen", "Leaf", "PenTool"],
  }),

  // 4 — ROMAN JEUNESSE
  t({
    id: "roman jeunesse", label: "Roman Jeunesse", emoji: "🎈", description: "Pop & Arrondi",
    layoutStyle: "scatter",
    pageBg: "#E0F2FE", paperBg: "#F0F9FF",
    paperTexture: "radial-gradient(circle at 20% 30%, rgba(56,189,248,0.08), transparent 55%), radial-gradient(circle at 80% 70%, rgba(250,204,21,0.06), transparent 50%)",
    cardBg: "#FFFFFF", accent: "#38BDF8", accent2: "#FACC15",
    textColor: "#0C4A6E", titleColor: "#0284C7", borderColor: "#38BDF8",
    headerBg: "linear-gradient(135deg, #38BDF8, #FACC15)",
    font: "Fredoka", titleFont: "Fredoka", sticker: "🎈",
    blockStyle: { borderRadius: 20, borderWidth: 2, shadow: "0 4px 14px rgba(56,189,248,0.18)" },
    pagePattern: "dots",
    effect: "Pop & ludique — coins très arrondis, couleurs vives",
    icons: ["Smile", "Star", "Rocket", "Palette"],
  }),

  // 5 — CONTES
  t({
    id: "contes", label: "Contes", emoji: "🌙", description: "Nuit Étoilée & Ambre",
    layoutStyle: "scatter",
    pageBg: "#0F172A", paperBg: "#1E293B",
    paperTexture: "radial-gradient(circle at 15% 20%, rgba(245,158,11,0.08), transparent 50%), radial-gradient(circle at 85% 80%, rgba(245,158,11,0.05), transparent 45%), radial-gradient(circle at 50% 50%, rgba(30,41,59,0.3), transparent 70%)",
    cardBg: "#1E293B", accent: "#F59E0B", accent2: "#FCD34D",
    textColor: "#FDE68A", titleColor: "#FBBF24", borderColor: "#F59E0B",
    headerBg: "linear-gradient(135deg, #0F172A, #F59E0B)",
    font: "Cormorant Garamond", titleFont: "Cormorant Garamond", sticker: "🌙",
    blockStyle: { borderRadius: 4, borderWidth: 1, shadow: "0 4px 16px rgba(15,23,42,0.4), 0 0 12px rgba(245,158,11,0.06)" },
    pagePattern: "none",
    effect: "Nuit étoilée — fond sombre, lueurs ambre, mystère",
    icons: ["Moon", "Stars", "Sparkles", "Ghost"],
  }),

  // 6 — ROMAN D'AVENTURE
  t({
    id: "roman d'aventure", label: "Roman d'Aventure", emoji: "🗺️", description: "Cuir & Kaki",
    layoutStyle: "masonry",
    pageBg: "#3F6212", paperBg: "#4D7C0F",
    paperTexture: "radial-gradient(circle at 25% 25%, rgba(154,52,18,0.08), transparent 55%), radial-gradient(circle at 75% 75%, rgba(63,98,18,0.06), transparent 50%)",
    cardBg: "#E8D5B7", accent: "#9A3412", accent2: "#3F6212",
    textColor: "#451A03", titleColor: "#9A3412", borderColor: "#9A3412",
    headerBg: "linear-gradient(135deg, #9A3412, #3F6212)",
    font: "Courier Prime", titleFont: "Courier Prime", sticker: "🗺️",
    blockStyle: { borderRadius: 2, borderWidth: 2, shadow: "0 3px 10px rgba(154,52,18,0.2)" },
    pagePattern: "none",
    effect: "Cuir vieilli & kaki — carnet d'explorateur, machine à écrire",
    icons: ["Map", "Compass", "Mountain", "Tent"],
  }),

  // 7 — ROMAN MÉDIÉVAL
  t({
    id: "roman médiéval", label: "Roman Médiéval", emoji: "🏰", description: "Rouge Enluminure & Or",
    layoutStyle: "grid",
    pageBg: "#FEF3C7", paperBg: "#FFF8E1",
    paperTexture: "radial-gradient(circle at 30% 20%, rgba(153,27,27,0.06), transparent 55%), radial-gradient(circle at 70% 80%, rgba(217,119,6,0.05), transparent 50%)",
    cardBg: "#FFFBEB", accent: "#991B1B", accent2: "#D97706",
    textColor: "#450A0A", titleColor: "#991B1B", borderColor: "#D97706",
    headerBg: "linear-gradient(135deg, #991B1B, #D97706)",
    font: "EB Garamond", titleFont: "Cinzel", sticker: "🏰",
    blockStyle: { borderRadius: 0, borderWidth: 2, shadow: "0 3px 10px rgba(153,27,27,0.15)" },
    pagePattern: "none",
    effect: "Enluminure médiévale — lettrines ornées, or et rouge",
    icons: ["Crown", "Sword", "Scroll", "Castle"],
  }),

  // 8 — COMÉDIE
  t({
    id: "comédie", label: "Comédie", emoji: "🎭", description: "Rouge Théâtre & Velours",
    layoutStyle: "masonry",
    pageBg: "#18181B", paperBg: "#27272A",
    paperTexture: "radial-gradient(circle at 30% 20%, rgba(190,18,60,0.1), transparent 55%), radial-gradient(circle at 70% 80%, rgba(244,63,94,0.05), transparent 50%)",
    cardBg: "#27272A", accent: "#BE123C", accent2: "#F43F5E",
    textColor: "#FCE7F3", titleColor: "#FB7185", borderColor: "#BE123C",
    headerBg: "linear-gradient(135deg, #18181B, #BE123C)",
    font: "Bodoni Moda", titleFont: "Bodoni Moda", sticker: "🎭",
    blockStyle: { borderRadius: 0, borderWidth: 1, shadow: "0 4px 14px rgba(190,18,60,0.2)" },
    pagePattern: "none",
    effect: "Velours de théâtre — fond noir, rideau rouge, contraste dramatique",
    icons: ["Masks", "Clapperboard", "Drama", "Smile"],
  }),

  // 9 — ROMAN DE CHEVALERIE
  t({
    id: "roman de chevalerie", label: "Roman de Chevalerie", emoji: "⚔️", description: "Bleu Roi & Acier",
    layoutStyle: "grid",
    pageBg: "#1E3A8A", paperBg: "#1E40AF",
    paperTexture: "radial-gradient(circle at 25% 25%, rgba(148,163,184,0.08), transparent 55%), radial-gradient(circle at 75% 75%, rgba(212,175,55,0.04), transparent 50%)",
    cardBg: "#1E40AF", accent: "#94A3B8", accent2: "#D4AF37",
    textColor: "#DBEAFE", titleColor: "#93C5FD", borderColor: "#94A3B8",
    headerBg: "linear-gradient(135deg, #1E3A8A, #94A3B8)",
    font: "EB Garamond", titleFont: "Cinzel", sticker: "⚔️",
    blockStyle: { borderRadius: 2, borderWidth: 2, shadow: "0 4px 12px rgba(30,58,138,0.25)" },
    pagePattern: "none",
    effect: "Filigranes de blasons — bleu roi, filigranes acier",
    icons: ["Shield", "Sword", "Crown", "Flag"],
  }),

  // 10 — ROMAN (générique)
  t({
    id: "roman", label: "Roman", emoji: "📖", description: "Épuré & Sobre",
    layoutStyle: "grid",
    pageBg: "#F1F5F9", paperBg: "#F8FAFC",
    paperTexture: "radial-gradient(circle at 30% 20%, rgba(30,41,59,0.04), transparent 60%), radial-gradient(circle at 70% 80%, rgba(100,116,139,0.04), transparent 50%)",
    cardBg: "#FFFFFF", accent: "#1E293B", accent2: "#64748B",
    textColor: "#1E293B", titleColor: "#334155", borderColor: "#CBD5E1",
    headerBg: "linear-gradient(135deg, #1E293B, #64748B)",
    font: "Merriweather", titleFont: "Merriweather", sticker: "📖",
    blockStyle: { borderRadius: 4, borderWidth: 1, shadow: "0 2px 8px rgba(30,41,59,0.08)" },
    pagePattern: "none",
    effect: "Design épuré — bleuté sombre, beige, minimaliste",
    icons: ["BookOpen", "Bookmark", "PenLine", "BookMarked"],
  }),

  // 11 — TRAGI-COMÉDIE
  t({
    id: "tragi-comédie", label: "Tragi-Comédie", emoji: "🎭", description: "Crimson & Or, fort contraste",
    layoutStyle: "masonry",
    pageBg: "#1F0A14", paperBg: "#2A0F1C",
    paperTexture: "radial-gradient(circle at 25% 25%, rgba(180,83,9,0.08), transparent 55%), radial-gradient(circle at 75% 75%, rgba(136,19,55,0.06), transparent 50%)",
    cardBg: "#2A0F1C", accent: "#B45309", accent2: "#881337",
    textColor: "#FDE68A", titleColor: "#FBBF24", borderColor: "#B45309",
    headerBg: "linear-gradient(135deg, #881337, #B45309)",
    font: "Playfair Display", titleFont: "Playfair Display", sticker: "🎭",
    blockStyle: { borderRadius: 0, borderWidth: 2, shadow: "0 4px 14px rgba(136,19,55,0.25)" },
    pagePattern: "none",
    effect: "Fort contraste — crimson et or, tension dramatique",
    icons: ["Drama", "Heart", "Skull", "Crown"],
  }),

  // 12 — ROMAN SOCIAL
  t({
    id: "roman social", label: "Roman Social", emoji: "📰", description: "Gazette & Révolution",
    layoutStyle: "grid",
    pageBg: "#F5F0EB", paperBg: "#FFFDF8",
    paperTexture: "radial-gradient(circle at 25% 25%, rgba(71,85,105,0.05), transparent 60%), radial-gradient(circle at 75% 75%, rgba(185,28,28,0.04), transparent 50%)",
    cardBg: "#FAF6F0", accent: "#B91C1C", accent2: "#475569",
    textColor: "#1A1A1A", titleColor: "#B91C1C", borderColor: "#475569",
    headerBg: "linear-gradient(135deg, #475569, #B91C1C)",
    font: "Oswald", titleFont: "Oswald", sticker: "📰",
    blockStyle: { borderRadius: 0, borderWidth: 1, shadow: "0 2px 6px rgba(71,85,105,0.12)" },
    pagePattern: "grid",
    effect: "Style gazette — colonnes, en-têtes condensés, rouge révolution",
    icons: ["Newspaper", "Megaphone", "Users", "Scale"],
  }),

  // 13 — NOUVELLES
  t({
    id: "nouvelles", label: "Nouvelles", emoji: "🕯️", description: "Vignette mystérieuse",
    layoutStyle: "scatter",
    pageBg: "#022C22", paperBg: "#064E3B",
    paperTexture: "radial-gradient(ellipse at center, transparent 30%, rgba(2,44,34,0.5) 100%), radial-gradient(circle at 30% 20%, rgba(6,78,59,0.3), transparent 55%)",
    cardBg: "#065F46", accent: "#10B981", accent2: "#34D399",
    textColor: "#D1FAE5", titleColor: "#6EE7B7", borderColor: "#10B981",
    headerBg: "linear-gradient(135deg, #022C22, #064E3B)",
    font: "Crimson Pro", titleFont: "Crimson Pro", sticker: "🕯️",
    blockStyle: { borderRadius: 2, borderWidth: 1, shadow: "0 4px 16px rgba(2,44,34,0.4), inset 0 0 20px rgba(0,0,0,0.1)" },
    pagePattern: "none",
    effect: "Vignette mystérieuse — bords assombris, vert émeraude profond",
    icons: ["Flame", "Eye", "Moon", "BookOpen"],
  }),

  // 14 — ROMAN RÉALISTE
  t({
    id: "roman réaliste", label: "Roman Réaliste", emoji: "🏭", description: "Cuivre & Vert-de-Gris",
    layoutStyle: "grid",
    pageBg: "#FAF7F2", paperBg: "#FFFEFA",
    paperTexture: "radial-gradient(circle at 30% 20%, rgba(180,83,9,0.04), transparent 60%), radial-gradient(circle at 70% 80%, rgba(4,120,87,0.04), transparent 50%)",
    cardBg: "#FFFEFA", accent: "#B45309", accent2: "#047857",
    textColor: "#292524", titleColor: "#B45309", borderColor: "#A8A29E",
    headerBg: "linear-gradient(135deg, #B45309, #047857)",
    font: "Bodoni Moda", titleFont: "Bodoni Moda", sticker: "🏭",
    blockStyle: { borderRadius: 2, borderWidth: 1, shadow: "0 2px 8px rgba(180,83,9,0.08)" },
    pagePattern: "none",
    effect: "Cadres fins élégants — cuivre et vert-de-gris, précision réaliste",
    icons: ["Building2", "Factory", "Coins", "Users"],
  }),

  // 15 — TRAGÉDIE
  t({
    id: "tragédie", label: "Tragédie", emoji: "🖤", description: "Solennel & Minimaliste",
    layoutStyle: "grid",
    pageBg: "#000000", paperBg: "#0A0A0A",
    paperTexture: "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.03), transparent 70%)",
    cardBg: "#111111", accent: "#FFFFFF", accent2: "#6B7280",
    textColor: "#E5E5E5", titleColor: "#FFFFFF", borderColor: "#FFFFFF",
    headerBg: "linear-gradient(135deg, #000000, #1A1A1A)",
    font: "Cinzel", titleFont: "Cinzel", sticker: "🖤",
    blockStyle: { borderRadius: 0, borderWidth: 1, shadow: "0 4px 16px rgba(0,0,0,0.5)" },
    pagePattern: "none",
    effect: "Solennel minimaliste — noir absolu, blanc pur, lignes nettes",
    icons: ["Skull", "Crown", "Cross", "Drama"],
  }),

  // 16 — ROMAN CONTEMPORAIN
  t({
    id: "roman contemporain", label: "Roman Contemporain", emoji: "💻", description: "Glassmorphism & Néon",
    layoutStyle: "masonry",
    pageBg: "#18181B", paperBg: "#1F1F23",
    paperTexture: "radial-gradient(circle at 20% 30%, rgba(6,182,212,0.08), transparent 55%), radial-gradient(circle at 80% 70%, rgba(6,182,212,0.04), transparent 50%)",
    cardBg: "rgba(39,39,42,0.6)", accent: "#06B6D4", accent2: "#22D3EE",
    textColor: "#E0F2FE", titleColor: "#67E8F9", borderColor: "rgba(6,182,212,0.3)",
    headerBg: "linear-gradient(135deg, #18181B, #06B6D4)",
    font: "Inter", titleFont: "Inter", sticker: "💻",
    blockStyle: { borderRadius: 16, borderWidth: 1, shadow: "0 8px 32px rgba(6,182,212,0.12), 0 0 0 1px rgba(6,182,212,0.08)" },
    pagePattern: "none",
    effect: "Glassmorphism — surfaces translucides, néon cyan, flou moderne",
    icons: ["Monitor", "Smartphone", "Wifi", "Zap"],
  }),

  // 17 — ROMAN AUTOBIOGRAPHIQUE
  t({
    id: "roman autobiographique", label: "Roman Autobiographique", emoji: "📸", description: "Sépia & Polaroid",
    layoutStyle: "scatter",
    pageBg: "#FEF3C7", paperBg: "#FFFBEB",
    paperTexture: "radial-gradient(circle at 30% 20%, rgba(120,53,15,0.06), transparent 55%), radial-gradient(circle at 70% 80%, rgba(180,120,60,0.05), transparent 50%)",
    cardBg: "#FFFFFF", accent: "#78350F", accent2: "#B45309",
    textColor: "#451A03", titleColor: "#78350F", borderColor: "#D4A56A",
    headerBg: "linear-gradient(135deg, #78350F, #FEF3C7)",
    font: "Caveat", titleFont: "Caveat", sticker: "📸",
    blockStyle: { borderRadius: 2, borderWidth: 0, shadow: "0 4px 12px rgba(120,53,15,0.15), 0 0 0 8px #FFFFFF, 0 0 0 9px rgba(120,53,15,0.1)" },
    pagePattern: "none",
    effect: "Polaroid sépia — bord blanc, ombre portée, écriture manuscrite",
    icons: ["Camera", "Image", "Heart", "Clock"],
  }),

  // 18 — TEXTE ENGAGÉ
  t({
    id: "texte engagé", label: "Texte Engagé", emoji: "✊", description: "Gazette & Rouge Alerte",
    layoutStyle: "grid",
    pageBg: "#F5F0EB", paperBg: "#FAF7F2",
    paperTexture: "radial-gradient(circle at 25% 25%, rgba(17,24,39,0.04), transparent 60%), radial-gradient(circle at 75% 75%, rgba(220,38,38,0.04), transparent 50%)",
    cardBg: "#FAF7F2", accent: "#DC2626", accent2: "#111827",
    textColor: "#111827", titleColor: "#DC2626", borderColor: "#374151",
    headerBg: "linear-gradient(135deg, #111827, #DC2626)",
    font: "Playfair Display", titleFont: "Playfair Display", sticker: "✊",
    blockStyle: { borderRadius: 0, borderWidth: 1, shadow: "0 2px 8px rgba(17,24,39,0.1)" },
    pagePattern: "grid",
    effect: "Mise en page sur colonnes — noir gazette, rouge d'alerte",
    icons: ["Megaphone", "FistRaised", "Scale", "Newspaper"],
  }),

  // 19 — ROMAN NATURALISTE
  t({
    id: "roman naturaliste", label: "Roman Naturaliste", emoji: "🌿", description: "Brun Sombre & Vert Mousse",
    layoutStyle: "grid",
    pageBg: "#292524", paperBg: "#34302C",
    paperTexture: "radial-gradient(circle at 30% 20%, rgba(20,83,45,0.06), transparent 55%), radial-gradient(circle at 70% 80%, rgba(41,37,36,0.3), transparent 50%)",
    cardBg: "#3D3835", accent: "#14532D", accent2: "#166534",
    textColor: "#D6D3D1", titleColor: "#86EFAC", borderColor: "#57534E",
    headerBg: "linear-gradient(135deg, #292524, #14532D)",
    font: "PT Serif", titleFont: "PT Serif", sticker: "🌿",
    blockStyle: { borderRadius: 2, borderWidth: 1, shadow: "0 4px 14px rgba(41,37,36,0.3)" },
    pagePattern: "none",
    effect: "Texture lourde — brun sombre, vert mousse, matière organique",
    icons: ["Leaf", "Dna", "Microscope", "FlaskConical"],
  }),

  // 20 — POÉSIE
  t({
    id: "poésie", label: "Poésie", emoji: "🌸", description: "Rose Buvard & Lavande",
    layoutStyle: "scatter",
    pageBg: "#FDF2F8", paperBg: "#FFF1F5",
    paperTexture: "radial-gradient(circle at 20% 30%, rgba(244,63,94,0.06), transparent 55%), radial-gradient(circle at 80% 70%, rgba(192,132,252,0.06), transparent 50%)",
    cardBg: "#FFFBFD", accent: "#F43F5E", accent2: "#C084FC",
    textColor: "#831843", titleColor: "#E11D48", borderColor: "#F9A8D4",
    headerBg: "linear-gradient(135deg, #F43F5E, #C084FC)",
    font: "Cormorant", titleFont: "Cormorant", sticker: "🌸",
    blockStyle: { borderRadius: 8, borderWidth: 1, shadow: "0 2px 10px rgba(244,63,94,0.1)" },
    pagePattern: "none",
    effect: "Alignement centré, séparateurs floraux — rose buvard, lavande",
    icons: ["Flower", "Heart", "Sparkles", "Feather"],
  }),

  // 21 — TEXTE ARGUMENTATIF
  t({
    id: "texte argumentatif", label: "Texte Argumentatif", emoji: "🏛️", description: "République & Sceau Officiel",
    layoutStyle: "grid",
    pageBg: "#F1F5F9", paperBg: "#F8FAFC",
    paperTexture: "radial-gradient(circle at 30% 20%, rgba(29,78,216,0.04), transparent 60%), radial-gradient(circle at 70% 80%, rgba(217,119,6,0.04), transparent 50%)",
    cardBg: "#FFFFFF", accent: "#1D4ED8", accent2: "#D97706",
    textColor: "#1E293B", titleColor: "#1D4ED8", borderColor: "#CBD5E1",
    headerBg: "linear-gradient(135deg, #1D4ED8, #D97706)",
    font: "Libre Baskerville", titleFont: "Libre Baskerville", sticker: "🏛️",
    blockStyle: { borderRadius: 0, borderWidth: 2, shadow: "0 3px 10px rgba(29,78,216,0.1)" },
    pagePattern: "none",
    effect: "En-tête style sceau officiel — bleu République, or solennel",
    icons: ["Scale", "Gavel", "Landmark", "Stamp"],
  }),

  // 22 — ROMAN ÉPISTOLAIRE
  t({
    id: "roman épistolaire", label: "Roman Épistolaire", emoji: "✉️", description: "Sépia & Cire Rouge",
    layoutStyle: "scatter",
    pageBg: "#451A03", paperBg: "#5C2106",
    paperTexture: "radial-gradient(circle at 25% 25%, rgba(153,27,27,0.06), transparent 55%), radial-gradient(circle at 75% 75%, rgba(69,26,3,0.3), transparent 50%)",
    cardBg: "#F5EBE0", accent: "#991B1B", accent2: "#B45309",
    textColor: "#451A03", titleColor: "#991B1B", borderColor: "#D4A56A",
    headerBg: "linear-gradient(135deg, #451A03, #991B1B)",
    font: "Great Vibes", titleFont: "Great Vibes", sticker: "✉️",
    blockStyle: { borderRadius: 2, borderWidth: 1, shadow: "0 4px 12px rgba(69,26,3,0.2)" },
    pagePattern: "lined",
    effect: "Papier à lettres ligné — sépia, cire rouge, calligraphie",
    icons: ["Mail", "Stamp", "PenLine", "Scroll"],
  }),

  // 23 — DRAME ROMANTIQUE
  t({
    id: "drame romantique", label: "Drame Romantique", emoji: "💔", description: "Bordeaux & Rose Fané",
    layoutStyle: "scatter",
    pageBg: "#1A0B2E", paperBg: "#2D1250",
    paperTexture: "radial-gradient(circle at 20% 30%, rgba(253,164,175,0.08), transparent 55%), radial-gradient(circle at 80% 70%, rgba(76,29,149,0.06), transparent 50%)",
    cardBg: "#2D1250", accent: "#FDA4AF", accent2: "#4C1D95",
    textColor: "#FCE7F3", titleColor: "#FDA4AF", borderColor: "#7C3AED",
    headerBg: "linear-gradient(135deg, #4C1D95, #FDA4AF)",
    font: "Playfair Display", titleFont: "Playfair Display", sticker: "💔",
    blockStyle: { borderRadius: 8, borderWidth: 1, shadow: "0 4px 16px rgba(76,29,149,0.2), 0 0 12px rgba(253,164,175,0.06)" },
    pagePattern: "none",
    effect: "Dégradés doux — bordeaux, rose fané, italique romantique",
    icons: ["Heart", "Flame", "Moon", "Sparkles"],
  }),
];

// ── Lookup : genre littéraire → thème ──
export function getThemeForGenre(genre) {
  if (!genre) return null;
  return GENRE_THEMES.find((th) => th.id === genre) || null;
}

// ── Lookup : genre → icônes Lucide recommandées ──
export function getIconsForGenre(genre) {
  const theme = getThemeForGenre(genre);
  return theme?.icons || [];
}