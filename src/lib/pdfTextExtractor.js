// pdfTextExtractor — extrait le TEXTE RÉEL d'un PDF d'œuvre (/books/<id>.pdf)
// via pdf.js (CDN, même moteur que PdfPageCover). Le texte extrait sert de
// SOURCE UNIQUE à l'analyse LLM (résumés, personnages, thèmes, citations) et
// au mode « Discuter avec un prof » — aucune réponse générique ou inventée.
//
// Robustesse : si le PDF est absent, illisible ou sans couche texte (scan),
// on renvoie { available: false } et l'appelant retombe sur le résumé de base.

const PDFJS_CDN = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

let pdfJsLoaded = false;
let pdfJsLoading = false;
let pdfJsCallbacks = [];

function loadPdfJs() {
  return new Promise((resolve, reject) => {
    if (pdfJsLoaded) { resolve(window.pdfjsLib); return; }
    pdfJsCallbacks.push(resolve);
    if (pdfJsLoading) return;
    pdfJsLoading = true;
    const script = document.createElement("script");
    script.src = PDFJS_CDN;
    script.onload = () => {
      try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; } catch {}
      pdfJsLoaded = true;
      const cbs = pdfJsCallbacks; pdfJsCallbacks = [];
      cbs.forEach(cb => cb(window.pdfjsLib));
    };
    script.onerror = () => {
      pdfJsLoading = false;
      const cbs = pdfJsCallbacks; pdfJsCallbacks = [];
      cbs.forEach(cb => reject(new Error("pdf.js non chargé")));
    };
    document.head.appendChild(script);
  });
}

// Cache des documents par URL (évite de recharger le même PDF)
const docCache = new Map();
const docLoading = new Map(); // url -> Promise

export async function getPdfDocument(url) {
  if (docCache.has(url)) return docCache.get(url);
  if (docLoading.has(url)) return docLoading.get(url);
  const p = (async () => {
    const lib = await loadPdfJs();
    const loadingTask = lib.getDocument(url);
    const doc = await loadingTask.promise;
    docCache.set(url, doc);
    docLoading.delete(url);
    return doc;
  })().catch((e) => { docLoading.delete(url); throw e; });
  docLoading.set(url, p);
  return p;
}

// Charge un PDF déjà téléchargé (octets) — utilisé quand l'hébergeur du fichier
// bloque le navigateur : le serveur a rapporté les octets, pdf.js les rend.
export async function getPdfDocumentFromData(cacheKey, data) {
  if (docCache.has(cacheKey)) return docCache.get(cacheKey);
  if (docLoading.has(cacheKey)) return docLoading.get(cacheKey);
  const p = (async () => {
    const lib = await loadPdfJs();
    const doc = await lib.getDocument({ data }).promise;
    docCache.set(cacheKey, doc);
    docLoading.delete(cacheKey);
    return doc;
  })().catch((e) => { docLoading.delete(cacheKey); throw e; });
  docLoading.set(cacheKey, p);
  return p;
}

// Extrait le texte de toutes les pages d'un PDF.
// Renvoie { available, numPages, fullText, pages: [{pageNumber, text}] }.
export async function extractBookText(pdfUrl, { maxPages = 60 } = {}) {
  if (!pdfUrl) return { available: false, numPages: 0, fullText: "", pages: [] };
  try {
    const doc = await getPdfDocument(pdfUrl);
    const numPages = Math.min(doc.numPages || 0, maxPages);
    const pages = [];
    for (let n = 1; n <= numPages; n++) {
      try {
        const page = await doc.getPage(n);
        const content = await page.getTextContent();
        const text = (content.items || [])
          .map((it) => it.str || "")
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        pages.push({ pageNumber: n, text });
      } catch {
        pages.push({ pageNumber: n, text: "" });
      }
    }
    const fullText = pages.map((p) => p.text).join("\n\n").trim();
    const available = fullText.length > 120; // au moins un peu de texte réel
    return { available, numPages, fullText, pages };
  } catch (e) {
    return { available: false, numPages: 0, fullText: "", pages: [], error: String(e?.message || e) };
  }
}

// Construit un condensé du texte du livre adapté à la fenêtre de contexte LLM.
// Prend le début + des extraits répartis + la fin pour couvrir tout l'ouvrage.
export function buildContextChunk(fullText, { maxChars = 14000 } = {}) {
  if (!fullText) return "";
  if (fullText.length <= maxChars) return fullText;
  const head = fullText.slice(0, Math.floor(maxChars * 0.35));
  const midStart = Math.floor(fullText.length / 2 - maxChars * 0.2);
  const mid = fullText.slice(Math.max(0, midStart), Math.max(0, midStart) + Math.floor(maxChars * 0.3));
  const tail = fullText.slice(fullText.length - Math.floor(maxChars * 0.35));
  return `${head}\n\n[…] [extrait intermédiaire]\n\n${mid}\n\n[…] [extrait final]\n\n${tail}`;
}

// Extrait un passage du livre contenant un mot-clé (pour situer une citation).
// Renvoie le paragraphe (±200 chars autour de la 1re occurrence).
export function findPassage(fullText, keyword, { window = 300 } = {}) {
  if (!fullText || !keyword) return null;
  const idx = fullText.toLowerCase().indexOf(String(keyword).toLowerCase());
  if (idx < 0) return null;
  const start = Math.max(0, idx - Math.floor(window / 2));
  const end = Math.min(fullText.length, idx + Math.ceil(window / 2));
  return (start > 0 ? "… " : "") + fullText.slice(start, end).trim() + (end < fullText.length ? " …" : "");
}