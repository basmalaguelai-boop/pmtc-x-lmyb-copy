import { highlightSegments } from "@/lib/essayStudio";

function Paragraph({ text, highlight }) {
  if (!highlight) return <p className="mb-4 last:mb-0">{text}</p>;
  return (
    <p className="mb-4 last:mb-0">
      {highlightSegments(text).map((segment, i) => {
        if (!segment.kind) return <span key={i}>{segment.text}</span>;
        const isDate = segment.kind === "date";
        return (
          <span
            key={i}
            className={`rounded px-0.5 ${isDate ? "bg-amber-100 text-amber-900" : "bg-blue-50 text-blue-900"}`}
          >
            {segment.text}
          </span>
        );
      })}
    </p>
  );
}

export default function EssayDocument({ result, highlight, loading, discipline }) {
  return (
    <div
      className="rounded-2xl bg-white border border-slate-200 shadow-xl p-8 lg:p-12 min-h-[55vh]"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(148,163,184,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.10) 1px, transparent 1px)",
        backgroundSize: "26px 26px",
      }}
    >
      {loading ? (
        <div className="space-y-3">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="h-3 rounded bg-slate-100 animate-pulse" style={{ width: `${70 + ((i * 13) % 30)}%` }} />
          ))}
        </div>
      ) : !result ? (
        <div className="h-full flex flex-col items-center justify-center text-center py-16">
          <p className="text-sm font-body text-slate-400 max-w-sm">
            Choisis un sujet ou un exemple, puis lance <span className="font-bold">Generate</span> :{" "}
            {discipline.essayLabel.toLowerCase()} et plan détaillé apparaissent ici.
          </p>
        </div>
      ) : (
        <div className="text-[15px] leading-7 text-slate-800 font-body text-justify">
          {(result.paragraphs || []).map((paragraph, i) => (
            <Paragraph key={i} text={paragraph} highlight={highlight} />
          ))}
        </div>
      )}
    </div>
  );
}