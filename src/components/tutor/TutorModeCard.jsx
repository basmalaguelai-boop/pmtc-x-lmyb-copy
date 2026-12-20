import { ArrowRight } from "lucide-react";

// Entrée du tuteur : une teinte par mode, l'icône dans sa pastille, et la
// flèche qui avance au survol. Un seul rendu pour les trois entrées.
export default function TutorModeCard({ icon: Icon, title, description, tint, onClick }) {
  return (
    <button
      onClick={onClick}
      className="group relative flex w-full flex-col items-start overflow-hidden rounded-3xl border-2 p-4 text-left transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_34px_-14px_rgba(42,31,69,0.4)]"
      style={{ borderColor: tint.border, background: tint.surface }}
    >
      <span
        className="pointer-events-none absolute -right-7 -top-7 h-20 w-20 rounded-full opacity-45"
        style={{ background: tint.glow }}
      />
      <span
        className="relative flex h-10 w-10 items-center justify-center rounded-2xl"
        style={{ background: tint.badge }}
      >
        <Icon className="h-5 w-5" style={{ color: tint.icon }} />
      </span>
      <span className="relative mt-2.5 block font-heading text-sm font-bold leading-tight text-foreground">
        {title}
      </span>
      <span className="relative mt-1 block font-body text-[11.5px] leading-snug text-muted-foreground">
        {description}
      </span>
      <span
        className="relative mt-3 inline-flex items-center gap-1 text-[11px] font-bold"
        style={{ color: tint.icon }}
      >
        Commencer
        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
      </span>
    </button>
  );
}