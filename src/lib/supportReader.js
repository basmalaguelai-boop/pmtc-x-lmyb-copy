// Lecture des supports de l'élève — fichiers, texte collé, lien.
// Un seul chemin de lecture pour tout le tuteur : les supports ajoutés avant la
// séance et ceux joints dans le chat passent par ici. Chaque support est
// transcrit strictement côté serveur (tutorReadSupport), rien n'est inventé.

import { base44 } from "@/api/base44Client";
import { forEachPdfPageImage, imageFileToJpeg } from "@/lib/copyImages";

const PAGES_PER_CALL = 12;
const TEXT_MAX = 60000;

const TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|xml|html?|xhtml|tex|rtf|srt|vtt|log|svg|py|js|jsx|ts|tsx|css|ya?ml)$/i;
const PDF_EXT = /\.pdf$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif|tiff?)$/i;

const isTextFile = (f) => /^text\//i.test(f.type || "") || /(json|xml|javascript|csv)/i.test(f.type || "") || TEXT_EXT.test(f.name || "");
const isPdfFile = (f) => /pdf/i.test(f.type || "") || PDF_EXT.test(f.name || "");
const isImageFile = (f) => /^image\//i.test(f.type || "") || IMAGE_EXT.test(f.name || "");

async function readSupport({ sessionKey, subject, level, chapter, kind, label, fileUris = [], documentUris = [], text = "" }) {
  const res = await base44.functions.invoke("tutorReadSupport", {
    session_key: sessionKey,
    subject: subject || "",
    level: level || "",
    chapter: chapter || "",
    kind,
    label,
    file_uris: fileUris,
    document_uris: documentUris,
    text,
  });
  return res?.data?.support || null;
}

// Un fichier peut produire plusieurs lectures (document de plusieurs pages) :
// tout le contenu est lu, rien n'est coupé à la première page.
async function readFile({ file, label }, base, onProgress) {
  if (isTextFile(file)) {
    const raw = await file.text();
    return [await readSupport({ ...base, kind: "extrait", label, text: raw.slice(0, TEXT_MAX) })];
  }

  if (isPdfFile(file)) {
    const supports = [];
    let batch = [];
    let totalPages = 0;
    const flush = async (from, to) => {
      const pending = batch;
      batch = [];
      const fileUris = [];
      for (const image of pending) {
        const uploaded = await base44.integrations.Core.UploadPrivateFile({ file: image });
        if (uploaded?.file_uri) fileUris.push(uploaded.file_uri);
      }
      if (!fileUris.length) return;
      const suffix = totalPages > PAGES_PER_CALL ? ` (p. ${from}-${to})` : "";
      supports.push(await readSupport({ ...base, kind: "document", label: `${label}${suffix}`, fileUris }));
    };
    await forEachPdfPageImage(file, async (image, page, pages) => {
      totalPages = pages;
      onProgress?.(`Lecture page ${page}/${pages}…`);
      batch.push(image);
      if (batch.length >= PAGES_PER_CALL || page === pages) {
        await flush(page - batch.length + 1, page);
      }
    });
    return supports.filter(Boolean);
  }

  if (isImageFile(file)) {
    const image = await imageFileToJpeg(file);
    const uploaded = await base44.integrations.Core.UploadPrivateFile({ file: image });
    if (!uploaded?.file_uri) return [];
    return [await readSupport({ ...base, kind: "document", label, fileUris: [uploaded.file_uri] })];
  }

  // Tout autre format : le fichier d'origine part tel quel et le serveur en
  // extrait le texte intégral (Word, Excel, PowerPoint, ODT, EPUB, archive).
  const uploaded = await base44.integrations.Core.UploadPrivateFile({ file });
  if (!uploaded?.file_uri) return [];
  return [await readSupport({ ...base, kind: "document", label, documentUris: [uploaded.file_uri] })];
}

// Un lien est ouvert et son contenu recopié : le tuteur travaille sur la page,
// pas sur une adresse qu'il ne peut pas lire.
async function readLink({ url, label }, base) {
  let text = "";
  try {
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: `Voici un lien fourni par un élève pour sa séance de révision : ${url}

Ouvre cette page et recopie son contenu utile (cours, définitions, énoncés, données), sans l'expliquer et sans le résumer. Conserve les retours à la ligne. Si la page est inaccessible, réponds uniquement : INACCESSIBLE.`,
      add_context_from_internet: true,
      model: "gemini_3_flash",
    });
    text = String(res || "").trim();
  } catch {
    text = "";
  }
  if (!text || /^INACCESSIBLE/i.test(text)) {
    text = `Ressource en ligne fournie par l'élève : ${url}`;
  }
  return [await readSupport({ ...base, kind: "extrait", label: label || url, text: text.slice(0, TEXT_MAX) })];
}

// item : { kind: "file", file, label } | { kind: "text", text, label } | { kind: "link", url, label }
export async function readSupportItem({ item, sessionKey, subject, level, chapter, onProgress }) {
  const base = { sessionKey, subject, level, chapter };

  if (item?.kind === "text") {
    const text = String(item.text || "").slice(0, TEXT_MAX);
    if (!text.trim()) return [];
    return [await readSupport({ ...base, kind: "extrait", label: item.label || text.slice(0, 60), text })];
  }

  if (item?.kind === "link") {
    return readLink(item, base);
  }

  if (!item?.file) return [];
  return readFile({ file: item.file, label: item.label || item.file.name || "Support" }, base, onProgress);
}