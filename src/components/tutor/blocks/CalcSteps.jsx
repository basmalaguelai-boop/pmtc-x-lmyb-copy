import React from "react";
import BlockShell from "./BlockShell";
import RichMathText from "@/components/tutor/RichMathText";

// Résolution pas à pas générique : équation, conversion, n = m/M, dilution,
// dérivée… Les étapes viennent de l'IA, les formules sont rendues en maths.
export default function CalcSteps({ data }) {
  const { titre, etapes = [] } = data || {};

  return (
    <BlockShell title={titre || "Résolution pas à pas"}>
      <ol className="space-y-3">
        {etapes.map((e, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span
              className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold text-white"
              style={{ background: "#A685E2" }}
            >
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              {e.texte && (
                <p className="text-[13px] font-hand text-[#2A1F45] break-words">
                  <RichMathText text={e.texte} />
                </p>
              )}
              {e.formule && (
                <div
                  className="mt-1.5 px-3 py-2 rounded-xl text-[14px] overflow-x-auto"
                  style={{ background: "#F5F3FF", border: "1px solid #DDD6FE", color: "#1E3A8A" }}
                >
                  <RichMathText text={e.formule.includes("$") ? e.formule : `$$${e.formule}$$`} />
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </BlockShell>
  );
}