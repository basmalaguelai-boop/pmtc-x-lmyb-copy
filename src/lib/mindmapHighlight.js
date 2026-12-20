// src/lib/mindmapHighlight.js
// Couche de surlignage de la carte mentale — utilise les MÊMES positions que
// la révélation (computeRevealOrder) pour calculer des plages hiérarchiques
// par nœud, puis déterminer quel nœud est actif à une position donnée.
//
// La plage d'un parent englobe celles de ses enfants : entre deux enfants
// (ou après le dernier), le parent redevient actif. Quand le tuteur parle
// d'une sous-branche, c'est elle qui est surlignée ; quand il revient au
// niveau de la branche, c'est la branche parente.

import { getParentId, computeNodeLevels, MAX_TREE_DEPTH } from "./mindmapReveal";

/**
 * Calcule les plages hiérarchiques { start, end } pour chaque nœud à partir
 * des triggers de révélation.
 *
 * @param {Array} triggers — issu de computeRevealOrder
 * @param {Array} nodes
 * @param {Array} edges
 * @param {number} textLength — longueur du texte oral nettoyé
 * @returns {Map<string, {start: number, end: number}>}
 */
export function computeHighlightRanges(triggers, nodes, edges, textLength) {
  const ranges = new Map();
  if (!triggers || !triggers.length || !nodes || !nodes.length) return ranges;

  const triggerMap = new Map();
  for (const t of triggers) triggerMap.set(t.node_id, t);

  const childrenOf = new Map();
  for (const n of nodes) {
    const pid = getParentId(n, edges);
    if (pid && pid !== n.id) {
      if (!childrenOf.has(pid)) childrenOf.set(pid, []);
      childrenOf.get(pid).push(n);
    }
  }

  // Racines : nœuds dont le parent n'a pas de trigger (ou pas de parent)
  const roots = nodes.filter((n) => {
    if (!triggerMap.has(n.id)) return false;
    const pid = getParentId(n, edges);
    return !pid || !triggerMap.has(pid);
  });

  function assignRange(nodeId, start, end, depth = 0, visited = new Set()) {
    // Garde : visités + profondeur maximale (aucune boucle possible).
    if (depth > MAX_TREE_DEPTH || visited.has(nodeId)) return;
    visited.add(nodeId);
    ranges.set(nodeId, { start, end: Math.max(end, start + 1) });
    const kids = (childrenOf.get(nodeId) || [])
      .filter((k) => triggerMap.has(k.id))
      .sort((a, b) => triggerMap.get(a.id).charIndex - triggerMap.get(b.id).charIndex);

    for (let i = 0; i < kids.length; i++) {
      const kStart = triggerMap.get(kids[i].id).charIndex;
      const kEnd = i + 1 < kids.length
        ? triggerMap.get(kids[i + 1].id).charIndex
        : end;
      assignRange(kids[i].id, kStart, Math.max(kEnd, kStart + 1), depth + 1, visited);
    }
  }

  for (const r of roots) {
    const start = triggerMap.get(r.id).charIndex;
    assignRange(r.id, start, textLength);
  }

  return ranges;
}

/**
 * Retourne le nœud actif (le plus profond) dont la plage contient la position,
 * parmi les nœuds déjà révélés. Le parent du nœud actif est aussi retourné
 * pour le contour léger.
 *
 * @returns {{ activeId: string|null, parentId: string|null }}
 */
export function getActiveAtPosition(position, ranges, nodes, edges, revealedSet) {
  if (!ranges || ranges.size === 0) return { activeId: null, parentId: null };

  const levels = computeNodeLevels(nodes, edges);
  let best = null;
  let bestDepth = -1;

  for (const n of nodes) {
    const r = ranges.get(n.id);
    if (!r) continue;
    if (position < r.start || position >= r.end) continue;
    if (revealedSet && !revealedSet.has(n.id)) continue;
    const depth = levels.get(n.id) ?? 0;
    if (depth > bestDepth) {
      best = n;
      bestDepth = depth;
    }
  }

  if (!best) return { activeId: null, parentId: null };
  const pid = getParentId(best, edges);
  const parentId = pid && (!revealedSet || revealedSet.has(pid)) ? pid : null;
  return { activeId: best.id, parentId };
}

/**
 * Formate les plages pour la ligne de debug : "label: début-fin, …"
 */
export function formatRangesForDebug(ranges, nodes) {
  if (!ranges || ranges.size === 0) return null;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const sorted = [...ranges.entries()].sort((a, b) => a[1].start - b[1].start);
  const parts = sorted.map(([id, r]) => {
    const label = (nodeMap.get(id)?.data?.label || "?").slice(0, 18);
    return `${label}: ${r.start}-${r.end}`;
  });
  return parts.join(", ");
}