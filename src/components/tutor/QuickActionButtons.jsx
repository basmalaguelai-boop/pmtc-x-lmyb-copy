// QuickActionButtons — one-tap re-explain pills under each assistant message.
// Baby Yellow pills with a gentle bounce on hover.

import { motion } from "framer-motion";
import { Repeat, Lightbulb, ChevronRight, BookOpen, BarChart3 } from "lucide-react";

export const ACTIONS = [
  { label: "Explique-moi différemment", icon: BookOpen, prompt: "Peux-tu expliquer cette notion autrement, avec une analogie différente et plus visuelle ?" },
  { label: "J'ai pas compris", icon: Repeat, prompt: "Je n'ai pas bien compris cette partie. Peux-tu expliquer plus simplement avec un exemple du quotidien ?" },
  { label: "Donne un exemple", icon: Lightbulb, prompt: "Peux-tu me donner un exemple concret et chiffré pour illustrer cette notion ?" },
  { label: "Résolution pas à pas", icon: ChevronRight, prompt: "Peux-tu me montrer la résolution étape par étape, avec chaque étape expliquée ?" },
  { label: "Fais un schéma", icon: BarChart3, prompt: "Peux-tu illustrer cette notion avec un schéma visuel ? Ajoute un nœud de type 'schema' à la carte mentale, connecté au nœud pertinent par une flèche, avec data.schema = { steps: [3 à 5 étapes structurées] } illustrant le flux ou les composantes de la notion." },
];

export default function QuickActionButtons({ onAction, disabled, variant = "wrap" }) {
  const scroll = variant === "scroll";
  return (
    <div className={scroll ? "flex gap-2 overflow-x-auto scrollbar-hide flex-nowrap" : "flex flex-wrap gap-1.5"}>
      {ACTIONS.map((action, i) => (
        <motion.button
          key={i}
          onClick={() => onAction(action.prompt, action.label)}
          disabled={disabled}
          whileHover={{ scale: 1.06, y: -2 }}
          whileTap={{ scale: 0.96 }}
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-[#FFF8C9] border border-[#FFE169] text-[#2A1F45] hover:bg-[#FFE169] transition disabled:opacity-50 shadow-sm ${scroll ? "flex-shrink-0 whitespace-nowrap" : ""}`}
        >
          <action.icon className="w-3 h-3" />
          {action.label}
        </motion.button>
      ))}
    </div>
  );
}