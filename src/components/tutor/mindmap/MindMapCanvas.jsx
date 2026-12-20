import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronsDownUp, ChevronsUpDown, Crosshair, Home, Layers, Maximize, Minus, Plus, X, ZoomIn } from "lucide-react";
import { sanitizeMindmapGraph } from "@/lib/mindmapReveal";
import { buildTree, edgeGeometry, findOverlaps, nodeWidthFor } from "@/lib/mindmapLayout";
import { computeMindMapLayout, structureFor } from "@/lib/mindmapStructures";
import MindMapNodeCard from "./MindMapNodeCard";
import { TOPIC_THEME, branchTheme } from "./mindmapTheme";
import { NODE_STATES } from "./mindmapState";
import { relationOf } from "./mindmapRelation";

const ZOOM_MIN = 0.18;
const ZOOM_MAX = 1.9;
const READABLE_ZOOM = 0.92;

function readSet(key) {
  try {
    const raw = localStorage.getItem(key);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function writeSet(key, set) {
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(set)));
  } catch {
    /* stockage indisponible : l'état reste en mémoire */
  }
}

function readMap(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeMap(key, map) {
  try {
    localStorage.setItem(key, JSON.stringify(map));
  } catch {
    /* stockage indisponible : l'état reste en mémoire */
  }
}

// Cadre l'ensemble de la carte dans le cadre visible. Le zoom est borné : au
// premier regard la carte entière se lit, jamais réduite à des grains de texte.
function frameGeometry(el, positions, sizes, { minZoom = 0.18, maxZoom = 1.05 } = {}) {
  if (!el || !positions || !positions.size) return null;
  const cw = el.clientWidth;
  const ch = el.clientHeight;
  if (cw < 40 || ch < 40) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  positions.forEach((p, id) => {
    const s = sizes?.get?.(id) || { w: 300, h: 120 };
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x + s.w);
    maxY = Math.max(maxY, p.y + s.h);
  });
  const bw = Math.max(1, maxX - minX);
  const bh = Math.max(1, maxY - minY);
  const k = Math.max(minZoom, Math.min(maxZoom, Math.min((cw - 72) / bw, (ch - 96) / bh)));
  return { k, pan: { x: (cw - bw * k) / 2 - minX * k, y: (ch - bh * k) / 2 - minY * k } };
}

function NamedBtn({ label, onClick, icon: Icon, active = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className="h-8 px-2 rounded-xl flex items-center gap-1.5 text-[10.5px] font-body font-bold transition active:scale-95"
      style={{ background: active ? "#FBE6F1" : "#F8F4FB", color: active ? "#B14E7F" : "#4B4460" }}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}

function ToolBtn({ title, onClick, children, active = false }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className="h-8 min-w-8 px-1.5 rounded-xl flex items-center justify-center transition"
      style={{
        background: active ? "#FBE6F1" : "transparent",
        color: active ? "#B14E7F" : "#5F5872",
      }}
    >
      {children}
    </button>
  );
}

/**
 * MindMapCanvas — surface étendue, zoomable et déplaçable.
 *
 * • La disposition vient du moteur (dimensions réelles mesurées) : jamais de
 *   rétrécissement global de la carte, la surface s'agrandit.
 * • La vue suit doucement l'élément expliqué ; un déplacement manuel de l'élève
 *   n'est jamais interrompu (« Vue d'ensemble » réactive le suivi).
 * • TOUS les nœuds visibles sont rendus : le zoom ne change que la vue, jamais
 *   le contenu. (Un rendu partiel démonte des nœuds, ce qui fausse leurs
 *   dimensions mesurées et fait « disparaître » la carte au zoom.)
 */
