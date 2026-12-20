import { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, AlertTriangle, BookOpenCheck, PenLine } from "lucide-react";
import { transcribeCopy, correctConfirmedCopy } from "@/lib/evaluation";
import { fileToCopyImages } from "@/lib/copyImages";
import { extractFileText } from "@/lib/sourceText";
import { saveCorrection } from "@/lib/correctionHistory";
import AnnotatedPages from "@/components/tutor/evaluation/AnnotatedPages";
import CopyCorrectionResult from "@/components/tutor/evaluation/CopyCorrectionResult";
import CopyFilePicker from "@/components/tutor/evaluation/CopyFilePicker";
import TranscriptionReview from "@/components/tutor/evaluation/TranscriptionReview";

const LEGENDE = [
  { label: "faux", color: "#DC2626", bg: "rgba(220,38,38,0.10)" },
  { label: "juste", color: "#16A34A", bg: "rgba(22,163,74,0.12)" },
  { label: "à compléter", color: "#D97706", bg: "rgba(217,119,6,0.10)" },
];

const ETAPES = {
  analyse: "1/3 J'analyse le raisonnement, exercice par exercice…",
  redaction: "2/3 Je rédige la correction et les règles à retenir…",
  verification: "3/3 Je vérifie que chaque exercice a bien sa correction…",
};

// Chaque image est stockée privément et n'est lue que par le tuteur de cette
// correction : le modèle reçoit un lien signé temporaire.
async function uploadImage(image) {
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: image });
  const s = await base44.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 900 }).catch(() => null);
  const signed = s?.signed_url || s?.data?.signed_url || "";
  if (!signed) throw new Error("LIEN_INDISPONIBLE");
  return { signed, uri: file_uri };
}

