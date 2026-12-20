// Moteur de disposition de la carte mentale — carte à deux côtés.
//
// Principe : un arbre (un seul parent par nœud) dont chaque sous-arbre réserve
// une BANDE VERTICALE calculée sur la hauteur RÉELLE mesurée des nœuds (texte,
// formule, tableau, schéma). Les branches principales alternent à droite et à
// gauche du sujet central : l'espace horizontal et vertical est utilisé en
// grand, jamais comprimé.
//
// Garanties :
//   • même côté + profondeurs différentes → colonnes séparées par COL_GAP, et la
//     largeur d'une colonne est la largeur mesurée maximale qu'elle contient ;
//   • même colonne → bandes verticales disjointes ;
//   • deux sous-arbres voisins ne peuvent donc jamais se recouvrir ;
//   • les liens partent du bord du parent et arrivent au bord de l'enfant, dans
//     le couloir vide : jamais à travers un bloc.

export const PAD = 140;
export const COL_GAP = 150; // couloir horizontal entre deux colonnes de la même famille
export const SIBLING_GAP = 38; // entre deux sous-branches d'un même parent
export const BRANCH_GAP = 92; // entre deux branches principales (sous-arbres distincts)

const DEFAULT_W = 300;
const DEFAULT_H = 120;
const MAX_DEPTH = 80;

// ── Largeur de référence d'un nœud (le composant applique EXACTEMENT cette valeur) ──
export function nodeWidthFor(node, depth, { visualExpanded = false } = {}) {
  if (node?.data?.block) return visualExpanded ? 640 : 392;
  if (depth === 0) return 328;
  if (depth === 1) return 366;
  if (depth === 2) return 324;
  return 302;
}

const formulaOf = (node) => {
  const f = node?.data?.formula;
  if (typeof f === "string") return f.trim();
  return typeof f?.expression === "string" ? f.expression.trim() : "";
};

// Hauteur estimée avant la première mesure : sert uniquement à poser la carte
// avant que les dimensions réelles n'arrivent (elles prennent toujours le pas).
export function estimateNodeHeight(node, width, { visualExpanded = false } = {}) {
  const data = node?.data || {};
  const charsPerLine = Math.max(16, Math.round(width / 8.6));
  const linesOf = (text) => Math.max(1, Math.ceil(String(text || "").length / charsPerLine));
  let h = depth0Padding(node) + 34;
  h += linesOf(data.label) * 26;
  if (data.description) h += linesOf(data.description) * 21 + 10;
  if (formulaOf(node)) h += 50;
  if (data.block) h += visualExpanded ? 330 : 176;
  return Math.max(96, Math.round(h));
}

const depth0Padding = (node) => (node?.data?.type === "topic" ? 30 : 8);

/**
 * buildTree — index fiable de l'arbre : un seul parent par nœud, cycles cassés,
 * nœuds orphelins rattachés à la racine (aucun nœud ne disparaît).
 */
export function buildTree(nodes = [], edges = []) {
  const list = (Array.isArray(nodes) ? nodes : []).filter((n) => n && n.id);
  const byId = new Map(list.map((n) => [n.id, n]));
  const order = new Map(list.map((n, i) => [n.id, i]));
  const parentOf = new Map();
  const rawChildren = new Map();

  for (const e of edges || []) {
    if (!e || !byId.has(e.source) || !byId.has(e.target) || e.source === e.target) continue;
    if (parentOf.has(e.target)) continue; // un seul parent
    parentOf.set(e.target, e.source);
    if (!rawChildren.has(e.source)) rawChildren.set(e.source, []);
    rawChildren.get(e.source).push(e.target);
  }
  rawChildren.forEach((kids) => kids.sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0)));

  const root =
    list.find((n) => (n.data?.type || "concept") === "topic") ||
    list.find((n) => !parentOf.has(n.id)) ||
    list[0] ||
    null;

  const childrenOf = new Map();
  const depthOf = new Map();
  if (!root) return { rootId: null, parentOf, childrenOf, depthOf, order, byId, list };

  const visited = new Set([root.id]);
  depthOf.set(root.id, 0);
  const queue = [root.id];
  while (queue.length) {
    const cur = queue.shift();
    const depth = depthOf.get(cur) ?? 0;
    if (depth > MAX_DEPTH) continue;
    for (const k of rawChildren.get(cur) || []) {
      if (visited.has(k) || !byId.has(k)) continue; // cycle ou donnée invalide → ignoré
      visited.add(k);
      depthOf.set(k, depth + 1);
      parentOf.set(k, cur);
      if (!childrenOf.has(cur)) childrenOf.set(cur, []);
      childrenOf.get(cur).push(k);
      queue.push(k);
    }
  }

  // Nœuds hors de l'arbre : rattachés au centre (jamais perdus, jamais dupliqués).
  const extras = list.filter((n) => !visited.has(n.id) && n.id !== root.id);
  if (extras.length) {
    const kids = childrenOf.get(root.id) || [];
    extras.forEach((n) => {
      if (kids.includes(n.id)) return;
      kids.push(n.id);
      depthOf.set(n.id, 1);
      parentOf.set(n.id, root.id);
    });
    childrenOf.set(root.id, kids);
  }

  return { rootId: root.id, parentOf, childrenOf, depthOf, order, byId, list };
}

