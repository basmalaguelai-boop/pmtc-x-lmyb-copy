import { useMemo } from "react";
import { getChapters, SUBJECT_INFO, SUBJECT_ORDER } from "@/lib/gameCatalog";

// Mes matières : accès direct au parcours par matière, avec le nombre réel de
// chapitres du niveau courant.
export default function SubjectGrid({ level, onSubject }) {
  const counts = useMemo(() => {
    const map = {};
    SUBJECT_ORDER.forEach((s) => {
      const lang = s === "langues" ? "english" : null;
      const sub = s === "physique" ? "physique" : null;
      map[s] = getChapters(s, lang, sub, level).length;
    });
    return map;
  }, [level]);

  return (
    <section>
      <p className="text-[10px] font-bold uppercase tracking-wide text-pink-900/40 mb-2">Mes matières</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {SUBJECT_ORDER.map((s) => (
          <button
            key={s}
            onClick={() => onSubject(s)}
            className="rounded-2xl bg-white border border-pink-100 px-3 py-3 text-left hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <span className="text-xl block">{SUBJECT_INFO[s].emoji}</span>
            <p className="font-heading font-bold text-[11px] text-pink-950 mt-1 leading-tight">
              {SUBJECT_INFO[s].label}
            </p>
            <p className="text-[9px] text-pink-900/40 mt-0.5">
              {counts[s] > 0 ? `${counts[s]} chapitre${counts[s] > 1 ? "s" : ""}` : "à venir"}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}