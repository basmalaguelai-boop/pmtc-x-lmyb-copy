import { base44 } from "@/api/base44Client";

// Passerelle entre l'interface de tutorat existante et l'agent « Tuteur visuel ».
// L'agent est la source de vérité : ses outils écrivent l'état côté serveur, et
// l'application relit cet état pour dessiner la carte et le visuel courant.

const BUSY = new Set(["pending", "running", "in_progress", "queued"]);
// Un outil peut rester « en cours » sans jamais se terminer (agent interrompu).
// Passé ce délai après la stabilisation du texte, on n'attend plus : mieux vaut
// une carte un peu en retard qu'un chat qui ne répond jamais.
const TOOL_GRACE_MS = 15000;

const toolBusy = (message) =>
  (message?.tool_calls || []).some((tc) => BUSY.has(String(tc?.status || "").toLowerCase()));

export function currentTutorSessionId() {
  try {
    return new URLSearchParams(window.location.search).get("session") || "";
  } catch {
    return "";
  }
}

function readVkey() {
  try {
    return new URLSearchParams(window.location.search).get("vkey") || "";
  } catch {
    return "";
  }
}

// La clé de séance est écrite dans l'URL (?vkey=…) : un rechargement retrouve
// exactement la même séance de tuteur visuel, donc la carte, la question en
// attente et les acquis.
function writeVkey(key) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set("vkey", key);
    window.history.replaceState({}, "", url.toString());
  } catch {
    /* URL non modifiable : la clé reste en mémoire */
  }
}

// Reprise depuis l'historique : la clé enregistrée avec la session de tutorat
// réactive exactement la même séance de tuteur visuel (carte, question, acquis).
export function applyVisualSessionKey(key) {
  if (key) writeVkey(key);
}

// Clé stable de séance : la session de tutorat ouverte, sinon un identifiant
// créé au montage du chat et conservé dans l'URL.
export function createVisualSessionKey() {
  // La clé déjà présente dans l'URL fait foi : elle survit à l'apparition de
  // l'identifiant de session, donc au rechargement en cours de séance.
  const existing = readVkey();
  if (existing) return existing;
  const urlId = currentTutorSessionId();
  if (urlId) return `tutor-${urlId}`;
  let key = "";
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) key = `draft-${crypto.randomUUID()}`;
  } catch {
    /* pas de crypto : repli ci-dessous */
  }
  if (!key) key = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  writeVkey(key);
  return key;
}

export async function loadVisualTutorContext({ sessionKey, subject, level, tutorSessionId, specialties, options, track, academicYear, courseText, chapter, objective }) {
  const res = await base44.functions.invoke("tutorGetLearningContext", {
    session_key: sessionKey,
    subject: subject || "",
    level: level || "",
    tutor_session_id: tutorSessionId || currentTutorSessionId(),
    specialties: Array.isArray(specialties) ? specialties : [],
    options: Array.isArray(options) ? options : [],
    track: track || "",
    academic_year: academicYear || "",
    course_text: courseText || "",
    chapter: chapter || "",
    objective: objective || "",
  });
  return res?.data || null;
}

// Délai de stabilité : le texte doit rester identique pendant ce temps avant
// d'être accepté. Assez court pour répondre vite, assez long pour ne jamais
// couper une réponse en cours d'écriture.
const STABLE_MS = 700;

