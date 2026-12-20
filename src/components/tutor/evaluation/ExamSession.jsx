import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Mic, Square, Timer, AlertTriangle, CheckCircle2, Upload } from "lucide-react";
import { gradePaperCopy } from "@/lib/evaluation";
import { saveCorrection } from "@/lib/correctionHistory";
import { fileToCopyImages } from "@/lib/copyImages";
import { typesetBlock } from "@/lib/evaluationDocument";
import AnnotatedPages from "@/components/tutor/evaluation/AnnotatedPages";
import CopyCorrectionResult from "@/components/tutor/evaluation/CopyCorrectionResult";
import CopyFilePicker from "@/components/tutor/evaluation/CopyFilePicker";

const mmss = (s) => {
  const v = Math.max(0, s);
  return `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
};

async function uploadImage(image) {
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: image });
  const s = await base44.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 900 }).catch(() => null);
  const signed = s?.signed_url || s?.data?.signed_url || "";
  if (!signed) throw new Error("LIEN_INDISPONIBLE");
  return { signed, uri: file_uri };
}

// Évaluation en conditions d'examen : sujet généré, chronomètre qui tourne, et
// l'élève répond comme il veut — au clavier, à la voix, en photo ou en PDF. Le
// corrigé n'apparaît qu'au moment où il rend sa copie.
export default function ExamSession({ evaluation, subject, level, onAskTutor, onRestart, onSaved }) {
  const total = Math.max(60, (evaluation?.duree_minutes || 30) * 60);
  const [remaining, setRemaining] = useState(total);
  const [answers, setAnswers] = useState("");
  const [files, setFiles] = useState([]);
  const [pages, setPages] = useState([]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const speechSupported = typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    if (result || remaining <= 0) return;
    const t = setTimeout(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearTimeout(t);
  }, [remaining, result]);

  useEffect(() => () => recRef.current?.stop?.(), []);

  function toggleDictation() {
    if (listening) {
      recRef.current?.stop?.();
      setListening(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = "fr-FR";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      let text = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) text += `${e.results[i][0].transcript} `;
      }
      if (text.trim()) setAnswers((prev) => `${prev}${prev ? "\n" : ""}${text.trim()}`);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
    recRef.current = rec;
    setListening(true);
  }

  async function submit() {
    if (busy) return;
    if (!answers.trim() && !files.length) {
      setError("Écris, dicte ou photographie au moins une réponse avant de rendre ta copie.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const urls = [];
      const uris = [];
      const display = [];
      for (const file of files) {
        for (const image of await fileToCopyImages(file)) {
          const up = await uploadImage(image);
          urls.push(up.signed);
          uris.push(up.uri);
          display.push({ url: URL.createObjectURL(image), page: urls.length });
        }
      }
      setPages(display);
      const res = await gradePaperCopy({
        fileUris: urls,
        evaluation,
        subject,
        level,
        answersText: answers.trim(),
      });
      setResult(res);
      await saveCorrection({
        title: evaluation?.titre || `Examen — ${subject}`,
        kind: "examen",
        evalType: evaluation?.eval_type || "sommative",
        difficulty: evaluation?.difficulty || "moyen",
        subject,
        level,
        pageUris: uris,
        result: res,
      }).catch(() => null);
      onSaved?.();
      if (!res.lisible) {
        setError("Je ne lis pas assez bien tes réponses pour les corriger sans deviner. Reprends la photo bien à plat et nette.");
      }
    } catch (e) {
      setError(
        String(e?.message || "").includes("FORMAT_NON_LISIBLE")
          ? "Ce format de fichier n'est pas lisible. Envoie un JPG, un PNG ou un PDF."
          : "La correction n'a pas abouti. Réessaie dans un instant.",
      );
    } finally {
      setBusy(false);
    }
  }

  const annotations = (result?.questions || []).flatMap((q) => q.annotations || []);
  const expired = remaining === 0 && !result;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#DCD6F7] bg-[#F8F5FF] px-3 py-2">
        <div className="min-w-0">
          <p className="truncate font-heading text-xs font-bold text-[#2A1F45]">{evaluation?.titre}</p>
          <p className="text-[10px] text-[#8B7FA8] font-body">
            {evaluation?.questions?.length} exercices · barème {evaluation?.bareme_total} pts
          </p>
        </div>
        <div className={`flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1 font-code text-sm font-bold ${remaining <= 60 ? "bg-rose-100 text-rose-700" : "bg-white text-[#2A1F45]"}`}>
          <Timer className="h-3.5 w-3.5" /> {mmss(remaining)}
        </div>
      </div>

      {!result && (
        <div className="space-y-1.5">
          {evaluation?.consignes?.length > 0 && (
            <ul className="space-y-0.5 rounded-xl bg-white px-2.5 py-2">
              {evaluation.consignes.map((c, i) => (
                <li key={i} className="flex gap-1.5 text-[11px] leading-snug text-[#4B3F63] font-body">
                  <CheckCircle2 className="mt-[2px] h-3 w-3 shrink-0 text-[#A685E2]" /> {c}
                </li>
              ))}
            </ul>
          )}
          {evaluation?.questions?.map((q) => (
            <div key={q.id} className="rounded-xl border border-[#E5E0F0] bg-white px-2.5 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[#9575E8]">
                Exercice {q.numero} · {q.points} pt{q.points > 1 ? "s" : ""}
              </p>
              <div
                className="mt-0.5 text-[11px] leading-snug text-[#2A1F45] font-body [&_p]:mb-1"
                dangerouslySetInnerHTML={{ __html: typesetBlock(q.enonce) }}
              />
            </div>
          ))}
        </div>
      )}

      {!result && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-[#2A1F45]">Mes réponses</p>
            {speechSupported && (
              <button
                onClick={toggleDictation}
                className={`flex items-center gap-1 rounded-xl border-2 px-2 py-1 text-[11px] font-bold transition ${
                  listening ? "border-rose-300 bg-rose-50 text-rose-700" : "border-[#DCD6F7] bg-white text-[#7251b8] hover:bg-[#F5F0FF]"
                }`}
              >
                {listening ? <Square className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                {listening ? "J'écoute…" : "Répondre à voix haute"}
              </button>
            )}
          </div>
          <textarea
            value={answers}
            onChange={(e) => setAnswers(e.target.value)}
            rows={5}
            placeholder="Écris ou dicte tes réponses, exercice par exercice…"
            className="w-full resize-none rounded-xl border-2 border-[#D3C5F3] p-2.5 text-xs font-body focus:border-[#BCA6F1] focus:outline-none"
          />
          <CopyFilePicker
            label="Ou mes réponses en photo / PDF"
            hint="Une ou plusieurs photos de ta copie, ou un PDF."
            files={files}
            onChange={setFiles}
            disabled={busy}
          />
        </div>
      )}

      {pages.length > 0 && <AnnotatedPages pages={pages} annotations={annotations} />}

      {expired && !result && (
        <p className="flex items-center gap-1.5 rounded-xl border-2 border-amber-200 bg-amber-50 p-2 text-[11px] text-amber-800 font-body">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" /> Temps écoulé — tu peux rendre ta copie maintenant.
        </p>
      )}

      {error && (
        <div className="flex items-start gap-1.5 rounded-xl border-2 border-amber-200 bg-amber-50 p-2.5">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
          <p className="text-[11px] leading-snug text-amber-800 font-body">{error}</p>
        </div>
      )}

      {!result?.lisible && (
        <button
          onClick={submit}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2A1F45] px-3 py-3 text-xs font-bold text-white transition hover:bg-[#3B2C63] disabled:opacity-40"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {busy ? "Je corrige…" : "Rendre ma copie et être corrigé"}
        </button>
      )}

      {result?.lisible && (
        <CopyCorrectionResult
          result={result}
          onAskTutor={onAskTutor}
          onRestart={onRestart}
          restartLabel="Autre évaluation"
        />
      )}
    </div>
  );
}