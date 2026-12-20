// Centralise le nettoyage et la normalisation de la réponse du Tuteur IA.
// Gère les chaînes JSON brutes (avec ou sans ```json), les objets déjà parsés,
// le JSON noyé dans du prose, et les réponses en texte libre — toujours retourner
// une structure stable. Nettoie aussi les fuites de prompt/instructions JSON
// qui pourraient apparaître dans le chat.

// Strip les fuites de prompt : marqueurs [AFFICHAGE_ECRAN]/[VOCAL_AUDIO],
// descriptions de schéma/data (ex: "data.schema = { steps: ... }"),
// et blocs JSON décrivant la structure (keys: steps/headers/rows/bullets/schema).
// Utilise un parseur à accolades équilibrées au lieu de regex simplistes
// pour supprimer proprement les objets JSON imbriqués sans altérer le texte.

// Les blocs du Tableau (whiteboard.block) sont validés par le registre des blocs,
// seule source de vérité des types et de leurs paramètres.
import { validateBlock } from "@/components/tutor/blocks/registry";

// Supprime un bloc "identifier = { ... }" en équilibrant les accolades.
// Retourne l'index juste après le bloc fermant, ou -1 si non trouvé.
function skipAssignmentBlock(text, start) {
  // Cherche le '=' après l'identifiant
  let i = start;
  while (i < text.length && text[i] !== "=") i++;
  if (i >= text.length) return -1;
  i++; // skip '='
  while (i < text.length && /\s/.test(text[i])) i++; // skip whitespace
  if (text[i] !== "{") return -1; // pas un objet, on ignore
  // Équilibre les accolades en respectant les chaînes
  let depth = 0;
  let inStr = false;
  let strCh = "";
  for (; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (ch === "\\") { i++; continue; }
      if (ch === strCh) inStr = false;
      continue;
    }
    if (ch === '"' || ch === "'") { inStr = true; strCh = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) { i++; break; } }
  }
  return i; // index juste après le bloc
}

