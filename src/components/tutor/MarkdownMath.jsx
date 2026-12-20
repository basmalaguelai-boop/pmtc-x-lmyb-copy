// MarkdownMath — rendu Markdown + LaTeX (KaTeX) pour les bulles de chat du tuteur.
// Délègue désormais au composant global MathRenderer (react-markdown + remark-math
// + rehype-katex) pour un rendu LaTeX standard et fiable sur toute l'application.

import MathRenderer from "@/components/MathRenderer";

export default function MarkdownMath({ children }) {
  if (typeof children !== "string") return <>{children}</>;
  return <MathRenderer text={children} className="text-sm leading-relaxed" />;
}