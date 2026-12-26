import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpen, PenLine, BookMarked } from "lucide-react";
import { MATIERES, getVisibleMatieres } from "@/lib/matieresData";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import FrenchSequenceShelf from "@/components/matieres/FrenchSequenceShelf";
import LangueHub from "@/components/matieres/LangueHub";
import FrenchMethodoHub from "@/components/matieres/FrenchMethodoHub";
import MatiereTreeExplorer from "@/components/matieres/MatiereTreeExplorer";
import { MATIERE_TREE } from "@/lib/matiereTreeData";
import SchoolBinder from "@/components/matieres/SchoolBinder";
import USSubjectChapters from "@/components/matieres/USSubjectChapters";
import SubjectStudio from "@/components/matieres/SubjectStudio";
import SectionInternationaleHub from "@/components/matieres/SectionInternationaleHub";
import { STUDIOS } from "@/lib/subjectStudios";
import { LEVELS_BY_SYSTEM } from "@/lib/schoolSystems";
import { useLanguage } from "@/lib/LanguageContext";

export default function MatieresPage() {
  const { t } = useLanguage();
  const [view, setView] = useState("hub");
  const [placeholderSubject, setPlaceholderSubject] = useState(null);
  const [treeSubject, setTreeSubject] = useState(null);
  const [usSubject, setUsSubject] = useState(null);
  const [studioSubject, setStudioSubject] = useState(null);
  const [studioSection, setStudioSection] = useState("cours");
  const [highlightMethod, setHighlightMethod] = useState(false);
  const [globalLevel, setGlobalLevel] = useState(() => localStorage.getItem("matieres_global_level") || null);
  const navigate = useNavigate();
  const location = useLocation();
  const { profile } = useStudentProfile();

  // Niveau affiché : celui du système de l'élève. Un niveau français mémorisé
  // ne doit pas vider la grille des matières américaines.
  const systemLevels = LEVELS_BY_SYSTEM[profile?.school_system === "american" ? "american" : "french"];
  const displayLevel = systemLevels.includes(globalLevel) ? globalLevel : profile?.level || globalLevel;

  // Auto-select student's level from profile
  useEffect(() => {
    if (profile?.level && !globalLevel) setGlobalLevel(profile.level);
  }, [profile?.level]);

  // Persist selected level across navigation
  useEffect(() => {
    if (globalLevel) localStorage.setItem("matieres_global_level", globalLevel);
  }, [globalLevel]);

  // Block 2 — Chatbot routing: open subject tree + highlight Méthode
  useEffect(() => {
    if (location.state?.openSubject) {
      const subject = MATIERES.find((m) => m.id === location.state.openSubject);
      if (subject && MATIERE_TREE[subject.id]) {
        setTreeSubject(subject);
        setView("tree");
        setHighlightMethod(location.state.highlightMethod || false);
      }
    }
  }, [location.state]);

  function handleSubjectClick(subject, section) {
    // Matière du système américain : ouvre ses chapitres (curriculumUS).
    if (subject.usSubject) {
      setUsSubject(subject);
      setView("us-subject");
      return;
    }
    if (subject.id === "francais") {
      setView("francais");
      return;
    }
    // SI = Section Internationale : une option linguistique, pas une matière à chapitres.
    if (subject.id === "si") {
      setView("si");
      return;
    }
    // Matières avec atelier (Sciences de l'ingénieur, Histoire-Géo, Anglais — Literature) :
    // cours, entraînement et méthode dans un même espace.
    if (STUDIOS[subject.id]) {
      setStudioSubject(subject);
      setStudioSection(section || "cours");
      setView("studio");
      return;
    }
    if (MATIERE_TREE[subject.id]) {
      setTreeSubject(subject);
      setHighlightMethod(false);
      setView("tree");
      return;
    }
    if (subject.redirect) {
      navigate(subject.redirect);
      return;
    }
    if (subject.placeholder) {
      setPlaceholderSubject(subject);
      setView("placeholder");
    }
  }

  const français = MATIERES.find((m) => m.id === "francais");

  return (
    <div className="p-6 lg:p-10 min-h-full bg-background">
      {/* Header — handwritten notebook title */}
      <div className="mb-10 flex items-end justify-center gap-3">
        <div className="relative">
          <h1 className="text-4xl lg:text-5xl text-slate-800 leading-none [font-family:'Great_Vibes',_system-ui]">{t("page.matieres.title")}</h1>
          <svg className="mt-1" width="220" height="10" viewBox="0 0 220 10" preserveAspectRatio="none" fill="none">
            <path d="M3 6 Q 55 2, 110 5 T 217 4" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>
        
      </div>

      <div className="max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          {/* HUB */}
          {view === "hub" &&
          <SchoolBinder
            subjects={getVisibleMatieres(displayLevel, profile?.school_system, profile)}
            globalLevel={displayLevel}
            onLevelChange={setGlobalLevel}
            onOpenSubject={handleSubjectClick}
            onOpenFrancaisSub={(subView) => setView(subView)} />

          }

          {/* FRANÇAIS SUB-OPTIONS */}
          {view === "francais" &&
          <motion.div key="francais" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
              <button
              onClick={() => setView("hub")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105"
              style={{ background: `${français.color}15`, color: français.color }}>
              
                <ArrowLeft className="w-4 h-4" /> {t("page.matieres.allMatieres")}
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
                transition={{ scale: { type: "spring", stiffness: 200, damping: 15 }, y: { repeat: Infinity, duration: 3 } }}
                whileHover={{ scale: 1.06, y: -14 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setView("francais-litterature")}
                className="rounded-3xl p-6 shadow-xl text-left bg-gradient-to-br from-pink-400 to-rose-500 text-white">
                
                  <BookOpen className="w-8 h-8 mb-2" />
                  <h3 className="font-heading font-bold text-lg">{t("page.matieres.litterature")}</h3>
                  <p className="text-sm opacity-90 font-body mt-1">{t("page.matieres.litteratureDesc")}</p>
                </motion.button>
                <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
                transition={{ scale: { type: "spring", stiffness: 200, damping: 15, delay: 0.1 }, y: { repeat: Infinity, duration: 3.3, delay: 0.2 } }}
                whileHover={{ scale: 1.06, y: -14 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setView("francais-langue")}
                className="rounded-3xl p-6 shadow-xl text-left bg-gradient-to-br from-rose-400 to-pink-500 text-white">
                
                  <PenLine className="w-8 h-8 mb-2" />
                  <h3 className="font-heading font-bold text-lg">{t("page.matieres.langue")}</h3>
                  <p className="text-sm opacity-90 font-body mt-1">{t("page.matieres.langueDesc")}</p>
                </motion.button>
                <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
                transition={{ scale: { type: "spring", stiffness: 200, damping: 15, delay: 0.2 }, y: { repeat: Infinity, duration: 3.5, delay: 0.3 } }}
                whileHover={{ scale: 1.06, y: -14 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setView("francais-methodo")}
                className="rounded-3xl p-6 shadow-xl text-left bg-gradient-to-br from-violet-400 to-purple-500 text-white">
                
                  <BookMarked className="w-8 h-8 mb-2" />
                  <h3 className="font-heading font-bold text-lg">{t("page.matieres.methodo")}</h3>
                  <p className="text-sm opacity-90 font-body mt-1">{t("page.matieres.methodoDesc")}</p>
                </motion.button>
              </div>
            </motion.div>
          }

          {/* FRANÇAIS — LITTÉRATURE (bookshelf) */}
          {view === "francais-litterature" &&
          <motion.div key="fr-lit" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
              <FrenchSequenceShelf onBack={() => setView("hub")} level={globalLevel} />
            </motion.div>
          }

          {/* FRANÇAIS — MÉTHODO */}
          {view === "francais-methodo" &&
          <motion.div key="fr-metho" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
              <FrenchMethodoHub onBack={() => setView("francais")} level={globalLevel} />
            </motion.div>
          }

          {/* FRANÇAIS — ÉTUDE DE LA LANGUE (placeholder) */}
          {view === "francais-langue" &&
          <motion.div key="fr-lang" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
              <button
              onClick={() => setView("francais")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105"
              style={{ background: `${français.color}15`, color: français.color }}>
              
                <ArrowLeft className="w-4 h-4" /> {t("page.matieres.francais")}
              </button>
              <LangueHub onBack={() => setView("francais")} level={globalLevel} />
            </motion.div>
          }

          {/* SECTION INTERNATIONALE (SI) — option linguistique */}
          {view === "si" &&
          <SectionInternationaleHub
            onBack={() => setView("hub")}
            onOpen={(target) => handleSubjectClick(target)} />

          }

          {/* TREE EXPLORER — multi-level subjects (Block 1) */}
          {view === "tree" && treeSubject &&
          <MatiereTreeExplorer
            subject={treeSubject}
            onBack={() => {setView("hub");setHighlightMethod(false);}}
            highlightMethod={highlightMethod}
            preselectedLevel={globalLevel} />

          }

          {/* ATELIER — cours, entraînement, méthode (SI, HG, Anglais — Literature) */}
          {view === "studio" && studioSubject &&
          <SubjectStudio
            key={`${studioSubject.id}-${studioSection}`}
            studio={STUDIOS[studioSubject.id]}
            globalLevel={displayLevel}
            initialSection={studioSection}
            onBack={() => setView("hub")}
            onOpenTree={() => {
              setTreeSubject(studioSubject);
              setHighlightMethod(false);
              setView("tree");
            }} />

          }

          {/* US SUBJECT — chapitres du programme américain */}
          {view === "us-subject" && usSubject &&
          <USSubjectChapters
            subject={usSubject}
            globalLevel={displayLevel}
            onBack={() => setView("hub")} />

          }

          {/* PLACEHOLDER for other subjects */}
          {view === "placeholder" && placeholderSubject &&
          <motion.div key="placeholder" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
              <button
              onClick={() => setView("hub")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105"
              style={{ background: `${placeholderSubject.color}15`, color: placeholderSubject.color }}>
              
                <ArrowLeft className="w-4 h-4" /> {t("page.matieres.allMatieres")}
              </button>
              <div className="rounded-3xl bg-white border-2 p-10 text-center shadow-lg" style={{ borderColor: `${placeholderSubject.color}33` }}>
                <motion.span animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.5 }} className="text-5xl block mb-4">
                  {placeholderSubject.emoji}
                </motion.span>
                <h3 className="font-heading font-bold text-lg mb-2" style={{ color: placeholderSubject.color }}>
                  {placeholderSubject.name}
                </h3>
                <p className="text-sm text-slate-400 font-body">
                  {t("page.matieres.sectionPrep")}
                </p>
              </div>
            </motion.div>
          }
        </AnimatePresence>

        {/* ESSAY STUDIO — espace dissertation (HisGeo / English ACL) */}
        {view === "hub" && (
          <button
            onClick={() => navigate("/essay-studio")}
            className="mt-8 w-full rounded-3xl p-6 text-left text-white shadow-xl transition hover:scale-[1.01]"
            style={{ background: "linear-gradient(135deg, #2563EB, #4F46E5)" }}
          >
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <PenLine className="w-5 h-5" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-heading font-bold text-lg">Essay Studio</p>
                <p className="text-sm opacity-90 font-body">
                  HisGeo &amp; English — dissertation générée, plan et arguments.
                </p>
              </div>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </div>
          </button>
        )}
      </div>
    </div>);

}