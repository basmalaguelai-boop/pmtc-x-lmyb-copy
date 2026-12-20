// ── Étapes du Tableau ────────────────────────────────────────────────────────
// Une explication se lit mieux quand elle montre ses étapes : ce que l'on sait,
// la méthode, l'application, la conclusion. Le Tableau reconnaît les intitulés
// réellement écrits par le tuteur (« Données : », « Méthode : », « Étape 2 : »…)
// et les regroupe en blocs. Aucun contenu n'est inventé ni réordonné : si moins
// de deux étapes sont nommées, la carte garde sa présentation habituelle.

const STEP_RE =
  /^(donn[ée]es?|ce qu['’]on sait|ce que je sais|ce que l['’]on cherche|hypoth[èe]ses?|m[ée]thode|m[ée]thodologie|d[ée]marche|protocole|exp[ée]rience|d[ée]monstration|th[ée]or[èe]me|propri[ée]t[ée]|d[ée]finition|r[èe]gle|loi|formule|calcul|application|r[ée]solution|[ée]tapes?\s*\d*|exercice|analyse|observation|r[ée]sultat|conclusion|bilan|interpr[ée]tation|synth[èe]se|correction|v[ée]rification|plan)\b/i;

function normalize(text) {
  return String(text || "")
    .replace(/\*\*/g, "")
    .replace(/^[-*•·]\s*/, "")
    .trim();
}

function capitalize(s) {
  const t = String(s || "").trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}

// Intitulé d'étape : un mot-clé de méthode seul, ou suivi de « : » / « — ».
function headerOf(text) {
  const t = normalize(text);
  if (!t) return null;

  const m = t.match(STEP_RE);
  if (m) {
    const after = t.slice(m[0].length).trim();
    if (!after) return { label: capitalize(m[0]), rest: "" };
    if (/^[:：\-–—]/.test(after)) {
      return { label: capitalize(m[0]), rest: after.replace(/^[\s:：\-–—]+/, "").trim() };
    }
  }

  // « Méthode de résolution : … » — l'intitulé porte quelques mots de plus.
  const colon = t.indexOf(":");
  if (colon > 0 && colon <= 34) {
    const head = t.slice(0, colon).trim();
    if (STEP_RE.test(head)) return { label: capitalize(head), rest: t.slice(colon + 1).trim() };
  }

  return null;
}

// ── Ce qui reste au chat ────────────────────────────────────────────────────
// Le Tableau est un espace de synthèse : les phrases parlées par le tuteur
// (« J'ai préparé un tableau… », « À toi de le remplir… », « Question : … »)
// n'y ont pas leur place. On ne garde que le contenu du cours.
const CHATTER_RES = [
  /^\s*(j['’]ai\s+(préparé|mis|fait|créé|ajouté|affiché|noté|pris)|je\s+(vais|te\s|t['’]ai|peux|propose)|on\s+(va|travaille|commence|regarde|part|y\s+va)|nous\s+(allons|voyons))/i,
  /^\s*(à\s+toi|tu\s+(peux|dois|vas|as)|peux-tu|réponds|répond|indique|dis-moi|écris|complète|remplis|choisis|sélectionne|regarde|voici|voilà|question\s*:|consigne\s*:|prêt\s*\?)/i,
  /\?\s*$/,
  /\b(à l['’]écran|sur le tableau|dans le chat|ci-dessous|ci-dessus)\b/i,
];

export function isBoardChatter(text) {
  const t = String(text || "").trim();
  if (!t) return true;
  return CHATTER_RES.some((re) => re.test(t));
}

export function deriveSteps(bullets = []) {
  const steps = [];
  const intro = [];
  let current = null;

  bullets.forEach((bullet, index) => {
    const text = String(bullet?.text || "");
    const head = headerOf(text);

    if (head) {
      current = { key: `step_${index}`, label: head.label, bullets: [] };
      if (head.rest) current.bullets.push({ ...bullet, text: head.rest, index });
      steps.push(current);
      return;
    }

    if (current) current.bullets.push({ ...bullet, text, index });
    else intro.push({ ...bullet, text, index });
  });

  if (steps.length < 2) return null;
  return { steps, intro };
}