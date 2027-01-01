// Révélation des nœuds de la carte mentale synchronisée avec le texte oral.
// - Racine : au début (position 0).
// - Branches de niveau 1 : à la position de leur ANCRE (extrait exact de 3-8 mots
//   copié depuis oral_text). Si l'ancre est dans la phrase de plan, toutes les
//   branches de niveau 1 du plan reçoivent la MÊME position et apparaissent ensemble.
// - Sous-branches : à la position de leur ancre, dans la zone de leur parent.
// - Fallback : ancre introuvable → label exact → mot-clé dans la zone du parent.
// - Si rien n'est trouvé : le nœud reste MASQUÉ (jamais de répartition estimée,
//   jamais de report en fin de texte, jamais d'espacement minimum forcé).
// - Garantie : le parent est toujours révélé avant (ou en même temps que) l'enfant.

const STOPWORDS = new Set([
  "le", "la", "les", "un", "une", "des", "du", "de", "d", "l", "au", "aux", "et", "ou", "en",
  "a", "pour", "par", "sur", "sous", "dans", "avec", "sans", "ce", "cet", "cette", "ces",
  "son", "sa", "ses", "leur", "leurs", "qui", "que", "quoi", "est", "sont", "plus", "moins",
  "entre", "vers", "chez", "pas", "ne", "se", "sa", "on", "il", "elle", "ils", "elles",
]);

const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const sing = (w) => (w.endsWith("aux") ? w.slice(0, -3) + "a" : (w.length > 3 && /[sx]$/.test(w)) ? w.slice(0, -1) : w);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function keywords(label) {
  return norm(label).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !STOPWORDS.has(w)).map(sing);
}

// Construit une regex à partir d'un texte d'ancre : lower + no accents,
// les espaces deviennent \s+ (normalisation des espaces), les autres chars échappés.
// La regex est cherchée dans normText (qui preserve l'espacement original) →
// l'index trouvé mappe 1:1 vers le texte original.
function buildAnchorRegex(text) {
  const a = norm(text).trim();
  if (!a) return null;
  const parts = a.split(/(\s+)/).filter((s) => s.length > 0);
  let pattern = "";
  for (const p of parts) {
    if (/^\s+$/.test(p)) pattern += "\\s+";
    else pattern += esc(p);
  }
  try { return new RegExp(pattern); } catch { return null; }
}

export function getParentId(node, edges) {
  return node?.data?.parentId || node?.parentId || (edges || []).find((e) => e.target === node?.id)?.source || null;
}

// Profondeur maximale autorisée pour TOUT parcours d'arbre (garde anti-récursion).
export const MAX_TREE_DEPTH = 20;

