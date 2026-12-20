import { useCallback, useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { BookMarked, RefreshCw, ShieldAlert, Link2 } from "lucide-react";
import { resolveSubject } from "@/lib/curriculum/registry";
import { invalidateRegistry } from "@/lib/curriculum/liveRegistry";
import { SUBJECT_LABEL, GRADE_LABEL } from "@/lib/curriculum/labels";
import CurriculumCoverage from "./CurriculumCoverage";
import CurriculumMatrix from "./CurriculumMatrix";
import ChapterEditor from "./ChapterEditor";
import { openSourceDocument } from "@/lib/sourceDocuments";

const norm = (s) =>
  String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const SOURCE_STATUS = [
  { value: "a_verifier", label: "À vérifier" },
  { value: "url_identifiee", label: "URL identifiée" },
  { value: "document_importe", label: "Document importé" },
  { value: "indisponible", label: "Indisponible" },
];

// Mapping du document sur le programme : c'est ce statut qui autorise (ou non)
// à déclarer un chapitre adossé au programme officiel.
const PROGRAM_STATUS = [
  { value: "non_mappe", label: "Programme non mappé" },
  { value: "partiel", label: "Mapping partiel" },
  { value: "valide", label: "Mapping validé" },
];

async function loadAllQuizzes() {
  const all = [];
  let cursor = null;
  for (let i = 0; i < 4; i++) {
    const page = await base44.entities.Quiz.filter({}, { limit: 200, ...(cursor ? { cursor } : {}) });
    all.push(...(page.items || []));
    if (!page.has_more || !page.next_cursor) break;
    cursor = page.next_cursor;
  }
  return all;
}

// Sous-section « Référentiel pédagogique » du centre de contrôle :
// lecture seule sur les contenus, validation réservée aux administrateurs
// (RLS des entités : écriture admin uniquement).
export default function CurriculumTab() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chapters, setChapters] = useState([]);
  const [sources, setSources] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [audit, setAudit] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [editId, setEditId] = useState("");
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [ch, src, qz, au] = await Promise.all([
        base44.entities.CurriculumChapter.filter({}, { limit: 500 }),
        base44.entities.CurriculumSource.filter({}, { limit: 200 }),
        loadAllQuizzes(),
        base44.entities.ContentAudit.filter({ kind: "quiz" }, { sort: "-created_date", limit: 1 }),
      ]);
      setChapters(ch.items || []);
      setSources(src.items || []);
      setQuizzes(qz);
      setAudit((au.items || [])[0] || null);
    } catch (e) {
      setError(e?.message || "Impossible de charger le référentiel.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const quizIndex = useMemo(() => {
    const map = new Map();
    quizzes.forEach((q) => {
      const subjectCode = q.subject_code || resolveSubject(q.subject) || "NA";
      const key = `${subjectCode}|${norm(q.chapter)}`;
      map.set(key, [...(map.get(key) || []), q]);
    });
    return map;
  }, [quizzes]);

  const rows = useMemo(
    () =>
      chapters.map((ch) => {
        const key = `${ch.subject_code}|${norm(ch.title)}`;
        const qs = quizIndex.get(key) || [];
        return {
          ...ch,
          questions: qs.reduce((n, q) => n + (q.questions?.length || 0), 0),
          validatedQuestions: qs
            .filter((q) => q.status === "approved")
            .reduce((n, q) => n + (q.questions?.length || 0), 0),
          games: (ch.activity_keys || []).length,
          hasLab: Boolean(ch.capabilities?.lab),
        };
      }),
    [chapters, quizIndex]
  );

  const orphans = useMemo(() => {
    const keys = new Set(chapters.map((ch) => `${ch.subject_code}|${norm(ch.title)}`));
    return quizzes.filter((q) => {
      const subjectCode = q.subject_code || resolveSubject(q.subject) || "NA";
      return !keys.has(`${subjectCode}|${norm(q.chapter)}`);
    }).length;
  }, [quizzes, chapters]);

  const stats = useMemo(() => {
    const byStatus = { valide: 0, a_verifier: 0, brouillon: 0 };
    chapters.forEach((c) => (byStatus[c.validation_status || "a_verifier"] += 1));
    const covered = rows.filter((r) => r.validatedQuestions > 0).length;
    return {
      chapters: chapters.length,
      byStatus,
      covered,
      questions: quizzes.reduce((n, q) => n + (q.questions?.length || 0), 0),
      quarantined: quizzes.filter((q) => q.status === "rejected").length,
      subjects: new Set(chapters.map((c) => c.subject_code)).size,
    };
  }, [chapters, rows, quizzes]);

  async function setChapterStatus(chapter, status) {
    setChapters((prev) => prev.map((c) => (c.id === chapter.id ? { ...c, validation_status: status } : c)));
    try {
      await base44.entities.CurriculumChapter.update(chapter.id, { validation_status: status });
      setNotice("Statut du chapitre mis à jour.");
    } catch (e) {
      setNotice(e?.message || "Modification refusée.");
      load();
    }
  }

  async function setSourceStatus(source, status) {
    setSources((prev) => prev.map((s) => (s.id === source.id ? { ...s, source_status: status } : s)));
    try {
      await base44.entities.CurriculumSource.update(source.id, {
        source_status: status,
        checked_at: new Date().toISOString(),
      });
      setNotice("Référence mise à jour.");
    } catch (e) {
      setNotice(e?.message || "Modification refusée.");
      load();
    }
  }

  async function setProgramStatus(source, status) {
    setSources((prev) => prev.map((s) => (s.id === source.id ? { ...s, program_status: status } : s)));
    try {
      await base44.entities.CurriculumSource.update(source.id, {
        program_status: status,
        checked_at: new Date().toISOString(),
      });
      setNotice("Mapping du programme mis à jour.");
    } catch (e) {
      setNotice(e?.message || "Modification refusée.");
      load();
    }
  }

  async function openDocument(source) {
    const opened = await openSourceDocument(source.file_uri);
    if (!opened) setNotice("Document indisponible : réimporte le fichier depuis le chapitre concerné.");
  }

  async function runAudit() {
    setBusy(true);
    setNotice("");
    try {
      const res = await base44.functions.invoke("curriculumAudit", { apply: false });
      const data = res?.data || {};
      setNotice(`Contrôle terminé : ${data.total ?? "?"} quiz lus, ${data.flaggedCount ?? "?"} anomalies détectées.`);
      await load();
    } catch (e) {
      setNotice(e?.message || "Contrôle indisponible.");
    }
    setBusy(false);
  }

  if (loading) {
    return <div className="rounded-2xl bg-white border border-pink-100 p-6 text-[11px] text-pink-900/50">Chargement du référentiel…</div>;
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-pink-100 p-4">
        <div className="flex items-center gap-2 mb-1">
          <BookMarked className="w-4 h-4 text-violet-500" />
          <h2 className="font-heading text-sm font-bold text-pink-950">Référentiel pédagogique</h2>
        </div>
        <p className="text-[10px] text-pink-900/50">
          Couverture réelle des chapitres, références officielles et contenus non vérifiés. Aucune donnée n'est estimée :
          un compteur à zéro signifie qu'aucune ressource n'existe.
        </p>
      </div>

      {error && <p className="rounded-xl bg-rose-50 border border-rose-100 px-3 py-2 text-[11px] text-rose-700">{error}</p>}
      {notice && <p className="rounded-xl bg-violet-50 border border-violet-100 px-3 py-2 text-[11px] text-violet-800">{notice}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {[
          { label: "Chapitres", value: stats.chapters },
          { label: "Validés", value: stats.byStatus.valide },
          { label: "À vérifier", value: stats.byStatus.a_verifier },
          { label: "Questions", value: stats.questions },
          { label: "Chapitres couverts", value: stats.covered },
          { label: "Quiz en quarantaine", value: stats.quarantined },
          { label: "Matières", value: stats.subjects },
          { label: "Quiz sans chapitre", value: orphans },
        ].map((s) => (
          <div key={s.label} className="rounded-xl bg-white border border-pink-100 px-3 py-2">
            <p className="text-[9px] uppercase tracking-wide font-bold text-pink-900/40">{s.label}</p>
            <p className="font-heading text-lg font-bold text-pink-950">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={runAudit}
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500 text-white text-[11px] font-bold hover:bg-violet-600 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${busy ? "animate-spin" : ""}`} /> Relancer les contrôles automatiques
        </button>
        <button
          onClick={async () => {
            setBusy(true);
            setNotice("");
            try {
              const res = await base44.functions.invoke("curriculumSeed", { dry_run: false });
              const d = res?.data || {};
              setNotice(`Référentiel de travail synchronisé : ${d.created ?? 0} chapitre(s) créé(s), ${d.updated ?? 0} mis à jour, ${d.notions ?? 0} notions, ${d.skills ?? 0} compétences.`);
              invalidateRegistry();
              await load();
            } catch (e) {
              setNotice(e?.message || "Synchronisation impossible.");
            }
            setBusy(false);
          }}
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-violet-200 text-violet-700 text-[11px] font-bold hover:bg-violet-50 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${busy ? "animate-spin" : ""}`} /> Synchroniser le référentiel de travail
        </button>
        <span className="text-[10px] text-pink-900/40">Les contenus synchronisés restent « en vérification » : jamais publiés automatiquement.</span>
      </div>

      <div className="rounded-2xl bg-white border border-pink-100 p-4">
        <h3 className="font-heading text-xs font-bold text-pink-950 mb-1">Couverture documentaire par niveau et matière</h3>
        <p className="text-[10px] text-pink-900/50 mb-2">
          Documenté ne signifie pas conforme : la colonne « Validés » ne compte que les chapitres vérifiés puis validés.
        </p>
        <CurriculumMatrix chapters={chapters} quizzes={quizzes} sources={sources} />
      </div>

      <div className="rounded-2xl bg-white border border-pink-100 p-4">
        <h3 className="font-heading text-xs font-bold text-pink-950 mb-2">Éditeur du référentiel</h3>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={editId}
            onChange={(e) => setEditId(e.target.value)}
            className="h-8 px-2 rounded-lg border border-pink-100 text-[11px] text-pink-900 max-w-full sm:max-w-md"
          >
            <option value="">Choisir un chapitre…</option>
            {chapters.map((c) => (
              <option key={c.id} value={c.id}>
                {(GRADE_LABEL[(c.grade_codes || [])[0]] || "?")} · {SUBJECT_LABEL[c.subject_code] || c.subject_code} · {c.title}
              </option>
            ))}
          </select>
          <button
            onClick={() => setEditing(chapters.find((c) => c.id === editId) || null)}
            disabled={!editId}
            className="px-3 py-2 rounded-xl bg-violet-500 text-white text-[11px] font-bold hover:bg-violet-600 disabled:opacity-50"
          >
            Ouvrir l'éditeur
          </button>
        </div>
      </div>

      <ChapterEditor chapter={editing} open={!!editing} onClose={() => setEditing(null)} onSaved={load} />

      <CurriculumCoverage rows={rows} onStatus={setChapterStatus} />

      {audit && (
        <div className="rounded-2xl bg-white border border-pink-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <h3 className="font-heading text-xs font-bold text-pink-950">Dernier contrôle qualité</h3>
            <span className="text-[10px] text-pink-900/40">
              {audit.counts?.total ?? "?"} quiz · {audit.counts?.flagged ?? "?"} signalés ·{" "}
              {audit.applied ? "quarantaine appliquée" : "non appliqué"}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(audit.counts?.byFlag || {}).map(([flag, n]) => (
              <span key={flag} className="text-[10px] px-2 py-1 rounded-lg bg-pink-50 text-pink-900/70 font-semibold">
                {flag} : {n}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-pink-100 p-4">
        <div className="flex items-center gap-2 mb-2">
          <Link2 className="w-4 h-4 text-blue-500" />
          <h3 className="font-heading text-xs font-bold text-pink-950">Références officielles</h3>
        </div>
        {sources.length === 0 && (
          <p className="text-[11px] text-pink-900/40">
            Aucune référence enregistrée. Aucun programme n'est déclaré conforme.
          </p>
        )}
        <div className="space-y-2">
          {sources.map((s) => (
            <div key={s.id} className="rounded-xl border border-pink-50 px-3 py-2">
              <p className="text-[11px] font-bold text-pink-950">{s.title}</p>
              <p className="text-[10px] text-pink-900/50">
                {s.publisher}
                {s.school_year ? ` · ${s.school_year}` : ""}
                {s.published_at ? ` · ${s.published_at}` : ""}
              </p>
              {s.url && (
                <a href={s.url} target="_blank" rel="noreferrer" className="text-[10px] text-violet-600 underline break-all">
                  {s.url}
                </a>
              )}
              {s.file_uri && (
                <button
                  type="button"
                  onClick={() => openDocument(s)}
                  className="text-[10px] font-bold text-violet-600 underline"
                >
                  Ouvrir le document importé
                </button>
              )}
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <select
                  value={s.source_status || "a_verifier"}
                  onChange={(e) => setSourceStatus(s, e.target.value)}
                  className="h-7 px-1.5 rounded-lg border border-pink-100 text-[10px] font-semibold text-pink-900"
                >
                  {SOURCE_STATUS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <select
                  value={s.program_status || "non_mappe"}
                  onChange={(e) => setProgramStatus(s, e.target.value)}
                  className="h-7 px-1.5 rounded-lg border border-pink-100 text-[10px] font-semibold text-pink-900"
                >
                  {PROGRAM_STATUS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                {s.checked_at && (
                  <span className="text-[9px] text-pink-900/40">
                    vérifié le {new Date(s.checked_at).toLocaleDateString("fr-FR")}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}