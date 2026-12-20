// Textures & ombres partagées du classeur (papier pastel, grain, toile de couverture)

export const NOISE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.07 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

export const LINEN = "repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,0.025) 0 1px, transparent 1px 3px)";

export const PAPER = "#fffaf3";

export const RULED = "repeating-linear-gradient(to bottom, transparent 0 31px, rgba(147,197,253,0.35) 31px 32px)";

// Ombre du classeur posé sur le bureau + épaisseur des feuilles
export const DESK_SHADOW = [
  "0 1px 1px rgba(80,50,60,0.04)",
  "0 3px 6px rgba(80,50,60,0.05)",
  "0 10px 20px rgba(80,50,60,0.07)",
  "0 24px 48px rgba(80,50,60,0.09)",
].join(", ");

export const COVER_SHADOW = [
  "inset 0 2px 0 rgba(255,255,255,0.55)",
  "inset 0 -3px 6px rgba(120,60,80,0.10)",
  "inset 6px 0 10px rgba(120,60,80,0.06)",
  "3px 3px 0 #f3e8dc",
  "5px 5px 0 #e9dccd",
  DESK_SHADOW,
].join(", ");