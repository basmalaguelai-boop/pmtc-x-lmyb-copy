import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { readRecentActivities } from "@/lib/gameCatalog";

// Données réelles du hub : résultats de quiz, chapitres suivis, laboratoires et
// bandes dessinées. Aucun chiffre inventé : les espaces vides sont masqués.
export default function useGameHubData() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [results, chapters, labs, bds] = await Promise.all([
        base44.entities.QuizResult.filter({}, { sort: "-created_date", limit: 30 })
          .then((p) => p.items || [])
          .catch(() => []),
        base44.entities.Chapter.filter({}, { sort: "-created_date", limit: 100 })
          .then((p) => p.items || [])
          .catch(() => []),
        base44.entities.LabProgress.filter({}, { sort: "-created_date", limit: 100 })
          .then((p) => p.items || [])
          .catch(() => []),
        base44.entities.BDProgress.filter({}, { sort: "-created_date", limit: 50 })
          .then((p) => p.items || [])
          .catch(() => []),
      ]);
      if (!alive) return;

      const avg = results.length
        ? Math.round(results.reduce((s, r) => s + (r.score || 0), 0) / results.length)
        : null;

      const bySubject = {};
      results.forEach((r) => {
        const key = r.subject || "Autre";
        bySubject[key] = bySubject[key] || { total: 0, count: 0 };
        bySubject[key].total += r.score || 0;
        bySubject[key].count += 1;
      });
      const weakSubjects = Object.entries(bySubject)
        .map(([subject, v]) => ({ subject, avg: Math.round(v.total / v.count), count: v.count }))
        .filter((s) => s.avg < 60)
        .sort((a, b) => a.avg - b.avg)
        .slice(0, 3);

      const today = new Date();
      setData({
        results,
        avg,
        recent: readRecentActivities(),
        weakSubjects,
        chaptersToReview: chapters
          .filter((c) => ["fragile", "non_vu"].includes(c.mastery_level) || (c.next_revision && new Date(c.next_revision) <= today))
          .slice(0, 6),
        masteredCount: chapters.filter((c) => ["solide", "maitrise"].includes(c.mastery_level)).length,
        chaptersCount: chapters.length,
        labsCompleted: labs.filter((l) => l.status === "completed").length,
        labsStarted: labs.length,
        bdCompleted: bds.filter((b) => b.completed).length,
      });
    })();
    return () => {
      alive = false;
    };
  }, []);

  return data;
}