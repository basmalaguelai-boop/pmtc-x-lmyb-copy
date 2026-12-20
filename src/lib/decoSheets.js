// Deco sheets registry — data-driven furniture/background configs per room style.
// Each style maps to its asset sheet background (clean wall + composed furniture).
// Future styles (2, 3, 4) are added here; RoomScene dispatches by model id and each
// room component reads its sheet config. Swapping a style = swapping its bg asset.

import { SITTING_POSE } from "@/lib/brainShopData";

export const DECO_SHEETS = {
  style1: {
    id: "style1",
    label: "Cocon Pastel",
    // Clean composed background: Déco N°1 furniture (yellow armchair, pink table, retro
    // credenza, tall plant, globe, books, clock, bunting), blank blue-outlined wall frames,
    // blank blue pouf center. No baked text of any kind.
    bg: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/1f1795592_generated_image.png",
    // Brain sits ON the blue pouf (right of center, very low) — bottom near the ground.
    brain: { bottom: "4%", left: "53.5%", size: 180, pose: SITTING_POSE },
  },
  style2: {
    id: "style2",
    label: "Brise d'Été",
    // Composed beach/summer room (AI-generated, doodle pastel style) — teal wall + sandy
    // floor, laptop on the low table, surfboard + pineapple + palm for the Summer Vibe.
    bg: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/3c4e9b46d_generated_image.png",
    // Brain stands fully visible on the sandy floor (center-bottom), in its Summer
    // version: sunglasses overlay (holiday / beach vibe). No sitting pose override.
    brain: { bottom: "9%", left: "50%", size: 210, pose: null, glasses: null },
  },
  style3: {
    id: "style3",
    label: "Chambre Pop",
    // Composed flat-vector bedroom (AI-generated, épuré) in the asset-sheet palette
    // (red/yellow/blue/green, thick dark outlines). Upper wall kept blank/clean;
    // green desk + yellow chair pushed far-left, center floor left empty so the
    // brain stands freely with feet on the floor. No clock, no mirror.
    bg: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/4c28cb4be_generated_image.png",
    // Brain stands centered on the open floor — feet touch the ground (no sitting pose).
    brain: { bottom: "6%", left: "50%", size: 200, pose: null, glasses: null },
  },
  style4: {
    id: "style4",
    label: "Refuge Terre",
    // Composed cozy room (AI-generated, épuré) in the Déco N°4 asset-sheet palette
    // (terracotta/mustard/dusty-blue/sage, thick black outlines). Upper wall kept
    // blank; armchair + plant far-left, sideboard + plant far-right; center floor
    // left empty so the brain stands freely with feet on the floor.
    bg: "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/869690043_generated_image.png",
    // Brain stands centered on the open floor — feet touch the ground (no sitting pose).
    brain: { bottom: "6%", left: "50%", size: 200, pose: null, glasses: null },
  },
};

export function getSheet(styleId) {
  return DECO_SHEETS[styleId] || DECO_SHEETS.style1;
}