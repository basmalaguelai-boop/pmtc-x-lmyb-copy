// Campagne IA d'UN chapitre : parcours progressif en 3 étapes
// (Compréhension → Exercices → Défi). Le contenu dépend de la matière, du
// niveau, de la langue et du chapitre ; il s'appuie sur les documents réels de
// l'élève (cours déposé, fiche du chapitre, œuvre, programme officiel) et cite
// ses sources. Généré une seule fois puis réutilisé.

import { base44 } from "@/api/base44Client";
import { sharedOrGenerate, buildSharedKey } from "@/lib/sharedContent";
import { VISUAL_BLOCKS_DOC, pickVisualBlock } from "@/lib/campaignBlocks";

const PROGRESS_KEY = "pmtc_chapter_campaign_v1";

export const STAGES = [
  { id: "comprehension", name: "Compréhension", emoji: "📖", color: "#A685E2", subtitle: "Le cours essentiel du chapitre" },
  { id: "exercices", name: "Exercices", emoji: "✏️", color: "#F9A8D4", subtitle: "Quiz et associations" },
  { id: "defi", name: "Défi", emoji: "🏆", color: "#FFE169", subtitle: "Exercices plus difficiles" },
];

const SUBJECT_LABEL = {
  maths: "mathématiques",
  physique: "physique-chimie",
  spc: "physique-chimie",
  svt: "sciences de la vie et de la Terre",
  histgeo: "histoire-géographie",
  francais: "français",
  langues: "langues vivantes",
};

const LEVEL_LABEL = {
  "6e": "6ème", "5e": "5ème", "4e": "4ème", "3e": "3ème",
  "2nde": "2nde", "1re": "1ère", Ter: "Terminale", Terminale: "Terminale",
};

const LANGUAGE_LABEL = {
  english: "anglais", spanish: "espagnol", german: "allemand",
  italian: "italien", arabic: "arabe",
};

// Matières où une date ou un chiffre faux est disqualifiant : recherche web.
const WEB_SUBJECTS = new Set(["histgeo"]);
// Matières à raisonnement formel : modèle le plus solide pour les calculs.
const FORMAL_SUBJECTS = new Set(["maths", "physique", "spc", "svt"]);

function modelOptions(subject) {
  if (WEB_SUBJECTS.has(subject)) return { model: "gemini_3_1_pro", add_context_from_internet: true };
  if (FORMAL_SUBJECTS.has(subject)) return { model: "claude_sonnet_4_6" };
  return {};
}

export function campaignChapterKey(subject, level, chapter, language) {
  return `${subject}|${level}|${language || ""}|${chapter?.id ?? chapter?.title ?? "chapitre"}`;
}

function readAll() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}"); } catch { return {}; }
}

export function readChapterProgress(key) {
  return readAll()[key] || {};
}

export function isStageDone(key, stageId) {
  return Boolean(readChapterProgress(key)[stageId]);
}

export function markStageDone(key, stageId, score) {
  const all = readAll();
  const current = all[key] || {};
  all[key] = { ...current, [stageId]: { done: true, score: score ?? current[stageId]?.score ?? null } };
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
}

// Le parcours est progressif : une étape ne s'ouvre qu'après la précédente.
export function stageUnlocked(key, index) {
  if (index <= 0) return true;
  return isStageDone(key, STAGES[index - 1].id);
}

// ── Contexte réel du chapitre ────────────────────────────────────────────────
// Résolu une seule fois par chapitre (cours déposé, fiche, œuvre, documents,
// programme) puis partagé par les trois étapes.
const _contextCache = new Map();

// Contenu pédagogique déjà présent dans l'application pour ce chapitre
// (repères d'histoire, définitions, vocabulaire, arguments…) : il sert de socle
// quand aucun cours n'a été déposé.
const CHAPTER_DATA_KEYS = ["events", "definitions", "vocabulary", "arguments", "notions", "stickers", "methodo", "sequence", "oeuvres", "textes"];

function pickChapterData(chapter) {
  const out = {};
  CHAPTER_DATA_KEYS.forEach((k) => {
    const v = chapter?.[k];
    if (!v) return;
    if (typeof v === "string" && v.trim().length > 1) out[k] = v.slice(0, 1200);
    else if (Array.isArray(v) && v.length) out[k] = v.slice(0, 12);
    else if (typeof v === "object") out[k] = v;
  });
  return out;
}

