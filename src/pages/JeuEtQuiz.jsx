import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import HubHeader from "@/components/jeuquiz/HubHeader";
import SectionCards from "@/components/jeuquiz/SectionCards";
import SubjectGrid from "@/components/jeuquiz/SubjectGrid";
import SubjectExplorer from "@/components/jeuquiz/SubjectExplorer";
import SectionView from "@/components/jeuquiz/SectionView";
import PersonalSpaces from "@/components/jeuquiz/PersonalSpaces";
import FerrisWheel from "@/components/gaming/FerrisWheel";
import SearchResults from "@/components/jeuquiz/SearchResults";
import useGameHubData from "@/hooks/useGameHubData";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { getChapters } from "@/lib/gameCatalog";
import { useCurriculumSnapshot } from "@/lib/curriculum/liveRegistry";
import { toGameLevel } from "@/lib/schoolSystems";

// Répertoire unique « Jeu et Quiz » : six sections, parcours par matière ou par
// type d'activité, recherche et filtres. L'URL porte l'état (retour navigateur
// fiable et liens partageables).
export default function JeuEtQuiz() {
  const [sp, setSp] = useSearchParams();
  const { profile } = useStudentProfile();
  const data = useGameHubData();
  // Re-rendu dès que le référentiel persisté arrive ou change (source de vérité : la base).
  useCurriculumSnapshot();
  const [query, setQuery] = useState("");

  const profileLevel = toGameLevel(profile?.level);
  const level = sp.get("level") || profileLevel || localStorage.getItem("pmtc_level") || "3e";
  const section = sp.get("section");
  const subject = sp.get("subject");
  const subSubject = sp.get("subSubject") || (subject === "physique" ? "physique" : null);
  const language = subject === "langues" ? sp.get("language") || "english" : null;
  const chapterId = sp.get("chapter");
  const chapterTitle = sp.get("chapterTitle");

  const chapters = useMemo(
    () => (subject ? getChapters(subject, language, subSubject, level) : []),
    [subject, language, subSubject, level]
  );

  const chapter = useMemo(() => {
    if (!chapterId) return null;
    if (chapterTitle) {
      const byTitle = chapters.find((c) => c.title === chapterTitle);
      if (byTitle) return byTitle;
    }
    return chapters.find((c) => String(c.id) === String(chapterId)) || null;
  }, [chapters, chapterId, chapterTitle]);

  function patch(next) {
    const p = new URLSearchParams(sp);
    Object.entries(next).forEach(([k, v]) => {
      if (v === null || v === undefined || v === "") p.delete(k);
      else p.set(k, v);
    });
    setSp(p);
  }

  const changeLevel = (v) => patch({ level: v, chapter: null, chapterTitle: null });

  const openSection = (key) =>
    patch({ section: key, subject: null, subSubject: null, language: null, chapter: null, chapterTitle: null });

  const openSubject = (key) =>
    patch({
      subject: key,
      subSubject: key === "physique" ? "physique" : null,
      language: key === "langues" ? "english" : null,
      chapter: null,
      chapterTitle: null,
    });

  const openChapter = (ch) => patch({ chapter: String(ch.id), chapterTitle: ch.title });

  function goBack() {
    if (chapter) return patch({ chapter: null, chapterTitle: null });
    if (subject) return patch({ subject: null, subSubject: null, language: null, chapter: null, chapterTitle: null });
    if (section) return patch({ section: null });
  }

  const searching = query.trim().length > 0;
  const inSubView = Boolean(section || subject);
  const backLabel = chapter ? "Chapitres" : "Jeu et Quiz";

  return (
    <div className="min-h-full" style={{ background: "#FDF2F8" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-5">
        <HubHeader
          level={level}
          onLevel={changeLevel}
          query={query}
          onQuery={setQuery}
          onBack={inSubView && !searching ? goBack : null}
          backLabel={backLabel}
          showLevel={section !== "quiz"}
        />

        {searching ? (
          <SearchResults
            query={query}
            level={level}
            onPick={(row) => {
              setQuery("");
              patch({
                section: null,
                subject: row.subject,
                subSubject: row.subSubject,
                language: row.language,
                chapter: null,
                chapterTitle: null,
              });
            }}
          />
        ) : section ? (
          <SectionView
            section={section}
            level={level}
            onLevel={changeLevel}
            subject={subject}
            subSubject={subSubject}
            onSubSubject={(v) => patch({ subSubject: v, chapter: null, chapterTitle: null })}
            chapter={chapter}
            onChapter={openChapter}
            onSubject={openSubject}
          />
        ) : subject ? (
          <SubjectExplorer
            level={level}
            onLevel={changeLevel}
            subject={subject}
            subSubject={subSubject}
            onSubSubject={(v) => patch({ subSubject: v, chapter: null, chapterTitle: null })}
            chapter={chapter}
            onChapter={openChapter}
            onSubject={openSubject}
          />
        ) : (
          <>
            <FerrisWheel onSelect={(id) => openSubject(id === "hg" ? "histgeo" : id)} />
            <SectionCards onSelect={openSection} />
            <SubjectGrid level={level} onSubject={openSubject} />
            <PersonalSpaces
              data={data}
              onSubject={openSubject}
              onSection={openSection}
            />
          </>
        )}
      </div>
    </div>
  );
}