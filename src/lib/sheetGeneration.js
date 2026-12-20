import { useState, useEffect } from "react";
import { buildPromptAndSchema, getTemplate } from "@/lib/sheetTemplate";
import { base44 } from "@/api/base44Client";
import { buildSharedKey, readShared, writeShared } from "@/lib/sharedContent";
import { toast } from "sonner";

let _queue = []; // [{ id, card, status: 'loading'|'done', data }]
let _pendingOpen = null; // { card, data } — set when user clicks "Voir" on a done item
const _listeners = new Set();

// ── User-specific storage ──
let _userId = "anon";

export function setSheetUserId(id) {
  _userId = id || "anon";
}

function userPrefix() {
  return _userId ? `${_userId}_` : "";
}

function notify() {
  _listeners.forEach((fn) => fn(_queue));
}

function addGeneration(card) {
  const item = { id: Date.now() + Math.random(), card, status: "loading", data: null };
  _queue = [..._queue, item];
  notify();
  return item;
}

function updateGeneration(id, updates) {
  _queue = _queue.map((item) => (item.id === id ? { ...item, ...updates } : item));
  notify();
}

// ── Pending open — when user clicks "Voir" on a done item in the indicator ──
export function requestOpenSheet(card, data) {
  _pendingOpen = { card, data };
  _queue = [..._queue]; // new reference — triggers re-render so Library's useEffect fires
  notify();
}

export function consumePendingOpen() {
  const p = _pendingOpen;
  _pendingOpen = null;
  return p;
}

// Centralized key generator — ensures ALL sheet storage is user-specific
export function getSheetKeys(card) {
  const p = userPrefix();
  const base = `${card.subject}_${card.level}_${card.chapter}`.replace(/\s/g, "_");
  return {
    cache: `${p}gen_sheet_${base}`,
    saved: `${p}saved_sheet_${base}`,
    ann: `${p}sheet_ann_${base}`,
    html: `${p}sheet_html_${base}`,
    flashcards: `${p}flashcards_${base}`,
  };
}

function cacheKey(card) {
  return getSheetKeys(card).cache;
}

// Robust parsing: InvokeLLM may return an object, a stringified JSON, or a string
function parseResponse(res) {
  if (!res) return null;
  if (typeof res === "object" && !Array.isArray(res)) return res;
  if (typeof res === "string") {
    try { return JSON.parse(res); } catch {}
    const match = res.match(/\{[\s\S]*\}/);
    if (match) {
      try { return JSON.parse(match[0]); } catch {}
    }
  }
  return null;
}

function hasContent(data) {
  if (!data || typeof data !== "object") return false;
  return Object.values(data).some((v) => {
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === "string") return v.trim().length > 2;
    if (v && typeof v === "object") return Object.keys(v).length > 0;
    return false;
  });
}