async function chapterSources({ subject, level, chapter, language }) {
  const cacheKey = campaignChapterKey(subject, level, chapter, language);
  if (_contextCache.has(cacheKey)) return _contextCache.get(cacheKey);

  let data = { sources: [], context_text: "" };
  try {
    const res = await base44.functions.invoke("campaignChapterContext", {
      subject,
      level,
      language: language || "",
      chapter_id: chapter?.id ?? "",
      chapter_title: chapter?.title || "",
      topics: Array.isArray(chapter?.topics) ? chapter.topics : [],
      chapter_data: pickChapterData(chapter),
    });
    const payload = res?.data || res || {};
    if (Array.isArray(payload.sources)) {
      data = { sources: payload.sources, context_text: String(payload.context_text || "") };
    }
  } catch {
    // Sans contexte, la campagne reste possible mais ne citera aucune source.
  }
  _contextCache.set(cacheKey, data);
  return data;
}

function chapterContext({ subject, level, chapter, language }) {
  const topics = (chapter?.topics || []).filter(Boolean).join(", ");
  const lang = LANGUAGE_LABEL[language] || language || "";
  return [
    `Matière : ${SUBJECT_LABEL[subject] || subject}${subject === "langues" && lang ? ` (${lang})` : ""}.`,
    `Classe : ${LEVEL_LABEL[level] || level}.`,
    `Chapitre : « ${chapter?.title || ""} ».`,
    topics ? `Notions du chapitre : ${topics}.` : "",
  ].filter(Boolean).join(" ");
}

const SYSTEM = "Tu es un professeur exigeant et bienveillant. Tu ne traites QUE le chapitre demandé, avec le vocabulaire et les notations de la classe indiquée. Aucun contenu d'un autre chapitre. Réponds uniquement en JSON valide.";

const GROUNDING = `APPUI OBLIGATOIRE SUR LES DOCUMENTS FOURNIS :
- Les documents ci-dessous viennent de l'élève ou de son programme officiel. Tu t'appuies dessus EN PRIORITÉ : mêmes définitions, mêmes notations, mêmes méthodes, mêmes exemples que son cours.
- Si un document contredit une connaissance générale, tu suis le document.
- Si une notion demandée n'y figure pas, tu complètes avec le programme officiel de la classe sans changer les notations du cours.
- Tu n'inventes AUCUNE date, AUCUN chiffre, AUCUN nom d'auteur, AUCUNE citation : dans le doute, tu n'écris pas la donnée.
- "sources" : les identifiants [S1], [S2]… des documents réellement utilisés pour cette étape (au moins un dès qu'un document est fourni).`;

function documentsBlock(sources, contextText) {
  if (!sources.length) {
    return `DOCUMENTS FOURNIS : aucun document disponible pour ce chapitre.\nAppuie-toi sur le programme officiel de la classe et reste strictement dans le chapitre.`;
  }
  return `DOCUMENTS FOURNIS :\n${contextText}`;
}

const COMPREHENSION_SCHEMA = {
  type: "object",
  properties: {
    titre: { type: "string" },
    objectif: { type: "string" },
    sections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          titre: { type: "string" },
          contenu: { type: "string" },
          formule: { type: "string" },
          bloc_json: { type: "string" },
        },
        required: ["titre", "contenu"],
      },
    },
    a_retenir: { type: "array", items: { type: "string" } },
    exemple: {
      type: "object",
      properties: {
        enonce: { type: "string" },
        etapes: { type: "array", items: { type: "string" } },
        bloc_json: { type: "string" },
      },
      required: ["enonce", "etapes"],
    },
    sources: { type: "array", items: { type: "string" } },
  },
  required: ["titre", "sections", "a_retenir", "sources"],
};

const EXERCICES_SCHEMA = {
  type: "object",
  properties: {
    qcm: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          correct_index: { type: "number" },
          explication: { type: "string" },
        },
        required: ["question", "options", "correct_index"],
      },
    },
    relier: {
      type: "object",
      properties: {
        consigne: { type: "string" },
        paires: {
          type: "array",
          items: {
            type: "object",
            properties: { gauche: { type: "string" }, droite: { type: "string" } },
            required: ["gauche", "droite"],
          },
        },
      },
      required: ["consigne", "paires"],
    },
    sources: { type: "array", items: { type: "string" } },
  },
  required: ["qcm", "relier", "sources"],
};

