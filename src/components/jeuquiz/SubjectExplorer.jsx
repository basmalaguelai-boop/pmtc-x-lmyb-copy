import { useMemo } from "react";
import { getChapters, getGamesForChapter, SUBJECT_ORDER } from "@/lib/gameCatalog";
import ChapterPicker from "./ChapterPicker";
import ActivityLauncher from "./ActivityLauncher";

// Parcours par matière : Jeu et Quiz → Matière → Chapitre → Activités.
export default function SubjectExplorer({
  level,
  onLevel,
  subject,
  subSubject,
  onSubSubject,
  chapter,
  onChapter,
  onSubject,
}) {
  const language = subject === "langues" ? "english" : null;
  const sub = subject === "physique" ? subSubject || "physique" : null;

  const chapters = useMemo(
    () => (subject ? getChapters(subject, language, sub, level) : []),
    [subject, language, sub, level]
  );

  const games = chapter ? getGamesForChapter(subject, chapter, level) : [];

  return (
    <div className="space-y-4">
      <ChapterPicker
        level={level}
        onLevel={onLevel}
        subjects={SUBJECT_ORDER}
        subject={subject}
        onSubject={onSubject}
        chapters={chapters}
        chapter={chapter}
        onChapter={onChapter}
        subSubject={subSubject}
        onSubSubject={subject === "physique" ? onSubSubject : null}
      />

      {chapter && (
        <div className="rounded-2xl bg-white border border-pink-100 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-pink-900/40">Activités disponibles</p>
          <p className="font-heading font-bold text-[13px] text-pink-950 mb-1">
            {chapter.emoji} {chapter.title}
          </p>
          {chapter.publication_status && !["verifie", "valide_admin", "publie"].includes(chapter.publication_status) && (
            <p className="text-[9px] italic text-pink-900/40 mb-2">
              Référentiel PMTC en cours de vérification — non déclaré conforme au programme officiel.
            </p>
          )}
          <ActivityLauncher
            subject={subject}
            level={level}
            chapter={chapter}
            subSubject={sub}
            language={language}
            games={games}
          />
        </div>
      )}
    </div>
  );
}