import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

// Export de la frise : capture du rendu affiché (image) puis découpage en
// pages A4 pour le PDF, afin qu'aucune date ne soit coupée.

async function capture(node) {
  return html2canvas(node, {
    backgroundColor: "#FBF7FF",
    scale: 2,
    useCORS: true,
    logging: false,
  });
}

export async function downloadTimelinePng(node, filename = "ma-frise.png") {
  const canvas = await capture(node);
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = filename;
  link.click();
}

export async function downloadTimelinePdf(node, filename = "ma-frise.pdf") {
  const canvas = await capture(node);
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const margin = 10;
  const width = 210 - margin * 2;
  const usableHeight = 297 - margin * 2;
  const pxPerMm = canvas.width / width;
  const sliceHeight = Math.floor(usableHeight * pxPerMm);

  let offset = 0;
  let page = 0;
  while (offset < canvas.height) {
    const height = Math.min(sliceHeight, canvas.height - offset);
    const slice = document.createElement("canvas");
    slice.width = canvas.width;
    slice.height = height;
    const ctx = slice.getContext("2d");
    ctx.fillStyle = "#FBF7FF";
    ctx.fillRect(0, 0, slice.width, slice.height);
    ctx.drawImage(canvas, 0, offset, canvas.width, height, 0, 0, canvas.width, height);

    if (page > 0) pdf.addPage();
    pdf.addImage(slice.toDataURL("image/png"), "PNG", margin, margin, width, height / pxPerMm);

    offset += height;
    page += 1;
  }

  pdf.save(filename);
}