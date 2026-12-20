import React from "react";
import BlockShell from "./BlockShell";
import MarkdownMath from "@/components/tutor/MarkdownMath";
import { polyLatex, paren } from "./formatMath";

// Étapes écrites : formule, calcul de Δ, cas, racines — rendu maths via RichMathText.
export default function DeltaSolver({ data }) {
  const { a, b, c, delta, roots, nature } = data;

  const steps = [
    { label: "Équation", tex: `$${polyLatex(a, b, c)} = 0$$` },
    {
      label: "Discriminant",
      tex: `$$\\Delta = b^2 - 4ac = ${paren(b)}^2 - 4 \\times ${paren(a)} \\times ${paren(c)} = ${delta}$$`,
    },
  ];

  if (delta > 0) {
    steps.push({ label: "Cas Δ > 0", tex: `$$\\Delta > 0 \\;:\\; \\text{deux solutions}$$` });
    steps.push({
      label: "Racines",
      tex: `$$x_1 = \\frac{-b - \\sqrt{\\Delta}}{2a} = \\frac{${paren(-b)} - \\sqrt{${delta}}}{${paren(2 * a)}} = ${roots[0]}\\quad ; \\quad x_2 = \\frac{-b + \\sqrt{\\Delta}}{2a} = ${roots[1]}$$`,
    });
  } else if (delta === 0) {
    steps.push({ label: "Cas Δ = 0", tex: `$$\\Delta = 0 \\;:\\; \\text{une solution double}$$` });
    steps.push({
      label: "Racine",
      tex: `$$x_0 = \\frac{-b}{2a} = \\frac{${paren(-b)}}{${paren(2 * a)}} = ${roots[0]}$$`,
    });
  } else {
    steps.push({ label: "Cas Δ < 0", tex: `$$\\Delta < 0 \\;:\\; \\text{aucune racine réelle}$$` });
  }

  return (
    <BlockShell title="Résolution du second degré" subtitle={nature}>
      <div className="space-y-2">
        {steps.map((s, i) => (
          <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-violet-500 font-body w-32">
              {s.label}
            </span>
            <div className="text-[#1E3A8A] font-bold break-words overflow-x-auto">
              <MarkdownMath>{s.tex}</MarkdownMath>
            </div>
          </div>
        ))}
      </div>
    </BlockShell>
  );
}