// Attend la fin du tour de l'agent. Deux canaux : le flux temps réel et une
// relecture périodique de la conversation (si un événement est manqué).
function waitForAssistantReply(conversationId, baseline = 0, timeoutMs = 180000) {
  return new Promise((resolve) => {
    let finished = false;
    let unsubscribe = () => {};
    let lastContent = null;
    let settleTimer = null;
    let busySince = 0;

    const finish = (result) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      clearTimeout(settleTimer);
      clearInterval(poll);
      try { unsubscribe(); } catch { /* déjà fermé */ }
      resolve(result);
    };

    const inspect = (messages) => {
      if (finished) return;
      const msgs = Array.isArray(messages) ? messages : [];
      let index = -1;
      for (let i = msgs.length - 1; i >= 0; i -= 1) {
        if (msgs[i]?.role === "assistant") { index = i; break; }
      }
      if (index < 0 || index < baseline) return; // réponse d'un tour précédent
      const content = String(msgs[index].content || "").trim();
      if (!content) return;
      if (content !== lastContent) {
        // Le tour écrit encore : on relance le minuteur de stabilité au lieu
        // d'attendre une seconde observation par sondage (2,5 s de perdus).
        lastContent = content;
        busySince = 0;
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => inspect(msgs), STABLE_MS);
        return;
      }
      // Texte stable. Les outils (carte, tableau, question) peuvent néanmoins
      // écrire l'état APRÈS le texte : tant qu'ils travaillent, on attend, sinon
      // la réponse serait validée avant que le visuel ne soit à jour.
      if (toolBusy(msgs[index])) {
        if (!busySince) busySince = Date.now();
        if (Date.now() - busySince < TOOL_GRACE_MS) {
          clearTimeout(settleTimer);
          settleTimer = setTimeout(() => inspect(msgs), STABLE_MS);
          return;
        }
      }
      finish({ content, messages: msgs, pendingTools: toolBusy(msgs[index]) });
    };

    const timer = setTimeout(() => finish({ error: "timeout" }), timeoutMs);
    const poll = setInterval(async () => {
      try {
        const conv = await base44.agents.getConversation(conversationId);
        inspect(conv?.messages);
      } catch {
        /* nouvelle tentative au prochain passage */
      }
    }, 1000);

    try {
      const stop = base44.agents.subscribeToConversation(conversationId, (data) => inspect(data?.messages));
      if (typeof stop === "function") unsubscribe = stop;
    } catch {
      /* la relecture périodique suffit */
    }
  });
}

// Empreinte compacte de l'état : deux lectures identiques = les outils de
// l'agent ont fini d'écrire la carte, le tableau et la question en attente.
function contextSignature(context) {
  const session = context?.session || {};
  const state = context?.state || {};
  const nodes = state.mindmap?.nodes || [];
  return [
    session.revision ?? 0,
    session.step || "",
    session.pending_question?.text || "",
    nodes.length,
    nodes.map((n) => `${n.id}:${n.status || ""}:${(n.label || "").length}:${(n.detail || "").length}`).join(","),
    (state.mindmap?.edges || []).length,
    (state.visuals || []).length,
    state.current_visual_id || "",
    (state.revealed_elements || []).length,
  ].join("|");
}