// L'élève a déjà son évaluation. Trois temps séparés : je lis et je transcris,
// il vérifie la transcription, puis je corrige. La correction ne porte jamais
// sur une lecture qu'il n'a pas confirmée.
export default function MyCopyCorrection({ subject, level, schoolSystem = "french", onAskTutor, onSaved }) {
  const [sujetFiles, setSujetFiles] = useState([]);
  const [sujetTexte, setSujetTexte] = useState("");
  const [copyFiles, setCopyFiles] = useState([]);
  const [pages, setPages] = useState([]);
  const [transcription, setTranscription] = useState(null);
  const [result, setResult] = useState(null);
  const [step, setStep] = useState("upload");
  const [etape, setEtape] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const preparedRef = useRef(null);

  function reset() {
    preparedRef.current = null;
    setSujetFiles([]);
    setSujetTexte("");
    setCopyFiles([]);
    setPages([]);
    setTranscription(null);
    setResult(null);
    setStep("upload");
    setEtape(null);
    setError(null);
  }

  // Les images sont converties et envoyées une seule fois : « Relire ma copie »
  // réutilise les mêmes pages au lieu de tout renvoyer.
  async function prepare() {
    const sujetUrls = [];
    for (const file of sujetFiles) {
      for (const image of await fileToCopyImages(file)) {
        const up = await uploadImage(image);
        sujetUrls.push(up.signed);
      }
    }
    // Le sujet en PDF a une couche texte exacte : elle part comme référence de
    // correction, et pas seulement les images lues à la transcription.
    let sujetText = "";
    for (const file of sujetFiles) {
      const text = await extractFileText(file);
      if (text) sujetText += `${text}\n\n`;
    }
    const copyUrls = [];
    const copyUris = [];
    const display = [];
    for (const file of copyFiles) {
      for (const image of await fileToCopyImages(file)) {
        const up = await uploadImage(image);
        copyUrls.push(up.signed);
        copyUris.push(up.uri);
        display.push({ url: URL.createObjectURL(image), page: copyUrls.length });
      }
    }
    return { urls: [...sujetUrls, ...copyUrls], sujetPages: sujetUrls.length, sujetText: sujetText.trim(), display, copyUris };
  }

  async function read() {
    if (busy || !copyFiles.length) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const prep = preparedRef.current || (await prepare());
      preparedRef.current = prep;
      setPages(prep.display);
      const t = await transcribeCopy({ fileUris: prep.urls, sujetPages: prep.sujetPages, subject, level });
      setTranscription(t);
      setStep("review");
      if (!t.exercices.length) {
        setError("Je n'ai reconnu aucun exercice sur cette copie. Reprends la photo bien à plat et entière, ou dépose le PDF.");
      } else if (!t.lisible) {
        setError("La lecture est partielle : complète la transcription ci-dessous avant de lancer la correction.");
      }
    } catch (e) {
      setError(
        String(e?.message || "").includes("FORMAT_NON_LISIBLE")
          ? "Ce format de photo n'est pas lisible (HEIC). Envoie un JPG, un PNG ou un PDF."
          : "Je n'ai pas réussi à lire cette copie. Réessaie dans un instant.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function correct() {
    if (busy || !transcription?.exercices?.length) return;
    setBusy(true);
    setError(null);
    setStep("correcting");
    setEtape("analyse");
    try {
      const res = await correctConfirmedCopy({
        exercices: transcription.exercices,
        subject: subject || transcription.matiere || "",
        level: level || transcription.niveau || "",
        schoolSystem,
        // Référence du sujet, du plus exact au plus approché : le texte collé,
        // puis le texte réel du PDF déposé, puis l'énoncé lu sur les images.
        reference: sujetTexte.trim() || preparedRef.current?.sujetText || transcription.sujet || "",
        pageCount: pages.length,
        onStep: setEtape,
      });
      setResult(res);
      setStep("done");
      await saveCorrection({
        title: `Copie corrigée — ${subject || transcription.matiere || "sans matière"}`,
        kind: "copie",
        subject: subject || transcription.matiere || "",
        level: level || transcription.niveau || "",
        pageUris: preparedRef.current?.copyUris || [],
        result: res,
      }).catch(() => null);
      onSaved?.();
    } catch {
      setError("La correction n'a pas abouti. Ta transcription est conservée : relance la correction.");
      setStep("review");
    } finally {
      setBusy(false);
      setEtape(null);
    }
  }

  const annotations = (result?.questions || []).flatMap((q) => q.annotations || []);

  return (
    <div className="space-y-2.5">
      {step === "upload" && (
        <div className="rounded-2xl bg-[#F6F1FF] p-3">
          <p className="font-body text-xs leading-relaxed text-[#3B3054]">
            Dépose ton sujet et ta copie — plusieurs fichiers acceptés (sujet en PDF, copie en photos). Je lis d'abord, tu vérifies, puis je corrige <strong>sur ta copie</strong>.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {LEGENDE.map((l) => (
              <span key={l.label} className="rounded-full px-2.5 py-1 text-[10px] font-bold" style={{ color: l.color, background: l.bg }}>
                {l.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {step === "upload" && (
        <>
          <CopyFilePicker
            label="1. Mon sujet (si tu l'as)"
            hint="Le PDF de l'évaluation ou une photo du sujet."
            files={sujetFiles}
            onChange={(f) => {
              preparedRef.current = null;
              setSujetFiles(f);
              setResult(null);
              setPages([]);
            }}
            disabled={busy}
          />

          <div className="rounded-2xl border-2 border-[#EDE9F7] bg-white p-3 transition hover:border-[#DCD2F5]">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F2EDFF]">
                <PenLine className="h-4 w-4 text-[#7C3AED]" />
              </span>
              <div className="min-w-0">
                <p className="font-heading text-sm font-bold leading-tight text-[#2A1F45]">1 bis. Ou mon sujet en texte</p>
                <p className="mt-0.5 font-body text-[11px] leading-snug text-[#8B7FA8]">
                  Colle l'énoncé si tu l'as sous forme de texte : la correction partira de cet énoncé exact.
                </p>
              </div>
            </div>
            <textarea
              value={sujetTexte}
              onChange={(e) => {
                setSujetTexte(e.target.value);
                setResult(null);
              }}
              rows={4}
              placeholder="Colle ici le sujet de l'évaluation…"
              className="mt-2 w-full resize-none rounded-xl border-2 border-[#EDE9F7] bg-[#FBFAFE] p-3 font-body text-sm text-[#2A1F45] transition placeholder:text-[#A9A2BE] focus:border-[#BCA6F1] focus:bg-white focus:outline-none"
            />
          </div>

          <CopyFilePicker
            label="2. Ma copie"
            hint="Une ou plusieurs photos, ou le PDF de ce que tu as écrit."
            files={copyFiles}
            onChange={(f) => {
              preparedRef.current = null;
              setCopyFiles(f);
              setResult(null);
              setPages([]);
            }}
            disabled={busy}
          />

          <button
            onClick={read}
            disabled={busy || !copyFiles.length}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#A685E2] px-3 py-3 font-heading text-sm font-bold text-white shadow-[0_14px_30px_-14px_rgba(124,58,237,0.75)] transition hover:from-[#6D28D9] hover:to-[#9575E8] disabled:opacity-40 disabled:shadow-none"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookOpenCheck className="h-4 w-4" />}
            Lire ma copie
          </button>
        </>
      )}

      {busy && step === "upload" && (
        <p className="flex items-center gap-1.5 text-[11px] text-[#9575E8] font-body">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Je lis ta copie page par page, sans rien corriger…
        </p>
      )}

      {error && (
        <div className="flex items-start gap-1.5 rounded-xl border-2 border-amber-200 bg-amber-50 p-2.5">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
          <p className="text-[11px] leading-snug text-amber-800 font-body">{error}</p>
        </div>
      )}

      {step === "review" && transcription?.matiere && (
        <p className="rounded-xl border-2 border-[#DCD6F7] bg-white px-2.5 py-1.5 text-[11px] leading-snug text-[#4B3F62] font-body">
          Matière reconnue sur la copie : <strong>{transcription.matiere}</strong>
          {transcription.niveau ? ` · ${transcription.niveau}` : ""}
          {subject && subject !== transcription.matiere ? ` (tu as choisi ${subject} : la grille suivra ton choix)` : " — la grille d'évaluation sera celle de cette matière."}
        </p>
      )}

      {step === "review" && transcription && (
        <TranscriptionReview
          exercices={transcription.exercices}
          problemes={transcription.problemes}
          onChange={(exercices) => setTranscription((t) => ({ ...t, exercices }))}
          onRead={read}
          onConfirm={correct}
          busy={busy}
        />
      )}

      {step === "correcting" && (
        <div className="rounded-2xl border-2 border-[#DCD6F7] bg-[#F8F5FF] p-3">
          <p className="flex items-center gap-2 text-[11px] font-bold text-[#2A1F45]">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7C3AED]" /> {ETAPES[etape] || ETAPES.analyse}
          </p>
          <div className="mt-2 space-y-1">
            {Object.entries(ETAPES).map(([key, label]) => {
              const done = Object.keys(ETAPES).indexOf(key) < Object.keys(ETAPES).indexOf(etape || "analyse");
              return (
                <p key={key} className={`text-[10px] font-body ${done ? "text-emerald-600" : "text-[#8B7FA8]"}`}>
                  {done ? "✓" : "•"} {label.replace(/^\d\/3 /, "")}
                </p>
              );
            })}
          </div>
        </div>
      )}

      {pages.length > 0 && (step === "review" || step === "done") && (
        <AnnotatedPages pages={pages} annotations={step === "done" ? annotations : []} />
      )}

      {step === "done" && result && (
        <CopyCorrectionResult
          result={result}
          subject={subject}
          level={level}
          pageUris={preparedRef.current?.copyUris || []}
          onAskTutor={onAskTutor}
          onRectify={() => {
            // La lecture a été confirmée, mais elle peut être fausse : on rouvre
            // la transcription, l'élève la rectifie, et la correction repart de
            // sa version — sans repasser par les photos.
            setResult(null);
            setStep("review");
          }}
          onRestart={reset}
          restartLabel="Changer de copie"
        />
      )}
    </div>
  );
}