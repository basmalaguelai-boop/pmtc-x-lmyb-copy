// Copies de l'élève (photo ou PDF) : on n'envoie au modèle QUE des images JPEG
// qu'il sait réellement ouvrir — une par page. Un HEIC ou un PDF brut n'est pas
// lisible : le modèle « inventait » alors une correction sans voir la copie.
import { getPdfDocumentFromData } from "@/lib/pdfTextExtractor";

const MAX_PAGES = 6;
// Une écriture manuscrite fine se perd en dessous de 2000 px : le modèle ne
// lisait alors qu'une ligne sur trois.
const MAX_SIDE = 2000;

const baseName = (name) => String(name || "copie").replace(/\.[^.]+$/, "");

async function canvasToJpeg(canvas, name) {
  const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.92));
  if (!blob) throw new Error("Conversion de l'image impossible");
  return new File([blob], name, { type: "image/jpeg" });
}

function sized(width, height) {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
}

// Photo → JPEG. Les formats que le navigateur ne décode pas (HEIC d'iPhone ou
// d'Android) lèvent une erreur explicite au lieu d'une lecture inventée.
export async function imageFileToJpeg(file, name = `${baseName(file?.name)}.jpg`) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("FORMAT_NON_LISIBLE");
  }
  try {
    const { canvas, ctx } = sized(bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await canvasToJpeg(canvas, name);
  } finally {
    bitmap.close?.();
  }
}

// PDF → une image JPEG par page.
async function pdfToJpegs(file, maxPages) {
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await getPdfDocumentFromData(`copy_${file.name}_${file.size}`, data);
  const pages = Math.min(doc.numPages, maxPages);
  const out = [];
  for (let i = 1; i <= pages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 2 });
    const { canvas, ctx } = sized(viewport.width, viewport.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    out.push(await canvasToJpeg(canvas, `${baseName(file.name)}-p${i}.jpg`));
  }
  return out;
}

// Fichier déposé → images prêtes à être lues par le modèle.
// maxPages permet de lire un document entier quand c'est demandé (supports de
// séance) ; la correction de copie garde sa limite par défaut.
export async function fileToCopyImages(file, { maxPages = MAX_PAGES } = {}) {
  if (!file) return [];
  const isPdf = /pdf/i.test(file.type || "") || /\.pdf$/i.test(file.name || "");
  return isPdf ? pdfToJpegs(file, maxPages) : [await imageFileToJpeg(file)];
}

// PDF page par page, sans limite : chaque page est convertie puis rendue à
// l'appelant avant la suivante, donc un document de plusieurs centaines de
// pages ne sature pas la mémoire et se lit intégralement.
export async function forEachPdfPageImage(file, onImage, { maxPages = Number.POSITIVE_INFINITY } = {}) {
  if (!file) return 0;
  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await getPdfDocumentFromData(`copy_${file.name}_${file.size}`, data);
  const pages = Math.min(doc.numPages, maxPages);
  for (let i = 1; i <= pages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 2 });
    const { canvas, ctx } = sized(viewport.width, viewport.height);
    await page.render({ canvasContext: ctx, viewport }).promise;
    await onImage(await canvasToJpeg(canvas, `${baseName(file.name)}-p${i}.jpg`), i, pages);
  }
  return pages;
}