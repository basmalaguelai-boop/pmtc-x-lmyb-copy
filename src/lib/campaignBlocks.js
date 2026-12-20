// Blocs visuels des cours de la campagne IA.
// La liste des types et leurs paramètres viennent du REGISTRE des blocs du
// Tableau : le prompt ne peut donc pas se désynchroniser du rendu, et les
// calculs (Δ, variations, tracés…) restent faits par le code, jamais par l'IA.

import { BLOCK_REGISTRY } from "@/components/tutor/blocks/registry";

// Documentation injectée telle quelle dans le prompt du cours.
export const VISUAL_BLOCKS_DOC = Object.values(BLOCK_REGISTRY)
  .map((entry) => `- ${entry.doc}`)
  .join("\n");

// L'IA renvoie le bloc sous forme de texte JSON. Trois écritures sont acceptées :
// { type, params } · { "<type>": { …params } } · { "<type>": { params: { … } } }.
function readBlockObject(raw) {
  if (raw && typeof raw === "object") return raw;
  if (typeof raw !== "string" || !raw.trim()) return null;
  const text = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

// Ne conserve qu'un bloc réellement affichable : type connu + paramètres valides.
export function pickVisualBlock(raw) {
  const obj = readBlockObject(raw);
  if (!obj) return null;

  let type = String(obj.type || "").trim();
  let params = obj.params;

  if (!type) {
    const known = Object.keys(obj).filter((k) => BLOCK_REGISTRY[k]);
    if (known.length !== 1) return null;
    type = known[0];
    params = obj[type];
  }
  if (params && typeof params === "object" && params.params && typeof params.params === "object") {
    params = params.params;
  }

  const entry = BLOCK_REGISTRY[type];
  if (!entry) return null;
  try {
    const normalized = entry.validate(params);
    return normalized ? { type, params: normalized } : null;
  } catch {
    return null;
  }
}