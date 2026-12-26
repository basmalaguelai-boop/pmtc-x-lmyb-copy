/**
 * MathRenderer — composant GLOBAL de rendu Markdown + LaTeX (KaTeX).
 *
 * Pipeline : react-markdown + remark-gfm + remarkSimpleMath + rehype-katex
 * (remark-math@3 installé est inerte avec react-markdown 9 — voir remarkSimpleMath).
 * - Inline math : $expression$
 * - Display math : $$expression$$
 * - Markdown : **gras**, listes, tableaux GFM, code, blockquotes
 * - Pre-processing : répare les antislashs LaTeX échappés par JSON.parse
 *   (\t → tab, \n → newline, etc.) via preprocessLatex.
 *
 * Utilisé par tous les modules (chat tuteur, fiches, exercices, quiz, board cards)
 * pour garantir un affichage cohérent et sans syntaxe brute visible.
 */
import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { preprocessLatex } from "@/components/matieres/MathText";
import { repairLatex } from "@/lib/latexRepair";
import remarkSimpleMath from "@/lib/remarkSimpleMath";

// Une formule mal formée ne doit jamais apparaître en rouge : KaTeX reçoit
// l'option throwOnError=false et une couleur d'erreur neutre, identique au texte.
const KATEX_OPTIONS = { throwOnError: false, strict: false, errorColor: "#475569" };

// ── Composants Markdown custom ── styles pastel cohérents avec l'app
const MD_COMPONENTS = {
  p: ({ children }) => <p className="my-1 leading-relaxed">{children}</p>,
  strong: ({ children }) => (
    <strong className="font-bold text-violet-700">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => <ul className="list-disc pl-5 my-1 space-y-0.5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 my-1 space-y-0.5">{children}</ol>,
  li: ({ children }) => <li className="my-0.5">{children}</li>,
  code: ({ children }) => (
    <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-code text-slate-700">
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre className="bg-slate-100 p-3 rounded-xl my-2 overflow-x-auto text-xs font-code">
      {children}
    </pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-violet-300 pl-3 my-1 italic text-slate-500">
      {children}
    </blockquote>
  ),
  // ── GFM table rendering ──
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto rounded-xl border border-[#E9D5FF]">
      <table className="w-full border-collapse text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead>{children}</thead>,
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => <tr className="even:bg-white odd:bg-[#F5F3FF]">{children}</tr>,
  th: ({ children }) => (
    <th className="text-left px-3 py-2 font-bold whitespace-nowrap bg-[#8B5CF6] text-white">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 text-[#2A1F45] align-top" style={{ borderTop: "1px solid #EDE9FE" }}>
      {children}
    </td>
  ),
  // KaTeX inline/block math nodes (produced by rehype-katex)
  math: ({ value }) => <span className="math-inline">{value}</span>,
};

export default function MathRenderer({ text, children, className = "" }) {
  const raw = typeof text === "string" ? text : typeof children === "string" ? children : "";
  if (!raw) return null;

  // Pre-process : répare les antislashs LaTeX cassés par JSON.parse
  const processed = preprocessLatex(repairLatex(raw));

  return (
    <div className={`math-renderer ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkSimpleMath]}
        rehypePlugins={[[rehypeKatex, KATEX_OPTIONS]]}
        components={MD_COMPONENTS}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
}