// ── Continuité du Tableau entre les tours ────────────────────────────────────
// Quand le tuteur complète un tableau, un schéma ou un graphique déjà affiché,
// le Tableau met à jour CET élément au lieu d'en ajouter un presque identique.
// La position et l'identité de l'élément existant sont conservées.

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export function mergeBoardItem(prev = [], next, keyOf) {
  const key = keyOf(next);
  if (!key) return [...prev, next];
  const index = prev.findIndex((item) => keyOf(item) === key);
  if (index < 0) return [...prev, next];
  const merged = [...prev];
  merged[index] = { ...prev[index], ...next, id: prev[index].id, x: prev[index].x, y: prev[index].y };
  return merged;
}

export const tableKey = (table) => normalize(table?.title);

export const diagramKey = (diagram) =>
  normalize(diagram?.title) || (Array.isArray(diagram?.steps) ? diagram.steps.join("|") : "");

export const visualizationKey = (viz) => (viz?.type ? `${viz.type}:${normalize(viz.title)}` : "");