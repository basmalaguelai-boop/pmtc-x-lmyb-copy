// La mascotte officielle de l'app (logo « Prête-moi ton cerveau »), convertie
// une fois en PNG embarqué : les documents PDF la posent en haut à gauche de
// chaque page, sans dépendre du réseau au moment du téléchargement.

const MASCOT_URL =
  "https://base44.app/api/apps/6ad0e3925c722f91ece547e7/files/mp/public/6ad0e3925c722f91ece547e7/7fb32e20dcf4cfbef439ee887a324724_mascotte-pmtc.png";

let cache = null;

export async function mascotMark() {
  if (cache) return cache;
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = MASCOT_URL;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });
    const width = 360;
    const height = Math.round((img.height || 360) * (width / (img.width || 360)));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(img, 0, 0, width, height);
    cache = { dataUrl: canvas.toDataURL("image/png"), ratio: height / width };
    return cache;
  } catch {
    return null;
  }
}