// Structures de la carte mentale, propres à chaque matière.
//
// Une même disposition ne peut pas servir à tout : une démonstration
// mathématique se lit de haut en bas (chaque étape découle de la précédente),
// une chronologie de gauche à droite (le temps avance), une analyse littéraire
// se déploie en plan (sujet en haut, axes puis arguments), et une carte
// conceptuelle fait graviter les idées autour du sujet.
//
// Ce module ne change jamais le CONTENU de la carte : il ne fait que choisir
// et calculer une disposition adaptée, sans aucun recouvrement.

import {
  PAD,
  buildTree,
  computeTidyLayout,
  estimateNodeHeight,
  nodeWidthFor,
} from "@/lib/mindmapLayout";

const norm = (v) =>
  String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const V_GAP = 44; // entre deux étapes d'une démonstration
const ROW_GAP = 88; // entre deux niveaux d'un plan
const COL_GAP_X = 132; // entre deux colonnes d'une chronologie
const SIB_GAP = 38; // entre deux idées voisines

// L'ordre compte : « Histoire-Géographie » doit rester une chronologie.
const FAMILIES = [
  {
    key: "timeline",
    label: "Chronologie",
    hint: "Les repères se lisent de gauche à droite, dans l'ordre du temps.",
    keys: ["histoire", "geographie", "emc", "education civique"],
  },
  {
    key: "outline",
    label: "Plan d'analyse",
    hint: "Le sujet en haut, puis les axes et leurs arguments.",
    keys: ["francais", "litterature", "lettres", "philo", "latin", "theatre"],
  },
  {
    key: "chain",
    label: "Démonstration",
    hint: "Chaque étape découle de la précédente, de haut en bas.",
    keys: ["math", "physique", "nsi", "informatique", "technologie"],
  },
];

const CONCEPT = {
  key: "tree",
  label: "Carte conceptuelle",
  hint: "Les idées gravitent autour du sujet, par familles.",
};

/**
 * structureFor — la structure de carte qui convient à la matière.
 * La matière décide ; le chapitre ne sert que si la matière est inconnue.
 */
export function structureFor({ subject = "", chapter = "" } = {}) {
  const pick = (text) => FAMILIES.find((f) => f.keys.some((k) => text.includes(k))) || null;
  return pick(norm(subject)) || pick(norm(chapter)) || CONCEPT;
}

// ── Dimensions : les mêmes règles que le canevas (largeur de référence) ──
function sizeReader(tree, rects, expanded, widthFromRects) {
  return (id) => {
    const node = tree.byId.get(id);
    const depth = tree.depthOf.get(id) ?? 1;
    const isExpanded = expanded.has(id);
    const reference = nodeWidthFor(node, depth, { visualExpanded: isExpanded });
    const measured = rects?.[id];
    // Jamais moins que la largeur réellement rendue (schéma déplié plus large).
    const w = widthFromRects && measured && measured.w > 1
      ? measured.w
      : Math.max(reference, measured?.w || 0);
    return {
      w,
      h:
        measured && measured.h > 1
          ? measured.h
          : estimateNodeHeight(node, reference, { visualExpanded: isExpanded }),
    };
  };
}

const kidsOfFactory = (tree) => (id) =>
  (tree.childrenOf.get(id) || []).filter((k) => tree.byId.has(k));

function maxDepthOf(tree) {
  return Math.max(0, ...Array.from(tree.depthOf.values()));
}

// Ramène la disposition dans une surface positive et calcule les bornes.
function finalize(positions, sizes) {
  let minX = Infinity;
  let minY = Infinity;
  positions.forEach((p) => {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
  });
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
  }
  let maxX = 0;
  let maxY = 0;
  positions.forEach((p, id) => {
    p.x += PAD - minX;
    p.y += PAD - minY;
    const s = sizes.get(id) || { w: 300, h: 120 };
    maxX = Math.max(maxX, p.x + s.w);
    maxY = Math.max(maxY, p.y + s.h);
  });
  return { width: maxX + PAD, height: maxY + PAD };
}

/**
 * Chaîne de démonstration : une seule colonne, centrée. Chaque étape se pose
 * sous la précédente et les liens sont donc strictement verticaux.
 */
function layoutChain(tree, sizeOf) {
  const positions = new Map();
  const sizes = new Map();
  const kidsOf = kidsOfFactory(tree);
  const order = [];
  const walk = (id, depth) => {
    order.push([id, depth]);
    kidsOf(id).forEach((k) => walk(k, depth + 1));
  };
  walk(tree.rootId, 0);

  const column = order.reduce((w, [id]) => Math.max(w, sizeOf(id).w), 0);
  let y = 0;
  order.forEach(([id]) => {
    const s = sizeOf(id);
    positions.set(id, { x: (column - s.w) / 2, y });
    sizes.set(id, s);
    y += s.h + V_GAP;
  });

  return { positions, sizes, bounds: finalize(positions, sizes), maxDepth: maxDepthOf(tree) };
}

/**
 * Chronologie : le sujet à gauche, puis une colonne par niveau vers la droite.
 * Chaque période garde ses repères à sa droite, dans l'ordre.
 */
