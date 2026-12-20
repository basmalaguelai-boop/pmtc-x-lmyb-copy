// Palettes de thèmes littéraires pour le Carnet de Lecture
// Chaque thème a un layoutStyle: "grid" | "masonry" | "scatter"
// qui détermine la structure et disposition des blocs sur la page.

export const CANVAS_W = 600;

export const CARNET_THEMES = [
  {
    id: "amour",
    label: "Amour / Passion",
    emoji: "💖",
    description: "Romantique, dispersé",
    layoutStyle: "scatter",
    pageBg: "#FFF5F7",
    paperBg: "#FFFFFF",
    paperTexture: "radial-gradient(circle at 20% 30%, rgba(244,168,187,0.08), transparent 60%), radial-gradient(circle at 80% 70%, rgba(230,62,109,0.05), transparent 50%)",
    cardBg: "#FFFBFC",
    accent: "#E63E6D",
    accent2: "#F4A8BB",
    textColor: "#5C0020",
    titleColor: "#C2185B",
    borderColor: "#F4A8BB",
    headerBg: "linear-gradient(135deg, #E63E6D, #F4A8BB)",
    font: "Dancing Script",
    titleFont: "Playfair Display",
    sticker: "🌹",
    blockStyle: { borderRadius: 16, borderWidth: 1, shadow: "0 2px 8px rgba(230,62,109,0.12)" },
    pagePattern: "none",
  },
  {
    id: "tragedie",
    label: "Tragédie / Dramatique",
    emoji: "🎭",
    description: "Sombre, structuré",
    layoutStyle: "grid",
    pageBg: "#1A1F2E",
    paperBg: "#232938",
    paperTexture: "radial-gradient(circle at 30% 20%, rgba(212,175,55,0.06), transparent 60%), radial-gradient(circle at 70% 80%, rgba(123,150,196,0.05), transparent 50%)",
    cardBg: "#2A3142",
    accent: "#D4AF37",
    accent2: "#7B96C4",
    textColor: "#E8D5A3",
    titleColor: "#F5D77A",
    borderColor: "#D4AF37",
    headerBg: "linear-gradient(135deg, #232938, #D4AF37)",
    font: "Caveat",
    titleFont: "Playfair Display",
    sticker: "🕯️",
    blockStyle: { borderRadius: 0, borderWidth: 2, shadow: "0 4px 12px rgba(0,0,0,0.3)" },
    pagePattern: "none",
  },
  {
    id: "satire",
    label: "Satire / Comédie",
    emoji: "⚡",
    description: "Dynamique, asymétrique",
    layoutStyle: "masonry",
    pageBg: "#FFFDE7",
    paperBg: "#FFFFFF",
    paperTexture: "radial-gradient(circle at 25% 25%, rgba(245,158,11,0.06), transparent 60%), radial-gradient(circle at 75% 75%, rgba(74,222,128,0.05), transparent 50%)",
    cardBg: "#FEFCE8",
    accent: "#F59E0B",
    accent2: "#4ADE80",
    textColor: "#1A2E0F",
    titleColor: "#B45309",
    borderColor: "#F59E0B",
    headerBg: "linear-gradient(135deg, #F59E0B, #4ADE80)",
    font: "Fredoka",
    titleFont: "Fredoka",
    sticker: "😂",
    blockStyle: { borderRadius: 12, borderWidth: 2, shadow: "0 3px 10px rgba(245,158,11,0.15)" },
    pagePattern: "dots",
  },
  {
    id: "poetique",
    label: "Modernité Poétique",
    emoji: "🌙",
    description: "Mélancolique, magazine",
    layoutStyle: "scatter",
    pageBg: "#F3EFF9",
    paperBg: "#FFFFFF",
    paperTexture: "radial-gradient(circle at 20% 30%, rgba(124,58,237,0.06), transparent 60%), radial-gradient(circle at 80% 70%, rgba(196,181,253,0.08), transparent 50%)",
    cardBg: "#FAF8FE",
    accent: "#7C3AED",
    accent2: "#C4B5FD",
    textColor: "#2E1065",
    titleColor: "#5B21B6",
    borderColor: "#C4B5FD",
    headerBg: "linear-gradient(135deg, #7C3AED, #C4B5FD)",
    font: "Dancing Script",
    titleFont: "Playfair Display",
    sticker: "✨",
    blockStyle: { borderRadius: 4, borderWidth: 1, shadow: "0 1px 4px rgba(124,58,237,0.08)" },
    pagePattern: "none",
  },
  {
    id: "humaine",
    label: "Condition Humaine",
    emoji: "☀️",
    description: "Lumineux, épuré",
    layoutStyle: "masonry",
    pageBg: "#FAF7F2",
    paperBg: "#FFFEFA",
    paperTexture: "radial-gradient(circle at 30% 20%, rgba(180,83,9,0.04), transparent 60%), radial-gradient(circle at 70% 80%, rgba(212,165,106,0.06), transparent 50%)",
    cardBg: "#FFFEFA",
    accent: "#B45309",
    accent2: "#D4A56A",
    textColor: "#2C1810",
    titleColor: "#78350F",
    borderColor: "#D4A56A",
    headerBg: "linear-gradient(135deg, #D4A56A, #F5DEB3)",
    font: "Patrick Hand",
    titleFont: "Playfair Display",
    sticker: "📜",
    blockStyle: { borderRadius: 2, borderWidth: 0, shadow: "0 2px 8px rgba(0,0,0,0.1)", padding: "4px" },
    pagePattern: "lined",
  },
  {
    id: "societe",
    label: "Individu & Société",
    emoji: "🏛️",
    description: "Réaliste, fiche bristol",
    layoutStyle: "grid",
    pageBg: "#F5F0EB",
    paperBg: "#FFFDF8",
    paperTexture: "radial-gradient(circle at 25% 25%, rgba(139,69,19,0.05), transparent 60%), radial-gradient(circle at 75% 75%, rgba(160,120,90,0.06), transparent 50%)",
    cardBg: "#FAF6F0",
    accent: "#8B4513",
    accent2: "#A0785A",
    textColor: "#1A0E05",
    titleColor: "#5C2E0E",
    borderColor: "#A0785A",
    headerBg: "linear-gradient(135deg, #8B4513, #CD853F)",
    font: "Poppins",
    titleFont: "Playfair Display",
    sticker: "🗞️",
    blockStyle: { borderRadius: 8, borderWidth: 1, shadow: "0 1px 4px rgba(0,0,0,0.06)" },
    pagePattern: "grid",
  },
];

