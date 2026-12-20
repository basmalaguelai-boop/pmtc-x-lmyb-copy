// Correction automatique des exercices générés : QCM (index de la bonne
// réponse) et réponse courte. Aucun appel réseau : la correction est immédiate.
//
// La comparaison est tolérante mais honnête :
//   • casse, accents, ponctuation, unités (« 3,5 cm » = « 3.5 ») ;
//   • fractions (« 1/4 » = « 0,25 ») et pourcentages (« 50 % » = « 0,5 ») ;
//   • arrondis (0,5 % de marge, jamais 1 point d'écart sur un entier) ;
//   • réponses à plusieurs solutions (« x = 2 ou x = -2 ») : TOUTES les
//     solutions doivent être données ;
//   • formulations en mots : les mots porteurs de la réponse attendue doivent
//     être présents (mais jamais si l'élève écrit une négation que la réponse
//     attendue ne contient pas).

const STOPWORDS = new Set([
  "le", "la", "les", "un", "une", "des", "du", "de", "au", "aux", "et", "ou",
  "en", "pour", "par", "sur", "sous", "dans", "avec", "sans", "ce", "cet",
  "cette", "ces", "son", "sa", "ses", "leur", "leurs", "qui", "que", "quoi",
  "est", "sont", "etre", "plus", "moins", "entre", "vers", "chez", "il",
  "elle", "ils", "elles", "on", "se", "sa", "donc", "car", "comme", "tout",
  "tous", "toute", "toutes", "meme", "aussi", "alors", "ainsi", "lors",
]);

const NEGATION = /(^|\s)(pas|jamais|aucun|aucune|non|sans|ne|ni|n)(\s|$)/;

const strip = (v) =>
  String(v ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

// Texte comparable : sans ponctuation ni symbole (les chiffres et les lettres restent).
const normText = (v) => strip(v).replace(/[^a-z0-9+\-/ ]/g, " ").replace(/\s+/g, " ").trim();

// Nombre : gère « 3,5 », « -3.5 », « 1/4 », « 50 % », « x = 2 ».
function toNumber(v) {
  const s = strip(v).replace(/\s/g, "").replace(",", ".");
  const fraction = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (fraction) {
    const divisor = Number(fraction[2]);
    return divisor ? Number(fraction[1]) / divisor : null;
  }
  const clean = s.replace(/[^0-9.\-+]/g, "");
  if (!/[0-9]/.test(clean)) return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}

const numbersIn = (v) =>
  (strip(v).match(/-?\d+(?:[.,]\d+)?(?:\/-?\d+(?:[.,]\d+)?)?/g) || [])
    .map((m) => toNumber(m))
    .filter((n) => n !== null);

function sameNumber(a, b) {
  if (a === null || b === null) return false;
  if (a === b) return true;
  return Math.abs(a - b) <= Math.max(0.005, Math.abs(b) * 0.005);
}

// « 50 % » et « 0,5 » désignent la même part.
function numberMatch(given, expected) {
  const g = toNumber(given);
  const e = toNumber(expected);
  if (sameNumber(g, e)) return true;
  if (g === null || e === null) return false;
  return sameNumber(g / 100, e) || sameNumber(g, e / 100);
}

const keywords = (v) => normText(v).split(" ").filter((w) => w.length >= 3 && !STOPWORDS.has(w));

// Tous les mots porteurs de la réponse attendue sont présents dans la copie.
function wordsCovered(given, expected) {
  const need = keywords(expected);
  if (!need.length) return false;
  const givenText = normText(given);
  // Une négation ajoutée par l'élève change le sens : on ne valide pas.
  if (NEGATION.test(givenText) && !NEGATION.test(normText(expected))) return false;
  const have = new Set(keywords(given));
  return need.every((w) => have.has(w));
}

// La réponse attendue peut proposer plusieurs solutions : « x = 2 ou x = -2 ».
const solutionForms = (v) =>
  String(v ?? "")
    .split(/;|\s+ou\s+|\n|\|/)
    .map((s) => s.trim())
    .filter(Boolean);

// Une solution est-elle réellement présente dans la réponse de l'élève ?
function formFoundIn(given, form) {
  const want = normText(form);
  if (!want) return false;
  const givenText = normText(given);
  if (givenText === want) return true;
  if (numberMatch(given, form)) return true;

  const wantNumber = toNumber(form);
  if (wantNumber !== null && numbersIn(given).some((n) => sameNumber(n, wantNumber))) return true;
  if (wantNumber !== null && numbersIn(given).some((n) => sameNumber(n / 100, wantNumber) || sameNumber(n, wantNumber / 100))) return true;

  if (want.length >= 4 && givenText.includes(want)) return true;
  // Réponse très courte (« oui », « non », « vrai ») suivie d'une justification.
  if (want.length <= 4 && givenText.split(" ")[0] === want) return true;
  return wordsCovered(given, form);
}

// Une réponse (ou une formulation acceptée) est-elle satisfaite ?
// Plusieurs solutions dans la même réponse → toutes doivent être données.
function candidateMatches(given, candidate) {
  const forms = solutionForms(candidate);
  if (!forms.length) return false;
  return forms.every((form) => formFoundIn(given, form));
}

export function gradeExercise(exercise, answer) {
  if (!exercise) return { correct: false, expected: "" };

  if (exercise.type === "qcm") {
    return {
      correct: Number(answer) === Number(exercise.answer_index),
      expected: exercise.choices?.[exercise.answer_index] ?? "",
    };
  }

  const expected = String(exercise.answer || "");
  const given = String(answer ?? "");
  if (!normText(given)) return { correct: false, expected };

  const candidates = [expected, ...(Array.isArray(exercise.accepted) ? exercise.accepted : [])]
    .map((c) => String(c ?? "").trim())
    .filter(Boolean);

  return { correct: candidates.some((c) => candidateMatches(given, c)), expected };
}