// ── Garde structurelle du graphe ── valide la carte avant tout parcours :
//   • chaque nœud a AU PLUS un parent : data.parentId, sinon la première arête
//     entrante valide, sinon la racine ;
//   • un nœud ne peut JAMAIS avoir lui-même ou un de ses descendants comme parent.
//     Tout cycle est cassé (rattachement à fallbackParentId, sinon à la racine)
//     et journalisé en console ;
//   • les arêtes retournées ne relient plus chaque nœud qu'à son parent — aucun
//     lien croisé entre branches.
export function sanitizeMindmapGraph(nodes, edges = [], { fallbackParentId = null, rootId = null } = {}) {
  const list = (Array.isArray(nodes) ? nodes : []).filter(Boolean);
  if (!list.length) return { nodes: list, edges: [] };
  const ids = new Set(list.map((n) => n.id));
  const root = (rootId && list.find((n) => n.id === rootId))
    || list.find((n) => n.data?.type === "topic")
    || list[0];

  const firstIncoming = new Map();
  for (const e of edges || []) {
    if (!e || !ids.has(e.source) || !ids.has(e.target) || e.source === e.target) continue;
    if (!firstIncoming.has(e.target)) firstIncoming.set(e.target, e.source);
  }

  const parentOf = new Map();
  for (const n of list) {
    if (n.id === root.id) { parentOf.set(n.id, null); continue; }
    const declared = n.data?.parentId || n.parentId || null;
    const pid = (declared && ids.has(declared) && declared !== n.id)
      ? declared
      : (firstIncoming.get(n.id) || root.id);
    parentOf.set(n.id, pid);
  }

  // Profondeur d'un nœud (0 = racine). -1 si le chemin boucle ou dépasse la limite.
  function depthOf(id) {
    let cur = id;
    let depth = 0;
    const seen = new Set();
    while (cur) {
      if (seen.has(cur) || depth >= MAX_TREE_DEPTH) return -1;
      seen.add(cur);
      const pid = parentOf.get(cur) || null;
      if (!pid) return depth;
      cur = pid;
      depth += 1;
    }
    return -1;
  }

  // Cassure des cycles : nœud fautif → targetNodeId si valide, sinon racine.
  for (const n of list) {
    if (n.id === root.id || depthOf(n.id) >= 0) continue;
    const canUseFallback = fallbackParentId && fallbackParentId !== n.id
      && ids.has(fallbackParentId) && depthOf(fallbackParentId) >= 0;
    const fallback = canUseFallback ? fallbackParentId : root.id;
    console.warn(`[Mindmap] cycle détecté — "${n.data?.label || n.id}" rattaché à "${list.find((x) => x.id === fallback)?.data?.label || fallback}"`);
    parentOf.set(n.id, fallback);
  }
  // Seconde passe : tout chemin encore anormal repart de la racine.
  for (const n of list) {
    if (n.id !== root.id && depthOf(n.id) < 0) parentOf.set(n.id, root.id);
  }

  // ── Doublons et branches parasites ── une notion répétée sous le même parent,
  // une branche identique à son parent ou une branche vide sans contenu n'ont
  // rien à apprendre : elles sont retirées, et leurs enfants remontent au
  // premier ancêtre conservé (aucune idée n'est perdue au passage).
  const byId = new Map(list.map((n) => [n.id, n]));
  const labelKey = (n) => norm(n?.data?.label || "").replace(/[^a-z0-9]+/g, " ").trim();
  const hasContent = (n) =>
    Boolean(
      n?.data?.description ||
        n?.data?.formula ||
        n?.data?.block ||
        n?.data?.example ||
        (Array.isArray(n?.data?.bullets) && n.data.bullets.length) ||
        (Array.isArray(n?.data?.schema?.steps) && n.data.schema.steps.length),
    );

  const dropped = new Set();
  const seenSiblings = new Map();
  for (const n of list) {
    if (n.id === root.id) continue;
    const key = labelKey(n);
    const pid = parentOf.get(n.id);
    if (!key) {
      if (!hasContent(n)) dropped.add(n.id);
      continue;
    }
    if (pid && labelKey(byId.get(pid)) === key) {
      dropped.add(n.id);
      continue;
    }
    const sig = `${pid}::${key}`;
    if (seenSiblings.has(sig)) {
      dropped.add(n.id);
      continue;
    }
    seenSiblings.set(sig, n.id);
  }
  dropped.forEach((id) => {
    let parent = parentOf.get(id);
    let guard = 0;
    while (parent && dropped.has(parent) && guard < MAX_TREE_DEPTH) {
      parent = parentOf.get(parent);
      guard += 1;
    }
    for (const n of list) {
      if (parentOf.get(n.id) === id) parentOf.set(n.id, parent || root.id);
    }
  });
  const kept = list.filter((n) => !dropped.has(n.id));

  // Un seul lien par nœud : celui qui le relie à son parent (label d'origine conservé).
  const outEdges = [];
  for (const n of kept) {
    const pid = parentOf.get(n.id);
    if (!pid || pid === n.id || !ids.has(pid)) continue;
    const existing = (edges || []).find((e) => e.source === pid && e.target === n.id);
    outEdges.push({ id: existing?.id || `e_${pid}_${n.id}`, source: pid, target: n.id, label: existing?.label || "" });
  }

  const outNodes = kept.map((n) => ({ ...n, data: { ...n.data, parentId: parentOf.get(n.id) || null } }));
  return { nodes: outNodes, edges: outEdges };
}

// Niveau de chaque nœud (0 = racine).
export function computeNodeLevels(nodes, edges) {
  const byId = new Map((nodes || []).map((n) => [n.id, n]));
  const levels = new Map();
  const levelOf = (id, seen = new Set()) => {
    if (levels.has(id)) return levels.get(id);
    // Garde : visités + profondeur maximale (jamais de boucle sans fin).
    if (seen.has(id) || seen.size >= MAX_TREE_DEPTH) return 0;
    seen.add(id);
    const pid = getParentId(byId.get(id), edges);
    const lvl = pid && byId.has(pid) ? levelOf(pid, seen) + 1 : 0;
    levels.set(id, lvl);
    return lvl;
  };
  (nodes || []).forEach((n) => levelOf(n.id));
  return levels;
}

