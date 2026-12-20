import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { preprocessLatex } from "@/components/matieres/MathText";
import remarkSimpleMath from "@/lib/remarkSimpleMath";

// Surligneurs feutre pastel pour le gras Markdown (**texte**)
const HIGHLIGHTERS = [
  "bg-yellow-200/60",
  "bg-green-200/60",
  "bg-pink-200/60",
];

function hashIndex(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h % HIGHLIGHTERS.length;
}

// Composants Markdown custom : gras = surlignage pastel, blockquote = callout exemple,
// table = vrai tableau HTML avec en-tête violet.
const mdComponents = {
  strong: ({ children }) => {
    const txt = String(children);
    const cls = HIGHLIGHTERS[hashIndex(txt)];
    return (
      <mark className={`${cls} font-bold text-purple-950 rounded px-1`}>
        {children}
      </mark>
    );
  },
  p: ({ children }) => <span>{children}</span>,
  blockquote: ({ children }) => (
    <div className="p-3 rounded-xl border border-emerald-200 my-1.5 flex items-start gap-2"
      style={{ background: "#F0FDF4" }}>
      <span className="shrink-0">💡</span>
      <div className="text-base font-medium leading-relaxed text-[#065F46]">{children}</div>
    </div>
  ),
  ul: ({ children }) => <ul className="list-disc pl-5 my-1 space-y-0.5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 my-1 space-y-0.5">{children}</ol>,
  li: ({ children }) => <li className="my-0.5">{children}</li>,
  code: ({ children }) => (
    <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-code text-slate-700">
      {children}
    </code>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-xl shadow-sm my-2 border border-purple-100">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-[#8B5CF6] text-white font-semibold">{children}</thead>,
  th: ({ children }) => <th className="text-left px-4 py-2 whitespace-nowrap">{children}</th>,
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children, ...props }) => {
    const idx = props.index || 0;
    return <tr style={{ background: idx % 2 === 0 ? "#FFFFFF" : "#F5F3FF" }}>{children}</tr>;
  },
  td: ({ children }) => <td className="px-4 py-2 text-[#2A1F45] select-text cursor-text" style={{ borderTop: "1px solid #EDE9FE" }}>{children}</td>,
};

/**
 * RichMathText — rendu hybride Markdown + KaTeX.
 * - Pre-traite le texte (réparation antislashs JSON + auto-wrap atomes maths nus).
 * - Formules $…$ / $$…$$ : transformées par remarkSimpleMath puis rendues par
 *   rehype-katex (remark-math@3 installé est inerte avec react-markdown 9).
 * - Le texte peut être passé en children (forme standard) ou via la prop `text`.
 * - Le gras (**texte**) est surligné en pastel, les blockquotes/tableaux ont leurs styles custom.
 */
export default function RichMathText({ text, children, className = "" }) {
  const raw = typeof children === "string" ? children : text;
  if (typeof raw !== "string" || !raw) return null;

  const processed = preprocessLatex(raw);

  return (
    <span className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkSimpleMath]}
        rehypePlugins={[rehypeKatex]}
        components={mdComponents}
      >
        {processed}
      </ReactMarkdown>
    </span>
  );
}