const DEFI_SCHEMA = {
  type: "object",
  properties: {
    defis: {
      type: "array",
      items: {
        type: "object",
        properties: {
          titre: { type: "string" },
          enonce: { type: "string" },
          indice: { type: "string" },
          etapes: { type: "array", items: { type: "string" } },
          solution: { type: "string" },
        },
        required: ["enonce", "indice", "etapes", "solution"],
      },
    },
    sources: { type: "array", items: { type: "string" } },
  },
  required: ["defis", "sources"],
};

const str = (v) => (typeof v === "string" ? v.trim() : "");

// Identifiants renvoyés par l'IA → sources réellement disponibles.
function pickSources(ids, available) {
  const byId = new Map((available || []).map((s) => [String(s.id).toUpperCase(), s]));
  const used = [];
  (Array.isArray(ids) ? ids : []).forEach((raw) => {
    const id = String(raw || "").toUpperCase().replace(/[^S0-9]/g, "");
    const source = byId.get(id);
    if (source && !used.some((u) => u.id === source.id)) used.push(source);
  });
  return used;
}

function normalizeComprehension(raw, sources) {
  if (!raw || !Array.isArray(raw.sections) || !raw.sections.length) return null;
  return {
    titre: str(raw.titre),
    objectif: str(raw.objectif),
    sections: raw.sections
      .map((s) => ({
        titre: str(s?.titre),
        contenu: str(s?.contenu),
        formule: str(s?.formule).replace(/^\$+|\$+$/g, ""),
        bloc: pickVisualBlock(s?.bloc_json ?? s?.bloc),
      }))
      .filter((s) => s.titre && s.contenu)
      .slice(0, 6),
    a_retenir: (Array.isArray(raw.a_retenir) ? raw.a_retenir : []).map(str).filter(Boolean).slice(0, 6),
    exemple: raw.exemple && str(raw.exemple.enonce)
      ? {
        enonce: str(raw.exemple.enonce),
        etapes: (Array.isArray(raw.exemple.etapes) ? raw.exemple.etapes : []).map(str).filter(Boolean),
        bloc: pickVisualBlock(raw.exemple.bloc_json ?? raw.exemple.bloc),
      }
      : null,
    sources: pickSources(raw.sources, sources),
  };
}

function normalizeExercices(raw, sources) {
  if (!raw) return null;
  const qcm = (Array.isArray(raw.qcm) ? raw.qcm : [])
    .map((q) => {
      const options = (Array.isArray(q?.options) ? q.options : []).map(str).filter(Boolean).slice(0, 4);
      const correct = Number(q?.correct_index);
      if (!str(q?.question) || options.length < 2) return null;
      if (!Number.isInteger(correct) || correct < 0 || correct >= options.length) return null;
      return { question: str(q.question), options, correct_index: correct, explication: str(q.explication) };
    })
    .filter(Boolean)
    .slice(0, 6);
  const seenLeft = new Set();
  const seenRight = new Set();
  const paires = (Array.isArray(raw.relier?.paires) ? raw.relier.paires : [])
    .map((p) => ({ gauche: str(p?.gauche), droite: str(p?.droite) }))
    .filter((p) => {
      if (!p.gauche || !p.droite) return false;
      if (seenLeft.has(p.gauche) || seenRight.has(p.droite)) return false;
      seenLeft.add(p.gauche);
      seenRight.add(p.droite);
      return true;
    })
    .slice(0, 6);
  if (!qcm.length && paires.length < 2) return null;
  return {
    qcm,
    relier: paires.length >= 2 ? { consigne: str(raw.relier?.consigne) || "Relie chaque élément à sa réponse.", paires } : null,
    sources: pickSources(raw.sources, sources),
  };
}

function normalizeDefi(raw, sources) {
  if (!raw || !Array.isArray(raw.defis)) return null;
  const defis = raw.defis
    .map((d) => ({
      titre: str(d?.titre),
      enonce: str(d?.enonce),
      indice: str(d?.indice),
      etapes: (Array.isArray(d?.etapes) ? d.etapes : []).map(str).filter(Boolean),
      solution: str(d?.solution),
    }))
    .filter((d) => d.enonce && d.solution)
    .slice(0, 3);
  return defis.length ? { defis, sources: pickSources(raw.sources, sources) } : null;
}

