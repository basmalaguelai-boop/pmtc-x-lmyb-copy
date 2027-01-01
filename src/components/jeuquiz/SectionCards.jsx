import { motion } from "framer-motion";
import { Gamepad2, ListChecks, Map as MapIcon, FlaskConical, Swords, FileCheck2, Clock, Rocket } from "lucide-react";

export const SECTIONS = [
  { key: "quiz", label: "Quiz intelligent", desc: "Entraînements personnalisés par matière, chapitre et compétence.", icon: ListChecks, color: "#A685E2", ready: true },
  { key: "jeux", label: "Jeux", desc: "Runner, tour, labyrinthe : apprends en jouant.", icon: Rocket, color: "#A685E2", ready: true },
  { key: "arcade", label: "Arcade", desc: "Jeux éducatifs interactifs, courts et rythmés.", icon: Gamepad2, color: "#90CAF9", ready: true },
  { key: "aventures", label: "Aventures", desc: "Campagnes narratives et missions guidées.", icon: MapIcon, color: "#F9A8D4", ready: true },
  { key: "laboratoires", label: "Laboratoires", desc: "Expériences et simulations scientifiques.", icon: FlaskConical, color: "#B39DDB", ready: true },
  { key: "arene", label: "Arène", desc: "Duels, défis et coopération entre élèves.", icon: Swords, color: "#FFE169", ready: false },
  { key: "examens", label: "Examens", desc: "Préparation au Bac, au Brevet et aux évaluations.", icon: FileCheck2, color: "#C4B5FD", ready: true },
];

// Six portes d'entrée. L'Arène est annoncée comme en développement.
export default function SectionCards({ onSelect }) {
  return (
    <div data-tour="jeuquiz-sections" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {SECTIONS.map((s, i) => (
        <motion.button
          key={s.key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04, duration: 0.25 }}
          onClick={() => onSelect(s.key)}
          className="group text-left rounded-2xl bg-white border border-pink-100 p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
        >
          <div className="flex items-start gap-3">
            <span
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: `${s.color}33` }}
            >
              <s.icon className="w-5 h-5" style={{ color: "#4C3575" }} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="font-heading font-bold text-[14px] text-pink-950 leading-tight">{s.label}</p>
              <p className="text-[11px] text-pink-900/55 mt-0.5 leading-snug">{s.desc}</p>
              {!s.ready && (
                <span className="inline-flex items-center gap-1 mt-1.5 text-[9px] font-bold uppercase tracking-wide text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-full">
                  <Clock className="w-2.5 h-2.5" /> En développement
                </span>
              )}
            </div>
          </div>
        </motion.button>
      ))}
    </div>
  );
}