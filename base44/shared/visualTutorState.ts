// Source unique des règles du Tuteur visuel, partagée par toutes les fonctions
// serveur : validation des opérations, contrôles scientifiques et progression.
// Aucune logique n'est dupliquée d'un endpoint à l'autre.

export const ALLOWED_OPS = [
  "add_node",
  "update_node",
  "add_edge",
  "create_visual",
  "update_visual",
  "reveal_element",
  "highlight_element",
];

export const VISUAL_TYPES = [
  "variation_table",
  "sign_table",
  "reaction_progress",
  "generic_table",
  "generic_graph",
  "calc_steps",
  "flow_diagram",
  "circuit",
  "forces",
  "optics",
  "experiment",
  "molecule",
  "anatomy",
  "delta",
  "probability_tree",
  "interactive_probe",
  "eli5_animation",
  "explainer",
];

const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v) => (typeof v === "string" ? v.trim() : "");
const list = (v) => (Array.isArray(v) ? v : []);
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v.trim().replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

export function emptyState() {
  return { mindmap: { nodes: [], edges: [] }, visuals: [], revealed_elements: [], current_visual_id: null };
}

export function normalizeState(raw) {
  const s = isObj(raw) ? raw : {};
  const mm = isObj(s.mindmap) ? s.mindmap : {};
  return {
    mindmap: {
      nodes: list(mm.nodes)
        .filter(isObj)
        .slice(0, 120)
        .map((n) => ({
          id: str(n.id),
          parent_id: str(n.parent_id) || null,
          label: str(n.label),
          detail: str(n.detail),
          type: str(n.type) || "concept",
          status: str(n.status) || "announced",
        }))
        .filter((n) => n.id && n.label),
      edges: list(mm.edges)
        .filter(isObj)
        .slice(0, 200)
        .map((e) => ({ id: str(e.id), source: str(e.source), target: str(e.target), label: str(e.label) }))
        .filter((e) => e.id && e.source && e.target),
    },
    visuals: list(s.visuals)
      .filter(isObj)
      .slice(0, 40)
      .map((v) => ({
        id: str(v.id),
        type: str(v.type),
        params: isObj(v.params) ? v.params : {},
        title: str(v.title),
        attached_to: str(v.attached_to) || null,
      }))
      .filter((v) => v.id && v.type),
    revealed_elements: list(s.revealed_elements).map(str).filter(Boolean).slice(0, 200),
    current_visual_id: str(s.current_visual_id) || null,
  };
}

