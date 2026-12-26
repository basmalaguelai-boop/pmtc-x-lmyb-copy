/**
 * remarkSimpleMath — plugin remark minimal : transforme les formules du TEXTE
 * ($…$, $$…$$, \(…\), \[…\]) en nœuds maths que rehype-katex rend avec KaTeX.
 *
 * Pourquoi ce plugin : le paquet installé `remark-math@3` utilise l'API de
 * remark-parse 9 (`this.Parser`, `proto.inlineTokenizers`, `proto.blockMethods`).
 * react-markdown 9 tourne sur unified 11 / micromark, où cette API n'existe plus :
 * le plugin ne s'applique donc JAMAIS et les formules restaient en texte brut
 * (« $f(x) = ax^2 + bx + c$ » affiché tel quel).
 *
 * Ce plugin s'exécute sur l'arbre mdast (après le parseur Markdown) et ne produit
 * que des nœuds standards :
 *   - formule en ligne  : `inlineCode` portant la classe `math-inline`
 *   - formule isolée    : `code` avec lang "math" (→ class `language-math`)
 * rehype-katex reconnaît ces classes et remplace l'élément par le rendu KaTeX.
 * La structure Markdown est préservée : un paragraphe reste UN seul paragraphe.
 */

const MATH_RE = /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\$[^$\n]*?\$|\\\([\s\S]*?\\\))/g;

// Retire les délimiteurs d'un segment de formule ($, $$, \(, \[).
function unwrap(raw) {
  let s;
  if (raw.startsWith("$$")) s = raw.slice(2, -2);
  else if (raw.startsWith("\\[")) s = raw.slice(2, -2);
  else if (raw.startsWith("\\(")) s = raw.slice(2, -2);
  else s = raw.slice(1, -1);
  // Les indices sont échappés en amont (preprocessLatex) pour que le Markdown
  // ne les lise pas comme de l'italique : on rend à KaTeX le vrai underscore,
  // sinon il affiche un « _ » littéral au lieu d'un indice (x_1 au lieu de x₁).
  return s.replace(/\\_/g, "_").replace(/\\\*/g, "*").trim();
}

// Découpe le texte d'un nœud en [texte, formule, texte…]. null si aucune formule.
function splitTextNode(value) {
  const parts = [];
  let last = 0;
  let match;
  MATH_RE.lastIndex = 0;
  while ((match = MATH_RE.exec(value)) !== null) {
    if (match.index > last) parts.push({ type: "text", value: value.slice(last, match.index) });
    const raw = match[0];
    const inner = unwrap(raw);
    const display = raw.startsWith("$$") || raw.startsWith("\\[");
    if (!inner) {
      parts.push({ type: "text", value: raw });
    } else if (display) {
      parts.push({ type: "code", lang: "math", value: inner });
    } else {
      parts.push({
        type: "inlineCode",
        value: inner,
        data: { hProperties: { className: ["math", "math-inline"] } },
      });
    }
    last = MATH_RE.lastIndex;
  }
  if (!parts.length) return null;
  if (last < value.length) parts.push({ type: "text", value: value.slice(last) });
  return parts;
}

function transform(node) {
  if (!node || !Array.isArray(node.children)) return;
  const next = [];
  for (const child of node.children) {
    if (child && child.type === "text") {
      const parts = splitTextNode(child.value);
      if (parts) {
        next.push(...parts);
        continue;
      }
    } else {
      transform(child);
    }
    next.push(child);
  }
  node.children = next;
}

export default function remarkSimpleMath() {
  return (tree) => transform(tree);
}