import { motion } from "framer-motion";
import { BatteryLow, History, Loader2, RefreshCw, Sparkles } from "lucide-react";

const ACTIONS = [
  {
    id: "generate",
    label: "Générer mon planning",
    hint: "Ton coach construit la période à venir",
    icon: Sparkles,
    className: "bg-gradient-to-r from-pink-400 to-pink-500 text-white border-pink-500 hover:from-pink-500 hover:to-pink-600",
    needsPlan: false,
  },
  {
    id: "reorganize",
    label: "Réorganiser mon planning",
    hint: "Optimise sans toucher aux sessions faites",
    icon: RefreshCw,
    className: "bg-card text-pink-700 border-pink-200 hover:bg-pink-50",
    needsPlan: true,
  },
  {
    id: "late",
    label: "J'ai du retard",
    hint: "Replace les sessions manquées",
    icon: History,
    className: "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100",
    needsPlan: true,
  },
  {
    id: "tired",
    label: "Je suis fatigué(e)",
    hint: "Allège la journée, garde l'essentiel",
    icon: BatteryLow,
    className: "bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100",
    needsPlan: true,
  },
];

export default function PlannerActionBar({ onAction, busy = null, hasPlan = false }) {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5">
      {ACTIONS.map((a, i) => {
        const Icon = a.icon;
        const isBusy = busy === a.id;
        const disabled = busy !== null || (a.needsPlan && !hasPlan);
        return (
          <motion.button
            key={a.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            whileHover={disabled ? undefined : { y: -2 }}
            whileTap={disabled ? undefined : { scale: 0.98 }}
            onClick={() => onAction(a.id)}
            disabled={disabled}
            title={a.needsPlan && !hasPlan ? "Génère d'abord un planning" : a.hint}
            className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition shadow-sm disabled:opacity-45 disabled:cursor-not-allowed ${a.className}`}
          >
            <span className="shrink-0 w-8 h-8 rounded-xl bg-white/40 flex items-center justify-center">
              {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />}
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-heading font-bold leading-tight">{a.label}</span>
              <span className="block text-[10px] opacity-75 leading-tight mt-0.5 truncate">{a.hint}</span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}