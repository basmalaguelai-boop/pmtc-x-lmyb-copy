// RAG du Tuteur IA des Œuvres au Programme.
// Le texte est extrait page par page côté serveur (les PDF sont hébergés hors
// CORS) : chaque extrait porte son numéro de page réel, ce qui permet de citer
// [p. 14] et d'ouvrir la preuve dans le lecteur de source.

import { base44 } from "@/api/base44Client";
import { extractBookText } from "./pdfTextExtractor";

const pageCache = new Map();

// Charge (et garde en mémoire) le texte paginé d'une œuvre.
export async function loadBookPages(book) {
  if (!book?.pdfUrl) return { pages: [], available: false, numPages: 0 };
  if (pageCache.has(book.id)) return pageCache.get(book.id);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const absoluteUrl = /^https?:/i.test(book.pdfUrl)
    ? book.pdfUrl
    : new URL(book.pdfUrl, origin || "http://localhost").href;

  let data = { pages: [], available: false, numPages: 0 };
  try {
    const res = await base44.functions.invoke("getOeuvrePages", {
      pdfUrl: absoluteUrl,
      origin,
      maxPages: 60,
    });
    const d = res?.data || {};
    if (d.available && Array.isArray(d.pages) && d.pages.length) {
      data = { pages: d.pages, available: true, numPages: d.numPages || d.pages.length };
    }
  } catch { /* le PDF reste introuvable côté serveur */ }

  if (!data.available) {
    const res = await extractBookText(absoluteUrl, { maxPages: 60 });
    data = { pages: res.pages || [], available: !!res.available, numPages: res.numPages || 0 };
  }

  pageCache.set(book.id, data);
  return data;
}

const STOPWORDS = new Set([
  "dans", "avec", "pour", "cette", "quel", "quelle", "quels", "quelles", "comment",
  "pourquoi", "entre", "plus", "sans", "leurs", "elles", "nous", "vous", "tout",
  "tous", "toute", "mais", "donc", "alors", "etre", "avoir", "fait", "faire",
  "aussi", "comme", "celle", "celui", "dont", "vers", "chez", "leur", "sont",
  "peut", "quoi", "page", "livre", "oeuvre", "explique", "analyse", "donne",
]);

function normalize(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function tokens(question) {
  return normalize(question)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3 && !STOPWORDS.has(w));
}

// Sélectionne les pages utiles : les plus pertinentes pour la question, puis
// un balayage régulier de l'ouvrage pour ne pas perdre le contexte global.
export function buildPageContext(pages, question, { maxChars = 15000 } = {}) {
  const withText = (pages || []).filter((p) => p.text && p.text.length > 20);
  if (!withText.length) return { context: "", usedPages: [] };

  const words = tokens(question);
  const scored = withText
    .map((p) => {
      const t = normalize(p.text);
      let score = 0;
      words.forEach((w) => { if (t.includes(w)) score += 1; });
      return { page: p, score };
    })
    .sort((a, b) => b.score - a.score);

  const selected = new Set();
  let used = 0;
  const add = (p) => {
    if (selected.has(p.pageNumber)) return;
    const cost = p.text.length + 14;
    if (used + cost > maxChars) return;
    selected.add(p.pageNumber);
    used += cost;
  };

  scored.forEach(({ page, score }) => { if (score > 0) add(page); });
  const step = Math.max(1, Math.floor(withText.length / 10));
  for (let i = 0; i < withText.length; i += step) add(withText[i]);
  withText.forEach(add);

  const context = withText
    .filter((p) => selected.has(p.pageNumber))
    .sort((a, b) => a.pageNumber - b.pageNumber)
    .map((p) => `[p. ${p.pageNumber}] ${p.text}`)
    .join("\n\n");

  return { context, usedPages: [...selected].sort((a, b) => a - b) };
}

