// Réparation du LaTeX produit par un modèle dans du JSON.
//
// Dans une chaîne JSON, « \frac » est lu comme l'échappement \f (saut de page),
// « \theta » comme une tabulation, « \right » comme un retour chariot… Le
// modèle écrit pourtant ses commandes sans double antislash : on récupère donc
// les caractères de contrôle pour reconstruire la commande, puis on remet
// l'antislash des commandes connues qui l'ont perdu. Sans cela, un sujet
// affiche « rac{x^2+1} » au lieu de « \frac{x^2+1}{...} ».

const CTRL_TO_CMD = {
  "\f": "\\f",
  "\v": "\\v",
  "\b": "\\b",
  "\t": "\\t",
  "\u0007": "\\a",
};

// Commandes dont l'antislash peut avoir disparu. Les noms qui sont aussi des
// mots courants (in, text, end, sum, log…) sont volontairement écartés : la
// réparation ne s'applique qu'à l'intérieur des segments mathématiques.
const COMMANDS = [
  "Leftrightarrow", "leftrightarrow", "rightarrow", "leftarrow",
  "varepsilon", "overline", "underline", "varnothing", "Rightarrow",
  "Leftarrow", "subseteq", "supseteq", "partial", "forall", "exists",
  "approx", "lambda", "nabla", "infty", "mathbb", "mathrm", "mathcal",
  "varphi", "omega", "sigma", "gamma", "Delta", "Omega", "theta",
  "alpha", "times", "dfrac", "tfrac", "ldots", "cdots", "subset",
  "frac", "sqrt", "cdot", "circ", "beta", "cdot", "leq", "geq",
  "neq", "left", "right", "quad", "cup", "cap", "vec", "rho", "pi",
  "mu", "pm",
].sort((a, b) => b.length - a.length);

const CMD_RE = new RegExp(`(^|[^\\\\A-Za-z])(${COMMANDS.join("|")})(?![A-Za-z])`, "g");

const MATH_SPLIT = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\))/g;

function fixSegment(body) {
  return body.replace(CMD_RE, (m, pre, cmd) => `${pre}\\${cmd}`);
}

// Environnements à lignes : dans « \begin{pmatrix}3\\-2\\1\end{pmatrix} »,
// le JSON a mangé le double antislash des séparateurs de ligne. On le rétablit
// quand un antislash solitaire précède un chiffre ou un signe.
const MATRIX_ENVS = /\\begin\{(pmatrix|bmatrix|vmatrix|matrix|cases|aligned|array|smallmatrix)\}([\s\S]*?)\\end\{\1\}/g;

export function repairLatex(value) {
  if (typeof value !== "string" || !value) return value;

  // Un vrai saut de ligne Windows est normalisé avant tout : le retour
  // chariot restant vient forcément d'un « \r » de commande (\right, \rho…).
  let text = value.replace(/\r\n/g, "\n").replace(/\r/g, "\\r");
  text = text.replace(/[\f\v\b\t\u0007]/g, (c) => CTRL_TO_CMD[c] || "");

  text = text.replace(MATRIX_ENVS, (m, env, body) =>
    `\\begin{${env}}${body.replace(/\\(?=[-+0-9])/g, "\\\\")}\\end{${env}}`);

  return text.replace(MATH_SPLIT, (segment) => {
    const open = segment.startsWith("$$") ? "$$" : segment.startsWith("\\[") ? "\\[" : segment.startsWith("\\(") ? "\\(" : "$";
    const close = open === "$$" ? "$$" : open === "\\[" ? "\\]" : open === "\\(" ? "\\)" : "$";
    const inner = segment.slice(open.length, segment.length - close.length);
    return `${open}${fixSegment(inner)}${close}`;
  });
}