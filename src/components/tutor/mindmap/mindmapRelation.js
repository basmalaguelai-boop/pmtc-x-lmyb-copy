// Relations portées par les liens de la carte mentale.
// Le tuteur écrit une relation libre sur chaque arête (« cause », « conséquence »,
// « exemple »…). On la ramène à un mot et une couleur stables : le lien se lit
// comme une phrase, pas comme un trait muet.

const RULES = [
  { key: "cause", label: "cause", color: "#B4562B", re: /cause|parce que|origine|provient|explique/ },
  { key: "consequence", label: "conséquence", color: "#9A3B5C", re: /consequence|donc|entraine|effet|resultat|aboutit|mene a|conduit a/ },
  { key: "condition", label: "condition", color: "#2C4B85", re: /condition|requiert|necessite|prerequis|il faut|seulement si/ },
  { key: "example", label: "exemple", color: "#235E52", re: /exemple|illustration|cas concret/ },
  { key: "application", label: "application", color: "#1D4ED8", re: /application|applique|usage|utilisation|sert a/ },
  { key: "opposition", label: "opposition", color: "#5B3276", re: /opposition|contraire|difference|limite|critique|s oppose|mais/ },
  { key: "definition", label: "définition", color: "#83304F", re: /definition|definit|signifie/ },
  { key: "composition", label: "composé de", color: "#7A5216", re: /compose|contient|partie|element|constitu/ },
  { key: "methode", label: "méthode", color: "#456324", re: /methode|etape|protocole|procedure/ },
];

const norm = (v) =>
  String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// null = lien sans relation déclarée : on n'affiche rien plutôt qu'un mot faux.
export function relationOf(edge) {
  const raw = String(edge?.label || edge?.data?.label || "").trim();
  if (!raw) return null;
  const text = norm(raw);
  if (!text) return null;
  const hit = RULES.find((r) => r.re.test(text));
  if (hit) return { key: hit.key, label: hit.label, color: hit.color };
  return { key: "autre", label: raw.slice(0, 20), color: "#6B6480" };
}