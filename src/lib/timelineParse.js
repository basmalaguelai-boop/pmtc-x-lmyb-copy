// Lecture d'un cours collé par l'élève : chaque ligne « date : contenu » devient
// une entrée de frise. Aucune réécriture — la date et le texte restent ceux de
// l'élève, ce qui garantit une frise fidèle.

// Année d'une date française : "14 juillet 1789" → 1789, "1914-1918" → 1914.
export function yearOf(text) {
  const matches = String(text || "").match(/-?\d{1,4}/g) || [];
  if (!matches.length) return null;
  const years = matches.filter((m) => m.replace("-", "").length >= 3);
  return parseInt(years[0] || matches[matches.length - 1], 10);
}

function looksLikeDate(s) {
  if (!s || s.length > 60) return false;
  if (!/\d/.test(s)) return false;
  return !/[.!?]$/.test(s);
}

export function parseTimelineText(raw) {
  const lines = String(raw || "").split(/\r?\n/);
  const out = [];
  let last = null;      // dernière entrée écrite
  let subDate = null;   // date d'en-tête sans texte : les lignes suivantes sont des entrées

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const cleaned = line.replace(/^[·•*\-–—]\s*/, "").trim();
    if (!/[a-zA-ZÀ-ÿ0-9]/.test(cleaned)) continue;

    const m = cleaned.match(/^(.{1,60}?)\s*:\s*(.*)$/);
    if (m && looksLikeDate(m[1].trim())) {
      const date = m[1].trim();
      const text = m[2].trim();
      if (text) {
        last = { date, text };
        out.push(last);
        subDate = null;
      } else {
        last = null;
        subDate = date;
      }
      continue;
    }

    if (subDate) {
      out.push({ date: subDate, text: cleaned });
      continue;
    }
    if (last) last.text = `${last.text} ${cleaned}`.trim();
  }

  return out;
}

const EMOJI_RULES = [
  [/\b(krach|bourse|spécul|panique|titre)/i, "📉"],
  [/\b(guerre|conflit|bataille|front|mobilis|prêt-bail)/i, "⚔️"],
  [/\b(banque|bancaire|faillite|monétaire|étalon-or|crédit|capital)/i, "🏦"],
  [/\b(chômage|ouvrier|grève|émeute|manifestation|syndical)/i, "✊"],
  [/\b(agricole|agriculture|dust bowl|récolte|surproduction)/i, "🌾"],
  [/\b(industrie|industriel|production|fordisme|barrage|travaux)/i, "🏭"],
  [/\b(élection|vote|scrutin|investiture|front populaire)/i, "🗳️"],
  [/\b(loi|acte|traite|accord|décret|réforme|tarif|douan)/i, "📜"],
  [/\b(hitler|nazi|fascis|autoritaire|dictature|pleins pouvoirs)/i, "⚠️"],
  [/\b(coup d'état|putsch|révolution|révolte|république)/i, "🔥"],
  [/\b(roosevelt|new deal|gouvernement|président)/i, "🏛️"],
];

export function emojiFor(text) {
  const s = String(text || "");
  for (const [re, emoji] of EMOJI_RULES) if (re.test(s)) return emoji;
  return "📜";
}

export function deriveLabel(text, max = 64) {
  const s = String(text || "").trim();
  if (!s) return "";
  const base = (s.split(/[;:.]\s/)[0] || s).replace(/[.;:]$/, "");
  return base.length <= max ? base : `${base.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

// Frise fidèle : une entrée par élément fourni, dans l'ordre chronologique.
export function buildFaithfulEvents(entries = []) {
  return entries
    .map((e) => ({
      date: e.date,
      year: yearOf(e.date) ?? 0,
      title: "",
      description: e.text || "",
      emoji: emojiFor(e.text),
      verified: true,
    }))
    .sort((a, b) => a.year - b.year);
}