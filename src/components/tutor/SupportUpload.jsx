import { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Paperclip, Loader2, Image as ImageIcon, FileText, X } from "lucide-react";
import { forEachPdfPageImage, imageFileToJpeg } from "@/lib/copyImages";

// Supports de l'élève : plusieurs fichiers à la fois, de types différents
// (photos, PDF, texte) et/ou un extrait collé. Chaque support est lu en
// transcription stricte et enregistré pour la séance ; RIEN n'est envoyé au
// tuteur ici — il part avec le message que l'élève écrit lui-même.
// L'élève ne choisit aucune catégorie : le lecteur reconnaît lui-même la nature
// du support (énoncé, document ou extrait de cours).

// Aucun format n'est refusé : un fichier texte est lu tel quel, une photo ou un
// PDF devient une image par page, et tout le reste (Word, Excel, PowerPoint,
// ODT, EPUB, archive…) part au serveur qui en extrait le texte intégral.
// Aucune limite de pages : un document entier est lu, page après page.
const PAGES_PER_CALL = 12;
const TEXT_MAX = 60000;

const TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|xml|html?|xhtml|tex|rtf|srt|vtt|log|svg|py|js|jsx|ts|tsx|css|ya?ml)$/i;
const PDF_EXT = /\.pdf$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif|tiff?)$/i;

const isTextFile = (f) => /^text\//i.test(f.type || "") || /(json|xml|javascript|csv)/i.test(f.type || "") || TEXT_EXT.test(f.name || "");
const isPdfFile = (f) => /pdf/i.test(f.type || "") || PDF_EXT.test(f.name || "");
const isImageFile = (f) => /^image\//i.test(f.type || "") || IMAGE_EXT.test(f.name || "");

export default function SupportUpload({ sessionKey, subject, level, chapter, onSupportAttached, disabled }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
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

    // PDF : toutes les pages, sans aucune limite. Chaque page devient une image
    // JPEG (le modèle ne lit pas un PDF brut), lue par lots de 12.
    if (isPdfFile(file)) {
      const supports = [];
      let batch = [];
      let totalPages = 0;
      const flush = async (from, to) => {
        const pending = batch;
        batch = [];
        const fileUris = [];
        for (const image of pending) {
          // Le support reste privé : il n'est lu que par le tuteur de cette séance.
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
          open ? "bg-[#7C3AED] text-white border-[#7C3AED]" : "bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100"
        }`}
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paperclip className="w-4 h-4" />}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => !busy && setOpen(false)} />
          <div className="absolute bottom-12 left-0 z-50 w-80 bg-white rounded-2xl shadow-2xl border-2 border-[#DCD6F7] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold text-[#9575E8] uppercase tracking-wide">Mes supports</p>
              <button onClick={() => setOpen(false)} className="text-[#9575E8] hover:text-[#2A1F45]">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl bg-[#F5F0FF] text-[#2A1F45] text-xs font-bold hover:bg-[#DCD6F7] transition disabled:opacity-50"
            >
              <ImageIcon className="w-4 h-4 text-[#7251b8]" /> Tous les fichiers
              <span className="ml-auto text-[10px] font-normal text-[#9575E8]">photo, PDF, Word…</span>
            </button>

            <div className="border-t border-[#F5F0FF] pt-2 space-y-1.5">
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Ou colle ici un extrait de cours…"
                rows={3}
                className="w-full text-xs font-body p-2 rounded-xl border-2 border-[#D3C5F3] focus:outline-none focus:border-[#BCA6F1] resize-none"
              />
              <button
                onClick={addExcerpt}
                disabled={busy || !excerpt.trim()}
                className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white text-[#7251b8] text-[11px] font-bold border-2 border-[#DCD6F7] hover:bg-[#F5F0FF] transition disabled:opacity-40"
              >
                <FileText className="w-3.5 h-3.5" /> Joindre cet extrait
              </button>
            </div>

            {busy && <p className="text-[10px] text-[#9575E8] font-body">{progress || "Je lis ton support…"}</p>}
            {error && <p className="text-[10px] text-rose-600 font-body leading-snug">{error}</p>}
            <p className="text-[10px] text-slate-400 font-body leading-snug">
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
}