export const STICKERS = [
  "📎", "🔖", "📌", "📍", "🩹", "🏷️", "🎀", "✂️", "📐", "✒️",
  "🖍️", "🖊️", "✏️", "📝", "📚", "📖", "🗒️", "🗓️", "⭐", "💡",
  "🌸", "🦋", "🍂", "🌿", "🍀", "🌹", "🌻", "🌺", "🕊️", "🪶",
  "❤️", "🔥", "⚡", "✨", "💫", "🌈", "☀️", "🌙", "⭐", "🌟",
  "🎭", "🏛️", "🏰", "⚔️", "🕯️", "📜", "🖋️", "💬", "🎯", "🏆",
  "🎨", "🎵", "💎", "🔮", "🌊", "🌳", "💭", "🤍",
];

export const WASHI_TAPES = [
  { id: "tape-pink", label: "Scotch Rose", color: "#F4A8BB", emoji: "🩹" },
  { id: "tape-gold", label: "Scotch Or", color: "#D4AF37", emoji: "🩹" },
  { id: "tape-green", label: "Scotch Vert", color: "#4ADE80", emoji: "🩹" },
  { id: "tape-purple", label: "Scotch Violet", color: "#C4B5FD", emoji: "🩹" },
  { id: "tape-kraft", label: "Scotch Kraft", color: "#D4A56A", emoji: "🩹" },
];

export const FONTS = [
  { id: "Dancing Script", label: "Dancing Script (Manuscrite)", className: "font-dancing" },
  { id: "Caveat", label: "Caveat (Crayonnée)", className: "font-chalk" },
  { id: "Patrick Hand", label: "Patrick Hand (Naturelle)", className: "font-patrick" },
  { id: "Playfair Display", label: "Playfair Display (Élégante)", className: "font-playfair" },
  { id: "Poppins", label: "Poppins (Moderne)", className: "font-poppins" },
  { id: "Fredoka", label: "Fredoka (Ronde)", className: "font-fredoka" },
  { id: "Chelsea Market", label: "Chelsea Market (Vintage)", className: "font-chelsea" },
];

export const PAGE_LABELS = [
  "Couverture & Fiche d'Identité",
  "Résumé & Chronologie",
  "Personnages Principaux",
  "Thèmes & Axes de Lecture",
  "Citations & Passages Marquants",
  "Moments Appréciés & Bilan",
];

// ── LAYOUTS — positions de blocs par style de disposition ──
// Chaque bloc: { id, type, x, y, w, h, key?, label?, idx?, rotation? }
// Canvas: 600px de large (CANVAS_W)

