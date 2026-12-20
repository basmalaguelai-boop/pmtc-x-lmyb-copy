import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  ChevronRight,
  BookOpen,
  FileText,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { getBrevetByChapter } from "@/lib/brevetSubjects";

const SUBJECT_LIB = { maths: "Mathématiques", spc: "Physique-Chimie" };

function googleViewer(url) {
  return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
}

export default function BrevetViewer({ level, subject, onComplete, onBack }) {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      // Sourcing CONTEXTUEL par chapitre : PDF officiels liés au chapitre sélectionné.
      const libSubject = SUBJECT_LIB[subject];
      const chapterName = (level?.name || "").toLowerCase();
      const topics = (level?.topics || []).map((t) => t.toLowerCase());

      // 1) Bibliothèque — PDF officiels hébergés par l'admin, filtrés par matière + chapitre
      let docs = [];
      try {
        const all = await base44.entities.Document.filter({ status: "approved" }, "-created_date", 80);
        docs = (all || [])
          .filter((d) => {
            const subj = (d.subject || "").toLowerCase();
            const hay = ((d.chapter || "") + " " + (d.title || "") + " " + (d.description || "")).toLowerCase();
            const subjMatch =
              subject === "maths"
                ? subj.includes("math")
                : /physique|chimie|svt|science|techno/.test(subj);
            const chapterMatch =
              (chapterName && hay.includes(chapterName)) || topics.some((t) => t && hay.includes(t));
            return subjMatch && chapterMatch;
          })
          .map((d) => ({
            id: d.id,
            source_label: d.title || `Exercices — ${level?.name || libSubject}`,
            session: d.chapter || "Bibliothèque",
            origin: "Bibliothèque (officiel)",
            file_url: d.file_url,
            correction_url: null,
            from_library: true,
          }));
      } catch {
        /* Bibliothèque indisponible */
      }

      // 2) Annales officielles par chapitre (base curée)
      const chapterSeed = getBrevetByChapter(subject, level?.id).map((s) => ({ ...s, from_library: false }));

      let list = [...docs, ...chapterSeed];

      if (!cancelled) {
        setSubjects(list);
        setIdx(list.length ? Math.floor(Math.random() * list.length) : 0);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [subject]);

  function next() {
    setZoom(1);
    setPreviewFailed(false);
    if (subjects.length <= 1) return;
    // Tirage aléatoire différent du sujet courant
    let n = idx;
    while (n === idx) n = Math.floor(Math.random() * subjects.length);
    setIdx(n);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin mb-3" style={{ color: level.color }} />
          <p className="text-sm font-body text-muted-foreground">Chargement des exercices ciblés du chapitre…</p>
        </div>
      </div>
    );
  }

  if (subjects.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="text-center max-w-md">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground mb-4">
            Pas encore d'exercice ciblé pour le chapitre « {level?.name || "—"} ». L'administrateur peut
            ajouter des fiches d'exercices officielles dans la Bibliothèque (chapitre = « {level?.name || "DNB Brevet"} »).
          </p>
          <button
            onClick={onBack}
            className="px-5 py-3 rounded-2xl font-bold text-sm bg-card border-2 border-border text-foreground"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  const current = subjects[idx];
  const accent = level.color;

  return (
    <div className="min-h-screen p-4 lg:p-8 bg-background">
      <div className="max-w-3xl mx-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-card border-2 border-border text-foreground transition hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" /> Changer de mode
          </button>
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
            <span className="px-2.5 py-1 rounded-full font-bold" style={{ background: "hsl(var(--warning))", color: "hsl(var(--foreground))" }}>
              Exercice Type Brevet
            </span>
            <span>Sujet {idx + 1} / {subjects.length}</span>
          </div>
        </div>

        {/* Source badge — provenance officielle obligatoire */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-4 mb-4 bg-card border-2 flex items-start gap-3"
          style={{ borderColor: accent + "40" }}
        >
          <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">📌 Source Officielle</p>
            <p className="text-sm font-heading font-bold text-foreground mt-0.5 break-words">{current.source_label}</p>
            {current.exercise_ref && (
              <p className="text-[11px] font-bold mt-0.5" style={{ color: accent }}>🎯 {current.exercise_ref}</p>
            )}
            <p className="text-xs text-muted-foreground font-body mt-0.5">
              {current.from_library ? "Bibliothèque — fiche officielle hébergée" : "Fiche d'exercices officielle (ciblée par chapitre)"}
            </p>
          </div>
        </motion.div>

        {/* Sélecteur d'annale — menu déroulant pour changer de sujet à volonté */}
        <div className="mb-4">
          <label className="block text-[11px] font-bold uppercase tracking-wide text-muted-foreground mb-1.5 font-heading">
            📚 Choisir un exercice ciblé
          </label>
          <select
            value={idx}
            onChange={(e) => { setIdx(Number(e.target.value)); setZoom(1); setPreviewFailed(false); }}
            className="w-full px-3 py-2.5 rounded-xl bg-card border-2 border-border text-sm font-body text-foreground focus:outline-none focus:border-primary/50"
          >
            {subjects.map((s, i) => (
              <option key={s.id} value={i}>{s.source_label}</option>
            ))}
          </select>
        </div>

        {/* Viewer */}
        <div className="rounded-3xl bg-card border-2 border-border shadow-xl overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border bg-muted/40">
            <div className="flex items-center gap-1">
              {current.image_url && (
                <>
                  <button
                    onClick={() => setZoom((z) => Math.max(1, z - 0.25))}
                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-muted-foreground w-10 text-center">{Math.round(zoom * 100)}%</span>
                  <button
                    onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setFullscreen((f) => !f)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
                title="Plein écran"
              >
                {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <a
                href={current.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"
                title="Ouvrir dans un onglet"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Document area — conteneur ample (min 500px) */}
          <div
            className={`relative ${fullscreen ? "fixed inset-0 z-50 bg-black/80 p-4 flex items-center justify-center" : ""}`}
          >
            {current.image_url ? (
              <div className="overflow-auto w-full bg-muted/20" style={{ minHeight: 500, maxHeight: fullscreen ? "90vh" : "70vh" }}>
                <img
                  src={current.image_url}
                  alt={current.source_label}
                  className="mx-auto rounded-lg shadow"
                  style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
                />
              </div>
            ) : current.file_url && !previewFailed ? (
              <div className="w-full">
                <iframe
                  src={googleViewer(current.file_url)}
                  title={current.source_label}
                  className="w-full bg-card"
                  style={{ minHeight: 500, height: fullscreen ? "90vh" : "70vh", border: 0 }}
                />
                {/* Bascule vers le fallback si l'aperçu inline est bloqué */}
                <div className="px-3 py-2 bg-muted/40 text-center">
                  <button
                    onClick={() => setPreviewFailed(true)}
                    className="text-[11px] font-body text-muted-foreground hover:text-foreground underline"
                  >
                    L'aperçu ne s'affiche pas ? Ouvre le PDF directement →
                  </button>
                </div>
              </div>
            ) : (
              /* Carte de fallback — aperçu bloqué : ouverture/téléchargement direct */
              <div
                className="flex flex-col items-center justify-center text-center p-8 bg-muted/20"
                style={{ minHeight: 500, height: fullscreen ? "90vh" : "auto" }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-20 h-20 rounded-3xl flex items-center justify-center mb-4 shadow-lg"
                  style={{ background: accent + "22", color: accent }}
                >
                  <FileText className="w-10 h-10" />
                </motion.div>
                <p className="font-heading font-bold text-foreground text-lg mb-1">Sujet officiel prêt à consulter</p>
                <p className="text-xs text-muted-foreground font-body mb-5 max-w-sm">
                  L'aperçu inline est bloqué par la source. Ouvre le sujet dans un nouvel onglet ou télécharge-le — aucun blocage.
                </p>
                <div className="flex flex-col sm:flex-row gap-2 w-full max-w-md">
                  <a
                    href={current.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02]"
                    style={{ background: accent }}
                  >
                    <Download className="w-4 h-4" /> Ouvrir / Télécharger le Sujet PDF
                  </a>
                  {current.correction_url ? (
                    <a
                      href={current.correction_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm bg-card border-2 text-foreground transition hover:scale-[1.02]"
                      style={{ borderColor: accent }}
                    >
                      <BookOpen className="w-4 h-4" style={{ color: accent }} /> Voir le Corrigé
                    </a>
                  ) : (
                    <div className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm bg-muted text-muted-foreground border-2 border-border">
                      Corrigé à venir
                    </div>
                  )}
                </div>
                {current.file_url && (
                  <button
                    onClick={() => setPreviewFailed(false)}
                    className="mt-4 text-[11px] font-body text-muted-foreground hover:text-foreground underline"
                  >
                    ↻ Réessayer l'aperçu inline
                  </button>
                )}
              </div>
            )}
            {fullscreen && (
              <button
                onClick={() => setFullscreen(false)}
                className="absolute top-3 right-3 p-2 rounded-full bg-card text-foreground shadow-lg"
              >
                <Minimize2 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Action buttons — respectent la palette dynamique (accent = level.color) */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <a
            href={current.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02]"
            style={{ background: accent }}
          >
            <Download className="w-4 h-4" /> Télécharger le PDF
          </a>
          {current.correction_url ? (
            <a
              href={current.correction_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm bg-card border-2 text-foreground transition hover:scale-[1.02]"
              style={{ borderColor: accent }}
            >
              <BookOpen className="w-4 h-4" style={{ color: accent }} /> Voir le Corrigé PDF
            </a>
          ) : (
            <div className="flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm bg-muted text-muted-foreground border-2 border-border">
              Corrigé à venir
            </div>
          )}
          <button
            onClick={next}
            className="flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02]"
            style={{ background: accent }}
          >
            Sujet Suivant 🔄 <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Complete */}
        <div className="mt-4 flex justify-center">
          <button
            onClick={onComplete}
            className="px-6 py-3 rounded-2xl font-bold text-sm bg-success text-primary-foreground shadow-lg transition hover:scale-105"
          >
            J'ai travaillé le sujet — Valider le niveau 🏆
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] text-muted-foreground font-body">
          💡 Seules des fiches d'exercices OFFICIELLES ciblées par chapitre sont affichées (jamais un sujet complet de 10 pages). Pour en ajouter, héberge-les dans la
          Bibliothèque (chapitre = nom du chapitre).
        </p>
      </div>
    </div>
  );
}