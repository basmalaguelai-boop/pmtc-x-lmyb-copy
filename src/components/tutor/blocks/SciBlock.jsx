import React from "react";
import { BLOCK_REGISTRY } from "./registry";

const FALLBACK_LABEL = "bloc non calculable";

// Message discret quand le bloc est inconnu ou que ses paramètres ne permettent
// pas le calcul (valeurs manquantes, division par zéro…) — jamais d'erreur ni d'écran blanc.
function NotComputable() {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-3 py-2.5 text-xs font-hand text-gray-400">
      {FALLBACK_LABEL}
    </div>
  );
}

/**
 * SciBlock — dispatcher d'un bloc du Tableau via le REGISTRE des blocs
 * (src/components/tutor/blocks/registry.js) : validation des paramètres, puis
 * calcul délégué au code. Ajouter un type de bloc = une seule entrée au registre.
 * `block` = { type, params }.
 */
export default function SciBlock({ block, onAnswer }) {
  const entry = block && block.type ? BLOCK_REGISTRY[block.type] : null;
  if (!entry) return <NotComputable />;

  try {
    const params = entry.validate(block.params);
    if (!params) return <NotComputable />;
    const Component = entry.component;
    return <Component data={entry.compute(params)} onAnswer={onAnswer} />;
  } catch {
    return <NotComputable />;
  }
}