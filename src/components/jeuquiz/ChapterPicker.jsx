import { LEVELS, SUBJECT_INFO } from "@/lib/gameCatalog";
import { cn } from "@/lib/utils";

// Sélecteur commun : niveau → matière → chapitre.
export default function ChapterPicker({
  level,
  onLevel,
  subjects,
  subject,
  onSubject,
  chapters,
  chapter,
  onChapter,
  subSubject,
  onSubSubject,
  emptyHint,
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <select
          value={level}
          onChange={(e) => onLevel(e.target.value)}
          className="h-8 rounded-lg border border-pink-100 bg-white px-2 text-[11px] font-bold text-pink-950"
        >
          {LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
        {subjects.map((s) => (
          <button
            key={s}
            onClick={() => onSubject(s)}
            className={cn(
              "px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition",
              subject === s
                ? "bg-violet-500 text-white border-violet-500"
                : "bg-white text-pink-900/70 border-pink-100 hover:bg-pink-50"
            )}
          >
            {SUBJECT_INFO[s].emoji} {SUBJECT_INFO[s].label}
          </button>
        ))}
        {subject === "physique" && onSubSubject && (
          <span className="flex gap-1 ml-1">
            {[
              { id: "physique", label: "Physique" },
              { id: "chimie", label: "Chimie" },
            ].map((d) => (
              <button
                key={d.id}
                onClick={() => onSubSubject(d.id)}
                className={cn(
                  "px-2 py-1 rounded-md text-[10px] font-bold border",
                  subSubject === d.id
                    ? "bg-pink-500 text-white border-pink-500"
                    : "bg-white text-pink-900/60 border-pink-100"
                )}
              >
                {d.label}
              </button>
            ))}
          </span>
        )}
      </div>

      {!subject ? (
        <p className="text-[12px] text-pink-900/50 italic">Choisis une matière pour voir ses chapitres.</p>
      ) : chapters.length === 0 ? (
        <p className="text-[12px] text-pink-900/50 italic">
          {emptyHint || "Aucun chapitre disponible pour ce niveau."}
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {chapters.map((ch) => (
            <button
              key={`${ch.id}-${ch.title}`}
              onClick={() => onChapter(ch)}
              className={cn(
                "text-left rounded-xl border px-3 py-2.5 transition",
                chapter && String(chapter.id) === String(ch.id) && chapter.title === ch.title
                  ? "bg-[#C4B5FD] border-[#A685E2]"
                  : "bg-white border-pink-100 hover:bg-pink-50/70"
              )}
            >
              <p className="text-[11px] font-bold text-pink-950 leading-tight">
                {ch.emoji} {ch.title}
              </p>
              {ch.topics?.[0] && (
                <p className="text-[10px] text-pink-900/45 mt-0.5 line-clamp-2">{ch.topics[0]}</p>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}