// ── Contrôles scientifiques ───────────────────────────────────────────────────
// Un visuel faux est refusé : mieux vaut une erreur explicite qu'un schéma
// plausible mais incohérent affiché à l'élève.
export function checkVisual(type, params) {
  const p = isObj(params) ? params : {};

  if (type === "variation_table" || type === "sign_table" || type === "delta") {
    const a = num(p.a);
    const b = num(p.b);
    const c = num(p.c);
    if (a === null || b === null || c === null) return { ok: false, error: "Coefficients a, b et c numériques requis." };
    if (a === 0) return { ok: false, error: "a ne peut pas être nul pour un polynôme du second degré." };
    return { ok: true };
  }

  if (type === "reaction_progress") {
    const reactifs = list(p.reactifs).map(str).filter(Boolean);
    const produits = list(p.produits).map(str).filter(Boolean);
    if (!reactifs.length || !produits.length) return { ok: false, error: "Réactifs et produits sont requis." };
    const total = reactifs.length + produits.length;
    const coefs = list(p.coefficients).map(num);
    if (coefs.length !== total || coefs.some((x) => x === null || x <= 0)) {
      return { ok: false, error: "Coefficients stœchiométriques incomplets ou invalides." };
    }
    const n0 = list(p.n0).map(num);
    if (n0.length !== total || n0.some((x) => x === null || x < 0)) {
      return { ok: false, error: "Quantités initiales manquantes ou négatives." };
    }
    let xmax = Infinity;
    for (let i = 0; i < reactifs.length; i += 1) xmax = Math.min(xmax, n0[i] / coefs[i]);
    if (!Number.isFinite(xmax)) return { ok: false, error: "Avancement maximal indéterminable." };
    // Réactifs : n0 − ν·xmax. Produits : n0 + ν·xmax.
    const finals = n0.map((n, i) => (i < reactifs.length ? n - coefs[i] * xmax : n + coefs[i] * xmax));
    const consumed = n0.slice(0, reactifs.length).map((n, i) => n - coefs[i] * xmax);
    if (consumed.some((f) => f < -1e-9)) return { ok: false, error: "Quantités finales négatives : données impossibles." };
    const limiting = reactifs.filter((_, i) => Math.abs(n0[i] / coefs[i] - xmax) < 1e-9);
    return {
      ok: true,
      computed: {
        xmax,
        finals: finals.map((f) => Math.round(f * 1e6) / 1e6),
        limiting,
      },
    };
  }

  if (type === "generic_table") {
    const colonnes = list(p.colonnes).map((c) => String(c ?? "").trim()).filter(Boolean);
    const lignes = list(p.lignes).filter((r) => Array.isArray(r) && r.length);
    if (!colonnes.length) return { ok: false, error: "Colonnes requises." };
    if (!lignes.length) return { ok: false, error: "Au moins une ligne est requise." };
    return { ok: true };
  }

  if (type === "generic_graph") {
    const series = list(p.series).filter(isObj);
    if (!series.length) return { ok: false, error: "Au moins une série est requise." };
    for (const s of series) {
      const pts = list(s.points).filter((pt) => isObj(pt) && num(pt.y) !== null);
      if (!pts.length) return { ok: false, error: "Chaque série doit contenir des points numériques." };
    }
    return { ok: true };
  }

  if (type === "calc_steps") {
    const etapes = list(p.etapes).filter((e) => typeof e === "string" ? str(e) : isObj(e) && (str(e.texte) || str(e.formule)));
    if (!etapes.length) return { ok: false, error: "Étapes requises." };
    return { ok: true };
  }

  if (type === "flow_diagram") {
    const elements = list(p.elements).filter((e) => (typeof e === "string" ? str(e) : isObj(e) && str(e.label)));
    if (!elements.length) return { ok: false, error: "Éléments requis pour ce diagramme." };
    return { ok: true };
  }

  if (type === "circuit") {
    const elements = list(p.elements).filter(isObj);
    if (!elements.length) return { ok: false, error: "Au moins un élément de circuit est requis." };
    return { ok: true };
  }

  if (type === "forces") {
    const forces = list(p.forces).filter((f) => isObj(f) && str(f.nom));
    if (!forces.length) return { ok: false, error: "Bilan des forces vide." };
    return { ok: true };
  }

  if (type === "optics") {
    const f = num(p.focale);
    const dO = num(p.distance_objet);
    if (f === null || f <= 0 || dO === null || dO <= 0) {
      return { ok: false, error: "Focale et distance objet doivent être positives." };
    }
    return { ok: true };
  }

  if (type === "experiment") {
    const allowed = ["titrage", "distillation", "filtration"];
    if (!allowed.includes(str(p.type))) return { ok: false, error: "Type de montage non reconnu." };
    return { ok: true };
  }

  if (type === "molecule") {
    const atomes = list(p.atomes).filter((a) => isObj(a) && str(a.symbole));
    if (!atomes.length) return { ok: false, error: "Au moins un atome est requis." };
    return { ok: true };
  }

  if (type === "anatomy") {
    const parties = list(p.parties).filter((s) => {
      if (!isObj(s) || !str(s.label)) return false;
      const x = num(s.x);
      const y = num(s.y);
      return x !== null && y !== null && x >= 0 && x <= 100 && y >= 0 && y <= 100;
    });
    if (!parties.length) return { ok: false, error: "Légendes positionnées (x et y entre 0 et 100) requises." };
    return { ok: true };
  }

  if (type === "interactive_probe") {
    const modele = str(p.modele);
    if (!["quadratic", "affine", "ohm", "dilution"].includes(modele)) {
      return { ok: false, error: "Modèle de contrôle interactif inconnu." };
    }
    if (!str(p.question)) return { ok: false, error: "Question de prédiction requise." };
    return { ok: true };
  }

  if (type === "eli5_animation") {
    const scenes = list(p.scenes).filter((s) => isObj(s) && (str(s.texte) || str(s.acteur)));
    if (!scenes.length) {
      return { ok: false, error: "Animation vide : au moins une scène (acteur ou texte) est requise." };
    }
    return { ok: true };
  }

  // Explication visuelle animée : un schéma qui évolue, une courbe tracée en
  // direct, des valeurs qui changent et un sous-titre calé sur la voix.
  if (type === "explainer") {
    const scenes = list(p.scenes).filter((s) => isObj(s) && str(s.texte));
    if (!scenes.length) {
      return { ok: false, error: "Explication visuelle vide : au moins une phrase (scenes[].texte) est requise." };
    }
    return { ok: true };
  }

  if (type === "probability_tree") {
    const niveaux = list(p.branches).filter((lvl) => Array.isArray(lvl) && lvl.length);
    if (!niveaux.length) return { ok: false, error: "Arbre vide." };
    for (const lvl of niveaux) {
      const sum = lvl.reduce((acc, n) => acc + (num(n?.p) ?? NaN), 0);
      if (!Number.isFinite(sum) || Math.abs(sum - 1) > 0.02) {
        return { ok: false, error: "La somme des probabilités d'un niveau doit valoir 1." };
      }
    }
    return { ok: true };
  }

  return { ok: false, error: `Type de visuel inconnu : ${type}.` };
}