function buildFallbackSheet(card) {
  const tpl = getTemplate(card.subject);
  const ch = card.chapter;
  const subj = card.subject;

  if (tpl === "hg") {
    return {
      sequence: ch,
      competences: [
        `Identifier et situer les repères essentiels liés à « ${ch} » (${subj}, ${card.level})`,
        `Raconter et expliquer les événements majeurs du chapitre`,
        `Analyser les causes, les conséquences et les enjeux`,
      ],
      reperes_spatiaux: ["Identifie les lieux clés mentionnés dans ton manuel", "Reporte-les sur une carte mentale pour les mémoriser"],
      reperes_temporels: ["Construis une frise chronologique avec les dates importantes du chapitre", "Repère les périodes de transition et les tournants"],
      acteurs: ["Identifie les personnages historiques centraux du chapitre", "Note leur rôle et leur impact sur les événements"],
      evenements_majeurs: [
        `Événement fondateur lié à « ${ch} » — sa date, lieu et contexte`,
        `Évolution et développement — comment la situation évolue`,
        `Conséquences et héritage — ce qui change après`,
      ],
      concepts: [
        { terme: ch, definition: `Notion centrale de ce chapitre en ${subj}. Recherche la définition précise dans ton manuel et reformule-la avec tes propres mots.` },
        { terme: "Causalité", definition: "Rapport de cause à effet entre deux événements. En histoire, on distingue les causes lointaines des causes immédiates." },
      ],
      axes_arguments: [
        { axe: "Causes et contexte", arguments: ["Les causes profondes — motivations économiques, sociales, politiques", "Le contexte immédiat — l'événement déclencheur"] },
        { axe: "Conséquences et impact", arguments: ["Les conséquences immédiates sur la population et le territoire", "L'héritage à long terme et la portée historique"] },
      ],
      erreurs_a_eviter: ["Confondre les dates — vérifie toujours la chronologie sur une frise", "Oublier de contextualiser — chaque événement a un contexte précis", "Négliger les conséquences à long terme"],
      problematique: `Quelles sont les causes, les conséquences et les enjeux de « ${ch} » en ${subj} (${card.level}) ?`,
      schema_type: "chronologie",
      schema_data: { etapes: [
        { titre: "Contexte", description: `Situation avant « ${ch} »` },
        { titre: "Événement déclencheur", description: "Le point de départ" },
        { titre: "Conséquences", description: "Ce qui change après" },
      ]},
    };
  }

  if (tpl === "math") {
    return {
      sequence: ch,
      competences: [`Maîtriser les définitions et propriétés du chapitre « ${ch} »`, `Savoir appliquer les théorèmes et formules`, `Résoudre des problèmes en suivant une démarche structurée`],
      priorites_theoremes: ["Apprends par cœur les énoncés des théorèmes et propriétés du chapitre", "Comprends les hypothèses nécessaires avant d'appliquer un théorème", "Vérifie toujours les conditions d'application"],
      formules: [{ nom: "Formule clé du chapitre", expression: "À extraire du cours", exemple: `Applique la formule avec des valeurs numériques simples pour vérifier ta compréhension` }],
      questions_types: [{ question: `Question type sur « ${ch} »`, etapes: ["Lis attentivement l'énoncé et identifie les données", "Choisis la formule ou le théorème approprié", "Applique la méthode en justifiant chaque étape", "Vérifie le résultat et conclus"] }],
      schema_type: "tableau",
      schema_data: { colonnes: ["Notion", "Description"], lignes: [[ch, `Concept central du chapitre en ${subj}`]] },
      processus_algo: `Réfléchis à comment tu pourrais automatiser la résolution avec un programme.`,
      erreurs_a_eviter: ["Oublier les unités dans le résultat final", "Ne pas vérifier les hypothèses avant d'appliquer un théorème", "Sauter des étapes dans la rédaction", "Confondre les notations"],
    };
  }

  if (tpl === "svt") {
    return {
      sequence: ch,
      competences: [`Comprendre les mécanismes et processus liés à « ${ch} »`, `Savoir expliquer un phénomène scientifique avec un vocabulaire précis`, `Analyser des documents scientifiques et formuler des hypothèses`],
      proprietes_cles: ["Identifie les mécanismes principaux expliqués dans le chapitre", "Comprends les relations de cause à effet entre les phénomènes", "Mémorise le vocabulaire scientifique spécifique"],
      notions_definitions: [
        { terme: ch, definition: `Phénomène ou concept central du chapitre en ${subj}. Consulte ton manuel pour la définition scientifique complète.` },
        { terme: "Hypothèse", definition: "Supposition vérifiable proposée pour expliquer un phénomène. Elle doit être testée par l'expérience." },
      ],
      questions_types: [{ question: `Explique le mécanisme de « ${ch} »`, etapes_reponse: ["Définis les termes scientifiques de la question", "Décris le mécanisme étape par étape", "Utilise un schéma pour illustrer", "Conclus en rappelant l'impact du phénomène"] }],
      formules: ["Identifie les relations mathématiques du chapitre si applicables"],
      schema_type: "flowchart",
      schema_data: { etapes: [{ titre: "Situation initiale", description: "État de départ" }, { titre: "Mécanisme", description: `Processus de « ${ch} »` }, { titre: "Résultat", description: "État final" }] },
      erreurs_a_eviter: ["Utiliser un vocabulaire imprécis ou vague", "Confondre corrélation et causalité", "Oublier de schématiser — un schéma vaut mille mots en SVT"],
    };
  }

  return {
    sequence: ch,
    competences: [`Maîtriser les notions littéraires liées à « ${ch} »`, `Savoir analyser un texte en mobilisant le vocabulaire du chapitre`, `Rédiger un développement structuré et argumenté`],
    definitions: [
      { terme: ch, definition: `Notion littéraire centrale de ce chapitre en ${subj}. Reformule la définition avec tes propres mots et trouve des exemples dans les textes étudiés.` },
      { terme: "Figures de style", definition: "Procédés stylistiques qui enrichissent le texte (métaphore, comparaison, antithèse, etc.)." },
    ],
    arguments_principaux: [`Le chapitre « ${ch} » aborde des enjeux essentiels en ${subj}`, "L'analyse des textes permet de comprendre les intentions de l'auteur", "La maîtrise du vocabulaire technique est indispensable pour argumenter"],
    methode_redaction: ["Introduction : présente le sujet et la problématique", "Développement : 2-3 arguments avec des exemples précis", "Transition entre chaque partie", "Conclusion : synthétise et ouvre"],
    exemples_oeuvres: [{ titre: "Œuvres au programme", auteur: "Divers", pertinence: "Consulte les œuvres étudiées en classe qui illustrent le chapitre" }],
    schema_type: "mindmap",
    schema_data: { central: ch, branches: [{ titre: "Définition", description: `Notion clé de ${ch}` }, { titre: "Exemples", description: "Textes et œuvres" }, { titre: "Méthode", description: "Analyse et rédaction" }] },
    erreurs_a_eviter: ["Paraphraser le texte au lieu de l'analyser", "Oublier de citer le texte pour appuyer tes arguments", "Ne pas structurer la réponse", "Utiliser un vocabulaire imprécis ou familier"],
  };
}

