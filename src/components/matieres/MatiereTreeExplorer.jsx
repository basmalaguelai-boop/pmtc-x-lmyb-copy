import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronDown, ChevronRight, GraduationCap, FileText, Check } from "lucide-react";
import { getSubjectTree, LEVELS, getItemRedirect } from "@/lib/matiereTreeData";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import AnnalesPdfViewer from "@/components/gaming/AnnalesPdfViewer";

// Levels that have official exam annales (Brevet for 3ème, Bac for lycée)
const ANNALES_LEVELS = ["3ème", "2nde", "1ère", "Terminale"];
const examLabel = (lvl) => lvl === "3ème" ? "Brevet" : "Bac";

// Map MatiereTreeExplorer level → AnnalesPdfViewer level format
const LEVEL_TO_ANNales = { "3ème": "3e", "2nde": "2nde", "1ère": "1re", "Terminale": "Ter" };

// Map matiereTreeData subject IDs → AnnalesPdfViewer subject format
const SUBJECT_TO_ANNales = { "hist-geo": "histgeo", "spc": "physique", "maths": "maths", "svt": "svt", "sciences": "sciences", "langues": "langues" };

export default function MatiereTreeExplorer({ subject, onBack, highlightMethod, preselectedLevel }) {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  const tree = getSubjectTree(subject.id, profile);
  const [selectedLevel, setSelectedLevel] = useState(preselectedLevel || null);
  const [expandedFolders, setExpandedFolders] = useState({});
  const [showAnnales, setShowAnnales] = useState(false);
  const [doneChapters, setDoneChapters] = useState(() => {
    try { return JSON.parse(localStorage.getItem("matieres_done_chapters") || "{}"); }
    catch { return {}; }
  });

  // Persist done chapters across sessions
  useEffect(() => {
    localStorage.setItem("matieres_done_chapters", JSON.stringify(doneChapters));
  }, [doneChapters]);

  const doneKey = (item) => `${subject.id}__${selectedLevel}__${item.label}`;
  const isDone = (item) => !!doneChapters[doneKey(item)];
  function toggleDone(item, e) {
    e.stopPropagation();
    const key = doneKey(item);
    setDoneChapters(prev => {
      const next = { ...prev };
      if (next[key]) delete next[key]; else next[key] = true;
      return next;
    });
  }

  // Sync with parent's global level selector
  useEffect(() => {
    if (preselectedLevel && tree?.levels?.[preselectedLevel]) {
      setSelectedLevel(preselectedLevel);
    }
  }, [preselectedLevel, tree]);

  // Auto-select student's level if available and no preselection
  useEffect(() => {
    if (!preselectedLevel && profile?.level && !selectedLevel && tree?.levels?.[profile.level]) {
      setSelectedLevel(profile.level);
    }
  }, [profile?.level, preselectedLevel]);

  // Auto-expand all folders when a level is selected, so chapters (and their checkboxes) are visible
  useEffect(() => {
    if (selectedLevel && tree?.levels?.[selectedLevel]) {
      const all = {};
      tree.levels[selectedLevel].subParts.forEach((_, i) => { all[i] = true; });
      setExpandedFolders(all);
    }
  }, [selectedLevel, tree]);

  // Auto-expand Méthodologie folder when highlightMethod is true
  useEffect(() => {
    if (highlightMethod && selectedLevel && tree?.levels?.[selectedLevel]) {
      const methodFolders = {};
      tree.levels[selectedLevel].subParts.forEach((sp, i) => {
        if (sp.isMethod) methodFolders[i] = true;
      });
      setExpandedFolders(methodFolders);
    }
  }, [highlightMethod, selectedLevel, tree]);

  if (!tree) return null;

  // ── Level picker — glassmorphism + Baby Pink/Yellow ──
  if (!selectedLevel) {
    return (
      <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
        <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105 bg-white/50 backdrop-blur-md border border-pink-200/50 text-pink-700">
          <ArrowLeft className="w-4 h-4" /> Toutes les matières
        </button>

        {/* Header — soft glassmorphism */}
        <div className="rounded-3xl p-6 mb-6 shadow-md bg-white/50 backdrop-blur-xl border border-white/60" style={{ background: "linear-gradient(135deg, rgba(251,207,232,0.25), rgba(254,243,199,0.25))" }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm bg-white/60 backdrop-blur-md">
              {subject.emoji}
            </div>
            <div>
              <h2 className="font-heading font-bold text-xl text-slate-800">{subject.name}</h2>
              <p className="text-xs text-slate-500 font-body mt-0.5">Sélectionne ton niveau pour accéder aux chapitres</p>
            </div>
          </div>
        </div>

        {/* Level cards — sleek glassmorphism with Baby Pink/Yellow */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {LEVELS.map((lvl, i) => {
            const available = tree.levels?.[lvl];
            const isPink = i % 2 === 0;
            return (
              <motion.button
                key={lvl}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, type: "spring", stiffness: 280, damping: 22 }}
                whileHover={available ? { y: -6, scale: 1.03 } : {}}
                whileTap={available ? { scale: 0.97 } : {}}
                disabled={!available}
                onClick={() => setSelectedLevel(lvl)}
                className="relative flex flex-col items-center gap-2.5 p-5 rounded-2xl border transition-all overflow-hidden"
                style={{
                  background: available
                    ? isPink
                      ? "linear-gradient(145deg, rgba(255,255,255,0.7), rgba(251,207,232,0.2))"
                      : "linear-gradient(145deg, rgba(255,255,255,0.7), rgba(254,243,199,0.2))"
                    : "rgba(248,250,252,0.5)",
                  borderColor: available
                    ? isPink ? "rgba(251,207,232,0.5)" : "rgba(254,243,199,0.5)"
                    : "#E2E8F0",
                  backdropFilter: "blur(12px)",
                  opacity: available ? 1 : 0.35,
                  cursor: available ? "pointer" : "not-allowed",
                  boxShadow: available ? "0 2px 12px rgba(0,0,0,0.04)" : "none",
                }}
              >
                {/* Hover glow */}
                {available && (
                  <div
                    className="absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
                    style={{ background: isPink ? "#FBCFE8" : "#FEF3C7" }}
                  />
                )}
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm"
                  style={{ background: available ? (isPink ? "rgba(251,207,232,0.3)" : "rgba(254,243,199,0.3)") : "#F1F5F9" }}
                >
                  <GraduationCap className="w-5 h-5" style={{ color: available ? (isPink ? "#BE185D" : "#B45309") : "#94A3B8" }} />
                </div>
                <span className="font-heading font-bold text-sm" style={{ color: available ? "#1E293B" : "#94A3B8" }}>{lvl}</span>
                {available && (
                  <span className="text-[10px] text-slate-400 font-body">
                    {tree.levels[lvl].subParts.reduce((acc, sp) => acc + sp.items.length, 0)} chapitres
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    );
  }

  const levelData = tree.levels[selectedLevel];
  if (!levelData) return null;

  // ── Annales view — full-screen PDF viewer for official exam papers ──
  const annalesSubject = SUBJECT_TO_ANNales[subject.id];
  const annalesLevel = LEVEL_TO_ANNales[selectedLevel];
  if (showAnnales && annalesSubject && annalesLevel) {
    return (
      <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
        <button onClick={() => setShowAnnales(false)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-4 transition hover:scale-105" style={{ background: `${subject.color}15`, color: subject.color }}>
          <ArrowLeft className="w-4 h-4" /> {subject.name}
        </button>
        <AnnalesPdfViewer level={annalesLevel} subject={annalesSubject} chapter={null} onBack={() => setShowAnnales(false)} />
      </motion.div>
    );
  }

  function toggleFolder(idx) {
    setExpandedFolders(prev => ({ ...prev, [idx]: !prev[idx] }));
  }

  function handleItemClick(item) {
    const redirect = getItemRedirect(item, selectedLevel, subject);
    if (redirect) navigate(redirect.path, { state: redirect.state });
  }

  return (
    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition hover:scale-105" style={{ background: `${subject.color}15`, color: subject.color }}>
          <ArrowLeft className="w-4 h-4" /> Matières
        </button>
        <button onClick={() => setSelectedLevel(null)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-slate-100 text-slate-600 transition hover:bg-slate-200">
          <GraduationCap className="w-4 h-4" /> {selectedLevel}
        </button>
        <span className="text-2xl">{subject.emoji}</span>
        <h2 className="font-heading font-bold text-lg" style={{ color: subject.color }}>{subject.name}</h2>
      </div>

      <div className="space-y-6">
        {/* ── Annales card — official exam papers (Brevet/Bac) — French system only ── */}
        {profile?.school_system !== "american" && ANNALES_LEVELS.includes(selectedLevel) && SUBJECT_TO_ANNales[subject.id] && (
          <motion.button
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.01, y: -2 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setShowAnnales(true)}
            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl shadow-md text-left transition"
            style={{ background: "linear-gradient(135deg, #FDE047, #FFE169)", color: "#2A1F45" }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(255,255,255,0.5)" }}>
              <FileText className="w-5 h-5" style={{ color: "#92400E" }} />
            </div>
            <div className="flex-1">
              <p className="font-heading font-bold text-sm">Annales {examLabel(selectedLevel)}</p>
              <p className="text-xs font-body opacity-80">Vrais sujets officiels PDF</p>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: "#92400E" }} />
          </motion.button>
        )}

        {levelData.subParts.map((subPart, idx) => {
          const isExpanded = expandedFolders[idx];
          const isMethodHighlighted = highlightMethod && subPart.isMethod;
          return (
            <div key={idx}>
              <button onClick={() => toggleFolder(idx)} className="w-full flex items-center gap-2.5 px-1 pb-2 transition hover:opacity-70">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: subPart.color }} />
                <span className="font-heading font-bold text-sm flex-1 text-left text-slate-700">
                  {subPart.name}
                  {isMethodHighlighted && <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-violet-500 text-white">Méthode</span>}
                </span>
                {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
              </button>
              <AnimatePresence>
                {isExpanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1">
                      {subPart.items.map((item, i) => {
                        const done = isDone(item);
                        return (
                          <div key={i} className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg hover:bg-pink-50/60 transition-colors border-b border-slate-100 group">
                            <button
                              onClick={(e) => toggleDone(item, e)}
                              className={`w-6 h-6 rounded-md border-2 shrink-0 flex items-center justify-center transition shadow-sm ${done ? "bg-emerald-500 border-emerald-500" : "border-slate-300 bg-white hover:border-emerald-400 hover:bg-emerald-50"}`}
                              title={done ? "Marquer comme non fait" : "Marquer comme fait"}
                            >
                              {done && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                            </button>
                            <motion.button
                              onClick={() => handleItemClick(item)}
                              whileHover={{ x: 3 }}
                              transition={{ type: "spring", stiffness: 400, damping: 25 }}
                              className="flex items-center gap-2.5 flex-1 text-left text-sm font-medium font-body transition-colors"
                            >
                              <span className={`flex-1 ${done ? "line-through text-slate-400" : "text-slate-600 group-hover:text-slate-900"}`}>{item.label}</span>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                            </motion.button>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}