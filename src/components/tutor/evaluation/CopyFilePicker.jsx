import { useRef } from "react";
import { Paperclip, X, FileText, Image as ImageIcon } from "lucide-react";

// Choix des fichiers d'une copie : plusieurs à la fois, photo ou PDF. Aucun
// envoi ici — les fichiers restent en attente jusqu'à la correction.
export default function CopyFilePicker({ label, hint, files = [], onChange, accept = "image/*,application/pdf", multiple = true, disabled }) {
  const ref = useRef(null);

  function add(fileList) {
    const next = Array.from(fileList || []);
    if (!next.length) return;
    onChange?.(multiple ? [...files, ...next].slice(0, 8) : next.slice(0, 1));
  }

  return (
    <div className="rounded-2xl border-2 border-[#EDE9F7] bg-white p-3 transition hover:border-[#DCD2F5]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F2EDFF]">
            <Paperclip className="h-4 w-4 text-[#7C3AED]" />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-sm font-bold leading-tight text-[#2A1F45]">{label}</p>
            {hint ? <p className="mt-0.5 font-body text-[11px] leading-snug text-[#8B7FA8]">{hint}</p> : null}
          </div>
        </div>
        <button
          onClick={() => ref.current?.click()}
          disabled={disabled}
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#2A1F45] px-3 py-2 text-[11px] font-bold text-white transition hover:bg-[#3B2C63] disabled:opacity-40"
        >
          <Paperclip className="h-3.5 w-3.5" /> Ajouter
        </button>
      </div>

      {files.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {files.map((f, i) => {
            const isPdf = /pdf/i.test(f.type || "") || /\.pdf$/i.test(f.name || "");
            const Icon = isPdf ? FileText : ImageIcon;
            return (
              <span
                key={`${f.name}-${i}`}
                className="flex max-w-full items-center gap-1.5 rounded-xl border border-[#E6E1F5] bg-[#FAF8FF] px-2 py-1 text-[11px] font-semibold text-[#4B3F63]"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                <span className="max-w-[150px] truncate">{f.name || "fichier"}</span>
                <button onClick={() => onChange?.(files.filter((_, j) => j !== i))} className="text-[#9575E8] hover:text-[#B91C1C]">
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      <input
        ref={ref}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          add(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}