// Réponse structurée : le badge de page est porté par la DONNÉE (point.page),
// jamais par le texte libre du modèle — les puces [p. X] sont donc toujours rendues.
export const TUTOR_SCHEMA = {
  type: "object",
  properties: {
    points: {
      type: "array",
      items: {
        type: "object",
        properties: {
          concept: { type: "string" },
          analysis: { type: "string" },
          quote: { type: "string" },
          kind: { type: "string", enum: ["notion", "citation", "methode"] },
          location: { type: "string" },
          page: { type: "number" },
        },
        required: ["concept", "analysis", "location"],
      },
    },
  },
  required: ["points"],
};

export function buildTutorPrompt(book, context, usedPages, history, question) {
  const hist = (history || [])
    .map((m) => `${m.role === "user" ? "Élève" : "Tuteur"}: ${m.content}`)
    .join("\n\n");

  const hasText = Boolean(context);

  const sourceBlock = hasText
    ? `═══════ TEXTE INDEXÉ DE L'ŒUVRE (découpé par page — SOURCE UNIQUE) ═══════
Chaque bloc commence par [p. N] : N est le numéro de page du PDF. Pages citables, et elles seules : ${usedPages.join(", ")}.

${context}
`
    : `═══════ AUCUN TEXTE PAGE-À-PAGE DISPONIBLE ═══════
Le PDF n'a pas pu être indexé. Appuie-toi sur ta connaissance de l'œuvre et sur la fiche ci-dessus.
Aucun numéro de page n'existe : mets TOUJOURS "page": 0 et repère chaque passage par son lieu dans la pièce ou le livre ("Prologue", "Scène 3", "Acte II, scène 4", "Chapitre 5").
`;

  return `Tu es le TUTEUR IA des Œuvres au Programme, professeur de lettres et de philosophie.
L'élève travaille sur « ${book.title} » de ${book.author} (${book.year}), niveau ${book.level}.
Genre : ${book.genre}. Thèmes au programme : ${(book.keyThemes || []).join(", ")}.
${book.summary ? `Résumé de référence : ${book.summary}` : ""}

${sourceBlock}
═══════ FORMAT IMPOSÉ : PUCES AÉRÉES, JAMAIS DE PAVÉ (réponse INVALIDE sinon) ═══════
1. INTERDIT : paragraphe rédigé, phrases enchaînées, réponse monolithique. AUTORISÉ : uniquement des puces courtes, une idée par puce.
2. Chaque puce suit EXACTEMENT cet ordre : CONCEPT (2 à 5 mots) ➔ ANALYSE courte (20 mots maximum) ➔ CITATION littérale du texte ➔ page.
3. La citation est recopiée mot pour mot dans le champ "quote", sans guillemets. Sa page vient OBLIGATOIREMENT de la liste citable ci-dessus : n'invente jamais un numéro de page.
4. AUCUN surlignage dans le texte : "concept" et "analysis" sont du texte BRUT — pas de **, pas de _, pas de MAJUSCULES d'insistance, jamais un mot isolé mis en avant. Seule la CITATION EXACTE du livre ("quote") est mise en valeur par l'application, d'un bloc homogène (une phrase entière). Le champ "kind" ne sert qu'à classer la puce :
   - "notion" : définition, notion clé, procédé littéraire nommé
   - "citation" : commentaire de citation, figure de style, analyse stylistique
   - "methode" : méthode, thèse, usage en dissertation ou en commentaire
5. 4 à 6 puces au total, aucune répétition, vocabulaire du niveau ${book.level}, aucune mention d'IA.
6. Si l'élève demande un passage absent du texte fourni, dis-le dans l'analyse d'une puce, sans citer de faux passage.
7. Le champ "location" donne TOUJOURS le repère textuel exact du passage, au format court et vérifiable : "Prologue", "Scène 3", "Acte II, scène 4", "Chapitre 5". ${hasText
      ? `Il complète "page" et reste court.`
      : `Quand la pièce n'a pas de découpage en scènes (Antigone), nomme la partie précise : "Prologue", "Tirade d'Antigone", "Face-à-face avec Créon", "Dénouement" — jamais "scène unique" ni "dialogue central". Aucune page n'existe : "page" vaut 0 et c'est "location" qui sert de badge.`}

HISTORIQUE :
${hist || "(début de la conversation)"}

QUESTION DE L'ÉLÈVE : ${question}

Réponds UNIQUEMENT avec ce JSON, sans texte autour :
{
  "points": [
    {
      "concept": "Nom de la notion ou de l'idée (2 à 5 mots)",
      "analysis": "Analyse courte, 20 mots maximum",
      "quote": "citation exacte recopiée du texte, sans guillemets, 25 mots maximum",
      "kind": "notion",
      "location": "Acte II, scène 3",
      "page": ${hasText ? usedPages[0] || 1 : 0}
    }
  ]
}
CONTRAINTES DU JSON :
- 4 à 6 objets dans "points", un seul niveau, dans l'ordre du devoir.
- "location" OBLIGATOIRE, court et vérifiable : "Prologue", "Scène 3", "Acte II, scène 4", "Chapitre 5". Pièce sans scènes : nomme la partie ("Prologue", "Tirade d'Antigone", "Face-à-face avec Créon", "Dénouement"). Jamais "scène unique", "dialogue central" ou "moment clé". Varie d'une puce à l'autre : deux puces au maximum partagent le même repère.
- "page" : ${hasText
    ? `un numéro de la liste citable (${usedPages.join(", ")}), jamais autre chose.`
    : `0 sur chaque puce, puisqu'aucune page n'est indexée. N'invente jamais 1, 2, 3…`}
- "kind" vaut exactement "notion", "citation" ou "methode" (répartis sur la réponse).
- "quote" reprend mot pour mot le passage (pour le surlignage crème et le lecteur de source) ; aucune citation tronquée à un mot.
- Aucun numéro [p. X] dans les chaînes : le badge est ajouté par l'application à partir de "location" et "page".`;
}

