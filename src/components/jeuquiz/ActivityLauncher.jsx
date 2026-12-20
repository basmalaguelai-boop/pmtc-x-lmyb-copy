import { useNavigate } from "react-router-dom";
import ModeIconGrid from "@/components/gaming/ModeIconGrid";
import { activityHref, rememberActivity, SUBJECT_INFO } from "@/lib/gameCatalog";

// Lance une activité existante via /gaming (aucune réécriture des jeux).
export default function ActivityLauncher({ subject, level, chapter, subSubject, language, games, emptyHint }) {
  const navigate = useNavigate();

  if (!games || games.length === 0) {
    return (
      <p className="text-[12px] text-pink-900/50 italic px-1">
        {emptyHint || "Aucune activité disponible pour ce chapitre pour le moment."}
      </p>
    );
  }

  function launch(gameId) {
    const href = activityHref({ subject, level, chapter, game: gameId, subSubject, language });
    const game = games.find((g) => g.id === gameId);
    rememberActivity({
      href,
      label: game?.title || "Activité",
      subject: SUBJECT_INFO[subject]?.label || subject,
      chapter: chapter?.title || null,
    });
    navigate(href);
  }

  return <ModeIconGrid modes={games} onSelect={launch} />;
}