// Accès au PDF intégral d'une œuvre pour le lecteur (vue des vraies pages).
// Les PDF sont hébergés hors CORS (Google Drive) : pdf.js ne peut pas les lire
// directement, le serveur les rapporte donc en octets. Le document pdf.js est
// ensuite partagé et mis en cache pour toute la session.
import { base44 } from "@/api/base44Client";
import { getPdfDocument, getPdfDocumentFromData } from "./pdfTextExtractor";

const docCache = new Map(); // url -> Promise<doc | null>

function absoluteUrl(pdfUrl) {
  const raw = String(pdfUrl || "");
  if (!raw) return "";
  if (/^https?:/i.test(raw)) return raw;
  return new URL(raw, window.location.origin).href;
}

// Document pdf.js de l'œuvre, ou null si le fichier reste illisible.
export function getOeuvreDoc(pdfUrl) {
  const absolute = absoluteUrl(pdfUrl);
  if (!absolute) return Promise.resolve(null);
  if (docCache.has(absolute)) return docCache.get(absolute);

  const task = (async () => {
    // 1. Fichier servi par l'app (/books/<id>.pdf) : lecture directe.
    if (!/drive\.google\.com/i.test(absolute)) {
      try {
        return await getPdfDocument(absolute);
      } catch { /* CORS ou fichier absent → passage par le serveur */ }
    }

    // 2. Le serveur récupère le fichier et le renvoie en base64.
    const res = await base44.functions.invoke("getOeuvrePages", { pdfUrl: absolute, mode: "pdf" });
    const data = res?.data || {};
    if (!data.available || !data.data) return null;

    const binary = atob(data.data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return await getPdfDocumentFromData(absolute, bytes);
  })().catch(() => null);

  docCache.set(absolute, task);
  return task;
}