export const LAYOUTS = {
  // GRID — structuré, aligné, fiche bristol
  grid: {
    0: [
      { id: "title", type: "title", x: 0, y: 0, w: 600, h: 70 },
      { id: "author", type: "author", x: 0, y: 78, w: 600, h: 30 },
      { id: "meta-annee", type: "meta", x: 0, y: 125, w: 290, h: 55, key: "annee", label: "📅 Date de parution" },
      { id: "meta-siecle", type: "meta", x: 310, y: 125, w: 290, h: 55, key: "siecle", label: "🏛️ Siècle / Mouvement" },
      { id: "meta-edition", type: "meta", x: 0, y: 190, w: 290, h: 55, key: "edition", label: "📚 Édition / Prix" },
      { id: "meta-eleve", type: "meta", x: 310, y: 190, w: 290, h: 55, key: "eleve", label: "✍️ Élève" },
      { id: "stars", type: "stars", x: 200, y: 265, w: 200, h: 40, key: "note" },
    ],
    1: [
      { id: "resume", type: "resume", x: 0, y: 0, w: 600, h: 130 },
      { id: "events", type: "events", x: 0, y: 145, w: 600, h: 350 },
    ],
    2: [
      { id: "char-0", type: "character", x: 0, y: 0, w: 290, h: 190, idx: 0 },
      { id: "char-1", type: "character", x: 310, y: 0, w: 290, h: 190, idx: 1 },
      { id: "char-2", type: "character", x: 0, y: 205, w: 290, h: 190, idx: 2 },
      { id: "char-3", type: "character", x: 310, y: 205, w: 290, h: 190, idx: 3 },
    ],
    3: [
      { id: "axis-0", type: "axis", x: 0, y: 0, w: 600, h: 120, idx: 0 },
      { id: "axis-1", type: "axis", x: 0, y: 135, w: 600, h: 120, idx: 1 },
      { id: "axis-2", type: "axis", x: 0, y: 270, w: 600, h: 120, idx: 2 },
    ],
    4: [
      { id: "cit-0", type: "citation", x: 0, y: 0, w: 600, h: 130, idx: 0 },
      { id: "cit-1", type: "citation", x: 0, y: 145, w: 600, h: 130, idx: 1 },
      { id: "cit-2", type: "citation", x: 0, y: 290, w: 600, h: 130, idx: 2 },
    ],
    5: [
      { id: "b-moment", type: "bilan", x: 0, y: 0, w: 600, h: 100, key: "moment", label: "🎬 Moment ou scène préféré(e)" },
      { id: "b-emotions", type: "bilan", x: 0, y: 115, w: 600, h: 100, key: "emotions", label: "💗 Émotions ressenties" },
      { id: "b-critique", type: "bilan", x: 0, y: 230, w: 600, h: 100, key: "critique", label: "✍️ Critique & Avis personnel" },
      { id: "stars", type: "stars", x: 200, y: 345, w: 200, h: 40, key: "noteFinale" },
    ],
  },

  // MASONRY — asymétrique, moderne, grille épurée
  masonry: {
    0: [
      { id: "title", type: "title", x: 0, y: 0, w: 380, h: 70 },
      { id: "author", type: "author", x: 0, y: 78, w: 380, h: 30 },
      { id: "stars", type: "stars", x: 0, y: 120, w: 200, h: 40, key: "note" },
      { id: "meta-annee", type: "meta", x: 400, y: 0, w: 200, h: 55, key: "annee", label: "📅 Date" },
      { id: "meta-siecle", type: "meta", x: 400, y: 65, w: 200, h: 55, key: "siecle", label: "🏛️ Siècle" },
      { id: "meta-edition", type: "meta", x: 400, y: 130, w: 200, h: 55, key: "edition", label: "📚 Édition" },
      { id: "meta-eleve", type: "meta", x: 400, y: 195, w: 200, h: 55, key: "eleve", label: "✍️ Élève" },
    ],
    1: [
      { id: "resume", type: "resume", x: 0, y: 0, w: 340, h: 200 },
      { id: "events", type: "events", x: 360, y: 0, w: 240, h: 400 },
    ],
    2: [
      { id: "char-0", type: "character", x: 0, y: 0, w: 290, h: 200, idx: 0 },
      { id: "char-1", type: "character", x: 310, y: 0, w: 290, h: 170, idx: 1 },
      { id: "char-2", type: "character", x: 0, y: 215, w: 290, h: 170, idx: 2 },
      { id: "char-3", type: "character", x: 310, y: 185, w: 290, h: 200, idx: 3 },
    ],
    3: [
      { id: "axis-0", type: "axis", x: 0, y: 0, w: 290, h: 180, idx: 0 },
      { id: "axis-1", type: "axis", x: 310, y: 0, w: 290, h: 150, idx: 1 },
      { id: "axis-2", type: "axis", x: 0, y: 195, w: 600, h: 120, idx: 2 },
    ],
    4: [
      { id: "cit-0", type: "citation", x: 0, y: 0, w: 290, h: 150, idx: 0 },
      { id: "cit-1", type: "citation", x: 310, y: 0, w: 290, h: 130, idx: 1 },
      { id: "cit-2", type: "citation", x: 0, y: 165, w: 600, h: 120, idx: 2 },
    ],
    5: [
      { id: "b-moment", type: "bilan", x: 0, y: 0, w: 290, h: 130, key: "moment", label: "🎬 Moment préféré" },
      { id: "b-emotions", type: "bilan", x: 310, y: 0, w: 290, h: 110, key: "emotions", label: "💗 Émotions" },
      { id: "b-critique", type: "bilan", x: 0, y: 145, w: 600, h: 120, key: "critique", label: "✍️ Critique" },
      { id: "stars", type: "stars", x: 200, y: 280, w: 200, h: 40, key: "noteFinale" },
    ],
  },

  // SCATTER — déstructuré, magazine, rotation libre
  scatter: {
    0: [
      { id: "title", type: "title", x: 30, y: 5, w: 520, h: 70, rotation: -2 },
      { id: "author", type: "author", x: 80, y: 82, w: 400, h: 30, rotation: 1 },
      { id: "meta-annee", type: "meta", x: 10, y: 130, w: 260, h: 55, key: "annee", label: "📅 Date", rotation: -3 },
      { id: "meta-siecle", type: "meta", x: 300, y: 120, w: 260, h: 55, key: "siecle", label: "🏛️ Siècle", rotation: 2 },
      { id: "meta-edition", type: "meta", x: 40, y: 200, w: 260, h: 55, key: "edition", label: "📚 Édition", rotation: 3 },
      { id: "meta-eleve", type: "meta", x: 310, y: 195, w: 260, h: 55, key: "eleve", label: "✍️ Élève", rotation: -1 },
      { id: "stars", type: "stars", x: 170, y: 275, w: 220, h: 40, key: "note", rotation: -2 },
    ],
    1: [
      { id: "resume", type: "resume", x: 20, y: 0, w: 560, h: 140, rotation: -1 },
      { id: "events", type: "events", x: 10, y: 155, w: 580, h: 340, rotation: 1 },
    ],
    2: [
      { id: "char-0", type: "character", x: 10, y: 0, w: 270, h: 190, idx: 0, rotation: -3 },
      { id: "char-1", type: "character", x: 300, y: 15, w: 280, h: 180, idx: 1, rotation: 2 },
      { id: "char-2", type: "character", x: 30, y: 200, w: 270, h: 180, idx: 2, rotation: 4 },
      { id: "char-3", type: "character", x: 310, y: 210, w: 270, h: 190, idx: 3, rotation: -2 },
    ],
    3: [
      { id: "axis-0", type: "axis", x: 20, y: 0, w: 560, h: 110, idx: 0, rotation: -1 },
      { id: "axis-1", type: "axis", x: 40, y: 125, w: 540, h: 110, idx: 1, rotation: 2 },
      { id: "axis-2", type: "axis", x: 10, y: 255, w: 570, h: 110, idx: 2, rotation: -2 },
    ],
    4: [
      { id: "cit-0", type: "citation", x: 20, y: 0, w: 560, h: 120, idx: 0, rotation: -2 },
      { id: "cit-1", type: "citation", x: 30, y: 135, w: 550, h: 120, idx: 1, rotation: 1 },
      { id: "cit-2", type: "citation", x: 10, y: 275, w: 570, h: 120, idx: 2, rotation: -1 },
    ],
    5: [
      { id: "b-moment", type: "bilan", x: 20, y: 0, w: 550, h: 100, key: "moment", label: "🎬 Moment préféré", rotation: -1 },
      { id: "b-emotions", type: "bilan", x: 40, y: 115, w: 530, h: 100, key: "emotions", label: "💗 Émotions", rotation: 2 },
      { id: "b-critique", type: "bilan", x: 10, y: 230, w: 570, h: 100, key: "critique", label: "✍️ Critique", rotation: -2 },
      { id: "stars", type: "stars", x: 180, y: 345, w: 200, h: 40, key: "noteFinale", rotation: 1 },
    ],
  },
};