// Supports de l'élève : dépôt par glisser-déposer, choix de plusieurs fichiers
// (photos, PDF, Word…) ou extrait collé. Chaque support est lu en transcription
// stricte et gardé pour la séance ; RIEN n'est envoyé au tuteur ici — tout part
// avec le message que l'élève écrit lui-même.

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Paperclip, Loader2, FileText, X, Upload } from "lucide-react";
import { forEachPdfPageImage, imageFileToJpeg } from "@/lib/copyImages";

const PAGES_PER_CALL = 12;
const TEXT_MAX = 60000;

const TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|xml|html?|xhtml|tex|rtf|srt|vtt|log|svg|py|js|jsx|ts|tsx|css|ya?ml)$/i;
const PDF_EXT = /\.pdf$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif|tiff?)$/i;

const isTextFile = (f) => /^text\//i.test(f.type || "") || /(json|xml|javascript|csv)/i.test(f.type || "") || TEXT_EXT.test(f.name || "");
const isPdfFile = (f) => /pdf/i.test(f.type || "") || PDF_EXT.test(f.name || "");
const isImageFile = (f) => /^image\//i.test(f.type || "") || IMAGE_EXT.test(f.name || "");

const SupportUpload = forwardRef(function SupportUpload(
  { sessionKey, subject, level, chapter, onSupportAttached, disabled },
  ref,
) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState(null);
  const [excerpt, setExcerpt] = useState("");
  const fileRef = useRef(null);

  async function readSupport({ kind: itemKind, label, fileUris = [], documentUris = [], text = "" }) {
    const res = await base44.functions.invoke("tutorReadSupport", {
      session_key: sessionKey,
      subject: subject || "",
      level: level || "",
      chapter: chapter || "",
      kind: itemKind,
      label,
      file_uris: fileUris,
      document_uris: documentUris,
      text,
    });
    return res?.data?.support || null;
  }

  // Un fichier peut produire plusieurs lectures (document de plusieurs pages) :
  // tout le contenu est lu, rien n'est coupé à la première page.
  async function readOne(item) {
    const common = { kind: item.kind, label: item.label };

    if (item.text) {
      return [await readSupport({ ...common, text: item.text.slice(0, TEXT_MAX) })];
    }

    const file = item.file;
    if (!file) return [];

    if (isTextFile(file)) {
      const raw = await file.text();
      return [await readSupport({ ...common, text: raw.slice(0, TEXT_MAX) })];
    }

    if (isPdfFile(file)) {
      const supports = [];
      let batch = [];
      let totalPages = 0;
      const flush = async (from, to) => {
        const pending = batch;
        batch = [];
        const fileUris = [];
        for (const image of pending) {
          const uploaded = await base44.integrations.Core.UploadPrivateFile({ file: image });
          if (uploaded?.file_uri) fileUris.push(uploaded.file_uri);
        }
        if (!fileUris.length) return;
        const suffix = totalPages > PAGES_PER_CALL ? ` (p. ${from}-${to})` : "";
        supports.push(await readSupport({ ...common, label: `${item.label}${suffix}`, fileUris }));
      };
      await forEachPdfPageImage(file, async (image, page, pages) => {
        totalPages = pages;
        setProgress(`Lecture page ${page}/${pages}…`);
        batch.push(image);
        if (batch.length >= PAGES_PER_CALL || page === pages) {
          await flush(page - batch.length + 1, page);
        }
      });
      return supports.filter(Boolean);
    }

    if (isImageFile(file)) {
      const image = await imageFileToJpeg(file);
      const uploaded = await base44.integrations.Core.UploadPrivateFile({ file: image });
      if (!uploaded?.file_uri) return [];
      return [await readSupport({ ...common, fileUris: [uploaded.file_uri] })];
    }

    // Tout autre format : le fichier d'origine part tel quel et le serveur en
    // extrait le texte intégral (Word, Excel, PowerPoint, ODT, EPUB, archive).
    const uploaded = await base44.integrations.Core.UploadPrivateFile({ file });
    if (!uploaded?.file_uri) return [];
    return [await readSupport({ ...common, documentUris: [uploaded.file_uri] })];
  }

  async function attach(list) {
    if (!list.length || busy) return;
    setBusy(true);
    setError(null);
    let failed = 0;
    let badFormat = false;
    for (let i = 0; i < list.length; i++) {
      setProgress(`Lecture ${i + 1}/${list.length}…`);
      try {
        const supports = await readOne(list[i]);
        if (supports.length) supports.forEach((support) => onSupportAttached?.(support));
        else failed += 1;
      } catch (e) {
        failed += 1;
        if (String(e?.message || "").includes("FORMAT_NON_LISIBLE")) badFormat = true;
      }
    }
    setBusy(false);
    setProgress("");
    if (badFormat) {
      setError("Cette photo n'a pas pu être ouverte. Envoie-la en JPG ou en PDF.");
    } else if (failed === list.length) {
      setError("Je n'ai pas réussi à lire ce fichier. Reprends la photo bien à plat, nette et entière.");
    } else if (failed > 0) {
      setError(`${failed} fichier(s) n'ont pas pu être lus.`);
    }
    if (!failed) setOpen(false);
  }

  function handleFiles(fileList) {
    const items = Array.from(fileList || []).map((file) => ({ file, label: file.name || "Support" }));
    attach(items);
  }

  // Les images collées (Ctrl+V) et les fichiers déposés arrivent par ici.
  useImperativeHandle(ref, () => ({ addFiles: handleFiles }));

  function addExcerpt() {
    const text = excerpt.trim();
    if (!text) return;
    setExcerpt("");
    attach([{ text, label: text.slice(0, 60) }]);
  }

  return (
    <div className="relative flex-shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={disabled || busy}
        title="Joindre mes supports (tous les formats, plusieurs à la fois)"
        className={`w-9 h-9 rounded-[12px] flex items-center justify-center transition-all border-2 disabled:opacity-40 ${
          open ? "bg-[#7C3AED] text-white border-[#7C3AED]" : "bg-white text-[#7251b8] border-[#D3C5F3] hover:bg-[#F5F0FF]"
        }`}
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paperclip className="w-4 h-4" />}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => !busy && setOpen(false)} />
          <div className="fixed inset-x-3 bottom-20 z-50 rounded-2xl border border-[#E6E1F5] bg-white p-3 shadow-[0_24px_60px_-28px_rgba(42,31,69,0.45)] sm:absolute sm:inset-x-auto sm:bottom-12 sm:left-0 sm:w-[340px]">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#7251b8]">Mes supports</p>
              <button
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-[#9575E8] hover:bg-[#F5F0FF] hover:text-[#2A1F45]"
                aria-label="Fermer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div
              onClick={() => !busy && fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed px-3 py-4 text-center transition ${
                dragging ? "border-[#7C3AED] bg-[#F5F0FF]" : "border-[#DCD6F7] bg-[#FCFBFF] hover:bg-[#F7F4FE]"
              }`}
            >
              <Upload className="w-5 h-5 text-[#7251b8]" />
              <p className="text-xs font-bold text-[#2A1F45]">Dépose tes fichiers ici</p>
              <p className="text-[10px] font-body text-[#8B84A3]">ou clique pour choisir — photo, PDF, Word…</p>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <div className="h-px flex-1 bg-[#EDE9F7]" />
              <span className="text-[10px] font-bold uppercase tracking-wide text-[#B0A8C4]">ou</span>
              <div className="h-px flex-1 bg-[#EDE9F7]" />
            </div>

            <div className="mt-2 space-y-1.5">
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Colle ici un extrait de cours…"
                rows={2}
                className="w-full resize-none rounded-xl border border-[#DCD6F7] bg-[#FCFAFE] p-2 text-xs font-body text-[#2A1F45] outline-none focus:border-[#A685E2]"
              />
              <button
                onClick={addExcerpt}
                disabled={busy || !excerpt.trim()}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DCD6F7] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#7251b8] transition hover:bg-[#F5F0FF] disabled:opacity-40"
              >
                <FileText className="w-3.5 h-3.5" /> Joindre cet extrait
              </button>
            </div>

            {busy && <p className="mt-2 text-[10px] font-body text-[#9575E8]">{progress || "Je lis ton support…"}</p>}
            {error && <p className="mt-2 text-[10px] font-body leading-snug text-rose-600">{error}</p>}
            <p className="mt-2 text-[10px] font-body leading-snug text-[#A9A2BE]">
              Je les lis et je les garde pour la séance. Rien n'est envoyé tant que tu n'écris pas ton message.
            </p>
          </div>
        </>
      )}

      <input
        ref={fileRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
});

export default SupportUpload;