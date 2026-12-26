import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getSubjectTree, getItemRedirect } from "@/lib/matiereTreeData";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { getUSSubjectChapters } from "@/lib/matieresData";
import { DESK_SHADOW } from "@/lib/binderTextures";
import BinderCover from "./binder/BinderCover";
import BinderRings from "./binder/BinderRings";
import BinderTabs from "./binder/BinderTabs";
import BinderLeftPage from "./binder/BinderLeftPage";
import BinderRightPage from "./binder/BinderRightPage";
import EssayStudioBinder from "./binder/EssayStudioBinder";

export default function SchoolBinder({ subjects, globalLevel, onLevelChange, onOpenSubject, onOpenFrancaisSub }) {
  const navigate = useNavigate();
  const { profile } = useStudentProfile();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [essayOpen, setEssayOpen] = useState(false);

  useEffect(() => {
    if (activeIndex >= subjects.length) setActiveIndex(0);
  }, [subjects.length, activeIndex]);

  const subject = subjects[activeIndex];
  if (!subject) {
    return <p className="text-center py-16 text-slate-400 font-patrick text-lg">Aucune matière disponible pour ce niveau.</p>;
  }

  const tree = getSubjectTree(subject.id, profile);
  const levelData = tree && globalLevel ? tree.levels?.[globalLevel] : null;
  const totalChapters = levelData
    ? levelData.subParts.reduce((acc, sp) => acc + sp.items.length, 0)
    : subject.usSubject
      ? getUSSubjectChapters(subject.usSubject, globalLevel).length
      : 0;

  function selectTab(i) {
    setActiveIndex(i);
    setEssayOpen(false);
    setIsOpen(true);
  }

  function openEssayStudio() {
    setEssayOpen(true);
    setIsOpen(true);
  }

  function handleItem(item) {
    // Matière américaine : un chapitre ouvre une séance de tutorat sur ce chapitre.
    if (subject.usSubject) {
      navigate(`/tutor-session?name=${encodeURIComponent(item.label)}&subject=${encodeURIComponent(subject.name)}`);
      return;
    }
    const redirect = getItemRedirect(item, globalLevel, subject);
    if (redirect) navigate(redirect.path, { state: redirect.state });
  }

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-start justify-center gap-3 sm:gap-0">
      <div className="relative flex-1 max-w-[900px] z-10" style={{ perspective: "2200px", height: 600 }}>
        {/* Classeur ouvert (double-page) — révélé quand la couverture pivote */}
        <motion.div
          className="absolute inset-0 flex rounded-[14px]"
          animate={{ opacity: isOpen ? 1 : 0 }}
          transition={{ duration: 0.4, delay: isOpen ? 0.2 : 0 }}
          style={{ pointerEvents: isOpen ? "auto" : "none", boxShadow: DESK_SHADOW, background: "#f3e8dc", padding: 4 }}
        >
          {essayOpen ? (
            <EssayStudioBinder onClose={() => setEssayOpen(false)} />
          ) : (
            <>
              <BinderLeftPage subject={subject} totalChapters={totalChapters} onClose={() => setIsOpen(false)} />
              <div className="hidden sm:block w-px shrink-0" style={{ background: "linear-gradient(to bottom, transparent, rgba(120,80,60,0.25), transparent)" }} />
              <BinderRightPage
                subject={subject} tree={tree} levelData={levelData} globalLevel={globalLevel}
                onItem={handleItem} onOpenSubject={onOpenSubject} onOpenFrancaisSub={onOpenFrancaisSub}
                onClose={() => setIsOpen(false)}
              />
            </>
          )}
          <div className="hidden sm:block"><BinderRings /></div>
        </motion.div>

        {/* Couverture rigide */}
        <BinderCover isOpen={isOpen} globalLevel={globalLevel} onLevelChange={onLevelChange} onOpen={() => setIsOpen(true)} />
      </div>

      <BinderTabs
        subjects={subjects} activeIndex={activeIndex} isOpen={isOpen} onSelect={selectTab}
        essayActive={isOpen && essayOpen} onSelectEssay={openEssayStudio}
      />
    </div>
  );
}