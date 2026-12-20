import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { BookMarked, Lightbulb, Languages, ArrowLeft } from "lucide-react";
import { useStudentProfile } from "@/hooks/useStudentProfile";

const OUTILS = [
  { id: "oeuvres", name: "Œuvres au Programme", emoji: "📚", color: "#8B5CF6", description: "Bibliothèque d'œuvres analysées", path: "/oeuvres-au-programme", icon: BookMarked, frenchOnly: true },
  { id: "lexique", name: "Lexique Littéraire", emoji: "📖", color: "#0EA5E9", description: "Booster de vocabulaire", path: "/lexique", icon: Languages, frenchOnly: true },
  { id: "methodo", name: "Répertoire Méthodo", emoji: "💡", color: "#F59E0B", description: "Méthodes par matière", path: "/methodo", icon: Lightbulb },
];

export default function OutilsPage() {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  const isAmerican = profile?.school_system === "american";
  const outils = isAmerican ? OUTILS.filter((o) => !o.frenchOnly) : OUTILS;
  return (
    <div className="p-6 lg:p-10 min-h-full bg-background">
      <button onClick={() => navigate("/")} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105" style={{ background: "#8B5CF615", color: "#8B5CF6" }}>
        <ArrowLeft className="w-4 h-4" /> Accueil
      </button>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
        <motion.span animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.5 }} className="text-5xl block mb-3">🧰</motion.span>
        <h1 className="font-heading text-3xl lg:text-4xl font-bold text-slate-800">Mes Outils</h1>
        <p className="text-slate-500 font-body text-sm mt-2 max-w-lg mx-auto">Tes outils de révision au même endroit ✨</p>
      </motion.div>
      <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5">
        {outils.map((tool, i) => (
          <motion.button
            key={tool.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
            transition={{ opacity: { delay: i * 0.08 }, scale: { delay: i * 0.08, type: "spring", stiffness: 200, damping: 15 }, y: { repeat: Infinity, duration: 3 + i * 0.3, ease: "easeInOut", delay: i * 0.1 } }}
            whileHover={{ scale: 1.06, y: -14, transition: { type: "spring", stiffness: 400, damping: 12 } }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigate(tool.path)}
            className="rounded-3xl p-6 shadow-xl text-left text-white"
            style={{ background: `linear-gradient(135deg, ${tool.color}, ${tool.color}cc)` }}
          >
            <tool.icon className="w-8 h-8 mb-2" />
            <h3 className="font-heading font-bold text-lg">{tool.name}</h3>
            <p className="text-sm opacity-90 font-body mt-1">{tool.description}</p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}