// ── Application des opérations (liste fermée) ─────────────────────────────────
// Une opération invalide ne fait JAMAIS perdre les autres : chaque opération est
// appliquée indépendamment et les refus sont renvoyés à part. Une branche dont
// l'identifiant est réutilisé ou dont le parent est mal orthographié est
// rattachée à un parent existant au lieu de disparaître.
const normalizeLabel = (v) => str(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

export function applyOperations(rawState, operations) {
  const state = normalizeState(rawState);
  const allOps = list(operations);
  if (!allOps.length) return { ok: false, error: "Aucune opération fournie." };
  const ops = allOps.slice(0, 20);

  const notes = [];
  const applied = [];
  const rejected = [];
  const alias = new Map(); // identifiant envoyé → identifiant réel
  let lastCreatedId = null;

  const hasNode = (id) => Boolean(id) && state.mindmap.nodes.some((n) => n.id === id);
  const resolveId = (raw) => {
    const id = str(raw);
    if (!id) return null;
    const mapped = alias.get(id) || id;
    return hasNode(mapped) ? mapped : null;
  };
  const findNodeByLabel = (label) => {
    const target = normalizeLabel(label);
    if (!target) return null;
    return state.mindmap.nodes.find((n) => normalizeLabel(n.label) === target) || null;
  };
  const rootId = () => {
    const root = state.mindmap.nodes.find((n) => n.type === "topic") || state.mindmap.nodes[0];
    return root ? root.id : null;
  };
  const uniqueId = (base) => {
    let candidate = base;
    let i = 2;
    while (state.mindmap.nodes.some((n) => n.id === candidate)) {
      candidate = `${base}-${i}`;
      i += 1;
    }
    return candidate;
  };
  const linkParent = (parentId, childId, label) => {
    if (!parentId || !childId || parentId === childId) return;
    if (state.mindmap.edges.some((e) => e.target === childId)) return; // un seul parent
    const edgeId = `e_${parentId}_${childId}`;
    if (!state.mindmap.edges.some((e) => e.id === edgeId)) {
      state.mindmap.edges.push({ id: edgeId, source: parentId, target: childId, label: str(label) || "conduit à" });
    }
  };
  const reject = (kind, reason) => rejected.push({ op: kind || "(vide)", reason });

  for (const op of ops) {
    if (!isObj(op)) { reject(null, "Opération invalide."); continue; }
    const kind = str(op.op);
    if (!ALLOWED_OPS.includes(kind)) { reject(kind, `Opération non autorisée : ${kind || "(vide)"}.`); continue; }

    try {
      if (kind === "add_node") {
        const n = isObj(op.node) ? op.node : op;
        const label = str(n.label).slice(0, 120);
        if (!label) { reject(kind, "Libellé manquant."); continue; }
        if (state.mindmap.nodes.length >= 120) { reject(kind, "Carte saturée (max 120 nœuds)."); continue; }

        const sentId = str(n.id) || `n_${state.mindmap.nodes.length + 1}`;
        let id = sentId;

        const existing = hasNode(sentId) ? state.mindmap.nodes.find((x) => x.id === sentId) : null;
        if (existing) {
          if (normalizeLabel(existing.label) === normalizeLabel(label)) {
            // Même nœud renvoyé : idempotent, on réutilise son identifiant.
            alias.set(sentId, existing.id);
            lastCreatedId = existing.id;
            applied.push({ op: kind, id: existing.id, duplicate: true });
            continue;
          }
          // Identifiant réutilisé pour une AUTRE notion : nouveau nœud, identifiant unique.
          id = uniqueId(sentId);
        }

        const declaredParent = str(n.parent_id);
        let parentId = resolveId(declaredParent);
        if (!parentId && declaredParent) {
          // Parent envoyé sous forme de libellé : on le retrouve.
          const byLabel = findNodeByLabel(declaredParent);
          if (byLabel) parentId = byLabel.id;
        }
        if (!parentId) parentId = lastCreatedId || rootId();
        if (!parentId && str(n.type) !== "topic") {
          // Premier nœud de la carte : il devient la racine.
          state.mindmap.nodes.push({
            id, parent_id: null, label, detail: str(n.detail).slice(0, 600),
            type: "topic", status: str(n.status) || "announced",
          });
          alias.set(sentId, id);
          lastCreatedId = id;
          applied.push({ op: kind, id });
          continue;
        }
        const existsTopic = state.mindmap.nodes.some((x) => x.type === "topic");
        const type = str(n.type) === "topic" && existsTopic ? "concept" : (str(n.type) || "concept");

        state.mindmap.nodes.push({
          id,
          parent_id: parentId,
          label,
          detail: str(n.detail).slice(0, 600),
          type,
          status: str(n.status) || "announced",
        });
        alias.set(sentId, id);
        lastCreatedId = id;
        linkParent(parentId, id, isObj(op.edge) ? op.edge.label : null);
        applied.push({ op: kind, id, parent_id: parentId });
        if (declaredParent && parentId && declaredParent !== parentId) {
          notes.push({ node_id: id, note: "parent déclaré introuvable : rattaché au nœud existant le plus proche" });
        }
        continue;
      }

      if (kind === "update_node") {
        const sentId = str(op.id) || str(op.node?.id);
        const patch = isObj(op.patch) ? op.patch : (isObj(op.node) ? op.node : {});
        const node = state.mindmap.nodes.find((n) => n.id === resolveId(sentId))
          || findNodeByLabel(patch.label || sentId);
        if (!node) { reject(kind, `Nœud introuvable : ${sentId}.`); continue; }
        if (patch.label !== undefined) node.label = str(patch.label).slice(0, 120) || node.label;
        if (patch.detail !== undefined) node.detail = str(patch.detail).slice(0, 600);
        if (patch.status !== undefined) node.status = str(patch.status) || node.status;
        if (patch.type !== undefined) node.type = str(patch.type) || node.type;
        applied.push({ op: kind, id: node.id });
        continue;
      }

      if (kind === "add_edge") {
        const e = isObj(op.edge) ? op.edge : op;
        const source = resolveId(e.source) || findNodeByLabel(e.source)?.id || null;
        const target = resolveId(e.target) || findNodeByLabel(e.target)?.id || null;
        if (!source || !target) { reject(kind, "Arête vers un nœud introuvable."); continue; }
        if (source === target) { reject(kind, "Une arête ne peut pas boucler sur elle-même."); continue; }
        if (state.mindmap.edges.some((x) => x.target === target)) {
          notes.push({ node_id: target, note: "parent déjà défini : arête supplémentaire ignorée" });
          continue;
        }
        const id = str(e.id) || `e_${source}_${target}`;
        if (!state.mindmap.edges.some((x) => x.id === id)) {
          state.mindmap.edges.push({ id, source, target, label: str(e.label) });
        }
        applied.push({ op: kind, id });
        continue;
      }

      if (kind === "create_visual") {
        const v = isObj(op.visual) ? op.visual : op;
        const sentId = str(v.id);
        const type = str(v.type);
        if (!sentId) { reject(kind, "Identifiant de visuel manquant."); continue; }
        if (!VISUAL_TYPES.includes(type)) { reject(kind, `Type de visuel inconnu : ${type || "(vide)"}.`); continue; }
        const check = checkVisual(type, v.params);
        if (!check.ok) { reject(kind, check.error); continue; }
        const existing = state.visuals.find((x) => x.id === sentId || (x.type === type && normalizeLabel(x.title) === normalizeLabel(v.title)));
        const attached = resolveId(v.attached_to) || findNodeByLabel(v.attached_to)?.id || null;
        if (existing) {
          // Même visuel complété : mise à jour au lieu d'une copie.
          existing.params = isObj(v.params) ? v.params : existing.params;
          if (str(v.title)) existing.title = str(v.title).slice(0, 160);
          if (attached) existing.attached_to = attached;
          state.current_visual_id = existing.id;
          applied.push({ op: kind, id: existing.id, updated: true });
        } else {
          if (state.visuals.length >= 40) { reject(kind, "Trop de visuels (max 40)."); continue; }
          state.visuals.push({
            id: sentId,
            type,
            params: isObj(v.params) ? v.params : {},
            title: str(v.title).slice(0, 160),
            attached_to: attached,
          });
          state.current_visual_id = sentId;
          applied.push({ op: kind, id: sentId, attached_to: attached });
        }
        if (check.computed) notes.push({ visual_id: sentId, computed: check.computed });
        continue;
      }

      if (kind === "update_visual") {
        const sentId = str(op.id) || str(op.visual?.id);
        const visual = state.visuals.find((v) => v.id === sentId);
        if (!visual) { reject(kind, `Visuel introuvable : ${sentId}.`); continue; }
        const patch = isObj(op.patch) ? op.patch : (isObj(op.visual) ? op.visual : {});
        if (patch.params !== undefined) {
          const check = checkVisual(visual.type, patch.params);
          if (!check.ok) { reject(kind, check.error); continue; }
          visual.params = isObj(patch.params) ? patch.params : visual.params;
          if (check.computed) notes.push({ visual_id: sentId, computed: check.computed });
        }
        if (patch.title !== undefined) visual.title = str(patch.title).slice(0, 160);
        if (patch.attached_to !== undefined) {
          visual.attached_to = resolveId(patch.attached_to) || findNodeByLabel(patch.attached_to)?.id || visual.attached_to;
        }
        state.current_visual_id = sentId;
        applied.push({ op: kind, id: sentId });
        continue;
      }

      if (kind === "reveal_element" || kind === "highlight_element") {
        const sentId = str(op.id);
        const id = resolveId(sentId) || findNodeByLabel(sentId)?.id
          || state.visuals.find((v) => v.id === sentId)?.id || null;
        if (!id) { reject(kind, `Élément introuvable : ${sentId}.`); continue; }
        if (kind === "reveal_element") {
          if (!state.revealed_elements.includes(id)) state.revealed_elements.push(id);
          if (state.visuals.some((v) => v.id === id)) state.current_visual_id = id;
        } else if (state.visuals.some((v) => v.id === id)) {
          state.current_visual_id = id;
        }
        applied.push({ op: kind, id });
        continue;
      }
    } catch (err) {
      reject(kind, err instanceof Error ? err.message : "Opération ignorée.");
    }
  }

  // Invariant : un seul parent par nœud (la carte reste un arbre).
  const seen = new Set();
  state.mindmap.edges = state.mindmap.edges.filter((e) => {
    if (seen.has(e.target)) return false;
    seen.add(e.target);
    return true;
  });

  return { ok: true, state, applied, rejected, computed: notes };
}

// ── Progression : le serveur décide, le modèle propose ────────────────────────
const isoDate = (d) => new Date(d).toISOString().slice(0, 10);
const addDays = (d, n) => {
  const x = new Date(d);
  x.setUTCDate(x.getUTCDate() + n);
  return isoDate(x);
};

export function computeMastery({ previousState, evaluation, helpUsed, now = new Date() }) {
  const help = Number.isFinite(Number(helpUsed)) ? Number(helpUsed) : 0;
  const autonomous = evaluation === "exacte" && help === 0;
  let state = "en_cours";
  if (evaluation === "erronee" || evaluation === "inexploitable") state = "a_travailler";
  if (evaluation === "partielle") state = "en_cours";
  if (autonomous) state = previousState === "reussi_seul" || previousState === "confirme" ? "confirme" : "reussi_seul";

  const base = new Date(now);
  const plan = autonomous
    ? [addDays(base, 1), addDays(base, 3), addDays(base, 7)]
    : [addDays(base, 1)];

  return { state, autonomous, next_review: plan[0], review_plan: plan };
}

export function currentSchoolYear(now = new Date()) {
  const y = now.getUTCMonth() >= 7 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
  return `${y}-${y + 1}`;
}

export const STEP_LABELS = {
  diagnostic: "Diagnostic",
  explication: "Explication",
  question_attente: "Question en attente",
  retour: "Retour sur la réponse",
  nouvelle_etape: "Nouvelle étape",
  exercice_autonome: "Exercice autonome",
  bilan: "Bilan",
};

// Première ligne d'une requête SDK (filter/list renvoient une page paginée).
export async function firstOf(promise) {
  const res = await promise;
  if (Array.isArray(res)) return res[0] || null;
  return res?.items?.[0] || null;
}

export function asArray(res) {
  if (Array.isArray(res)) return res;
  return res?.items || [];
}