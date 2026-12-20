import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { buildCorrectionHtml, buildEvaluationCss } from "@/lib/evaluationDocument";
import { mascotMark } from "@/lib/mascotMark";

// Téléchargement direct du PDF de correction : la page est composée dans
// l'application (notations rendues par KaTeX, exactement comme à l'écran), puis
// découpée en pages A4 dans un fichier .pdf. Aucune boîte d'impression ne
// s'ouvre. La mascotte est posée en haut à gauche de CHAQUE page.

const safeName = (s) =>
  String(s || "")
    .replace(/[^a-zA-Z0-9-_ ]/g, "")
    .trim()
    .replace(/\s+/g, "-") || "correction";

export async function downloadCorrectionPdf({ result, subject = "", level = "", title = "", fileName = "" }) {
  const holder = document.createElement("div");
  holder.setAttribute("aria-hidden", "true");
  holder.style.cssText =
    "position:absolute;left:-10000px;top:0;width:794px;background:#ffffff;padding:0 30px;box-sizing:border-box;";
  holder.innerHTML = `<style>${buildEvaluationCss()}</style>${buildCorrectionHtml({ result, subject, level, title })}`;
  document.body.appendChild(holder);

  try {
    if (document.fonts?.ready) await document.fonts.ready;
    const canvas = await html2canvas(holder, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
    });

    const pdf = new jsPDF("p", "mm", "a4");
    const pageW = 210;
    const pageH = 297;
    const marginX = 12;
    const bandH = 16;
    const bottom = 10;
    const contentW = pageW - marginX * 2;
    const contentH = pageH - bandH - bottom;
    const pxPerMm = canvas.width / contentW;
    const sliceH = Math.floor(contentH * pxPerMm);
    // La mascotte garde TOUJOURS ses proportions : elle est réduite pour tenir
    // dans la bande, jamais étirée.
    const mascot = await mascotMark();
    const ratio = mascot?.ratio || 1;
    let markH = bandH - 6;
    let markW = markH / ratio;
    if (markW > 34) {
      markW = 34;
      markH = markW * ratio;
    }

    let offset = 0;
    let page = 0;
    while (offset < canvas.height && page < 40) {
      const h = Math.min(sliceH, canvas.height - offset);
      const slice = document.createElement("canvas");
      slice.width = canvas.width;
      slice.height = h;
      const ctx = slice.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, slice.width, slice.height);
      ctx.drawImage(canvas, 0, offset, canvas.width, h, 0, 0, canvas.width, h);

      if (page > 0) pdf.addPage();
      if (mascot) pdf.addImage(mascot.dataUrl, "PNG", marginX, 3, markW, markH);
      pdf.addImage(slice.toDataURL("image/jpeg", 0.94), "JPEG", marginX, bandH, contentW, h / pxPerMm);
      pdf.setDrawColor(217, 210, 230);
      pdf.line(marginX, bandH - 2, pageW - marginX, bandH - 2);

      offset += h;
      page += 1;
    }

    pdf.save(`${safeName(fileName || `correction-${subject || "copie"}`)}.pdf`);
  } finally {
    holder.remove();
  }
}