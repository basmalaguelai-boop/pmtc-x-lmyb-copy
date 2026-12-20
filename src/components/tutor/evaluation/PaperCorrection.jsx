import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Camera, Download, Loader2, Volume2, Square, RotateCcw, AlertTriangle, Sparkles } from "lucide-react";
import { gradePaperCopy } from "@/lib/evaluation";
import { fileToCopyImages } from "@/lib/copyImages";
import { buildEvaluationPdf } from "@/lib/evaluationPdf";
import AnnotatedCopy from "@/components/tutor/evaluation/AnnotatedCopy";
import AnnotatedPdf from "@/components/tutor/evaluation/AnnotatedPdf";
import { TYPES_ERREUR } from "@/components/tutor/evaluation/correctionMeta";

const STATUTS = {
  juste: { label: "Juste", color: "#15803D", bg: "#ECFDF5", border: "#A7F3D0" },
  faux: { label: "Faux", color: "#B91C1C", bg: "#FEF2F2", border: "#FECACA" },
  incomplet: { label: "Incomplet", color: "#B45309", bg: "#FFFBEB", border: "#FDE68A" },
  absent: { label: "Non fait", color: "#6B7280", bg: "#F9FAFB", border: "#E5E7EB" },
  illisible: { label: "Illisible", color: "#6B7280", bg: "#F9FAFB", border: "#E5E7EB" },
};