// Contenu d'une étape, généré une seule fois pour ce chapitre (puis en cache).
export async function getChapterStageContent({ subject, level, chapter, stage, language = "" }) {
  const key = buildSharedKey(["campagne4", subject, level, language, chapter?.id ?? chapter?.title, stage]);
  const meta = { subject, level, topic: chapter?.title || "" };
  const { sources, context_text } = await chapterSources({ subject, level, chapter, language });
  const base = chapterContext({ subject, level, chapter, language });
  const docs = documentsBlock(sources, context_text);
  const llm = modelOptions(subject);

  if (stage === "comprehension") {
    return sharedOrGenerate({
      key, kind: "content", meta,
      generate: async () => {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `${SYSTEM}\n\n${base}\n\n${docs}\n\n${GROUNDING}\n\nRédige le COURS de ce chapitre pour l'élève : 3 à 4 sections courtes et progressives (définition, propriété/règle, méthode, application), un objectif en une phrase, 4 à 6 points « à retenir » de 12 mots maximum chacun, et UN exemple entièrement résolu étape par étape. Reprends les notations et les définitions des documents. Reste strictement dans ce chapitre.

RENDS LE COURS VISUEL — jamais un mur de texte :
- "contenu" : 2 à 3 phrases maximum, formules en LaTeX entre $…$.
- "bloc_json" : OBLIGATOIRE pour CHAQUE section, un bloc visuel que l'application dessine (calculs faits par le code, jamais par toi). C'est un TEXTE contenant un objet JSON de la forme exacte {"type": "...", "params": { ... }}, choisi UNIQUEMENT parmi cette liste :
${VISUAL_BLOCKS_DOC}
- "formule" (facultatif) : la formule clé de la section, en LaTeX sans les $.
- "exemple.bloc_json" : OBLIGATOIRE, un bloc visuel qui illustre l'exemple résolu, même forme.
- "exemple.etapes" : 4 à 6 étapes TRÈS courtes, chacune commençant par une étiquette de 2-3 mots suivie de « : » (ex. « Géométrie : ... », « Polarité : ... »), puis une seule phrase.
Respecte exactement les noms de champs de la liste : un bloc aux paramètres inexacts est ignoré.`,
          response_json_schema: COMPREHENSION_SCHEMA,
          ...llm,
        });
        return normalizeComprehension(res, sources);
      },
    });
  }

  if (stage === "exercices") {
    return sharedOrGenerate({
      key, kind: "content", meta,
      generate: async () => {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `${SYSTEM}\n\n${base}\n\n${docs}\n\n${GROUNDING}\n\nCrée des EXERCICES d'application sur ce chapitre, construits sur les notions et les notations des documents : 4 questions à choix multiples (4 options, une seule juste, avec explication) et un exercice de type « relier » avec 4 à 6 paires à associer (terme ↔ définition, donnée ↔ résultat, cause ↔ conséquence selon la matière). Difficulté progressive mais accessible.`,
          response_json_schema: EXERCICES_SCHEMA,
          ...llm,
        });
        return normalizeExercices(res, sources);
      },
    });
  }

  return sharedOrGenerate({
    key, kind: "content", meta,
    generate: async () => {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `${SYSTEM}\n\n${base}\n\n${docs}\n\n${GROUNDING}\n\nCrée 2 à 3 exercices PLUS DIFFICILES sur ce chapitre (type contrôle / examen, plusieurs étapes de raisonnement), appuyés sur les documents fournis. Pour chacun : un énoncé complet avec les données nécessaires, un indice qui ne donne pas la réponse, la résolution détaillée étape par étape, et la réponse finale avec l'unité.`,
        response_json_schema: DEFI_SCHEMA,
        ...llm,
      });
      return normalizeDefi(res, sources);
    },
  });
}

// ── Préparation à l'avance ───────────────────────────────────────────────────
// Dès qu'un chapitre est ouvert, ses trois étapes (cours, exercices, défi) sont
// générées une fois puis enregistrées comme contenu commun : l'élève n'attend
// plus à l'entrée d'une étape et retrouve EXACTEMENT le même contenu à chaque
// visite, sur n'importe quel appareil.
const _preparing = new Set();

export async function prefetchChapterCampaign({ subject, level, chapter, language = "" }) {
  const key = campaignChapterKey(subject, level, chapter, language);
  if (_preparing.has(key)) return;
  _preparing.add(key);
  for (const stage of STAGES) {
    try {
      await getChapterStageContent({ subject, level, chapter, stage: stage.id, language });
    } catch {
      // Échec ponctuel : l'étape se régénérera à son ouverture.
    }
  }
}