export default function MindMapCanvas({
  nodes = [],
  edges = [],
  activeNodeIds = [],
  activeEdgeIds = [],
  revealedNodeIds = null,
  highlightedNodeId = null,
  deepenNodeId = null,
  speaking = false,
  subject = "",
  chapter = "",
  onNodeDeepen,
  onAddNode,
  onEditNode,
  onDeleteNode,
  onExplore,
  onRequestAdd,
  onBlockAnswer,
}) {
  const containerRef = useRef(null);
  const [zoom, setZoom] = useState(READABLE_ZOOM);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [smooth, setSmooth] = useState(false);
  const [rects, setRects] = useState({});
  const [focusRootId, setFocusRootId] = useState(null);

  const storageKey = useMemo(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      return `mm-state::${q.get("vkey") || q.get("session") || "draft"}`;
    } catch {
      return "mm-state::draft";
    }
  }, []);

  const [collapsed, setCollapsed] = useState(() => readSet(`${storageKey}-collapsed`));
  const [openVisuals, setOpenVisuals] = useState(() => readSet(`${storageKey}-visuals`));
  const [closedVisuals, setClosedVisuals] = useState(() => readSet(`${storageKey}-visuals-closed`));
  // États choisis par l'élève : « comprise » / « à retravailler ».
  const [marks, setMarks] = useState(() => readMap(`${storageKey}-marks`));

  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const panRef = useRef(pan);
  panRef.current = pan;
  const userMoved = useRef(false);
  const didInit = useRef(false);

  // ── Graphe fiable : un seul parent par nœud, aucun cycle ──
  const graph = useMemo(() => sanitizeMindmapGraph(nodes, edges), [nodes, edges]);
  const tree = useMemo(() => buildTree(graph.nodes, graph.edges), [graph]);

  const themes = useMemo(() => {
    const map = new Map();
    if (!tree.rootId) return map;
    map.set(tree.rootId, TOPIC_THEME);
    (tree.childrenOf.get(tree.rootId) || []).forEach((kid, i) => {
      const theme = branchTheme(i);
      const stack = [kid];
      const seen = new Set();
      while (stack.length) {
        const cur = stack.pop();
        if (seen.has(cur)) continue;
        seen.add(cur);
        map.set(cur, theme);
        (tree.childrenOf.get(cur) || []).forEach((k) => stack.push(k));
      }
    });
    return map;
  }, [tree]);

  // ── Un nœud n'apparaît que s'il est révélé, hors branche repliée, et dans la
  //    branche isolée le cas échéant. ──
  const hidden = useMemo(() => {
    const set = new Set();
    const revealed = Array.isArray(revealedNodeIds) ? new Set(revealedNodeIds) : null;
    const focusSet = new Set();
    if (focusRootId) {
      const stack = [focusRootId];
      const seen = new Set();
      while (stack.length) {
        const cur = stack.pop();
        if (seen.has(cur)) continue;
        seen.add(cur);
        focusSet.add(cur);
        (tree.childrenOf.get(cur) || []).forEach((k) => stack.push(k));
      }
      let p = tree.parentOf.get(focusRootId);
      let guard = 0;
      while (p && guard < 80) { focusSet.add(p); p = tree.parentOf.get(p); guard += 1; }
    }
    graph.nodes.forEach((n) => {
      if (revealed && !revealed.has(n.id)) { set.add(n.id); return; }
      if (focusRootId && !focusSet.has(n.id)) { set.add(n.id); return; }
      let p = tree.parentOf.get(n.id);
      let guard = 0;
      while (p && guard < 80) {
        if (collapsed.has(p)) { set.add(n.id); break; }
        if (revealed && !revealed.has(p)) { set.add(n.id); break; }
        p = tree.parentOf.get(p);
        guard += 1;
      }
    });
    return set;
  }, [graph.nodes, tree, collapsed, revealedNodeIds, focusRootId]);

  const visibleNodes = useMemo(() => graph.nodes.filter((n) => !hidden.has(n.id)), [graph.nodes, hidden]);
  const visibleEdges = useMemo(
    () => graph.edges.filter((e) => !hidden.has(e.source) && !hidden.has(e.target)),
    [graph.edges, hidden]
  );

  // ── Structure de la carte selon la matière : une démonstration descend,
  //    une chronologie avance vers la droite, un plan d'analyse se déploie,
  //    une carte conceptuelle gravite autour du sujet. ──
  const structure = useMemo(() => structureFor({ subject, chapter }), [subject, chapter]);

  // Un schéma est déplié par défaut : la disposition doit réserver SA largeur,
  // sinon le bloc rendu en grand se superpose aux nœuds voisins.
  const expandedVisuals = useMemo(() => {
    const set = new Set();
    visibleNodes.forEach((n) => {
      if (!n.data?.block) return;
      if (openVisuals.has(n.id) || !closedVisuals.has(n.id)) set.add(n.id);
    });
    return set;
  }, [visibleNodes, openVisuals, closedVisuals]);

  // ── Disposition calculée sur les dimensions RÉELLES ──
  const layout = useMemo(
    () => computeMindMapLayout({
      structure: structure.key,
      nodes: visibleNodes,
      edges: visibleEdges,
      rects,
      expandedVisuals,
      widthFromRects: false,
    }),
    [structure.key, visibleNodes, visibleEdges, rects, expandedVisuals]
  );
  const { positions, sizes, bounds } = layout;
  // Démonstration et plan d'analyse : les liens descendent du parent vers
  // l'enfant ; chronologie : ils avancent vers la droite.
  const flowEdges = structure.key === "chain" || structure.key === "outline";
  const positionsRef = useRef(positions);
  positionsRef.current = positions;
  const sizesRef = useRef(sizes);
  sizesRef.current = sizes;
  const treeRef = useRef(tree);
  treeRef.current = tree;
  const boundsRef = useRef(bounds);
  boundsRef.current = bounds;

  // Garde-fou de déplacement : un coin de la carte reste toujours dans le cadre,
  // il est donc impossible de « perdre » la carte en la faisant glisser.
  const clampPan = useCallback((p, k = zoomRef.current) => {
    const el = containerRef.current;
    if (!el) return p;
    const cw = el.clientWidth;
    const ch = el.clientHeight;
    const w = Math.max(1, boundsRef.current.width) * k;
    const h = Math.max(1, boundsRef.current.height) * k;
    const keepX = Math.min(200, cw * 0.45);
    const keepY = Math.min(200, ch * 0.45);
    return {
      x: Math.min(cw - keepX, Math.max(keepX - w, p.x)),
      y: Math.min(ch - keepY, Math.max(keepY - h, p.y)),
    };
  }, []);

  // Amène une zone de la carte (coordonnées carte) dans le cadre visible.
  // Principe : le zoom ne change JAMAIS pour suivre la voix — il ne se réduit
  // que si l'étape est plus grande que le cadre — et le déplacement est réduit
  // au strict nécessaire pour que l'étape entre dans le champ. La carte ne
  // saute donc plus d'un tour à l'autre : elle se décale à peine.
  const bringIntoView = useCallback((box) => {
    const el = containerRef.current;
    if (!el || !box) return false;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    if (vw < 60 || vh < 60) return false;
    const k = zoomRef.current;
    // Zone lisible : sous la barre d'outils, au-dessus des repères du bas.
    const safe = { left: 44, top: 78, right: vw - 44, bottom: vh - 44 };
    const screen = (zoom, pan) => ({
      left: box.minX * zoom + pan.x,
      top: box.minY * zoom + pan.y,
      right: box.maxX * zoom + pan.x,
      bottom: box.maxY * zoom + pan.y,
    });

    const now = screen(k, panRef.current);
    const inside =
      now.left >= safe.left && now.top >= safe.top && now.right <= safe.right && now.bottom <= safe.bottom;
    if (inside) return false;

    const w = Math.max(1, box.maxX - box.minX);
    const h = Math.max(1, box.maxY - box.minY);
    const fit = Math.min((safe.right - safe.left) / w, (safe.bottom - safe.top) / h);
    const zoom = fit < k ? Math.max(ZOOM_MIN, fit) : k;

    // Changement de zoom (cas rare) : le centre de l'étape reste où il est.
    let pan = panRef.current;
    if (zoom !== k) {
      const cx = (box.minX + box.maxX) / 2;
      const cy = (box.minY + box.maxY) / 2;
      pan = { x: cx * k + panRef.current.x - cx * zoom, y: cy * k + panRef.current.y - cy * zoom };
    }

    const boxed = screen(zoom, pan);
    let dx = 0;
    let dy = 0;
    if (boxed.left < safe.left) dx = safe.left - boxed.left;
    else if (boxed.right > safe.right) dx = safe.right - boxed.right;
    if (boxed.top < safe.top) dy = safe.top - boxed.top;
    else if (boxed.bottom > safe.bottom) dy = safe.bottom - boxed.bottom;

    const next = clampPan({ x: pan.x + dx, y: pan.y + dy }, zoom);
    setSmooth(true);
    if (zoom !== zoomRef.current) {
      setZoom(zoom);
      zoomRef.current = zoom;
    }
    setPan(next);
    panRef.current = next;
    return true;
  }, [clampPan]);

  useEffect(() => {
    if (!import.meta?.env?.DEV || visibleNodes.length < 2) return;
    const collisions = findOverlaps(positions, sizes, -2);
    if (collisions.length) console.warn("[Mindmap] chevauchements détectés", collisions);
  }, [positions, sizes, visibleNodes.length]);

  // ── Mesure réelle de chaque nœud rendu (texte, formule, schéma) ──
  const nodeEls = useRef(new Map());
  const refCallbacks = useRef(new Map());
  const roRef = useRef(null);
  const rectsRef = useRef({});
  const scheduled = useRef(false);

  const measure = useCallback(() => {
    let changed = false;
    const next = { ...rectsRef.current };
    nodeEls.current.forEach((el, id) => {
      if (!el || !el.isConnected) return;
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      const prev = next[id];
      if (!prev || Math.abs(prev.w - w) > 1 || Math.abs(prev.h - h) > 1) {
        next[id] = { w, h };
        changed = true;
      }
    });
    if (changed) {
      rectsRef.current = next;
      setRects(next);
    }
  }, []);

  const scheduleMeasure = useCallback(() => {
    if (scheduled.current) return;
    scheduled.current = true;
    requestAnimationFrame(() => {
      scheduled.current = false;
      measure();
    });
  }, [measure]);

  const getMeasureRef = useCallback((id) => {
    if (!refCallbacks.current.has(id)) {
      refCallbacks.current.set(id, (el) => {
        if (el) {
          nodeEls.current.set(id, el);
          roRef.current?.observe(el);
        } else {
          nodeEls.current.delete(id);
        }
      });
    }
    return refCallbacks.current.get(id);
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(() => scheduleMeasure());
    roRef.current = ro;
    return () => ro.disconnect();
  }, [scheduleMeasure]);

  useLayoutEffect(() => {
    nodeEls.current.forEach((el) => roRef.current?.observe(el));
    scheduleMeasure();
  });

  const centerOn = useCallback((id, targetZoom, animated = true) => {
    const el = containerRef.current;
    const p = positionsRef.current.get(id);
    if (!el || !p) return;
    const s = sizesRef.current.get(id) || { w: 300, h: 120 };
    // La carte visée doit tenir dans le cadre (utile sur mobile où un schéma
    // déplié est large) : on n'écrase jamais le texte, on ajuste la vue.
    const fitWidth = (el.clientWidth - 36) / Math.max(1, s.w);
    const requested = targetZoom ?? zoomRef.current;
    const k = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Math.min(requested, Math.max(0.42, fitWidth))));
    setSmooth(animated);
    setZoom(k);
    zoomRef.current = k;
    const next = {
      x: el.clientWidth / 2 - (p.x + s.w / 2) * k,
      y: el.clientHeight / 2 - (p.y + s.h / 2) * k,
    };
    setPan(next);
    panRef.current = next;
  }, []);

  // Première apparition : le sujet central ET ses branches sont cadrés ensemble,
  // avec un zoom plancher lisible. Rien à déplier, rien à chercher.
  useEffect(() => {
    if (didInit.current || !tree.rootId || !positions.has(tree.rootId)) return;
    // Cadrage d'ouverture : le sujet, ses branches et leurs sous-branches — la
    // hiérarchie se lit d'un coup d'œil, sans jamais réduire le texte à rien.
    const near = new Map();
    positionsRef.current.forEach((p, id) => {
      const d = treeRef.current?.depthOf?.get(id) ?? 0;
      if (d <= 2) near.set(id, p);
    });
    const framed = frameGeometry(
      containerRef.current,
      near.size ? near : positionsRef.current,
      sizesRef.current,
      { minZoom: 0.78, maxZoom: 1 }
    );
    if (!framed) return; // cadre pas encore mesuré : nouvel essai au rendu suivant
    didInit.current = true;
    setSmooth(false);
    setZoom(framed.k);
    zoomRef.current = framed.k;
    setPan(framed.pan);
    panRef.current = framed.pan;
  }, [positions, tree.rootId]);

  // Suivi de la voix : dès que le tuteur attaque une étape, elle est amenée
  // dans le champ UNIQUEMENT si elle en sort — même zoom, déplacement minimal.
  const focusDone = useRef({ target: null, ok: false });
  useEffect(() => {
    const target = deepenNodeId || highlightedNodeId;
    if (!target) {
      focusDone.current = { target: null, ok: false };
      return;
    }
    // Le tuteur passe à une autre branche : le suivi reprend la main. Un
    // déplacement manuel n'est respecté que le temps de l'étape en cours.
    if (focusDone.current.target !== target) {
      userMoved.current = false;
      focusDone.current = { target, ok: false };
    }
    if (userMoved.current) return;
    const el = containerRef.current;
    const p = positionsRef.current.get(target);
    // Cadre ou disposition pas encore mesurés : on retentera au rendu suivant.
    if (!el || !p || el.clientWidth < 40 || el.clientHeight < 40) {
      focusDone.current = { target, ok: false };
      return;
    }
    if (focusDone.current.target === target && focusDone.current.ok) return;
    focusDone.current = { target, ok: true };
    const s = sizesRef.current.get(target) || { w: 320, h: 130 };
    bringIntoView({ minX: p.x, minY: p.y, maxX: p.x + s.w, maxY: p.y + s.h });
  }, [highlightedNodeId, deepenNodeId, positions, bringIntoView]);

  // Une nouvelle branche arrive : la vue s'approche d'elle si l'élève n'a pas
  // lui-même déplacé la carte.
  const prevCount = useRef(0);
  useEffect(() => {
    const count = graph.nodes.length;
    if (count > prevCount.current && prevCount.current > 0 && !userMoved.current) {
      const newest = graph.nodes[count - 1];
      const p = newest ? positionsRef.current.get(newest.id) : null;
      if (newest && p) {
        const s = sizesRef.current.get(newest.id) || { w: 320, h: 130 };
        // Nouvelle idée déjà dans le champ : la vue ne bouge pas. Sinon elle
        // s'y décale sans changer le zoom (voir bringIntoView).
        bringIntoView({ minX: p.x, minY: p.y, maxX: p.x + s.w, maxY: p.y + s.h });
      }
    }
    prevCount.current = count;
  }, [graph.nodes, bringIntoView]);

  // ── Vue d'ensemble : la carte entière dans le cadre, en un geste ──
  const fitAll = useCallback(() => {
    const framed = frameGeometry(containerRef.current, positionsRef.current, sizesRef.current, {
      minZoom: ZOOM_MIN,
      maxZoom: 1.05,
    });
    if (!framed) return;
    userMoved.current = false;
    setSmooth(true);
    setZoom(framed.k);
    zoomRef.current = framed.k;
    const next = clampPan(framed.pan, framed.k);
    setPan(next);
    panRef.current = next;
  }, [clampPan]);

  // ── Recentrer : remet toute la carte au centre du cadre, au zoom actuel ──
  const recenter = useCallback(() => {
    const z = zoomRef.current;
    const framed = frameGeometry(containerRef.current, positionsRef.current, sizesRef.current, {
      minZoom: z,
      maxZoom: z,
    });
    if (!framed) return;
    userMoved.current = false;
    setSmooth(true);
    setZoom(framed.k);
    zoomRef.current = framed.k;
    const next = clampPan(framed.pan, framed.k);
    setPan(next);
    panRef.current = next;
  }, [clampPan]);

  // ── Revenir au sujet principal : quitte la branche isolée et recentre la
  //    carte sur le centre, en taille de lecture ──
  const goToTopic = useCallback(() => {
    setFocusRootId(null);
    userMoved.current = false;
    const root = treeRef.current?.rootId;
    if (!root || !positionsRef.current.has(root)) return;
    centerOn(root, Math.max(0.95, Math.min(1.15, zoomRef.current)), true);
  }, [centerOn]);

  // ── Agrandir : l'étape en cours (ou le centre) en grand ──
  const enlarge = useCallback(() => {
    const target = deepenNodeId || highlightedNodeId || tree.rootId;
    if (!target || !positionsRef.current.has(target)) return;
    userMoved.current = false;
    centerOn(target, Math.max(1.25, zoomRef.current * 1.25), true);
  }, [centerOn, deepenNodeId, highlightedNodeId, tree.rootId]);

  const zoomAt = useCallback((factor, cx, cy) => {
    const el = containerRef.current;
    if (!el) return;
    userMoved.current = true;
    setSmooth(false);
    const nx = cx ?? el.clientWidth / 2;
    const ny = cy ?? el.clientHeight / 2;
    const k = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoomRef.current * factor));
    const wx = (nx - panRef.current.x) / zoomRef.current;
    const wy = (ny - panRef.current.y) / zoomRef.current;
    const next = clampPan({ x: nx - wx * k, y: ny - wy * k }, k);
    setZoom(k);
    zoomRef.current = k;
    setPan(next);
    panRef.current = next;
  }, [clampPan]);

  // ── Déplacement de la vue au doigt / à la souris ──
  const panning = useRef(false);
  const panStart = useRef({ x: 0, y: 0, px: 0, py: 0 });

  function onBackgroundPointerDown(e) {
    if (e.target.closest("[data-node-id]") || e.target.closest("button") || e.target.closest("input")) return;
    if (e.pointerType === "touch" && !e.isPrimary) return;
    panning.current = true;
    setSmooth(false);
    panStart.current = { x: e.clientX, y: e.clientY, px: panRef.current.x, py: panRef.current.y };
  }

  useEffect(() => {
    function move(e) {
      if (!panning.current) return;
      const dx = e.clientX - panStart.current.x;
      const dy = e.clientY - panStart.current.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) userMoved.current = true;
      const next = clampPan({ x: panStart.current.px + dx, y: panStart.current.py + dy });
      setPan(next);
      panRef.current = next;
    }
    function up() { panning.current = false; }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  // ── Molette / pincement ──
  const pinchRef = useRef(null);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    function onWheel(e) {
      if (e.target?.closest?.("[data-mm-visual]")) return;
      e.preventDefault();
      // La molette zoome, centrée sur le pointeur (le glissement déplace la
      // surface). Avant, un simple coup de molette faisait glisser la carte
      // hors du cadre : d'où l'impression qu'elle « disparaissait » au zoom.
      const rect = el.getBoundingClientRect();
      zoomAt(e.deltaY < 0 ? 1.12 : 0.89, e.clientX - rect.left, e.clientY - rect.top);
    }
    function onTouchStart(e) {
      if (e.touches.length !== 2) return;
      const [a, b] = e.touches;
      pinchRef.current = {
        dist: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
        zoom: zoomRef.current,
        pan: { ...panRef.current },
        midX: (a.clientX + b.clientX) / 2,
        midY: (a.clientY + b.clientY) / 2,
      };
      panning.current = false;
    }
    function onTouchMove(e) {
      if (e.touches.length !== 2 || !pinchRef.current) return;
      e.preventDefault();
      const [a, b] = e.touches;
      const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      const k = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, pinchRef.current.zoom * (dist / pinchRef.current.dist)));
      const rect = el.getBoundingClientRect();
      const cx = pinchRef.current.midX - rect.left;
      const cy = pinchRef.current.midY - rect.top;
      const wx = (cx - pinchRef.current.pan.x) / pinchRef.current.zoom;
      const wy = (cy - pinchRef.current.pan.y) / pinchRef.current.zoom;
      userMoved.current = true;
      setSmooth(false);
      setZoom(k);
      zoomRef.current = k;
      const next = clampPan({ x: cx - wx * k, y: cy - wy * k }, k);
      setPan(next);
      panRef.current = next;
    }
    function onTouchEnd(e) { if (e.touches.length < 2) pinchRef.current = null; }
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: false });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [zoomAt]);

  // Échap quitte la vue branche.
  useEffect(() => {
    function onKey(e) { if (e.key === "Escape") setFocusRootId(null); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ── Persistance du repli / des schémas dépliés ──
  useEffect(() => writeSet(`${storageKey}-collapsed`, collapsed), [collapsed, storageKey]);
  useEffect(() => writeSet(`${storageKey}-visuals`, openVisuals), [openVisuals, storageKey]);
  useEffect(() => writeSet(`${storageKey}-visuals-closed`, closedVisuals), [closedVisuals, storageKey]);
  useEffect(() => writeMap(`${storageKey}-marks`, marks), [marks, storageKey]);

  // « Comprise » / « à retravailler » : un même bouton retire la marque.
  function toggleMark(id, state) {
    setMarks((prev) => {
      const next = { ...prev };
      if (!state || next[id] === state) delete next[id];
      else next[id] = state;
      return next;
    });
  }

  function toggleCollapse(id) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleVisual(id) {
    const isOpen = openVisuals.has(id) || !closedVisuals.has(id);
    setOpenVisuals((prev) => {
      const next = new Set(prev);
      if (isOpen) next.delete(id);
      else next.add(id);
      return next;
    });
    setClosedVisuals((prev) => {
      const next = new Set(prev);
      if (isOpen) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function collapseAll() {
    const ids = [];
    tree.childrenOf.forEach((kids, id) => { if (kids.length) ids.push(id); });
    setCollapsed((prev) => (prev.size ? new Set() : new Set(ids)));
  }

  const focusLabel = focusRootId
    ? (graph.nodes.find((n) => n.id === focusRootId)?.data?.label || "")
    : "";

  // Surface de dessin : elle ne dépend PAS du zoom (le zoom ne doit jamais
  // redimensionner l'espace de coordonnées de la carte).
  const canvasW = Math.round(bounds.width + 600);
  const canvasH = Math.round(bounds.height + 600);

  return (
    <div className="relative w-full h-full min-h-[520px]">
      {/* Barre d'outils — commandes nommées, lisibles sans survol */}
      <div className="absolute top-3 left-3 z-40 flex flex-wrap items-center gap-1.5 max-w-[calc(100%_-_24px)]">
        <div className="flex items-center gap-1 bg-white/95 backdrop-blur rounded-2xl border border-[#EDE4F3] shadow-sm px-2 py-1.5">
          <Layers className="w-3.5 h-3.5 text-[#B14E7F] mr-1" />
          <ToolBtn title="Dézoomer" onClick={() => zoomAt(0.88)}>
            <Minus className="w-3.5 h-3.5" />
          </ToolBtn>
          <span className="text-[10px] font-body font-semibold text-[#5F5872] w-9 text-center select-none">
            {Math.round(zoom * 100)}%
          </span>
          <ToolBtn title="Zoomer" onClick={() => zoomAt(1.14)}>
            <Plus className="w-3.5 h-3.5" />
          </ToolBtn>
        </div>

        <div className="flex items-center gap-1 bg-white/95 backdrop-blur rounded-2xl border border-[#EDE4F3] shadow-sm px-1.5 py-1.5">
          <NamedBtn label="Sujet" icon={Home} onClick={goToTopic} />
          <NamedBtn label="Recentrer" icon={Crosshair} onClick={recenter} />
          <NamedBtn label="Vue d'ensemble" icon={Maximize} onClick={fitAll} />
          <NamedBtn label="Agrandir" icon={ZoomIn} onClick={enlarge} active={zoom >= 1.2} />
          <div className="h-4 w-px bg-[#EDE6F4] mx-0.5" />
          <ToolBtn title={collapsed.size ? "Tout déplier" : "Tout replier"} onClick={collapseAll} active={collapsed.size > 0}>
            {collapsed.size ? <ChevronsUpDown className="w-3.5 h-3.5" /> : <ChevronsDownUp className="w-3.5 h-3.5" />}
          </ToolBtn>
        </div>
      </div>

      {/* Vue centrée sur une branche */}
      {focusRootId && (
        <div className="absolute top-[58px] sm:top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-white/95 backdrop-blur rounded-full border border-[#EDE4F3] shadow-sm pl-3 pr-1.5 py-1">
          <span className="text-[10.5px] font-body font-semibold text-[#5F5872] max-w-[220px] truncate">
            Branche : {focusLabel}
          </span>
          <button
            onClick={() => setFocusRootId(null)}
            className="h-6 px-2 rounded-full bg-[#FBE6F1] text-[#B14E7F] text-[10px] font-bold flex items-center gap-1"
          >
            <X className="w-3 h-3" /> Toute la carte
          </button>
        </div>
      )}

      <div
        ref={containerRef}
        className="w-full h-full overflow-hidden"
        onPointerDown={onBackgroundPointerDown}
        style={{
          background: "#FDF4F7",
          backgroundImage: "radial-gradient(#EBD9E3 1.2px, transparent 1.2px)",
          backgroundSize: `${26 * zoom}px ${26 * zoom}px`,
          backgroundPosition: `${pan.x}px ${pan.y}px`,
          touchAction: "none",
        }}
      >
        <div
          style={{
            position: "relative",
            width: canvasW,
            height: canvasH,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "0 0",
            willChange: "transform",
            transition: smooth ? "transform 0.55s cubic-bezier(0.22, 0.61, 0.36, 1)" : "none",
          }}
        >
          {/* Liens fins, tracés dans le couloir vide entre les blocs */}
          <svg
            className="absolute left-0 top-0 pointer-events-none"
            width={canvasW}
            height={canvasH}
            style={{ overflow: "visible" }}
          >
            {visibleEdges.map((e) => {
              const p = positions.get(e.source);
              const c = positions.get(e.target);
              if (!p || !c) return null;
              const geom = edgeGeometry(p, sizes.get(e.source), c, sizes.get(e.target), "arc", flowEdges);
              const theme = themes.get(e.target) || TOPIC_THEME;
              const isActive = activeEdgeIds.includes(e.id);
              const rel = relationOf(e);
              // Lien franc et contrasté, avec un point plein côté enfant et un
              // point creux côté parent : le rattachement ne souffre aucune ambiguïté.
              const targetDepth = tree.depthOf.get(e.target) ?? 2;
              const base = targetDepth <= 1 ? 3.2 : 2.5;
              const stroke = isActive ? "#D2568C" : theme.accent;
              return (
                <g key={e.id} style={{ transition: "opacity 0.25s ease" }} opacity={isActive ? 1 : 0.92}>
                  <path
                    d={geom.d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isActive ? base + 1.2 : base}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ transition: "stroke-width 0.25s ease" }}
                  />
                  <circle cx={geom.bx} cy={geom.by} r={targetDepth <= 1 ? 4.4 : 3.5} fill={stroke} />
                  <circle
                    cx={geom.ax}
                    cy={geom.ay}
                    r={targetDepth <= 1 ? 3.6 : 2.8}
                    fill="#FFFFFF"
                    stroke={stroke}
                    strokeWidth={1.6}
                  />
                  {/* Relation écrite sur le lien : cause, conséquence, exemple… */}
                  {rel && (
                    <g>
                      <rect
                        x={geom.mx - (rel.label.length * 5.6 + 16) / 2}
                        y={geom.my - 9}
                        width={rel.label.length * 5.6 + 16}
                        height={18}
                        rx={9}
                        fill="#FFFFFF"
                        stroke={rel.color}
                        strokeWidth={1.2}
                      />
                      <text
                        x={geom.mx}
                        y={geom.my + 3.6}
                        textAnchor="middle"
                        fontSize={10}
                        fontWeight={700}
                        fill={rel.color}
                        style={{ fontFamily: "Montserrat, sans-serif" }}
                      >
                        {rel.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {visibleNodes.map((node) => {
            const pos = positions.get(node.id);
            if (!pos) return null;
            const depth = tree.depthOf.get(node.id) ?? 1;
            const theme = themes.get(node.id) || TOPIC_THEME;
            const childCount = (tree.childrenOf.get(node.id) || []).length;
            const visualExpanded = Boolean(node.data?.block) && (openVisuals.has(node.id) || !closedVisuals.has(node.id));
            return (
              <MindMapNodeCard
                key={node.id}
                node={node}
                depth={depth}
                theme={theme}
                width={nodeWidthFor(node, depth, { visualExpanded })}
                x={pos.x}
                y={pos.y}
                active={activeNodeIds.includes(node.id)}
                highlighted={highlightedNodeId === node.id}
                highlightParent={node.id === tree.parentOf.get(highlightedNodeId)}
                subject={subject}
                chapter={chapter}
                deepening={deepenNodeId === node.id}
                speaking={speaking}
                mark={marks[node.id] || null}
                onMark={toggleMark}
                editingAllowed={depth > 0}
                childCount={childCount}
                collapsed={collapsed.has(node.id)}
                visualExpanded={visualExpanded}
                onToggleCollapse={toggleCollapse}
                onToggleVisual={toggleVisual}
                onFocusBranch={setFocusRootId}
                onAddChild={(id, label) => (onRequestAdd ? onRequestAdd(id, label) : onAddNode?.(id, ""))}
                onDelete={onDeleteNode}
                onEditLabel={onEditNode}
                onExplore={onExplore}
                onDeepen={onNodeDeepen}
                onBlockAnswer={onBlockAnswer}
                measureRef={getMeasureRef(node.id)}
              />
            );
          })}
        </div>
      </div>

      {/* Repères discrets : sens des états, profondeur construite, gestes */}
      <div className="absolute bottom-3 left-3 z-20 flex flex-col items-start gap-1.5 pointer-events-none">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-white/95 border border-[#EDE4F3] px-2.5 py-1.5 shadow-sm">
          {Object.entries(NODE_STATES).map(([key, s]) => (
            <span key={key} className="flex items-center gap-1 text-[9.5px] font-body font-bold" style={{ color: s.color }}>
              <span className="inline-block rounded-full" style={{ width: 6, height: 6, background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
        <div
          className="px-2.5 py-1 rounded-full bg-white/90 border border-[#EDE4F3] text-[10px] font-body text-[#6B6480]"
          title={structure.hint}
        >
          {structure.label} · {visibleNodes.length} idées
        </div>
        <div className="hidden md:block px-2.5 py-1 rounded-full bg-white/80 border border-[#EDE4F3] text-[10px] font-body text-[#8A83A0]">
          Glisse pour te déplacer · Molette pour zoomer
        </div>
      </div>
    </div>
  );
}