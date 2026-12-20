// Le chat n'est PAS la transcription de la voix : il ne garde que l'essentiel,
// en puces courtes. On part des puces de synthèse du tour quand il en fournit,
// sinon on condense la réponse écrite.

const FILLER = /^(bonjour|salut|coucou|alors|voilà|voici|donc|ensuite|du coup|très bien|parfait|d'accord|ok|super|génial|excellent|c'est parti|allons-y|voyons)\b/i;
const QUESTION = /\?\s*$/;

function clean(value) {
  return String(value || "")
    .replace(/\*\*/g, "")
    .replace(/^[-*•]\s*/, "")
    .replace(/[#`>]/g, "")
    .trim();
}

/**
 * Condense un tour de Georgie en quelques puces.
 * @param {string|string[]} source — puces de synthèse, ou texte de la réponse
 * @param {{max?: number}} options
 */
export function toChatBullets(source, { max = 4 } = {}) {
  const raw = (Array.isArray(source) ? source : [source]).map(clean).filter(Boolean);
  const sentences = [];
  for (const item of raw) {
    if (item.length <= 130) {
      sentences.push(item);
      continue;
    }
    item.split(/(?<=[.!?…])\s+/).forEach((part) => {
      const t = part.trim();
      if (t) sentences.push(t);
    });
  }

  const body = [];
  let question = "";
  for (const s of sentences) {
    if (s.length < 12 || FILLER.test(s)) continue;
    if (QUESTION.test(s)) {
      if (!question) question = s;
      continue;
    }
    body.push(s.length > 150 ? `${s.slice(0, 147).trimEnd()}…` : s);
  }

  const kept = body.slice(0, max);
  // La question de vérification reste visible : c'est elle que l'élève doit traiter.
  if (question && kept.length <= max) kept.push(question);
  return kept;
}