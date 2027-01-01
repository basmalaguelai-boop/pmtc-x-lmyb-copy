// Aligne les scènes d'une animation « comme si j'avais 5 ans » sur le texte
// réellement prononcé : chaque scène démarre au caractère où le tuteur dit sa
// phrase. C'est ce qui fait que l'image change quand il parle de cette idée,
// et pas à des moments arbitraires.

// Index du texte prononcé : uniquement des lettres et des chiffres, avec pour
// chaque caractère retenu sa position d'origine dans le texte.
function buildIndex(text) {
  const src = String(text || "");
  let norm = "";
  const map = [];
  for (let i = 0; i < src.length; i += 1) {
    const chars = src[i].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    for (const ch of chars) {
      if (/[a-z0-9]/.test(ch)) {
        norm += ch;
        map.push(i);
      }
    }
  }
  return { norm, map };
}

const strip = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

// Position d'un mot dans le texte prononcé, à partir d'un point donné (-1 si absent).
export function findOffset(text, needle, from = 0) {
  const { norm, map } = buildIndex(text);
  const target = strip(needle);
  if (!norm.length || target.length < 2) return -1;
  const at = norm.indexOf(target, Math.max(0, from));
  return at < 0 ? -1 : map[at] ?? -1;
}

// Retourne, pour chaque scène, la position (en caractères) où elle commence.
// Une scène dont la phrase est introuvable prend la place laissée entre ses voisines.
export function sceneStarts(scenes, text) {
  const list = Array.isArray(scenes) ? scenes : [];
  if (!list.length) return [];
  const { norm, map } = buildIndex(text);
  if (!norm.length) return list.map(() => null);

  const starts = [];
  let cursor = 0;
  list.forEach((scene) => {
    const needle = strip(scene?.texte).slice(0, 70);
    if (needle.length < 4) {
      starts.push(null);
      return;
    }
    const at = norm.indexOf(needle, cursor);
    if (at < 0) {
      starts.push(null);
      return;
    }
    starts.push(map[at] ?? null);
    cursor = at + needle.length;
  });

  const end = map.length ? map[map.length - 1] + 1 : 0;
  for (let i = 0; i < starts.length; i += 1) {
    if (starts[i] !== null) continue;
    const prev = i > 0 ? starts[i - 1] ?? 0 : 0;
    let next = null;
    for (let j = i + 1; j < starts.length; j += 1) {
      if (starts[j] !== null) {
        next = starts[j];
        break;
      }
    }
    starts[i] = Math.round(prev + ((next ?? end) - prev) / 2);
  }

  for (let i = 1; i < starts.length; i += 1) {
    if (starts[i] <= starts[i - 1]) starts[i] = starts[i - 1] + 1;
  }
  return starts;
}