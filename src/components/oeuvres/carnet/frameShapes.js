// frameShapes.js — Définit les formes de cadre/masque disponibles pour les images.
// Utilisé par MediaDrawer (sélection) et DraggableSticker (rendu).

export const FRAME_SHAPES = [
  { id: "none", label: "Aucun", emoji: "⬜" },
  { id: "circle", label: "Cercle", emoji: "⭕" },
  { id: "star", label: "Étoile", emoji: "⭐" },
  { id: "hexagon", label: "Hexagone", emoji: "⬡" },
  { id: "polaroid", label: "Polaroid", emoji: "📸" },
  { id: "blob", label: "Bulle", emoji: "🫧" },
  { id: "triangle", label: "Triangle", emoji: "🔺" },
];

export const CLIP_PATHS = {
  none: "none",
  circle: "circle(50%)",
  star: "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
  hexagon: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
  polaroid: "none",
  blob: "polygon(40% 0%, 60% 5%, 80% 15%, 95% 35%, 100% 55%, 90% 75%, 70% 90%, 50% 100%, 30% 95%, 10% 80%, 0% 60%, 5% 35%, 20% 15%)",
  triangle: "polygon(50% 0%, 100% 100%, 0% 100%)",
};