// ── Core generation logic (shared by single + batch) ──
async function generateSheetData(card) {
  // Une fiche est identique pour tous les élèves d'une même matière/niveau/chapitre :
  // on sert d'abord la version préparée, sinon on la génère une fois puis on la partage.
  const sharedKey = buildSharedKey(["sheet", card.subject, card.level, card.chapter]);
  const prepared = await readShared(sharedKey);
  if (prepared) return prepared;

  const { prompt, schema } = buildPromptAndSchema(card);
  let data = null;
  try {
    const res = await base44.integrations.Core.InvokeLLM({ prompt, model: "gemini_3_flash", add_context_from_internet: true, response_json_schema: schema });
    data = parseResponse(res);
    if (!hasContent(data)) {
      const res2 = await base44.integrations.Core.InvokeLLM({ prompt, model: "claude_sonnet_4_6", response_json_schema: schema });
      data = parseResponse(res2);
    }
  } catch {
    data = null;
  }
  // Une fiche de secours (générique) n'est jamais enregistrée comme contenu commun.
  if (!hasContent(data)) return buildFallbackSheet(card);

  await writeShared(sharedKey, "sheet", data, {
    subject: card.subject,
    level: card.level,
    topic: card.chapter,
  });
  return data;
}

// ── Single sheet generation ──
export function startGeneration(card) {
  const key = cacheKey(card);
  try {
    const cached = localStorage.getItem(key);
    if (cached) {
      const data = JSON.parse(cached);
      saveSheet(card, data);
      const item = addGeneration(card);
      updateGeneration(item.id, { status: "done", data });
      return;
    }
  } catch {}

  const item = addGeneration(card);

  generateSheetData(card).then((data) => {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
    saveSheet(card, data); // AUTO-SAVE
    updateGeneration(item.id, { status: "done", data });
    toast.success(`Fiche prête ! 👏 — ${card.chapter}`, { duration: 5000 });
  });
}

// ── Batch generation — multiple sheets in background ──
export async function startBatchGeneration(cards) {
  const toGenerate = cards.filter((card) => !getSavedSheet(card));

  if (toGenerate.length === 0) {
    toast.info("Toutes ces fiches sont déjà sauvegardées ! ✅");
    return;
  }

  for (const card of toGenerate) {
    const item = addGeneration(card);

    const data = await generateSheetData(card);
    const key = cacheKey(card);
    try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
    saveSheet(card, data); // auto-save each sheet immediately

    updateGeneration(item.id, { status: "done", data });
  }

  toast.success(`${toGenerate.length} fiche${toGenerate.length > 1 ? "s" : ""} générée${toGenerate.length > 1 ? "s" : ""} ! 👏`, { duration: 5000 });
}

export function clearSheetState() {
  _queue = [];
  notify();
}

// ── Persistent save — fiches saved to the user's library ──
function savedKey(card) {
  return getSheetKeys(card).saved;
}

export function saveSheet(card, data) {
  try {
    localStorage.setItem(savedKey(card), JSON.stringify(data));
  } catch {}
}

export function getSavedSheet(card) {
  try {
    const raw = localStorage.getItem(savedKey(card));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function useSheetGeneration() {
  const [queue, setQueue] = useState(_queue);
  useEffect(() => {
    _listeners.add(setQueue);
    return () => {
      _listeners.delete(setQueue);
    };
  }, []);
  return queue;
}