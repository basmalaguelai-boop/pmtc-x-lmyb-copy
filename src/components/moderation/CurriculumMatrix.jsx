import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { SUBJECT_LABEL } from "@/lib/curriculum/labels";

const GRADE_ORDER = ["FR_6", "FR_5", "FR_4", "FR_3", "FR_2NDE", "FR_1RE", "FR_TERM", "US_GRADE_6", "US_GRADE_7", "US_GRADE_8", "US_GRADE_9", "US_GRADE_10", "US_GRADE_11", "US_GRADE_12"];

const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);

// Tableau de couverture documentaire : ce qui est documenté n'est PAS déclaré
// conforme. Les deux colonnes sont volontairement distinctes.
export default function CurriculumMatrix({ chapters, quizzes, sources }) {
  const rows = useMemo(() => {
    const map = new Map();
    (chapters || []).forEach((c) => {
      (c.grade_codes || []).forEach((g) => {
        const key = `${c.subject_code}|${g}`;
        if (!map.has(key)) map.set(key, { subject: c.subject_code, grade: g, chapters: 0, notions: 0, skills: 0, documented: 0, validated: 0, verifiedSources: 0, compatible: 0 });
        const r = map.get(key);
        r.chapters += 1;
        r.notions += (c.topics || []).length;
        r.skills += (c.skills || []).length;
        if ((c.topics || []).length && (c.skills || []).length) r.documented += 1;
        if (["verifie", "valide_admin", "publie"].includes(c.publication_status)) r.validated += 1;
        if ((c.sources || []).some((s) => s.program_status === "valide")) r.verifiedSources += 1;
        if ((c.activity_keys || []).length) r.compatible += 1;
      });
    });

    const quizByChapter = {};
    const quarantineByChapter = {};
    (quizzes || []).forEach((q) => {
      if (!q.chapter_code) return;
      if (q.status === "rejected") quarantineByChapter[q.chapter_code] = (quarantineByChapter[q.chapter_code] || 0) + 1;
      else quizByChapter[q.chapter_code] = (quizByChapter[q.chapter_code] || 0) + 1;
    });

    const byChapterKey = {};
    (chapters || []).forEach((c) => {
      (c.grade_codes || []).forEach((g) => {
        const key = `${c.subject_code}|${g}`;
        byChapterKey[key] = byChapterKey[key] || { quiz: 0, quarantine: 0 };
        byChapterKey[key].quiz += quizByChapter[c.code] || 0;
        byChapterKey[key].quarantine += quarantineByChapter[c.code] || 0;
      });
    });

    return [...map.values()]
      .map((r) => ({ ...r, ...(byChapterKey[`${r.subject}|${r.grade}`] || { quiz: 0, quarantine: 0 }) }))
      .sort((a, b) => {
        const gi = GRADE_ORDER.indexOf(a.grade) - GRADE_ORDER.indexOf(b.grade);
        return gi !== 0 ? gi : a.subject.localeCompare(b.subject);
      });
  }, [chapters, quizzes]);

  const totalSources = (sources || []).length;

  if (!rows.length) {
    return <p className="text-[11px] text-pink-900/50 italic">Aucun chapitre dans le référentiel.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-pink-100 bg-white">
      <table className="w-full text-[11px]">
        <thead className="bg-pink-50/60 text-pink-900/60">
          <tr>
            <th className="text-left px-3 py-2 font-bold">Niveau</th>
            <th className="text-left px-3 py-2 font-bold">Matière</th>
            <th className="text-right px-2 py-2 font-bold">Chap.</th>
            <th className="text-right px-2 py-2 font-bold">Notions</th>
            <th className="text-right px-2 py-2 font-bold">Compét.</th>
            <th className="text-right px-2 py-2 font-bold">Documentés</th>
            <th className="text-right px-2 py-2 font-bold">Validés</th>
            <th className="text-right px-2 py-2 font-bold">Sources vérifiées</th>
            <th className="text-right px-2 py-2 font-bold">Quiz</th>
            <th className="text-right px-2 py-2 font-bold">Quarantaine</th>
            <th className="text-right px-2 py-2 font-bold">Activités</th>
            <th className="text-right px-3 py-2 font-bold">Couverture</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const coverage = pct(r.documented, r.chapters);
            return (
              <tr key={`${r.subject}-${r.grade}`} className="border-t border-pink-50">
                <td className="px-3 py-1.5 font-bold text-pink-950">{r.grade}</td>
                <td className="px-3 py-1.5 text-pink-900/70">{SUBJECT_LABEL[r.subject] || r.subject}</td>
                <td className="px-2 py-1.5 text-right">{r.chapters}</td>
                <td className="px-2 py-1.5 text-right">{r.notions}</td>
                <td className="px-2 py-1.5 text-right">{r.skills}</td>
                <td className="px-2 py-1.5 text-right font-bold text-violet-700">{r.documented}</td>
                <td className={cn("px-2 py-1.5 text-right", r.validated > 0 ? "text-emerald-700 font-bold" : "text-pink-900/40")}>{r.validated}</td>
                <td className={cn("px-2 py-1.5 text-right", r.verifiedSources > 0 ? "text-emerald-700" : "text-pink-900/40")}>{r.verifiedSources}</td>
                <td className="px-2 py-1.5 text-right">{r.quiz}</td>
                <td className={cn("px-2 py-1.5 text-right", r.quarantine > 0 ? "text-rose-600 font-bold" : "text-pink-900/40")}>{r.quarantine}</td>
                <td className="px-2 py-1.5 text-right">{r.compatible}</td>
                <td className="px-3 py-1.5 text-right">
                  <span
                    className={cn(
                      "inline-block min-w-10 rounded-full px-2 py-0.5 text-[10px] font-bold",
                      coverage >= 80 ? "bg-emerald-50 text-emerald-700" : coverage >= 40 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-600"
                    )}
                  >
                    {coverage}%
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot className="bg-pink-50/40">
          <tr>
            <td colSpan={11} className="px-3 py-2 text-[10px] text-pink-900/60">
              Couverture documentaire = chapitres ayant notions ET compétences. Elle ne vaut pas conformité officielle :
              {totalSources} référence(s) enregistrée(s), aucune déclarée validée sans vérification.
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}