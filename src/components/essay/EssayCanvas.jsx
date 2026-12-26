import { highlightSegments } from "@/lib/essayStudio";

function Paragraph({ text, highlight }) {
  if (!highlight) return <p className="mb-3.5 last:mb-0">{text}</p>;
  return (
    <p className="mb-3.5 last:mb-0">
      {highlightSegments(text).map((segment, i) => {
        if (!segment.kind) return <span key={i}>{segment.text}</span>;
        const isDate = segment.kind === "date";
        return (
          <span
            key={i}
            className={`rounded px-0.5 ${isDate ? "bg-amber-100 text-amber-900" : "bg-sky-100/80 text-sky-900"}`}
          >
            {segment.text}
          </span>
        );
      })}
    </p>
  );
}

// La copie s'écrit directement sur la page lignée du classeur.
export default function EssayCanvas({ essay, highlight, loading, discipline }) {
  if (loading) {
    return (
      <div className="space-y-2.5 pt-2">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="h-2.5 rounded bg-slate-900/5 animate-pulse"
            style={{ width: `${68 + ((i * 13) % 30)}%` }}
          />
        ))}
      </div>
    );
  }

  if (!essay) {
    return (
      <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center px-6">
        <p className="font-patrick text-xl text-slate-400">
          Écris un sujet à gauche, puis lance <span className="text-slate-600">Generate</span>.
        </p>
        <p className="font-body text-xs text-slate-400 mt-2 max-w-xs">
          La {discipline.essayLabel.toLowerCase()} s'affiche ici, avec ses repères et ses notions surlignés.
        </p>
      </div>
    );
  }

  return (
    <div>
      {essay.problematique && (
        <p className="font-body text-[11px] italic text-slate-500 mb-3 pb-2 border-b border-slate-900/10">
          <span className="not-italic font-bold uppercase tracking-wider text-[9px]" style={{ color: discipline.accent }}>
            Problématique ·{" "}
          </span>
          {essay.problematique}
        </p>
      )}
      <div className="font-body text-[13.5px] leading-[1.85] text-slate-700 text-justify">
        {(essay.paragraphs || []).map((paragraph, i) => (
          <Paragraph key={i} text={paragraph} highlight={highlight} />
        ))}
      </div>
    </div>
  );
}