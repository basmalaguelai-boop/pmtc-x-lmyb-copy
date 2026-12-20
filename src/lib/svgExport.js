// Export d'un schéma SVG du Tableau en PNG ou PDF (fond blanc, haute résolution).
const NS = "http://www.w3.org/2000/svg";

async function svgToPng(svgEl, scale = 3) {
  const vb = svgEl?.viewBox?.baseVal;
  const w = Math.round(vb?.width || svgEl?.clientWidth || 640);
  const h = Math.round(vb?.height || svgEl?.clientHeight || 400);

  const clone = svgEl.cloneNode(true);
  clone.setAttribute("xmlns", NS);
  clone.setAttribute("width", w);
  clone.setAttribute("height", h);
  const bg = document.createElementNS(NS, "rect");
  bg.setAttribute("width", w);
  bg.setAttribute("height", h);
  bg.setAttribute("fill", "#ffffff");
  clone.insertBefore(bg, clone.firstChild);

  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = url;
  });

  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { dataUrl: canvas.toDataURL("image/png"), w, h };
}

// Conversion SVG → PNG réutilisable (export PDF, aperçus, tests).
export async function svgToPngDataUrl(svgEl, scale = 2) {
  return svgToPng(svgEl, scale);
}

export async function downloadSchemaPng(svgEl, name = "schema") {
  const { dataUrl } = await svgToPng(svgEl);
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${name}.png`;
  a.click();
}

export async function downloadSchemaPdf(svgEl, name = "schema") {
  const { dataUrl, w, h } = await svgToPng(svgEl);
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: w >= h ? "landscape" : "portrait", unit: "mm", format: "a4" });
  const pw = pdf.internal.pageSize.getWidth();
  const ph = pdf.internal.pageSize.getHeight();
  const ratio = Math.min((pw - 24) / w, (ph - 24) / h);
  pdf.addImage(dataUrl, "PNG", (pw - w * ratio) / 2, (ph - h * ratio) / 2, w * ratio, h * ratio);
  pdf.save(`${name}.pdf`);
}