// Rattache chaque nœud à un parent existant + garantit l'arête parent→enfant.
// skippedTopicIds : ids de racines renvoyées par l'IA mais non ajoutées (racine déjà présente).
// targetNodeId : id du nœud existant développé dans cette réponse (pour rattacher
//   les nœuds dont le parent est invalide au lieu de les mettre sous la racine).
// messageType : si ≠ "new_topic", interdit le rattachement direct à la racine
//   (sauf si aucun autre choix) — les nœuds vont sous targetNodeId ou le plus proche.
export function repairParents(nodes, edges, skippedTopicIds = new Set(), targetNodeId = null, messageType = null) {
  const ids = new Set(nodes.map((n) => n.id));
  const root = nodes.find((n) => n.data?.type === "topic") || nodes[0];
  if (!root) return { nodes, edges };

  // Recherche du nœud le plus proche par label OU description sur TOUS les nœuds.
  const closestNodeAll = (label, description) => {
    const kw = new Set(keywords(label));
    const descKw = new Set(keywords(description || ""));
    let best = null, score = 0;
    for (const n of nodes) {
      if (n.id === root.id) continue;
      const nLabel = n.data?.label || "";
      const nDesc = n.data?.description || "";
      let s = keywords(nLabel).filter((w) => kw.has(w)).length * 2;
      s += keywords(nDesc).filter((w) => kw.has(w) || descKw.has(w)).length;
      if (s > score) { score = s; best = n; }
    }
    return best;
  };

  // Résout un parent invalide : targetNodeId en priorité, sinon nœud le plus proche.
  function resolveParent(pid, node) {
    if (pid && ids.has(pid) && !skippedTopicIds.has(pid) && pid !== node.id) return pid;
    if (targetNodeId && ids.has(targetNodeId) && targetNodeId !== node.id) return targetNodeId;
    const closest = closestNodeAll(node.data?.label, node.data?.description);
    if (closest && closest.id !== node.id) return closest.id;
    return root.id;
  }

  let newEdges = [...edges];
  const newNodes = nodes.map((n) => {
    if (n.id === root.id || n.data?.type === "topic") return n;
    let pid = getParentId(n, edges);

    if (!pid || skippedTopicIds.has(pid) || !ids.has(pid) || pid === n.id) {
      pid = resolveParent(pid, n);
      console.log(`[RepairParent] "${n.data?.label}" → parent "${nodes.find((x) => x.id === pid)?.data?.label}" (targetNodeId=${targetNodeId})`);
    }

    // Non-new_topic : interdit le rattachement direct à la racine (sauf si aucun autre choix).
    if (messageType && messageType !== "new_topic" && pid === root.id && targetNodeId && ids.has(targetNodeId) && targetNodeId !== n.id) {
      pid = targetNodeId;
    }

    newEdges = newEdges.filter((e) => !(e.target === n.id && !ids.has(e.source)) && !(e.target === n.id && skippedTopicIds.has(e.source)));
    if (!newEdges.some((e) => e.source === pid && e.target === n.id)) {
      newEdges.push({ id: `e_${pid}_${n.id}`, source: pid, target: n.id, label: "" });
    }
    return { ...n, data: { ...n.data, parentId: pid } };
  });
  // Validation finale du graphe AVANT fusion : un nœud ne peut jamais avoir
  // lui-même ou un de ses descendants comme parent. Tout cycle est cassé
  // (rattachement à targetNodeId, sinon à la racine) et journalisé.
  const safe = sanitizeMindmapGraph(newNodes, newEdges, { fallbackParentId: targetNodeId, rootId: root.id });
  return { nodes: safe.nodes, edges: safe.edges };
}

