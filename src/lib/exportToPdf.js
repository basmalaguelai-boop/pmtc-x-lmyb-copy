import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toLinearMath } from "@/lib/linearMath";

const MARK = "data-pdf-capture";

/**
 * KaTeX s'affiche mal dans une capture d'image (les fractions se superposent
 * au texte). Dans le clone utilisé pour la capture, chaque formule est donc
 * remplacée par sa version linéaire (« d[A]/dt », « 10⁻³ mol L⁻¹ »).
 */
function linearizeMath(doc) {
  doc.querySelectorAll(".katex").forEach((node) => {
    const tex = node.querySelector('annotation[encoding="application/x-tex"]');
    const source = tex ? tex.textContent : node.textContent;
    const span = doc.createElement("span");
    span.textContent = toLinearMath(`$${source}$`);
    node.replaceWith(span);
  });
}

const nextFrame = () =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

/**
 * html2canvas ne rend correctement qu'un élément présent dans la fenêtre.
 * Les feuilles exportées vivent souvent dans un conteneur `position: fixed;
 * left: -10000px` (invisible mais bien dans le DOM) : la capture était alors
 * tronquée, avec une bande grise qui recouvrait le texte du PDF.
 * On ramène donc ce conteneur à l'écran (opacité 0 pour l'utilisateur) et on
 * le rend visible uniquement dans le clone utilisé par html2canvas.
 */
async function withElementInView(element, run) {
  const restore = [];
  let node = element;

  while (node && node !== document.body) {
    const style = node.style;
    if (style && (style.position === "fixed" || style.position === "absolute")) {
      const rect = node.getBoundingClientRect();
      const offscreen =
        rect.right <= 0 || rect.bottom <= 0 ||
        rect.left >= window.innerWidth || rect.top >= window.innerHeight;
      if (offscreen) {
        restore.push([node, style, style.position, style.left, style.top, style.zIndex, style.opacity]);
        style.position = "fixed";
        style.left = "0";
        style.top = "0";
        style.zIndex = "-1";
        style.opacity = "0";
        node.setAttribute(MARK, "1");
      }
    }
    node = node.parentElement;
  }

  await nextFrame();
  try {
    return await run();
  } finally {
    restore.forEach(([el, style, position, left, top, zIndex, opacity]) => {
      style.position = position;
      style.left = left;
      style.top = top;
      style.zIndex = zIndex;
      style.opacity = opacity;
      el.removeAttribute(MARK);
    });
  }
}

/**
 * Cherche vers le haut une ligne entièrement blanche : on coupe la page dans
 * un blanc, jamais au milieu d'une ligne de texte ni d'un encadré.
 */
function findBlankRow(ctx, canvas, fromY, minY) {
  for (let y = fromY; y > minY; y -= 2) {
    const row = ctx.getImageData(0, y, canvas.width, 1).data;
    let blank = true;
    for (let i = 0; i < row.length; i += 4) {
      if (row[i] < 248 || row[i + 1] < 248 || row[i + 2] < 248) {
        blank = false;
        break;
      }
    }
    if (blank) return y;
  }
  return null;
}

/**
 * Exports a DOM element to a multi-page A4 PDF and triggers a download.
 * Chaque page est découpée proprement : plus de contenu dupliqué ni coupé.
 * @param {HTMLElement} element - The DOM node to capture
 * @param {string} filename - The output file name (e.g. "Fiche_Probabilités.pdf")
 */
export async function exportElementToPdf(element, filename = "fiche.pdf") {
  if (!element) return;

  const canvas = await withElementInView(element, () =>
    html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
      onclone: (doc) => {
        doc.querySelectorAll(`[${MARK}]`).forEach((el) => {
          el.style.opacity = "1";
        });
        linearizeMath(doc);
      },
    })
  );

  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const pagePx = Math.floor((canvas.width * pageHeight) / pageWidth);
  const ctx = canvas.getContext("2d");

  let y = 0;
  let isFirstPage = true;

  while (y < canvas.height) {
    let cut = Math.min(y + pagePx, canvas.height);

    if (cut < canvas.height) {
      // On remonte au maximum sur ~55 % de la page pour trouver un blanc.
      const minY = Math.max(y + Math.floor(pagePx * 0.45), y + 1);
      const blank = findBlankRow(ctx, canvas, cut, minY);
      if (blank) cut = blank;
    }

    const sliceHeight = cut - y;
    if (sliceHeight <= 0) break;

    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = canvas.width;
    pageCanvas.height = sliceHeight;
    const pageCtx = pageCanvas.getContext("2d");
    pageCtx.fillStyle = "#ffffff";
    pageCtx.fillRect(0, 0, pageCanvas.width, sliceHeight);
    pageCtx.drawImage(
      canvas,
      0, y, canvas.width, sliceHeight,
      0, 0, canvas.width, sliceHeight
    );

    const imgHeight = Math.min((sliceHeight * pageWidth) / canvas.width, pageHeight);
    if (!isFirstPage) pdf.addPage();
    pdf.addImage(pageCanvas.toDataURL("image/png"), "PNG", 0, 0, pageWidth, imgHeight);
    isFirstPage = false;
    y = cut;
  }

  pdf.save(filename);
}