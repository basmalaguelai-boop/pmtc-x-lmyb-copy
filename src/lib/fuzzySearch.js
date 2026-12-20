// Fuzzy search utility — Levenshtein distance based, tolerates ~35% typos.
// Handles accent-insensitivity and partial word matching.

function levenshtein(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

function normalize(str) {
  if (!str) return "";
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function fuzzyMatchWord(qw, tw) {
  if (qw === tw) return true;
  if (tw.length >= qw.length && tw.includes(qw)) return true;
  if (qw.length >= tw.length && qw.includes(tw)) return true;
  const maxLen = Math.max(qw.length, tw.length);
  const maxDist = Math.max(1, Math.floor(maxLen * 0.35));
  return levenshtein(qw, tw) <= maxDist;
}

export function fuzzyMatch(query, target) {
  const q = normalize(query);
  const t = normalize(target);
  if (!q) return true;
  if (t.includes(q)) return true;

  const qWords = q.split(" ").filter((w) => w.length > 0);
  const tWords = t.split(" ").filter((w) => w.length > 0);
  if (!tWords.length) return false;

  return qWords.every((qw) => tWords.some((tw) => fuzzyMatchWord(qw, tw)));
}

export function searchBooks(query, books) {
  if (!query || !query.trim()) return books;
  return books.filter(
    (book) => fuzzyMatch(query, book.title) || fuzzyMatch(query, book.author)
  );
}