/**
 * computeTidyLayout — positions (coin haut-gauche) sans aucun recouvrement.
 * @param {object} p
 * @param {Array} p.nodes   nœuds { id, data }
 * @param {Array} p.edges   arêtes { source, target } (un seul parent par nœud)
 * @param {object} p.rects  { [id]: { w, h } } dimensions réelles mesurées
 * @param {Set|Array} p.expandedVisuals nœuds dont le schéma est déplié
 * @param {object} p.gaps   surcharge des écarts { col, sibling, branch }
 */
export function computeTidyLayout({
  nodes = [],
  edges = [],
  rects = {},
  expandedVisuals = null,
  gaps = null,
  widthFromRects = true,
} = {}) {
  const g = { col: COL_GAP, sibling: SIBLING_GAP, branch: BRANCH_GAP, ...(gaps || {}) };
  const positions = new Map();
  const sizes = new Map();
  const sides = new Map();
  const tree = buildTree(nodes, edges);
  if (!tree.rootId) return { positions, sizes, sides, bounds: { width: 0, height: 0 }, maxDepth: 0 };

  const { rootId, childrenOf, depthOf, byId, list } = tree;
  const expanded = expandedVisuals instanceof Set ? expandedVisuals : new Set(expandedVisuals || []);
  const kidsOf = (id) => (childrenOf.get(id) || []).filter((k) => byId.has(k));

  const sizeOf = (id) => {
    const node = byId.get(id);
    const depth = depthOf.get(id) ?? 1;
    const isExpanded = expanded.has(id);
    const measured = rects?.[id];
    const reference = nodeWidthFor(node, depth, { visualExpanded: isExpanded });
    // Sur le canevas, la largeur réservée ne peut jamais être INFÉRIEURE à la
    // largeur réellement rendue (un schéma déplié est plus large que la
    // référence) : sinon le bloc débordait sur les nœuds voisins.
    const w = widthFromRects && measured && measured.w > 1
      ? measured.w
      : Math.max(reference, measured?.w || 0);
    return {
      w,
      h: measured && measured.h > 1 ? measured.h : estimateNodeHeight(node, reference, { visualExpanded: isExpanded }),
    };
  };

  // ── Côtés : les branches principales alternent droite / gauche ──
  const sideOf = new Map([[rootId, "C"]]);
  const rootKids = kidsOf(rootId);
  rootKids.forEach((kid, i) => {
    const side = i % 2 === 0 ? "R" : "L";
    const stack = [kid];
    const guard = new Set();
    while (stack.length) {
      const cur = stack.pop();
      if (guard.has(cur)) continue;
      guard.add(cur);
      sideOf.set(cur, side);
      kidsOf(cur).forEach((k) => stack.push(k));
    }
  });

  const maxDepth = Math.max(0, ...Array.from(depthOf.values()));

  // ── Largeur maximale par profondeur et par côté ──
  const maxW = { R: [], L: [] };
  list.forEach((n) => {
    const side = sideOf.get(n.id);
    if (side !== "R" && side !== "L") return;
    const d = depthOf.get(n.id) ?? 0;
    maxW[side][d] = Math.max(maxW[side][d] || 0, sizeOf(n.id).w);
  });

  // ── Colonnes : à droite on aligne les bords gauches, à gauche les bords droits ──
  const rootW = sizeOf(rootId).w;
  const xRight = [0];
  for (let d = 1; d <= maxDepth; d += 1) {
    const prevW = d === 1 ? rootW : maxW.R[d - 1] || DEFAULT_W;
    xRight[d] = (xRight[d - 1] ?? 0) + prevW + g.col;
  }
  const rightEdgeLeft = [];
  if (maxDepth >= 1) rightEdgeLeft[1] = -g.col;
  for (let d = 2; d <= maxDepth; d += 1) {
    rightEdgeLeft[d] = rightEdgeLeft[d - 1] - (maxW.L[d - 1] || DEFAULT_W) - g.col;
  }

  // ── Bandes verticales (mémoïsées) ──
  const bandMemo = new Map();
  function band(id) {
    if (bandMemo.has(id)) return bandMemo.get(id);
    const own = sizeOf(id).h;
    const kids = kidsOf(id);
    let value = own;
    if (kids.length) {
      let total = 0;
      kids.forEach((k, i) => { total += band(k) + (i ? g.sibling : 0); });
      value = Math.max(own, total);
    }
    bandMemo.set(id, value);
    return value;
  }

  function place(id, depth, top, bandHeight, gapWithNext) {
    const s = sizeOf(id);
    const side = sideOf.get(id) || "R";
    let x = xRight[depth] ?? 0;
    if (side === "L") x = (rightEdgeLeft[depth] ?? -g.col) - s.w;
    if (side === "C") x = 0;
    positions.set(id, { x, y: top + (bandHeight - s.h) / 2 });
    sizes.set(id, s);
    sides.set(id, side);

    const kids = kidsOf(id);
    if (!kids.length) return;
    const bands = kids.map(band);
    const total = bands.reduce((sum, b, i) => sum + b + (i ? gapWithNext : 0), 0);
    let cursor = top + (bandHeight - total) / 2;
    kids.forEach((k, i) => {
      place(k, depth + 1, cursor, bands[i], g.sibling);
      cursor += bands[i] + gapWithNext;
    });
  }

  // ── Le sujet central est centré verticalement ; chaque côté s'empile de son côté ──
  const rightKids = rootKids.filter((k) => sideOf.get(k) === "R");
  const leftKids = rootKids.filter((k) => sideOf.get(k) === "L");
  const stackHeight = (kids) => kids.reduce((sum, k, i) => sum + band(k) + (i ? g.branch : 0), 0);
  const hRight = stackHeight(rightKids);
  const hLeft = stackHeight(leftKids);
  const rootSize = sizeOf(rootId);

  positions.set(rootId, { x: 0, y: -rootSize.h / 2 });
  sizes.set(rootId, rootSize);
  sides.set(rootId, "C");

  const placeSide = (kids, totalHeight) => {
    let cursor = -totalHeight / 2;
    kids.forEach((k) => {
      const b = band(k);
      place(k, 1, cursor, b, g.sibling);
      cursor += b + g.branch;
    });
  };
  placeSide(rightKids, hRight);
  placeSide(leftKids, hLeft);

  // ── Garde-fou final : deux cartes ne se superposent JAMAIS ──
  // Une hauteur mesurée peut arriver après coup (un schéma qui se déplie, une
  // police qui se charge). On sépare alors les colonnes verticalement, en
  // décalant le sous-arbre entier pour que les liens restent cohérents.
  const shiftSubtree = (id, dy) => {
    const stack = [id];
    const seen = new Set();
    while (stack.length) {
      const cur = stack.pop();
      if (seen.has(cur)) continue;
      seen.add(cur);
      const p = positions.get(cur);
      if (p) p.y += dy;
      kidsOf(cur).forEach((k) => stack.push(k));
    }
  };
  for (let pass = 0; pass < 3; pass += 1) {
    const groups = new Map();
    positions.forEach((_p, id) => {
      const key = `${sideOf.get(id) || "R"}|${depthOf.get(id) ?? 1}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(id);
    });
    const ordered = Array.from(groups.entries()).sort(
      (a, b) => Number(a[0].split("|")[1]) - Number(b[0].split("|")[1])
    );
    let moved = false;
    for (const [, ids] of ordered) {
      ids.sort((a, b) => positions.get(a).y - positions.get(b).y);
      for (let i = 1; i < ids.length; i += 1) {
        const prev = ids[i - 1];
        const cur = ids[i];
        const pp = positions.get(prev);
        const ps = sizes.get(prev) || { h: DEFAULT_H };
        const cp = positions.get(cur);
        const need = pp.y + ps.h + g.sibling - cp.y;
        if (need > 0.5) {
          shiftSubtree(cur, need);
          moved = true;
        }
      }
    }
    if (!moved) break;
  }

  // ── Normalisation : tout est ramené dans une surface positive ──
  let minX = Infinity;
  let minY = Infinity;
  positions.forEach((p) => { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); });
  if (!Number.isFinite(minX)) { minX = 0; minY = 0; }
  const dx = PAD - minX;
  const dy = PAD - minY;

  let maxX = 0;
  let maxY = 0;
  positions.forEach((p, id) => {
    p.x += dx;
    p.y += dy;
    const s = sizes.get(id) || { w: DEFAULT_W, h: DEFAULT_H };
    maxX = Math.max(maxX, p.x + s.w);
    maxY = Math.max(maxY, p.y + s.h);
  });

  return {
    positions,
    sizes,
    sides,
    bounds: { width: maxX + PAD, height: maxY + PAD },
    maxDepth,
  };
}

/**
 * edgeGeometry — tracé d'un lien parent → enfant entre les BORDS des rectangles.
 * Le sens est déduit des positions : sortie à droite, à gauche, ou verticale.
 */
export function edgeGeometry(parentPos, parentSize, childPos, childSize, style = "arc", flow = false) {
  const p = parentPos || { x: 0, y: 0 };
  const c = childPos || { x: 0, y: 0 };
  const ps = parentSize || { w: DEFAULT_W, h: DEFAULT_H };
  const cs = childSize || { w: DEFAULT_W, h: DEFAULT_H };

  const parentCX = p.x + ps.w / 2;
  const childCX = c.x + cs.w / 2;
  let dir;
  let ax;
  let ay;
  let bx;
  let by;

  if (flow) {
    // Dispositions en flux (démonstration, plan d'analyse) : le lien descend
    // toujours du bas du parent vers le haut de l'enfant, même décalé.
    const downward = c.y >= p.y;
    dir = "V";
    ax = p.x + ps.w / 2;
    ay = downward ? p.y + ps.h : p.y;
    bx = c.x + cs.w / 2;
    by = downward ? c.y : c.y + cs.h;
  } else if (Math.abs(childCX - parentCX) < Math.min(24, ps.w / 4)) {
    dir = c.y >= p.y ? "V" : "V";
    const downward = c.y >= p.y;
    ax = p.x + ps.w / 2;
    ay = downward ? p.y + ps.h : p.y;
    bx = c.x + cs.w / 2;
    by = downward ? c.y : c.y + cs.h;
  } else if (childCX > parentCX) {
    dir = "R";
    ax = p.x + ps.w;
    ay = p.y + ps.h / 2;
    bx = c.x;
    by = c.y + cs.h / 2;
  } else {
    dir = "L";
    ax = p.x;
    ay = p.y + ps.h / 2;
    bx = c.x + cs.w;
    by = c.y + cs.h / 2;
  }

  if (dir === "V") {
    const dy = Math.max(40, Math.abs(by - ay) * 0.45);
    const sign = by >= ay ? 1 : -1;
    const d = style === "orthogonal"
      ? `M ${ax} ${ay} L ${ax} ${(ay + by) / 2} L ${bx} ${(ay + by) / 2} L ${bx} ${by}`
      : `M ${ax} ${ay} C ${ax} ${ay + dy * sign}, ${bx} ${by - dy * sign}, ${bx} ${by}`;
    return { ax, ay, bx, by, dir, d, mx: (ax + bx) / 2, my: (ay + by) / 2 };
  }

  const spanX = Math.max(48, Math.abs(bx - ax) * 0.45);
  const signX = bx >= ax ? 1 : -1;
  const d = style === "orthogonal"
    ? `M ${ax} ${ay} L ${(ax + bx) / 2} ${ay} L ${(ax + bx) / 2} ${by} L ${bx} ${by}`
    : `M ${ax} ${ay} C ${ax + spanX * signX} ${ay}, ${bx - spanX * signX} ${by}, ${bx} ${by}`;

  return { ax, ay, bx, by, dir, d, mx: (ax + bx) / 2, my: (ay + by) / 2 };
}

/**
 * findOverlaps — contrôle d'intersection des zones occupées.
 * Retourne la liste des paires qui se chevauchent (vide = aucune collision).
 */
export function findOverlaps(positions, sizes, gap = 0) {
  const items = [];
  positions.forEach((p, id) => {
    const s = sizes?.get?.(id) || sizes?.[id] || { w: DEFAULT_W, h: DEFAULT_H };
    items.push({ id, x: p.x, y: p.y, w: s.w, h: s.h });
  });
  const out = [];
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i];
      const b = items[j];
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -gap && oy > -gap) out.push({ a: a.id, b: b.id, overlapX: Math.round(ox), overlapY: Math.round(oy) });
    }
  }
  return out;
}