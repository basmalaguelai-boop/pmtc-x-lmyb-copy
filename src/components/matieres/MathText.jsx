import React from "react";
import { InlineMath, BlockMath } from "react-katex";
import "katex/dist/katex.min.css";

/**
 * Pre-processes text to auto-wrap bare LaTeX commands in $...$ delimiters.
 * The LLM often returns commands like \frac{4}{32} or \sum_{i=1}^{n}
 * without surrounding $...$, so KaTeX never picks them up.
 */
export function preprocessLatex(text) {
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

  // Pattern for bare LaTeX command sequences:
  // \command optionally followed by {arg}, _{...}, ^{...} groups
  const bareLatex = /(?:\\[a-zA-Z]+(?:[_^]?\{[^}]*\})*)+/g;

  // Math atom: a run of variables/digits with subscripts (_), superscripts (^), or \times products.
  // e.g. u_n, x^2, v_n \times u_n — wrapped in $...$ so KaTeX renders it typographically
  // (never plain "u_n * v_n" or "x^2 / y" as raw code).
  const mathAtom = /[A-Za-z0-9.]+(?:[_^](?:[A-Za-z0-9.]+|\{[^}]*\}))*(?:\s*\\times\s*[A-Za-z0-9.]+(?:[_^](?:[A-Za-z0-9.]+|\{[^}]*\}))*)*/g;

  // Split by existing math delimiters to avoid double-wrapping
  const delimiter = /(\$\$[\s\S]*?\$\$|\$[^$]*?\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g;
  const segments = normalized.split(delimiter);

  return segments
    .map((seg, i) => {
      // Formule déjà délimitée : on neutralise _ et * (sinon le Markdown les lit
      // comme italique/gras, coupe la formule en morceaux et le LaTeX brut
      // s'affiche — ex. « $$[A]_{0} … [A]_{100}$$ »).
      if (i % 2 === 1) return seg.replace(/([_*])/g, "\\$1");
      // Even index: plain text — convert * to \times, then wrap bare LaTeX
      let converted = seg.replace(/(\w|\d)\s*\*\s*(\w|\d|\()/g, "$1 \\times $2");
      // Wrap math-looking atoms (subscripts, superscripts, products) so KaTeX renders them
      converted = converted.replace(mathAtom, (m) => (/[_^]/.test(m) || /\\times/.test(m)) ? `$${m}$` : m);
      return converted.replace(bareLatex, (match) => `$${match}$`);
    })
    .join("");
}

/**
 * Renders text containing inline LaTeX delimited by $...$ or \(...\)
 * and display LaTeX delimited by $$...$$ or \[...\].
 * Non-math segments are rendered as plain text spans.
 * Bare LaTeX commands (without $ wrapping) are auto-detected and rendered.
 */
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

  const text = preprocessLatex(children);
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
    if (raw.startsWith("$$") || raw.startsWith("\\[")) {
      const inner = raw.replace(/^\$\$|\$\$$/g, "").replace(/^\\\[|\\\]$/g, "").trim();
      parts.push({ type: "block", content: inner, key: key++ });
    } else {
      const inner = raw.replace(/^\$|\$$/g, "").replace(/^\\\(|\\\)$/g, "").trim();
      parts.push({ type: "inline", content: inner, key: key++ });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push({ type: "text", content: text.slice(lastIndex), key: key++ });
  }

  return (
    <span className={className} style={block ? { display: "block", margin: "0.25rem 0" } : undefined}>
      {parts.map((p) => {
        if (p.type === "block") {
          try {
            return <BlockMath key={p.key} math={p.content} />;
          } catch {
            return <React.Fragment key={p.key}>{p.content}</React.Fragment>;
          }
        }
        if (p.type === "inline") {
          try {
            return <InlineMath key={p.key} math={p.content} />;
          } catch {
            return <React.Fragment key={p.key}>{p.content}</React.Fragment>;
          }
        }
        return <React.Fragment key={p.key}>{renderTextWithMarkdown(p.content)}</React.Fragment>;
      })}
    </span>
  );
}