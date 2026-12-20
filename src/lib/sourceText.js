// Texte réel d'un fichier déposé par l'élève (sujet d'évaluation en PDF).
// Le sujet photographié est déjà lu pendant la transcription ; un PDF, lui, a
// souvent une couche texte exacte : c'est la meilleure référence de correction.
import { getPdfDocumentFromData } from "@/lib/pdfTextExtractor";

export async function extractFileText(file, { maxPages = 12, maxChars = 6000 } = {}) {
  if (!file) return "";
  const isPdf = /pdf/i.test(file.type || "") || /\.pdf$/i.test(file.name || "");
  if (!isPdf) return "";
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    const doc = await getPdfDocumentFromData(`sujet_${file.name}_${file.size}`, data);
    const pages = Math.min(doc.numPages || 0, maxPages);
    const out = [];
    for (let i = 1; i <= pages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const text = (content.items || [])
        .map((it) => it.str || "")
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (text) out.push(`— page ${i} —\n${text}`);
    }
    const full = out.join("\n\n").trim();
    return full.length > 60 ? full.slice(0, maxChars) : "";
  } catch {
    return "";
  }
}