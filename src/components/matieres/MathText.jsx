import React from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { repairLatex } from "@/lib/latexRepair";

/**
 * Pre-processes text to auto-wrap bare LaTeX commands in $...$ delimiters.
 * The LLM often returns commands like \frac{4}{32} or \sum_{i=1}^{n}
 * without surrounding $...$, so KaTeX never picks them up.
 */
export function preprocessLatex(text, { escapeMath = true } = {}) {
  // Repair JSON-escaped LaTeX commands where \t, \f, \n, \r, \b
  // were interpreted as control characters by JSON.parse.
  // e.g. LLM returns "\times" in JSON → JSON.parse turns \t → tab → "⟨tab⟩imes"
  let normalized = text
    .replace(/\x09(imes|ext|heta|au|an|anh|ab)/g, "\\t$1")
    .replace(/\x0C(rac|orall)/g, "\\f$1")
    .replace(/\x0A(eq|ewline|abla|u|ot)/g, "\\n$1")
    .replace(/\x0D(ight|angle|ho)/g, "\\r$1")
    .replace(/\x08(ar|eta|igl|igr|f|oldsymbol)/g, "\\b$1");

  // Normalize JSON double-escaped backslashes (\\frac → \frac)
  normalized = normalized.replace(/\\\\/g, "\\");

  // Convert parenthesized exponents/subscripts to brace form: x^(n-1) → x^{n-1}
  normalized = normalized
    .replace(/\^\(([^()]*)\)/g, "^{$1}")
    .replace(/_\(([^()]*)\)/g, "_{$1}");

  // Split by existing math delimiters to avoid double-wrapping
  const delimiter = /(\$\$[\s\S]*?\$\$|\$[^$]*?\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g;
  const segments = normalized.split(delimiter);

  return segments
    .map((seg, i) => {
      // Formule déjà délimitée : dans un rendu Markdown, on neutralise _ et *
      // (sinon le Markdown les lit comme italique/gras et coupe la formule).
      // MathText rend KaTeX directement, sans Markdown : y échapper les indices
      // affichait un underscore littéral (« x_1 ») au lieu de x₁.
      if (i % 2 === 1) return escapeMath ? seg.replace(/([_*])/g, "\\$1") : seg;
      // Even index: plain text — convert * to \times, then wrap bare LaTeX
      const converted = seg.replace(/(\w|\d)\s*\*\s*(\w|\d|\()/g, "$1 \\times $2");
      return wrapBareLatex(converted);
    })
    .join("");
}

// Fin du groupe {...} ouvert en `start` (accolades imbriquées comprises).
function braceEnd(text, start) {
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}" && --depth === 0) return i + 1;
  }
  return -1;
}

/**
 * Entoure d'un $...$ chaque formule écrite sans délimiteur (le modèle en oublie
 * souvent). Un environnement (\begin{pmatrix}…\end{pmatrix}) est pris d'un bloc,
 * une commande avec ses groupes imbriqués (\frac{\overline{AB}}{14}) aussi :
 * découper au premier « } » produisait du LaTeX invalide, affiché en texte brut
 * dans les fiches et les récapitulatifs PDF.
 */
