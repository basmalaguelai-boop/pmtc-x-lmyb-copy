import { useMemo } from "react";
import { SearchX } from "lucide-react";
import { getChapters, SUBJECT_INFO, SUBJECT_ORDER } from "@/lib/gameCatalog";

const normalize = (v) =>
  String(v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

// Recherche globale : matières + chapitres du niveau courant.
export default function SearchResults({ query, level, onPick }) {
  const rows = useMemo(() => {
    const out = [];
    SUBJECT_ORDER.forEach((s) => {
      const variants =
        s === "physique"
          ? [
              { subSubject: "physique", language: null },
              { subSubject: "chimie", language: null },
            ]
          : [{ subSubject: null, language: s === "langues" ? "english" : null }];
      variants.forEach((v) => {
        getChapters(s, v.language, v.subSubject, level).forEach((c) =>
          out.push({ subject: s, subSubject: v.subSubject, language: v.language, chapter: c })
        );
      });
    });
    return out;
  }, [level]);

  const q = normalize(query);
  const hits = useMemo(() => {
    if (q.length < 2) return [];
    return rows
      .filter((r) => normalize(r.chapter.title).includes(q) || normalize(SUBJECT_INFO[r.subject].label).includes(q))
      .slice(0, 15);
  }, [rows, q]);

  if (q.length < 2) {
    return <p className="text-[12px] text-pink-900/50 italic">Saisis au moins deux caractères.</p>;
  }

  if (hits.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-pink-100 p-8 text-center">
        <SearchX className="w-6 h-6 text-pink-900/30 mx-auto mb-2" />
        <p className="text-[12px] text-pink-900/60">
          Aucun chapitre ne correspond à « {query} » pour ce niveau. Essaie un autre niveau ou une autre matière.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-pink-100 divide-y divide-pink-50 overflow-hidden">
      {hits.map((r) => (
        <button
          key={`${r.subject}-${r.subSubject || ""}-${r.chapter.id}-${r.chapter.title}`}
          onClick={() => onPick(r)}
          className="w-full text-left px-4 py-2.5 hover:bg-pink-50/60 transition"
        >
          <p className="text-[12px] font-bold text-pink-950 truncate">
            {r.chapter.emoji} {r.chapter.title}
          </p>
          <p className="text-[10px] text-pink-900/45">
            {SUBJECT_INFO[r.subject].label}
            {r.subSubject ? ` · ${r.subSubject === "chimie" ? "Chimie" : "Physique"}` : ""}
          </p>
        </button>
      ))}
    </div>
  );
}