// L'état pédagogique fait foi côté serveur, mais il peut encore bouger juste
// après le texte : on relit jusqu'à ce que deux lectures successives donnent
// exactement le même état. Le chat et le visuel restent ainsi synchronisés.
async function readStableContext(sessionKey, { attempts = 4, delayMs = 280 } = {}) {
  let previous = null;
  let last = null;
  for (let i = 0; i < attempts; i += 1) {
    const context = await loadVisualTutorContext({ sessionKey }).catch(() => null);
    if (context?.session) {
      last = context;
      const signature = contextSignature(context);
      if (signature === previous) return context;
      previous = signature;
    }
    if (i < attempts - 1) await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  return last;
}

export async function runVisualTutorTurn({ context, sessionKey, userText, viewMode, pedagoMode }) {
  const session = context?.session;
  if (!session?.id) throw new Error("Séance Tuteur visuel introuvable");

  let conversationId = session.agent_conversation_id || "";
  let conversation = null;

  if (conversationId) {
    conversation = await base44.agents.getConversation(conversationId).catch(() => null);
  }

  if (!conversation) {
    conversation = await base44.agents.createConversation({
      agent_name: "tuteur_visuel",
      metadata: {
        name: session.title || "Séance Tuteur visuel",
        description: sessionKey,
      },
    });
    conversationId = conversation.id;
    await base44.functions
      .invoke("tutorSaveCheckpoint", { session_id: session.id, agent_conversation_id: conversationId })
      .catch(() => {});
  }

  // La conversation vient déjà d'être lue : inutile de la relire une seconde
  // fois juste pour compter les messages (un aller-retour de gagné par tour).
  const baseline = Array.isArray(conversation?.messages) ? conversation.messages.length : 0;

  // L'agent n'a aucun autre canal pour recevoir les identifiants de séance :
  // une ligne technique en tête de message les lui transmet (jamais affichée).
  const outil = viewMode === "whiteboard" ? "tableau" : "carte_mentale";
  const header = `[séance: session_key=${sessionKey}; session_id=${session.id}; matière=${session.subject || "?"}; classe=${session.level || "?"}; voie=${session.track || "?"}; spécialités=${(session.specialties || []).join(" / ") || "aucune"}; chapitre=${session.chapter || "-"}; objectif=${session.objective || "-"}; outil=${outil}; mode=${pedagoMode || "explique"}]`;
  await base44.agents.addMessage(conversation, { role: "user", content: `${header}\n${userText}` });

  const reply = await waitForAssistantReply(conversationId, baseline);
  if (reply?.error === "timeout") throw new Error("timeout");

  // L'état pédagogique fait foi côté serveur : on le relit après le tour, et
  // seulement une fois stabilisé (les derniers outils écrivent parfois après
  // le texte). Le chat et la carte/le tableau arrivent ainsi ensemble.
  const fresh = await readStableContext(sessionKey);
  return { reply: reply?.content || "", context: fresh, pendingTools: Boolean(reply?.pendingTools) };
}

// État serveur → format attendu par la carte mentale existante.
// Les nœuds déjà affichés sont comparés à l'état serveur : un changement de
// libellé, de détail, de statut ou de parent est propagé (update_nodes), sinon
// la carte garderait un état périmé et les branches sembleraient figées.
export function toMindmapUpdate(context, existingNodes = []) {
  const existing = new Map((existingNodes || []).map((n) => [n.id, n]));
  const nodes = context?.state?.mindmap?.nodes || [];
  const edges = context?.state?.mindmap?.edges || [];

  // Un visuel du serveur est rattaché à sa branche (attached_to) : la carte
  // l'affiche donc SUR la branche concernée, jamais dans une bulle isolée.
  const blocksByNode = new Map();
  (context?.state?.visuals || []).forEach((v) => {
    if (!v?.attached_to || !v?.type) return;
    blocksByNode.set(v.attached_to, { type: v.type, params: v.params || {} });
  });
  const blockKey = (b) => (b ? `${b.type}:${JSON.stringify(b.params || {})}` : "");

  const add_nodes = [];
  const update_nodes = [];

  for (const n of nodes) {
    const current = existing.get(n.id);
    const block = blocksByNode.get(n.id) || null;
    if (!current) {
      add_nodes.push({
        id: n.id,
        data: {
          label: n.label,
          type: n.type || "concept",
          parentId: n.parent_id || null,
          description: n.detail || "",
          status: n.status || "announced",
          ...(block ? { block } : {}),
        },
      });
      continue;
    }
    const data = current.data || {};
    const patch = {};
    if (n.label && n.label !== data.label) patch.label = n.label;
    if ((n.detail || "") !== (data.description || "")) patch.description = n.detail || "";
    if ((n.status || "announced") !== (data.status || "announced")) patch.status = n.status || "announced";
    if ((n.parent_id || null) !== (data.parentId || null)) patch.parentId = n.parent_id || null;
    if (n.type && n.type !== data.type) patch.type = n.type;
    if (blockKey(block) !== blockKey(data.block)) patch.block = block;
    if (Object.keys(patch).length) update_nodes.push({ id: n.id, data: patch });
  }

  // Seules les arêtes dont les deux extrémités existent côté client sont utiles.
  const knownIds = new Set([...existing.keys(), ...add_nodes.map((n) => n.id)]);
  return {
    add_nodes,
    add_edges: edges
      .filter((e) => knownIds.has(e.source) && knownIds.has(e.target))
      .map((e) => ({ id: e.id, source: e.source, target: e.target, label: e.label || "" })),
    update_nodes,
  };
}

// Carte de secours : l'agent n'écrit parfois aucun nœud (ou un seul). La carte
// resterait alors vide ou réduite à une bulle. On construit la structure à partir
// de sa réponse : une notion centrale et 3 à 5 branches réelles. Si le canevas a
// déjà un centre, les branches s'y rattachent (jamais deux centres).
export async function buildMindmapFromReply({ reply, subject, courseName, existingNodes = [] }) {
  const text = String(reply || "").trim();
  if (text.length < 60) return null;
  const res = await base44.integrations.Core.InvokeLLM({
    prompt: `Voici l'explication donnée par un professeur à son élève${subject ? ` en ${subject}` : ""}${courseName ? ` (chapitre : ${courseName})` : ""} :

"""${text.slice(0, 2500)}"""

Extrais-en la STRUCTURE des idées, sans rien inventer qui ne figure dans le texte :
- "notion" : la notion centrale traitée, en 2 à 4 mots ;
- "branches" : 3 à 5 idées principales, dans l'ordre de l'explication, chacune avec "label" (1 à 4 mots, vocabulaire exact du cours) et "detail" (une phrase qui résume ce qui est dit) ;
- "parent_index" : 0 pour une branche reliée directement au centre, ou le numéro (1, 2…) d'une branche précédente pour une sous-branche.
Aucune salutation, aucune question, aucun commentaire : uniquement la structure.`,
    response_json_schema: {
      type: "object",
      properties: {
        notion: { type: "string" },
        branches: {
          type: "array",
          items: {
            type: "object",
            properties: {
              label: { type: "string" },
              detail: { type: "string" },
              parent_index: { type: "number" },
            },
            required: ["label"],
          },
        },
      },
      required: ["notion", "branches"],
    },
  });

  const notion = String(res?.notion || "").trim();
  const branches = (Array.isArray(res?.branches) ? res.branches : [])
    .map((b) => ({ label: String(b?.label || "").trim(), detail: String(b?.detail || "").trim(), parent: Number(b?.parent_index) || 0 }))
    .filter((b) => b.label)
    .slice(0, 5);
  if (!notion || !branches.length) return null;

  // Centre déjà présent sur le canevas : les branches s'y accrochent.
  const known = (existingNodes || []).filter((n) => n?.id);
  const existingRoot = known.find((n) => (n.data?.type || "") === "topic") || known[0] || null;
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const taken = new Set(known.map((n) => norm(n.data?.label)));

  const ROOT = existingRoot?.id || "mm_root";
  // Indices d'origine → identifiants, pour que les sous-branches gardent leur
  // parent même après l'écartement des libellés déjà présents.
  const kept = branches.map((b, i) => ({ b, orig: i + 1 })).filter(({ b }) => !taken.has(norm(b.label)));
  const idOf = new Map(kept.map(({ orig }) => [orig, `mm_${orig}`]));
  const nodes = kept.map(({ b, orig }) => ({
    id: `mm_${orig}`,
    data: {
      label: b.label,
      type: "concept",
      parentId: (b.parent > 0 && idOf.get(b.parent)) || ROOT,
      description: b.detail,
      status: "explained",
    },
  }));
  if (!nodes.length) return null;

  const add_nodes = existingRoot
    ? nodes
    : [{ id: ROOT, data: { label: notion, type: "topic", parentId: null, description: "", status: "explained" } }, ...nodes];
  const add_edges = nodes.map((n) => ({
    id: `mm_e_${n.data.parentId}_${n.id}`,
    source: n.data.parentId,
    target: n.id,
    label: "",
  }));
  return { add_nodes, add_edges, update_nodes: [] };
}

// État serveur → carte du Tableau (bloc rendu par le registre existant).
export function toWhiteboard(context) {
  const session = context?.session;
  if (!session) return null;
  const visuals = context?.state?.visuals || [];
  const current =
    visuals.find((v) => v.id === context?.state?.current_visual_id) ||
    visuals[visuals.length - 1] ||
    null;

  return {
    title: current?.title || session.objective || session.chapter || session.subject || "Séance",
    bullets: Array.isArray(session.key_points) ? session.key_points : [],
    block: current ? { type: current.type, params: current.params } : null,
    // Branche à laquelle le schéma appartient : la carte l'y accroche.
    attached_to: current?.attached_to || null,
    // Identité stable du visuel : le Tableau met à jour la MÊME carte quand le
    // serveur complète le visuel, au lieu d'en empiler une copie par tour.
    visual_id: current?.id || null,
    revealed: Array.isArray(context?.state?.revealed_elements) ? context.state.revealed_elements : [],
    formula: null,
    schema: null,
    table: null,
    visualization: null,
  };
}

export function hasPendingQuestion(context) {
  return Boolean(context?.session?.pending_question?.text);
}