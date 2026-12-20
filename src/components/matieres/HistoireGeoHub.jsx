import { useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronRight, Scroll, Map, Scale, GraduationCap } from "lucide-react";
import { HISTORY_CURRICULUM, GEO_CURRICULUM, ALL_LEVELS } from "@/lib/historyGeoCurriculumData";
import { EMC_CURRICULUM } from "@/lib/emcCurriculumData";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import HistoryGeoMindMap from "@/components/matieres/HistoryGeoMindMap";
import HistoryGeoMethodoHub from "@/components/matieres/HistoryGeoMethodoHub";

const OPTIONS = [
  { id: "histoire", name: "Histoire", emoji: "📜", color: "#F59E0B", gradient: "from-amber-400 to-orange-500", subtitle: "Chronologie, événements et personnages" },
  { id: "geographie", name: "Géographie", emoji: "🗺️", color: "#14B8A6", gradient: "from-teal-400 to-cyan-500", subtitle: "Territoires, populations et enjeux" },
  { id: "emc", name: "EMC", emoji: "⚖️", color: "#EC4899", gradient: "from-pink-400 to-rose-500", subtitle: "Valeurs, droit et citoyenneté" },
  { id: "methodo", name: "Méthodo", emoji: "🧰", color: "#8B5CF6", gradient: "from-violet-400 to-purple-500", subtitle: "Méthodes & simulations d'entraînement" },
];

const CURRICULUM_MAP = { histoire: HISTORY_CURRICULUM, geographie: GEO_CURRICULUM, emc: EMC_CURRICULUM };

export default function HistoireGeoHub({ onBack }) {
  const location = useLocation();
  // If navigated from the matières tree with a chosen discipline (Histoire /
  // Géographie / EMC), skip the hub selector and open its chapters directly —
  // breaks the previous "choose again" loop.
  const initialDiscipline = location.state?.discipline || null;
  const initialChapter = location.state?.chapter || null;
  const initialLevel = location.state?.level || null;
  // If navigated from the matières tree with a specific chapter, jump
  // directly to the mind map — no hub, no intermediate chapter list.
  const [view, setView] = useState(initialChapter ? "mindmap" : initialDiscipline ? "chapters" : "hub");
  const [discipline, setDiscipline] = useState(initialDiscipline);
  const [selectedLevel, setSelectedLevel] = useState(initialLevel);
  const [selectedChapter, setSelectedChapter] = useState(initialChapter ? { title: initialChapter } : null);
  const { profile } = useStudentProfile();

  const studentLevel = profile?.level || "3ème";
  const level = selectedLevel || studentLevel;
  const chapters = discipline ? (CURRICULUM_MAP[discipline]?.[level] || []) : [];
  const activeOption = OPTIONS.find((o) => o.id === discipline);

  function handleChapterClick(ch) {
    setSelectedChapter(ch);
    setView("mindmap");
  }

  if (view === "mindmap" && selectedChapter) {
    return (
      <HistoryGeoMindMap
        chapterTitle={selectedChapter.title}
        discipline={discipline}
        level={level}
        onBack={() => { setSelectedChapter(null); setView(initialDiscipline ? "chapters" : "hub"); }}
      />
    );
  }

  if (view === "methodo") {
    return (
      <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}>
        <HistoryGeoMethodoHub onBack={() => setView("hub")} level={level} />
      </motion.div>
    );
  }

  return (
    <div>
      <button onClick={() => { if (view === "hub" || initialDiscipline) { onBack(); } else { setView("hub"); } }} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105" style={{ background: "#F59E0B15", color: "#F59E0B" }}>
        <ArrowLeft className="w-4 h-4" /> {view === "hub" && !initialDiscipline ? "Toutes les matières" : "Histoire-Géo-EMC"}
      </button>

      <AnimatePresence mode="wait">
        {view === "hub" && (
          <motion.div key="hub" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
            <h2 className="font-heading font-bold text-lg text-slate-800 mb-2 text-center">Histoire-Géo-EMC</h2>
            <p className="text-xs text-slate-500 font-body mb-6 text-center">Révision, cartes mentales et co-création ✨</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {OPTIONS.map((opt, i) => (
                <motion.button
                  key={opt.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
                  transition={{ scale: { type: "spring", stiffness: 200, damping: 15, delay: i * 0.1 }, y: { repeat: Infinity, duration: 3 + i * 0.3 } }}
                  whileHover={{ scale: 1.06, y: -14 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => { if (opt.id === "methodo") { setView("methodo"); } else { setDiscipline(opt.id); setView("chapters"); } }}
                  className={`rounded-3xl p-6 shadow-xl text-left bg-gradient-to-br ${opt.gradient} text-white`}
                >
                  <span className="text-4xl block mb-2">{opt.emoji}</span>
                  <h3 className="font-heading font-bold text-lg">{opt.name}</h3>
                  <p className="text-sm opacity-90 font-body mt-1">{opt.subtitle}</p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {view === "chapters" && activeOption && (
          <motion.div key="chapters" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">{activeOption.emoji}</span>
              <h2 className="font-heading font-bold text-lg text-slate-800">{activeOption.name}</h2>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-5">
              {ALL_LEVELS.map((lvl) => (
                <button key={lvl} onClick={() => setSelectedLevel(lvl)} className={`px-3 py-1.5 rounded-xl text-xs font-heading font-bold transition border-2 ${level === lvl ? "text-white border-transparent shadow-md" : "bg-white text-slate-500 border-slate-200 hover:border-amber-300"}`} style={level === lvl ? { background: activeOption.color } : {}}>
                  {lvl}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {chapters.length === 0 ? (
                <p className="text-sm text-slate-400 font-body text-center py-8">Programme en cours de chargement 📚</p>
              ) : (
                chapters.map((ch, i) => (
                  <motion.button
                    key={ch.id}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleChapterClick(ch)}
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-amber-300 shadow-sm transition text-left"
                  >
                    <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${activeOption.color}15` }}>
                      <span className="text-sm font-bold" style={{ color: activeOption.color }}>{i + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-heading font-bold text-sm text-slate-800 leading-snug">{ch.title}</p>
                      <p className="text-[10px] text-slate-400 font-body mt-0.5">🧠 Carte mentale interactive</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                  </motion.button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}