// Garantit un badge après chaque citation : complète celles que le modèle
// aurait laissées sans [p. N] avec la page déclarée dans "sources".
export function enforceCitations(reply, sources = []) {
  let text = String(reply || "")
    .replace(/\[\[\s*p\.?\s*(\d+)\s*\]\]/gi, "[p. $1]")
    .replace(/\(\s*(?:p|page)\.?\s*(\d+)\s*\)/gi, "[p. $1]")
    .replace(/\s*\[p\.\s*(\d+)\]/gi, " [p. $1]");

  const pages = (sources || []).map((s) => Number(s.page)).filter((n) => Number.isFinite(n));
  if (!pages.length) return text;

  // 1. Citations entre guillemets laissées sans badge.
  let i = 0;
  text = text.replace(/«[^»]{6,}»(?!\s*\[p\.)/g, (match) => {
    const page = pages[Math.min(i, pages.length - 1)];
    i += 1;
    return page ? `${match} [p. ${page}]` : match;
  });

  // 2. Lignes d'argument encore nues → badge de la source suivante, dans l'ordre du texte.
  let k = i;
  const lines = text.split("\n").map((line) => {
    const isBullet = /^\s*[➜➔]/.test(line);
    if (!isBullet || /\[p\.\s*\d+\]/.test(line)) return line;
    const page = pages[Math.min(k, pages.length - 1)];
    k += 1;
    return page ? `${line.trimEnd()} [p. ${page}]` : line;
  });

  return lines.join("\n");
}

// Découpe une page en segments pour surligner le passage cité — d'un seul bloc,
// du premier au dernier mot de la citation (préfixe exact si la page diffère).
export function highlightPage(pageText, quote = "") {
  const text = String(pageText || "");
  if (!text) return [];
  const q = String(quote || "").replace(/\s+/g, " ").trim();
  if (!q) return [{ text, hit: false }];
  const low = text.toLowerCase();
  const words = q.split(" ");
  let at = -1;
  let len = 0;
  for (let n = words.length; n >= 2 && at < 0; n -= 1) {
    const needle = words.slice(0, n).join(" ").toLowerCase();
    const found = low.indexOf(needle);
    if (found >= 0) { at = found; len = needle.length; }
  }
  if (at < 0) return [{ text, hit: false }];
  return [
    { text: text.slice(0, at), hit: false },
    { text: text.slice(at, at + len), hit: true },
    { text: text.slice(at + len), hit: false },
  ];
}