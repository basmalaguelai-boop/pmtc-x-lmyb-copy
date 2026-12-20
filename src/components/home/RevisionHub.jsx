import RevisionDeck from "@/components/tutor/RevisionDeck";
import SkillsOverview from "@/components/tutor/SkillsOverview";

// Révisions du jour + compétences : sortis de l'accueil du tuteur (trop lourd),
// regroupés ici pour rester visibles depuis le tableau de bord.
export default function RevisionHub() {
  return (
    <div className="mt-3 w-full rounded-3xl border-2 border-[#E5DCFB] bg-white p-5 text-left shadow-[0_12px_30px_-24px_rgba(42,31,69,0.5)]">
      <RevisionDeck />
      <div className="my-4 h-px bg-[#EDE9F7]" />
      <SkillsOverview />
    </div>
  );
}