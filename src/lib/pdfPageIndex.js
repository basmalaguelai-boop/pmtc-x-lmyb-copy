// Résolution de la VRAIE page PDF d'une citation.
// Le fichier d'une œuvre contient couverture, sommaire et pages liminaires : sa
// numérotation ne coïncide pas toujours avec celle du texte imprimé. On cherche
// donc la preuve directe (le passage cité existe-t-il sur cette page ?), puis on
// s'appuie sur l'écart réel entre numéro imprimé et page du fichier.

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/([a-z0-9])-\s*\n?\s*([a-z0-9])/g, "$1$2")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Numéro imprimé repéré en pied ou en tête de page (« 34 », « - 34 - », « 34/162 »).
function printedNumber(text) {
  const raw = String(text || "");
  const zones = [raw.slice(-90), raw.slice(0, 90)];
  for (const zone of zones) {
    const m = zone.match(/(?:^|\s)(\d{1,3})(?:\s*\/\s*\d{1,3})?(?:\s|$)/);
    if (m) return Number(m[1]);
  }
  return null;
}

// Écart constaté entre la page imprimée et la page du fichier (couverture,
// sommaire, pages liminaires). Voté sur toutes les pages indexées, 0 si aucun
// écart fiable.
export function detectPageOffset(pages = []) {
  const votes = new Map();
  pages.forEach((p) => {
    const printed = printedNumber(p?.text);
    if (!printed) return;
    const delta = p.pageNumber - printed;
    if (delta < 0 || delta > 40) return;
    votes.set(delta, (votes.get(delta) || 0) + 1);
  });
  const best = [...votes.entries()].sort((a, b) => b[1] - a[1])[0];
  return best && best[1] >= 3 ? best[0] : 0;
}

const words = (s) => norm(s).split(" ").filter((w) => w.length > 2);

// Page qui contient RÉELLEMENT la citation : correspondance littérale du passage
// entier, puis du plus long préfixe exact (césures, coquilles de recopie). Jamais
// de score approximatif : sans correspondance, on renvoie null.
export function findQuotePage(pages = [], quote = "") {
  const wanted = words(quote);
  if (wanted.length < 3) return null;
  const min = Math.min(4, wanted.length);
  for (let n = wanted.length; n >= min; n -= 1) {
    const needle = wanted.slice(0, n).join(" ");
    const hit = pages.find((p) => norm(p?.text).includes(needle));
    if (hit) return hit.pageNumber;
  }
  return null;
}

const textOf = (pages, n) => pages.find((p) => p.pageNumber === n)?.text || "";

/**
 * Page du fichier PDF à ouvrir pour une citation.
 * 1. Le passage cité est retrouvé dans le texte extrait → c'est la page exacte.
 * 2. Sinon le numéro annoncé est utilisé ; s'il n'existe pas dans le fichier,
 *    l'écart réel mesuré (couverture/sommaire) est appliqué.
 */
export function resolveExactPage({ pages = [], page, quote = "" }) {
  const declared = Number(page) > 0 ? Number(page) : null;
  const byQuote = findQuotePage(pages, quote);
  if (byQuote) return byQuote;
  if (!declared) return null;

  if (!textOf(pages, declared)) {
    const offset = detectPageOffset(pages);
    if (offset > 0 && textOf(pages, declared + offset)) return declared + offset;
  }
  return declared;
}