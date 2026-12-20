import { motion } from "framer-motion";
import {
  Map as MapIcon,
  Link2,
  Pencil,
  Globe2,
  ScrollText,
  BookOpen,
  MessageSquare,
  FlaskConical,
  Timer,
  Sparkles,
} from "lucide-react";

// Chaque mode de jeu est un pictogramme posé sur le fond : pas de carte, pas de cadre.
const ICONS = {
  campaign: MapIcon,
  match: Link2,
  fillblanks: Pencil,
  geo: Globe2,
  history: ScrollText,
  vocab: BookOpen,
  arguments: MessageSquare,
  lab3d: FlaskConical,
  speed: Timer,
};

export default function ModeIconGrid({ modes, onSelect }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-7 pt-2">
      {modes.map((g, i) => {
        const Icon = ICONS[g.id] || Sparkles;
        return (
          <motion.button
            key={g.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            onClick={() => onSelect(g.id)}
            className="group flex flex-col items-center text-center focus:outline-none"
          >
            <span
              className="flex items-center justify-center w-16 h-16 rounded-full transition-all duration-300 group-hover:-translate-y-1"
              style={{ background: `${g.color}33` }}
            >
              <Icon className="w-7 h-7" style={{ color: "#4C3575" }} strokeWidth={1.7} />
            </span>
            <span className="mt-2.5 font-heading font-bold text-[11px] uppercase tracking-[0.14em] text-[#2B2340] leading-tight">
              {g.title}
            </span>
            <span className="mt-1 font-body text-[11px] text-[#6B6480] leading-snug max-w-[9.5rem]">
              {g.subtitle}
            </span>
            <span
              className="mt-2 h-[2px] w-0 rounded-full transition-all duration-300 group-hover:w-8"
              style={{ background: g.color }}
            />
          </motion.button>
        );
      })}
    </div>
  );
}