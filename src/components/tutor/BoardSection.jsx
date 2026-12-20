import { BookOpen, Sigma, Calculator, Lightbulb } from "lucide-react";

// Repères visuels du Tableau : chaque nature de contenu porte son intitulé et sa
// couleur, pour distinguer d'un coup d'œil l'explication, la formule, le
// résultat calculé et l'exemple.
export const BOARD_SECTIONS = {
  explication: { label: "Explication", icon: BookOpen, color: "#6D28D9", bg: "#F5F3FF", border: "#DDD6FE" },
  formule: { label: "Formule", icon: Sigma, color: "#1D4ED8", bg: "#EFF6FF", border: "#BFDBFE" },
  resultat: { label: "Résultat calculé", icon: Calculator, color: "#0E7490", bg: "#ECFEFF", border: "#A5F3FC" },
  exemple: { label: "Exemple", icon: Lightbulb, color: "#047857", bg: "#ECFDF5", border: "#A7F3D0" },
};

export default function BoardSection({ kind, className = "" }) {
  const section = BOARD_SECTIONS[kind];
  if (!section) return null;
  const Icon = section.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${className}`}
      style={{ color: section.color, background: section.bg, borderColor: section.border }}
    >
      <Icon className="h-3 w-3" /> {section.label}
    </span>
  );
}