function layoutTimeline(tree, sizeOf) {
  const positions = new Map();
  const sizes = new Map();
  const kidsOf = kidsOfFactory(tree);
  const depthMax = maxDepthOf(tree);

  const colW = [];
  tree.list.forEach((n) => {
    const d = tree.depthOf.get(n.id);
    if (d == null) return;
    colW[d] = Math.max(colW[d] || 0, sizeOf(n.id).w);
  });
  const colX = [0];
  for (let d = 1; d <= depthMax; d += 1) {
    colX[d] = colX[d - 1] + (colW[d - 1] || 320) + COL_GAP_X;
  }

  const bandMemo = new Map();
  const band = (id) => {
    if (bandMemo.has(id)) return bandMemo.get(id);
    const own = sizeOf(id).h;
    const kids = kidsOf(id);
    let value = own;
    if (kids.length) {
      let total = 0;
      kids.forEach((k, i) => {
        total += band(k) + (i ? SIB_GAP : 0);
      });
      value = Math.max(own, total);
    }
    bandMemo.set(id, value);
    return value;
  };

  const place = (id, depth, top, bandHeight) => {
    const s = sizeOf(id);
    positions.set(id, {
      x: colX[depth] + ((colW[depth] || s.w) - s.w) / 2,
      y: top + (bandHeight - s.h) / 2,
    });
    sizes.set(id, s);
    const kids = kidsOf(id);
    if (!kids.length) return;
    const bands = kids.map(band);
    const total = bands.reduce((sum, b, i) => sum + b + (i ? SIB_GAP : 0), 0);
    let cursor = top + (bandHeight - total) / 2;
    kids.forEach((k, i) => {
      place(k, depth + 1, cursor, bands[i]);
      cursor += bands[i] + SIB_GAP;
    });
  };

  place(tree.rootId, 0, 0, band(tree.rootId));
  return { positions, sizes, bounds: finalize(positions, sizes), maxDepth: depthMax };
}

/**
 * Plan d'analyse : le sujet en haut, puis chaque niveau sur sa propre ligne.
 * Les axes s'étalent horizontalement sous le sujet, leurs arguments dessous.
 */
function layoutOutline(tree, sizeOf) {
  const positions = new Map();
  const sizes = new Map();
  const kidsOf = kidsOfFactory(tree);
  const depthMax = maxDepthOf(tree);

  const rowH = [];
  tree.list.forEach((n) => {
    const d = tree.depthOf.get(n.id);
    if (d == null) return;
    rowH[d] = Math.max(rowH[d] || 0, sizeOf(n.id).h);
  });
  const rowY = [0];
  for (let d = 1; d <= depthMax; d += 1) {
    rowY[d] = rowY[d - 1] + (rowH[d - 1] || 120) + ROW_GAP;
  }

  const spanMemo = new Map();
  const span = (id) => {
    if (spanMemo.has(id)) return spanMemo.get(id);
    const own = sizeOf(id).w;
    const kids = kidsOf(id);
    let value = own;
    if (kids.length) {
      let total = 0;
      kids.forEach((k, i) => {
        total += span(k) + (i ? SIB_GAP : 0);
      });
      value = Math.max(own, total);
    }
    spanMemo.set(id, value);
    return value;
  };

  const place = (id, depth, left, spanWidth) => {
    const s = sizeOf(id);
    positions.set(id, {
      x: left + (spanWidth - s.w) / 2,
      y: rowY[depth] + ((rowH[depth] || s.h) - s.h) / 2,
    });
    sizes.set(id, s);
    const kids = kidsOf(id);
    if (!kids.length) return;
    const spans = kids.map(span);
    const total = spans.reduce((sum, v, i) => sum + v + (i ? SIB_GAP : 0), 0);
    let cursor = left + (spanWidth - total) / 2;
    kids.forEach((k, i) => {
      place(k, depth + 1, cursor, spans[i]);
      cursor += spans[i] + SIB_GAP;
    });
  };

  place(tree.rootId, 0, 0, span(tree.rootId));
  return { positions, sizes, bounds: finalize(positions, sizes), maxDepth: depthMax };
}

/**
 * computeMindMapLayout — choisit la disposition selon la structure demandée.
 * Renvoie toujours { positions, sizes, bounds, maxDepth }.
 */
export function computeMindMapLayout({
  structure = "tree",
  nodes = [],
  edges = [],
  rects = {},
  expandedVisuals = null,
  widthFromRects = true,
} = {}) {
  if (structure === "tree") {
    return computeTidyLayout({ nodes, edges, rects, expandedVisuals, widthFromRects });
  }

  const tree = buildTree(nodes, edges);
  if (!tree.rootId) {
    return { positions: new Map(), sizes: new Map(), bounds: { width: 0, height: 0 }, maxDepth: 0 };
  }
  const expanded = expandedVisuals instanceof Set ? expandedVisuals : new Set(expandedVisuals || []);
  const sizeOf = sizeReader(tree, rects, expanded, widthFromRects);

  if (structure === "chain") return layoutChain(tree, sizeOf);
  if (structure === "timeline") return layoutTimeline(tree, sizeOf);
  return layoutOutline(tree, sizeOf);
}