// Supprime les objets JSON "nus" (sans identifiant) qui décrivent la structure
// whiteboard (keys: steps/headers/rows/bullets/schema/formula).
// Utilise aussi l'équilibrage d'accolades pour gérer l'imbrication.
function stripBareStructObjects(text) {
  const KEYS = ["steps", "headers", "rows", "bullets", "schema", "formula", "block"];
  let out = "";
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "{") {
      // Tente de parser un objet équilibré à partir d'ici
      let depth = 0;
      let inStr = false;
      let strCh = "";
      let j = i;
      let valid = true;
      for (; j < text.length; j++) {
        const c = text[j];
        if (inStr) {
          if (c === "\\") { j++; continue; }
          if (c === strCh) inStr = false;
          continue;
        }
        if (c === '"' || c === "'") { inStr = true; strCh = c; continue; }
        if (c === "{") depth++;
        else if (c === "}") { depth--; if (depth === 0) { j++; break; } }
      }
      if (depth !== 0) { valid = false; }
      if (valid) {
        const candidate = text.slice(i, j);
        // Vérifie si l'objet contient une des clés structurelles
        const hasStructKey = KEYS.some((k) =>
          new RegExp(`"\\s*${k}\\s*"\\s*:`).test(candidate)
        );
        if (hasStructKey) {
          // Skip l'objet + l'espace qui suit
          i = j;
          while (i < text.length && /\s/.test(text[i])) i++;
          continue;
        }
      }
      out += ch;
      i++;
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

function sanitizeReply(text) {
  if (!text || typeof text !== "string") return text || "";
  let t = text;
  // 1. Marqueurs de prompt
  t = t.replace(/\[AFFICHAGE_ECRAN\]/gi, "").replace(/\[VOCAL_AUDIO\]/gi, "");
  // 2. Blocs "identifier = { ... }" (ex: data.schema = {...}, whiteboard = {...})
  //    Parseur à accolades équilibrées — gère l'imbrication.
  let result = "";
  let i = 0;
  while (i < t.length) {
    // Détecte un motif "mot.mot =" ou "mot ="
    const assignMatch = /(?:^|[\s;,\n])([A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*)\s*=\s*\{/.exec(
      t.slice(i)
    );
    if (assignMatch && assignMatch.index !== undefined) {
      const relStart = assignMatch.index;
      // Ajoute le texte jusqu'au début de l'identifiant
      const absIdentStart = i + relStart + (assignMatch[0].length - assignMatch[1].length - 1);
      result += t.slice(i, absIdentStart);
      // Trouve la fin du bloc { ... } équilibré
      const after = skipAssignmentBlock(t, absIdentStart);
      if (after > absIdentStart) {
        i = after;
        while (i < t.length && /\s/.test(t[i])) i++;
        continue;
      }
    }
    result += t[i];
    i++;
  }
  t = result;
  // 3. Objets JSON "nus" décrivant la structure (sans identifiant)
  t = stripBareStructObjects(t);
  // 4. Nettoyage des espaces multiples laissés par les suppressions
  t = t.replace(/[ \t]{2,}/g, " ").replace(/\s*\n\s*\n\s*/g, "\n\n").trim();
  return t.trim();
}

// Sortie par défaut (fallback) — inclut formulaIds: [].
function _empty() {
  return {
    chatReply: "",
    oralText: "",
    hasFormula: false,
    formulaIds: [],
    contextDetection: null,
    mindmapUpdate: { add_nodes: [], add_edges: [], update_nodes: [] },
    whiteboard: null,
    teachingSequence: [],
    options: [],
    quizQuestion: null,
  };
}

// Normalize teaching_sequence: map text_segment → text for backward compat
function normalizeTeachingSequence(seq) {
  if (!Array.isArray(seq)) return [];
  return seq.map(s => ({
    text: s.text || s.text_segment || "",
    node_id: s.node_id || null,
    edge_id: s.edge_id || null,
  }));
}

// Find the node whose label is closest to the given node_id string
function findClosestNode(nodeId, flowNodes) {
  if (!flowNodes || !flowNodes.length) return null;
  const exact = flowNodes.find(n => n.id === nodeId);
  if (exact) return exact;
  const lower = String(nodeId || "").toLowerCase();
  let best = null;
  let bestScore = 0;
  for (const n of flowNodes) {
    const label = String(n.data?.label || "").toLowerCase();
    if (!label) continue;
    if (label.includes(lower) || lower.includes(label)) {
      const score = Math.min(label.length, lower.length);
      if (score > bestScore) { bestScore = score; best = n; }
    }
  }
  return best || flowNodes[0] || null;
}

// Validate teaching_sequence against flow_nodes:
// - If a node_id doesn't exist, attach to the closest label match
// - If nodes have no segment, add them at the end with empty text
export function validateTeachingSequence(teachingSequence, flowNodes) {
  if (!Array.isArray(teachingSequence)) teachingSequence = [];
  if (!Array.isArray(flowNodes)) flowNodes = [];
  const nodeIds = new Set(flowNodes.map(n => n.id));
  let segments = teachingSequence.map(s => ({
    text: s.text || s.text_segment || "",
    node_id: s.node_id || null,
    edge_id: s.edge_id || null,
  })).filter(s => s.text || s.node_id);
  // Fix invalid node_ids — attach to closest label match
  segments = segments.map(seg => {
    if (seg.node_id && !nodeIds.has(seg.node_id)) {
      const closest = findClosestNode(seg.node_id, flowNodes);
      if (closest) seg.node_id = closest.id;
    }
    return seg;
  });
  // Add orphan nodes (no segment) at the end with empty text
  const segNodeIds = new Set(segments.map(s => s.node_id).filter(Boolean));
  for (const n of flowNodes) {
    if (!segNodeIds.has(n.id)) {
      segments.push({ text: "", node_id: n.id, edge_id: null });
    }
  }
  return segments;
}

// ── Blocs du Tableau (whiteboard.block) ──
// Validés par le registre des blocs (types + paramètres + calculs). Un bloc inconnu
// ou aux paramètres invalides est ignoré EN SILENCE : le reste de la réponse
// (reply, carte mentale, puces) reste intact, et les puces de la carte sont alors
// conservées telles quelles.
function normalizeWhiteboard(wb) {
  if (!wb || typeof wb !== "object" || Array.isArray(wb)) return null;
  const whiteboard = { ...wb };
  const block = validateBlock(whiteboard.block);
  if (block) whiteboard.block = block;
  else delete whiteboard.block;
  return whiteboard;
}

export function parseAIResponse(rawResponse) {
  let data = rawResponse;

  if (typeof rawResponse === "string") {
    const cleaned = rawResponse.replace(/```json|```/g, "").trim();
    try {
      data = JSON.parse(cleaned);
    } catch {
      // Tentative d'extraction d'un objet JSON noyé dans du prose (prose + JSON)
      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        try {
          data = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
        } catch {
          return { ..._empty(), chatReply: sanitizeReply(rawResponse), oralText: sanitizeReply(rawResponse) };
        }
      } else {
        return { ..._empty(), chatReply: sanitizeReply(rawResponse), oralText: sanitizeReply(rawResponse) };
      }
    }
  }

  if (!data || typeof data !== "object") {
    return _empty();
  }

  return {
    chatReply: sanitizeReply(data.reply || data.chatReply || ""),
    oralText: sanitizeReply(data.oral_text || data.reply || data.chatReply || ""),
    hasFormula: data.has_formula === true,
    formulaIds: Array.isArray(data.formula_ids) ? data.formula_ids.filter((x) => typeof x === "string") : [],
    contextDetection: data.context_detection || null,
    messageType: data.message_type || null,
    targetNodeId: data.target_node_id || null,
    mindmapUpdate: data.mindmap_update || { add_nodes: [], add_edges: [], update_nodes: [] },
    whiteboard: normalizeWhiteboard(data.whiteboard),
    teachingSequence: normalizeTeachingSequence(data.teaching_sequence),
    options: Array.isArray(data.options) ? data.options : [],
    // Champ dédié du minuteur de quiz — null si l'IA n'a pas posé de vraie question de quiz.
    quizQuestion: typeof data.quiz_question === "string" && data.quiz_question.trim()
      ? data.quiz_question.trim()
      : null,
  };
}