// Mode présentation : la copie en grand, sur la page du classeur (pas de calque
// plein écran, qui ne s'affichait pas dans le classeur transformé en 3D).
export default function EssayPresentation({ essay, discipline }) {
  if (!essay) {
    return (
      <div className="h-full min-h-[320px] flex items-center justify-center text-center px-6">
        <p className="font-patrick text-xl text-slate-400">
          Génère une copie pour la présenter en grand.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto pb-4">
      <p className="text-[9px] font-bold uppercase tracking-[0.18em] mb-1.5" style={{ color: discipline.accent }}>
        {discipline.title}
      </p>
      <h2 className="font-heading font-bold text-xl text-slate-800 leading-tight mb-1">
        {essay.title || "Présentation"}
      </h2>
      {essay.problematique && (
        <p className="font-body text-[11px] italic text-slate-500 mb-4">{essay.problematique}</p>
      )}
      <div className="font-body text-[15px] leading-[1.95] text-slate-800">
        {(essay.paragraphs || []).map((paragraph, i) => (
          <p key={i} className="mb-4 last:mb-0">
            {paragraph}
          </p>
        ))}
      </div>
    </div>
  );
}