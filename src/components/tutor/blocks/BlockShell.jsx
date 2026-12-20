import React from "react";
import { useVisualVariant } from "./visualVariant";

// Cadre commun des blocs scientifiques du tableau : cohérent avec BoardCard
// (blanc, accents violets, coins arrondis), titre optionnel, bandeau d'alerte.
// Dans un nœud de la carte mentale, le cadre de diapositive et le titre sont
// retirés : le nœud porte déjà le libellé du schéma.
export default function BlockShell({ title, subtitle, warning, children }) {
  const variant = useVisualVariant();

  if (variant === "map") {
    return (
      <div className="bg-white overflow-hidden">
        <div className="overflow-x-auto">{children}</div>
        {warning && (
          <p className="px-1 pb-1 text-[9px] font-hand text-amber-600">⚠️ {warning}</p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-purple-100 bg-white shadow-sm overflow-hidden">
      {(title || subtitle) && (
        <div className="px-4 py-2.5 bg-[#F5F3FF] border-b border-purple-100">
          {title && (
            <p className="font-fredoka text-sm font-semibold text-[#2A1F45] break-words">{title}</p>
          )}
          {subtitle && (
            <p className="text-[11px] font-hand text-violet-500 mt-0.5 break-words">{subtitle}</p>
          )}
        </div>
      )}
      <div className="p-4 overflow-x-auto">{children}</div>
      {warning && (
        <p className="px-4 pb-3 text-[11px] font-hand text-amber-600">⚠️ {warning}</p>
      )}
    </div>
  );
}