// Évaluation faite sur papier : l'élève photographie ses réponses. Le tuteur lit
// ce qui est visible, corrige exercice par exercice, et laisse choisir entre une
// copie annotée (rouge / vert / à compléter) et une correction à l'oral avec le
// PDF du corrigé. Une zone illisible n'est jamais devinée.
export default function PaperCorrection({ evaluation, subject, level, onAskTutor, onRestart }) {
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [style, setStyle] = useState(null);
  const [error, setError] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  async function handleFile(f) {
    if (!f) return;
    setError(null);
    setResult(null);
    setStyle(null);
    setBusy(true);
    try {
      const isPdf = /pdf/i.test(f.type) || /\.pdf$/i.test(f.name || "");
      // La copie part en images JPEG lisibles (une par page) : un HEIC ou un PDF
      // brut n'est pas lisible par le modèle, qui corrigeait alors à l'aveugle.
      const images = await fileToCopyImages(f);
      const urls = [];
      for (const image of images) {
        // La copie de l'élève reste privée : seul le tuteur de la séance la lit.
        const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: image });
        // Le modèle reçoit une URL signée temporaire, jamais un fichier public.
        const s = await base44.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 900 }).catch(() => null);
        const signed = s?.signed_url || s?.data?.signed_url || "";
        if (!signed) throw new Error("LIEN_INDISPONIBLE");
        urls.push(signed);
      }
      const localUrl = URL.createObjectURL(f);
      setFile({ preview: isPdf ? "" : localUrl, localUrl, urls, isPdf, name: f.name });
    } catch (e) {
      setError(
        String(e?.message || "").includes("FORMAT_NON_LISIBLE")
          ? "Ce format de photo n'est pas lisible (HEIC). Envoie un JPG, un PNG ou un PDF."
          : "Import impossible. Réessaie avec une photo plus légère.",
      );
    } finally {
      setBusy(false);
    }
  }

  function speakCorrection(res) {
    if (!window.speechSynthesis) return;
    const parts = [];
    res.questions.forEach((q) => {
      if (q.statut === "illisible" || q.statut === "absent") return;
      parts.push(
        `Exercice ${q.numero} : ${q.statut === "juste" ? "c'est juste." : q.explication || `la correction est ${q.correction}`}`,
      );
    });
    if (res.bilan?.erreurs_recurrentes?.length) parts.push(`Erreurs récurrentes : ${res.bilan.erreurs_recurrentes.join(", ")}.`);
    if (res.bilan?.notions_a_revoir?.length) parts.push(`À revoir : ${res.bilan.notions_a_revoir.join(", ")}.`);
    if (!parts.length) parts.push("Je n'ai rien pu corriger sur cette copie.");
    const utterance = new SpeechSynthesisUtterance(parts.join(" "));
    utterance.lang = "fr-FR";
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      setSpeaking(true);
    } catch {
      setSpeaking(false);
    }
  }

  function stopSpeaking() {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* rien à arrêter */
    }
    setSpeaking(false);
  }

  async function correct(chosenStyle) {
    if (!file?.urls?.length) return;
    setStyle(chosenStyle);
    setBusy(true);
    setError(null);
    try {
      const res = await gradePaperCopy({ fileUris: file.urls, evaluation, subject, level });
      setResult(res);
      if (!res.lisible) {
        setError("Je ne lis pas assez bien cette copie pour corriger sans deviner. Reprends la photo bien à plat, nette et entière.");
      } else if (chosenStyle === "oral") {
        speakCorrection(res);
      }
    } catch {
      setError("La correction n'a pas abouti. Réessaie dans un instant.");
    } finally {
      setBusy(false);
    }
  }

  async function downloadCorrige() {
    setPdfBusy(true);
    try {
      await buildEvaluationPdf({ evaluation, includeSujet: false, includeCorrige: true, fileName: `${evaluation?.titre || "evaluation"}-corrige` });
    } finally {
      setPdfBusy(false);
    }
  }

  async function downloadSujet() {
    setPdfBusy(true);
    try {
      await buildEvaluationPdf({ evaluation, includeSujet: true, includeCorrige: false, fileName: `${evaluation?.titre || "evaluation"}-sujet` });
    } finally {
      setPdfBusy(false);
    }
  }

  const annotations = (result?.questions || []).flatMap((q) => q.annotations || []);
  const toFix = (result?.questions || []).filter((q) => q.statut === "faux" || q.statut === "incomplet");
  const notions = toFix.map((q) => q.explication || q.correction).filter(Boolean).slice(0, 3);

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border-2 border-[#DCD6F7] bg-[#F8F5FF] p-3 space-y-2">
        <p className="text-xs font-body text-[#2A1F45] leading-snug">
          1. Télécharge le sujet et fais l'évaluation sur papier. 2. Photographie tes réponses. 3. Je corrige chaque exercice.
        </p>
        <button
          onClick={downloadSujet}
          disabled={pdfBusy}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white text-[#2A1F45] text-xs font-bold border-2 border-[#DCD6F7] hover:bg-[#F5F0FF] transition disabled:opacity-50"
        >
          {pdfBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Télécharger le sujet (PDF)
        </button>
      </div>

      {!file && (
        <button
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="w-full flex items-center justify-center gap-2 px-3 py-3 rounded-2xl bg-[#2A1F45] text-white text-xs font-bold hover:bg-[#3B2C63] transition disabled:opacity-50"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
          {busy ? "J'importe ta copie…" : "Photographier ma copie"}
        </button>
      )}

      {file && (
        <div className="space-y-2">
          <div className="relative">
            {file.isPdf ? (
              result?.lisible && style === "annoter" && annotations.length > 0 ? (
                <AnnotatedPdf url={file.localUrl} annotations={annotations} />
              ) : (
                <p className="text-[11px] text-[#4B3F63] font-body rounded-xl border border-[#E5E0F0] bg-white px-2.5 py-2">
                  📄 {file.name || "Ma copie PDF"} — la correction s'affiche exercice par exercice.
                </p>
              )
            ) : result?.lisible && style === "annoter" && annotations.length > 0 ? (
              <AnnotatedCopy previewUrl={file.preview} annotations={annotations} />
            ) : (
              <img src={file.preview} alt="Ma copie" className="w-full h-auto rounded-2xl border-2 border-[#DCD6F7]" />
            )}
          </div>

          {!result?.lisible && (
            <div className="flex gap-1.5">
              <button
                onClick={() => correct("annoter")}
                disabled={busy}
                className="flex-1 px-2 py-2 rounded-xl bg-[#7C3AED] text-white text-[11px] font-bold hover:bg-[#6D28D9] transition disabled:opacity-50"
              >
                Annote ma copie (rouge / vert)
              </button>
              <button
                onClick={() => correct("oral")}
                disabled={busy}
                className="flex-1 px-2 py-2 rounded-xl bg-white text-[#2A1F45] text-[11px] font-bold border-2 border-[#DCD6F7] hover:bg-[#F5F0FF] transition disabled:opacity-50"
              >
                À l'oral + PDF du corrigé
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => { setFile(null); setResult(null); setStyle(null); setError(null); stopSpeaking(); }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white text-[#7251b8] text-[11px] font-bold border-2 border-[#DCD6F7] hover:bg-[#F5F0FF] transition"
            >
              <Camera className="w-3.5 h-3.5" /> Reprendre la photo
            </button>
            {result?.lisible && style === "oral" && (
              <button
                onClick={speaking ? stopSpeaking : () => speakCorrection(result)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-[11px] font-bold border-2 border-emerald-200 hover:bg-emerald-100 transition"
              >
                {speaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {speaking ? "Arrêter" : "Réécouter"}
              </button>
            )}
            {result?.lisible && (
              <button
                onClick={downloadCorrige}
                disabled={pdfBusy}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white text-[#2A1F45] text-[11px] font-bold border-2 border-[#DCD6F7] hover:bg-[#F5F0FF] transition disabled:opacity-50"
              >
                {pdfBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} Corrigé (PDF)
              </button>
            )}
          </div>
        </div>
      )}

      {busy && file && !result && <p className="text-[11px] text-[#9575E8] font-body">Je lis ta copie et je corrige chaque exercice…</p>}

      {error && (
        <div className="flex items-start gap-1.5 rounded-xl border-2 border-amber-200 bg-amber-50 p-2.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mt-0.5 flex-shrink-0" />
          <p className="text-[11px] text-amber-800 font-body leading-snug">{error}</p>
        </div>
      )}

      {result?.problemes?.length > 0 && (
        <div className="rounded-xl border border-[#E5E0F0] bg-white p-2.5">
          <p className="text-[10px] font-bold text-[#9575E8] uppercase tracking-wide">Zones que je n'ai pas pu lire</p>
          <ul className="mt-1 space-y-0.5">
            {result.problemes.map((p, i) => (
              <li key={i} className="text-[11px] text-[#4B3F63] font-body leading-snug">• {p}</li>
            ))}
          </ul>
        </div>
      )}

      {result?.lisible && (
        <div className="space-y-2">
          {result.questions.map((q) => {
            const s = STATUTS[q.statut] || STATUTS.incomplet;
            return (
              <div key={q.numero} className="rounded-xl border-2 p-2.5" style={{ background: s.bg, borderColor: s.border }}>
                <div className="flex flex-wrap items-center gap-1">
                  <p className="text-[11px] font-bold" style={{ color: s.color }}>
                    Exercice {q.numero} · {s.label}
                  </p>
                  {TYPES_ERREUR[q.type_erreur] && (
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                      style={{ color: TYPES_ERREUR[q.type_erreur].color, background: TYPES_ERREUR[q.type_erreur].bg }}
                    >
                      {TYPES_ERREUR[q.type_erreur].label}
                    </span>
                  )}
                </div>
                {q.ce_qui_est_ecrit && (
                  <p className="text-[11px] text-[#4B3F63] font-body leading-snug mt-0.5">Tu as écrit : « {q.ce_qui_est_ecrit} »</p>
                )}
                {q.correction && <p className="text-[11px] text-[#2A1F45] font-body leading-snug mt-1">Correction : {q.correction}</p>}
                {q.explication && <p className="text-[11px] text-[#4B3F63] font-body leading-snug mt-1">{q.explication}</p>}
                {q.regle && (
                  <p className="text-[11px] text-[#2A1F45] font-body leading-snug mt-1">
                    <strong>À retenir :</strong> {q.regle}
                  </p>
                )}
              </div>
            );
          })}

          <div className="rounded-2xl border-2 border-[#DCD6F7] bg-white p-3 space-y-1.5">
            <p className="text-[11px] font-bold text-[#2A1F45]">Bilan</p>
            {result.bilan?.erreurs_recurrentes?.length > 0 && (
              <p className="text-[11px] text-[#4B3F63] font-body leading-snug">
                <strong>Erreurs récurrentes :</strong> {result.bilan.erreurs_recurrentes.join(" · ")}
              </p>
            )}
            {result.bilan?.notions_a_revoir?.length > 0 && (
              <p className="text-[11px] text-[#4B3F63] font-body leading-snug">
                <strong>Notions à revoir :</strong> {result.bilan.notions_a_revoir.join(" · ")}
              </p>
            )}
            {result.bilan?.exercices_conseilles?.length > 0 && (
              <p className="text-[11px] text-[#4B3F63] font-body leading-snug">
                <strong>Exercices conseillés :</strong> {result.bilan.exercices_conseilles.join(" · ")}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {notions.length > 0 && onAskTutor && (
              <button
                onClick={() => onAskTutor(`Corrige avec moi ces points de mon évaluation, en repartant de la règle : ${notions.join(" ; ")}`)}
                className="flex-1 min-w-[180px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] transition"
              >
                <Sparkles className="w-3.5 h-3.5" /> Reprendre avec le tuteur
              </button>
            )}
            {onRestart && (
              <button
                onClick={onRestart}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white text-[#2A1F45] text-xs font-bold border-2 border-[#DCD6F7] hover:bg-[#F5F0FF] transition"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Autre évaluation
              </button>
            )}
          </div>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}