// ── computeRevealOrder ── calcule la position de révélation de chaque nœud
// par recherche EXACTE de son ancre dans le texte oral nettoyé.
//
// Étapes pour chaque nœud (hors racine) :
//   1. Recherche exacte de data.anchor (normalisé : minuscules, sans accents,
//      espaces normalisés) dans le texte.
//   2. Si introuvable → recherche du label exact.
//   3. Si introuvable → recherche du mot-clé principal DANS LA ZONE du parent.
//   4. Si rien → le nœud reste masqué (absent des triggers).
//
// Plan : les branches de niveau 1 dont les ancres sont dans la phrase de plan
// reçoivent la même position et apparaissent ensemble.
//
// Retourne { fullText, triggers, stats: { total, found, hidden } }.
export function computeRevealOrder(oralText, nodes, edges = []) {
  if (!oralText) return { fullText: "", triggers: [], stats: { total: 0, found: 0, hidden: 0 } };

  const L = oralText.length;
  const normText = norm(oralText);

  const ids = new Set((nodes || []).map((n) => n.id));
  const childrenOf = new Map();
  (nodes || []).forEach((n) => {
    const pid = getParentId(n, edges);
    if (!pid || pid === n.id) return;
    if (!childrenOf.has(pid)) childrenOf.set(pid, []);
    childrenOf.get(pid).push(n);
  });
  const roots = (nodes || []).filter((n) => { const p = getParentId(n, edges); return !p || !ids.has(p); });
  const rootIds = new Set(roots.map((r) => r.id));

  // Recherche exacte (normalisée) d'un texte dans normText[from, to). -1 si absent.
  function findPos(text, from, to) {
    const re = buildAnchorRegex(text);
    if (!re) return -1;
    const slice = normText.slice(from, to);
    const m = re.exec(slice);
    return m ? from + m.index : -1;
  }

  // Recherche du premier mot-clé significatif dans normText[from, to). -1 si absent.
  function findKeywordPos(label, from, to) {
    const kws = keywords(label);
    if (!kws.length) return -1;
    const slice = normText.slice(from, to);
    for (const w of kws) {
      try {
        const re = new RegExp(`\\b${esc(w)}`);
        const m = re.exec(slice);
        if (m) return from + m.index;
      } catch { /* skip invalid regex */ }
    }
    return -1;
  }

  // Fin de la phrase de plan : première fin de phrase dans les 500 premiers caractères.
  const planEnd = (() => {
    const m = oralText.slice(0, Math.min(L, 500)).match(/[.!?…\n]/);
    return m ? Math.min(m.index + 1, L) : Math.min(L, 200);
  })();

  const pos = new Map(); // node_id → { position, method }
  const hidden = new Set();

  // Racines à la position 0
  for (const r of roots) {
    pos.set(r.id, { position: 0, method: "root" });
  }

  // ── Branches de niveau 1 ── recherche sur tout le texte
  const level1 = [];
  for (const r of roots) {
    for (const k of (childrenOf.get(r.id) || [])) {
      level1.push(k);
    }
  }

  for (const k of level1) {
    const anchor = k.data?.anchor || "";
    const label = k.data?.label || "";
    let p = -1;
    let method = "hidden";

    if (anchor) { p = findPos(anchor, 0, L); if (p >= 0) method = "anchor"; }
    if (p < 0 && label) { p = findPos(label, 0, L); if (p >= 0) method = "label"; }
    if (p < 0 && label) { p = findKeywordPos(label, 0, L); if (p >= 0) method = "keyword"; }

    if (p >= 0) pos.set(k.id, { position: p, method });
    else hidden.add(k.id);
  }

  // ── Plan : les branches de niveau 1 dans la phrase de plan → même position
  const l1Plan = level1.filter((k) => pos.has(k.id) && pos.get(k.id).position < planEnd);
  if (l1Plan.length > 1) {
    const minPos = Math.min(...l1Plan.map((k) => pos.get(k.id).position));
    for (const k of l1Plan) {
      pos.set(k.id, { ...pos.get(k.id), position: minPos });
    }
  }

  // ── Sous-branches (niveau 2+) ── recherche dans la zone du parent
  function placeSubBranches(parentId, zoneStart, zoneEnd, depth = 0, visited = new Set()) {
    // Garde : visités + profondeur maximale (un cycle du graphe ne doit jamais
    // faire boucler cette descente récursive).
    if (depth > MAX_TREE_DEPTH || visited.has(parentId)) return;
    visited.add(parentId);
    const kids = childrenOf.get(parentId) || [];
    for (const k of kids) {
      const anchor = k.data?.anchor || "";
      const label = k.data?.label || "";
      let p = -1;
      let method = "hidden";

      if (anchor) { p = findPos(anchor, zoneStart, zoneEnd); if (p >= 0) method = "anchor"; }
      if (p < 0 && label) { p = findPos(label, zoneStart, zoneEnd); if (p >= 0) method = "label"; }
      if (p < 0 && label) { p = findKeywordPos(label, zoneStart, zoneEnd); if (p >= 0) method = "keyword"; }

      if (p >= 0) {
        // Garantie parent avant enfant
        const parentPos = pos.get(parentId)?.position ?? 0;
        if (p < parentPos) p = parentPos;
        pos.set(k.id, { position: p, method });
      } else {
        hidden.add(k.id);
      }
    }

    // Récursion : zone de chaque enfant trouvé = de sa position à la sœur suivante
    const found = kids.filter((k) => pos.has(k.id));
    const sorted = found.sort((a, b) => pos.get(a.id).position - pos.get(b.id).position);
    for (let i = 0; i < sorted.length; i++) {
      const k = sorted[i];
      const kPos = pos.get(k.id).position;
      const nextPos = i + 1 < sorted.length ? pos.get(sorted[i + 1].id).position : zoneEnd;
      placeSubBranches(k.id, kPos, Math.max(nextPos, kPos + 1), depth + 1, visited);
    }
  }

  // Pour chaque branche de niveau 1, placer ses sous-branches
  const l1WithPos = level1.filter((k) => pos.has(k.id)).sort((a, b) => pos.get(a.id).position - pos.get(b.id).position);
  for (let i = 0; i < l1WithPos.length; i++) {
    const k = l1WithPos[i];
    const kPos = pos.get(k.id).position;
    let zoneEnd = L;
    for (let j = i + 1; j < l1WithPos.length; j++) {
      if (pos.get(l1WithPos[j].id).position > kPos) {
        zoneEnd = pos.get(l1WithPos[j].id).position;
        break;
      }
    }
    // Si la branche est dans le plan, la zone des sous-branches commence après le plan
    const zoneStart = kPos < planEnd ? planEnd : kPos;
    placeSubBranches(k.id, zoneStart, zoneEnd);
  }

  // ── Filet de sécurité : aucune branche ne reste invisible ──
  // Un libellé qui ne figure pas mot pour mot dans la voix (l'agent nomme la
  // branche, la voix l'explique autrement) restait masqué à jamais : la carte
  // semblait alors figée sur son seul centre. Ces nœuds reçoivent une position
  // estimée, répartie dans la partie du texte qui suit leur parent, et toujours
  // APRÈS lui : la carte continue de grandir au fil de l'explication.
  let estimateGuard = 0;
  while (hidden.size && estimateGuard < MAX_TREE_DEPTH) {
    estimateGuard += 1;
    for (const n of nodes || []) {
      if (!hidden.has(n.id)) continue;
      const pid = getParentId(n, edges);
      if (pid && hidden.has(pid)) continue; // le parent d'abord
      const siblings = (nodes || []).filter((x) => hidden.has(x.id) && getParentId(x, edges) === pid);
      const rank = siblings.findIndex((x) => x.id === n.id) + 1;
      const parentPos = pid ? (pos.get(pid)?.position ?? 0) : 0;
      const span = Math.max(1, L - parentPos);
      pos.set(n.id, {
        position: Math.round(parentPos + (span * rank) / (siblings.length + 1)),
        method: "estimated",
      });
      hidden.delete(n.id);
    }
  }
  hidden.clear();

  // ── Construction des triggers (pas d'espacement forcé, pas de fallback fin de texte)
  const triggers = (nodes || [])
    .filter((n) => pos.has(n.id))
    .map((n) => ({
      node_id: n.id,
      label: n.data?.label || "",
      charIndex: pos.get(n.id).position,
      method: pos.get(n.id).method,
    }))
    .sort((a, b) => a.charIndex - b.charIndex);

  triggers.forEach((t) => {
    console.log(`[computeRevealOrder] "${t.label}" method=${t.method} charIndex=${t.charIndex} delay=${t.charIndex * 60}ms`);
  });

  // Stats : total = nœuds hors racine, found = trouvés, hidden = masqués
  const allNonRoot = (nodes || []).filter((n) => !rootIds.has(n.id));
  const total = allNonRoot.length;
  const found = triggers.filter((t) => !rootIds.has(t.node_id)).length;
  const hiddenCount = total - found;

  return { fullText: oralText, triggers, stats: { total, found, hidden: hiddenCount } };
}

// ── chunkTextWithOffsets ── découpe le texte en morceaux de ~maxLen caractères
// sur les fins de phrases, en préservant les offsets dans le texte original.
// (Déplacé depuis revealTriggers.js)
export function chunkTextWithOffsets(text, maxLen = 200) {
  if (!text) return [];
  const sentences = text.match(/[^.!?…;:\n]+[.!?…;:\n]+["'»\s]*/g) || [text];
  const chunks = [];
  let current = "";
  let currentStart = 0;
  for (const s of sentences) {
    if ((current + s).length > maxLen && current) {
      const trimmed = current.trim();
      if (trimmed) {
        const leadingSpace = current.length - current.trimStart().length;
        chunks.push({ text: trimmed, offset: currentStart + leadingSpace, endOffset: currentStart + current.trimEnd().length });
      }
      currentStart += current.length;
      current = s;
    } else {
      current += s;
    }
  }
  if (current.trim()) {
    const trimmed = current.trim();
    const leadingSpace = current.length - current.trimStart().length;
    chunks.push({ text: trimmed, offset: currentStart + leadingSpace, endOffset: currentStart + current.trimEnd().length });
  }
  return chunks;
}