function wrapBareLatex(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const c = text[i];

    // Formule déjà délimitée : laissée intacte.
    if (c === "$") {
      const close = text.indexOf("$", i + 1);
      if (close !== -1) {
        out += text.slice(i, close + 1);
        i = close + 1;
        continue;
      }
      out += c;
      i++;
      continue;
    }

    if (c === "\\") {
      // Environnement complet : \begin{env}…\end{env}
      const env = /^\\begin\{([a-zA-Z*]+)\}/.exec(text.slice(i));
      if (env) {
        const close = `\\end{${env[1]}}`;
        const end = text.indexOf(close, i);
        if (end !== -1) {
          out += `$${text.slice(i, end + close.length)}$`;
          i = end + close.length;
          continue;
        }
      }
      // Commande suivie de ses groupes {…} et de ses indices _{} ^{}
      const cmd = /^\\([a-zA-Z]+)/.exec(text.slice(i));
      if (cmd) {
        let j = i + cmd[0].length;
        for (;;) {
          if (text[j] === "{") {
            const end = braceEnd(text, j);
            if (end === -1) break;
            j = end;
          } else if (text[j] === "_" || text[j] === "^") {
            j++;
            if (text[j] === "{") {
              const end = braceEnd(text, j);
              if (end === -1) break;
              j = end;
            } else {
              while (j < text.length && /[A-Za-z0-9]/.test(text[j])) j++;
            }
          } else break;
        }
        out += `$${text.slice(i, j)}$`;
        i = j;
        continue;
      }
      // \-, \\, \{ … : conservés tels quels.
      out += c;
      i++;
      continue;
    }

    // Atome indicé ou exponentiel : u_n, u_{n+1}, x^2
    const atom = /^[A-Za-z0-9]+(?:\.[0-9]+)*(?:[_^](?:\{[^}]*\}|[A-Za-z0-9]+(?:\.[0-9]+)*))*/.exec(text.slice(i));
    if (atom) {
      out += /[_^]/.test(atom[0]) ? `$${atom[0]}$` : atom[0];
      i += atom[0].length;
      continue;
    }

    out += c;
    i++;
  }
  return out;
}

/**
 * Rendu KaTeX tolérant : une formule invalide n'affiche jamais d'erreur rouge.
 * On tente le rendu ; s'il échoue (ou si KaTeX signale une erreur), on renvoie
 * null et l'appelant affiche une version texte propre de la formule.
 */
function renderKatex(math, displayMode) {
  const source = repairLatex(math);
  try {
    const html = katex.renderToString(source, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
      output: "html",
    });
    if (html.includes("katex-error")) return null;
    return html;
  } catch {
    return null;
  }
}

// Version texte lisible d'une formule que KaTeX ne sait pas rendre :
// on retire les commandes et les accolades pour ne pas afficher de code brut.
function plainMath(math) {
  return String(math || "")
    .replace(/\\begin\{[a-zA-Z*]+\}/g, " ")
    .replace(/\\end\{[a-zA-Z*]+\}/g, " ")
    .replace(/\\\\/g, " ; ")
    .replace(/\\[a-zA-Z]+\s*/g, " ")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function renderTextWithMarkdown(text) {
  const parts = [];
  const regex = /(\*\*(.+?)\*\*)/g;
  let lastIndex = 0;
  let match;
  let key = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    parts.push(<strong key={key++} className="font-bold">{match[2]}</strong>);
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts.length > 0 ? parts : text;
}

export default function MathText({ children, className = "", block = false }) {
  if (typeof children !== "string") return <span className={className}>{children}</span>;

  const text = preprocessLatex(children, { escapeMath: false });
  const parts = [];
  const regex = /(\$\$[\s\S]*?\$\$|\$[^$]*?\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", content: text.slice(lastIndex, match.index), key: key++ });
    }
    const raw = match[0];
    const isBlock = raw.startsWith("$$") || raw.startsWith("\\[");
    const inner = raw
      .replace(/^\$\$|\$\$$/g, "")
      .replace(/^\\\[|\\\]$/g, "")
      .replace(/^\$|\$$/g, "")
      .replace(/^\\\(|\\\)$/g, "")
      .trim();
    parts.push({ type: isBlock ? "block" : "inline", content: inner, key: key++ });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push({ type: "text", content: text.slice(lastIndex), key: key++ });
  }

  return (
    <span className={className} style={block ? { display: "block", margin: "0.25rem 0" } : undefined}>
      {parts.map((p) => {
        if (p.type === "block" || p.type === "inline") {
          const isBlock = p.type === "block";
          const html = renderKatex(p.content, isBlock);
          if (!html) {
            const fallback = plainMath(p.content);
            if (!fallback) return null;
            return (
              <span key={p.key} className="font-code">
                {isBlock ? <span className="block my-1">{fallback}</span> : fallback}
              </span>
            );
          }
          return (
            <span
              key={p.key}
              className={isBlock ? "block my-1 overflow-x-auto" : "inline-block align-middle"}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <React.Fragment key={p.key}>{renderTextWithMarkdown(p.content)}</React.Fragment>;
      })}
    </span>
  );
}