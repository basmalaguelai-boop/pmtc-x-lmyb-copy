import { useMemo } from "react";
import { Clock, Swords } from "lucide-react";
import { getChapters, getGamesForChapter, SUBJECT_ORDER } from "@/lib/gameCatalog";
import ChapterPicker from "./ChapterPicker";
import ActivityLauncher from "./ActivityLauncher";
import QuizSection from "./QuizSection";
import ExamensContent from "./ExamensContent";
import GamesHub from "./GamesHub";

const CONFIG = {
  arcade: {
    title: "Jeux d'arcade",
    subjects: SUBJECT_ORDER,
    keep: (g) => g.id !== "campaign" && g.id !== "lab3d",
    emptyHint: "Aucun jeu d'arcade pour ce chapitre pour le moment.",
  },
  aventures: {
    title: "Campagnes",
    subjects: SUBJECT_ORDER,
    keep: (g) => g.id === "campaign",
    emptyHint: "Aucune campagne disponible pour ce chapitre pour le moment.",
  },
  laboratoires: {
    title: "Laboratoires",
    subjects: ["physique", "svt"],
    requireLab: true,
    keep: (g) => g.id === "lab3d",
    emptyHint: "Aucun laboratoire n'est encore rattaché à ce niveau.",
  },
};

function ArenaPanel() {
  return (
    <div className="rounded-2xl bg-white border border-pink-100 p-6 text-center">
      <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-3">
        <Swords className="w-6 h-6 text-amber-600" />
      </div>
      <p className="font-heading font-bold text-[15px] text-pink-950">Arène — en développement</p>
      <p className="text-[12px] text-pink-900/55 mt-1 max-w-md mx-auto">
        Les duels en direct et les défis entre élèves demandent un serveur de parties temps réel.
        Cet espace ouvrira avec la partie dédiée ; en attendant, les duels contre l'IA restent disponibles
        dans l'Arcade.
      </p>
      <p className="inline-flex items-center gap-1 mt-3 text-[10px] font-bold uppercase tracking-wide text-amber-700 bg-amber-50 border border-amber-100 px-2 py-1 rounded-full">
        <Clock className="w-3 h-3" /> Fonctionnalité à venir
      </p>
    </div>
  );
}

// Contenu d'une section (sauf accueil) : filtres puis activités réelles.
export default function SectionView({
  section,
  level,
  onLevel,
  subject,
  subSubject,
  onSubSubject,
  chapter,
  onChapter,
  onSubject,
}) {
  const cfg = CONFIG[section];

  const chapters = useMemo(() => {
    if (!cfg || !subject) return [];
    const lang = subject === "langues" ? "english" : null;
    const sub = subject === "physique" ? subSubject || "physique" : null;
    const list = getChapters(subject, lang, sub, level);
    return cfg.requireLab ? list.filter((c) => c.labo_component_id) : list;
  }, [cfg, subject, subSubject, level]);

  if (section === "quiz") return <QuizSection level={level} />;
  if (section === "jeux") return <GamesHub level={level} />;
  if (section === "examens") return <ExamensContent level={level} />;
  if (section === "arene") return <ArenaPanel />;
  if (!cfg) return null;

  const games = chapter ? getGamesForChapter(subject, chapter, level).filter(cfg.keep) : [];

  return (
    <div className="space-y-4">
      <ChapterPicker
        level={level}
        onLevel={onLevel}
        subjects={cfg.subjects}
        subject={subject}
        onSubject={onSubject}
        chapters={chapters}
        chapter={chapter}
        onChapter={onChapter}
        subSubject={subSubject}
        onSubSubject={subject === "physique" ? onSubSubject : null}
        emptyHint={cfg.emptyHint}
      />

      {chapter && (
        <div className="rounded-2xl bg-white border border-pink-100 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-pink-900/40">{cfg.title}</p>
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
            subSubject={subject === "physique" ? subSubject : null}
            language={subject === "langues" ? "english" : null}
            games={games}
            emptyHint={cfg.emptyHint}
          />
        </div>
      )}
    </div>
  );
}