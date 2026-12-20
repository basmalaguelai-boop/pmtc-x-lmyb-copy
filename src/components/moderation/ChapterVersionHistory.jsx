import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { History, RotateCcw, GitCompare } from "lucide-react";
import { invalidateRegistry } from "@/lib/curriculum/liveRegistry";

// Historique du chapitre : liste des versions, comparaison de deux versions et
// restauration. Toute restauration repasse le chapitre en vérification.
export default function ChapterVersionHistory({ chapter, onRestored }) {
  const [versions, setVersions] = useState([]);
  const [picked, setPicked] = useState([]);
  const [diff, setDiff] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    if (!chapter?.id) return;
    const res = await base44.functions.invoke("curriculumChapterVersion", { action: "list", chapter_id: chapter.id });
    setVersions(res.data?.versions || []);
  }

  useEffect(() => {
    load();
  }, [chapter?.id]);

  function toggle(id) {
    setDiff(null);
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-1), id]));
  }

  async function compare() {
    if (picked.length !== 2) return;
    const res = await base44.functions.invoke("curriculumChapterVersion", {
      action: "compare",
      version_a: picked[0],
      version_b: picked[1],
    });
    setDiff(res.data || null);
  }

  async function restore(versionId) {
    setBusy(true);
    try {
      await base44.functions.invoke("curriculumChapterVersion", { action: "restore", version_id: versionId });
      invalidateRegistry();
      setNotice("Version restaurée. Le chapitre repasse en vérification.");
      await load();
      onRestored?.();
    } catch (e) {
      setNotice(e?.message || "Restauration impossible.");
    }
    setBusy(false);
  }

  if (!chapter) return null;

  return (
    <section className="rounded-xl border border-pink-100 p-3">
      <p className="font-bold text-pink-950 mb-2 flex items-center gap-1.5">
        <History className="w-3.5 h-3.5" /> Historique des versions ({versions.length})
      </p>
      <ul className="space-y-1 mb-2">
        {versions.map((v) => (
          <li key={v.id} className="flex items-start gap-2 text-pink-900/70">
            <input
              type="checkbox"
              checked={picked.includes(v.id)}
              onChange={() => toggle(v.id)}
              className="mt-0.5 accent-violet-600"
              aria-label={`Sélectionner la version ${v.version}`}
            />
            <span className="flex-1">
              <span className="font-bold">v{v.version}</span> · {v.action} · {v.notions ?? 0} notions · {v.skills ?? 0} compétences
              <span className="block text-[9px] text-pink-900/40">
                {v.created_date ? new Date(v.created_date).toLocaleString("fr-FR") : ""} {v.author ? `· ${v.author}` : ""} {v.reason ? `· ${v.reason}` : ""}
              </span>
            </span>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => restore(v.id)} title="Restaurer cette version">
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
          </li>
        ))}
        {!versions.length && <li className="italic text-pink-900/40">Aucune version enregistrée.</li>}
      </ul>
      <Button size="sm" variant="outline" disabled={picked.length !== 2} onClick={compare}>
        <GitCompare className="w-3.5 h-3.5" /> Comparer les deux versions cochées
      </Button>
      {diff && (
        <div className="mt-2 rounded-lg bg-pink-50/60 p-2 text-[10px] text-pink-900/70 space-y-1">
          {diff.fields?.map((f) => (
            <p key={f.field}>
              <b>{f.field}</b> : « {String(f.from ?? "—").slice(0, 80)} » → « {String(f.to ?? "—").slice(0, 80)} »
            </p>
          ))}
          <p>Notions ajoutées : {diff.notions?.added?.length || 0} · retirées : {diff.notions?.removed?.length || 0}</p>
          <p>Compétences ajoutées : {diff.skills?.added?.length || 0} · retirées : {diff.skills?.removed?.length || 0}</p>
        </div>
      )}
      {notice && <p className="text-[10px] font-bold text-violet-700 mt-2">{notice}</p>}
    </section>
  );
}