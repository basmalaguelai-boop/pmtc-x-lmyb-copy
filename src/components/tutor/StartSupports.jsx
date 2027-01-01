// Supports de la séance, choisis AVANT de démarrer le tuteur :
// plusieurs fichiers, du texte collé et des liens, rassemblés dans une seule
// liste. Chaque élément se retire un par un. La lecture se fait au démarrage.

import { useRef, useState } from "react";
import { Paperclip, FileText, Link2, X, Plus } from "lucide-react";

const MAX_ITEMS = 12;
const TEXT_MAX = 60000;

const uid = () => `sup_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const KIND_ICON = { file: Paperclip, text: FileText, link: Link2 };

function normalizeLink(raw) {
  const value = String(raw || "").trim();
  if (!value) return "";
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  return /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(withScheme) ? withScheme : "";
}

export default function StartSupports({ items, onChange }) {
  const [mode, setMode] = useState(null); // "text" | "link" | null
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  function add(next) {
    if (items.length >= MAX_ITEMS) {
      setError(`Tu peux ajouter jusqu'à ${MAX_ITEMS} supports.`);
      return;
    }
    onChange([...items, ...next].slice(0, MAX_ITEMS));
    setError("");
  }

  function addFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    add(files.map((file) => ({ id: uid(), kind: "file", file, label: file.name || "Support" })));
  }

  function addText() {
    const value = text.trim();
    if (!value) return;
    add([{ id: uid(), kind: "text", text: value.slice(0, TEXT_MAX), label: value.slice(0, 60) }]);
    setText("");
    setMode(null);
  }

  function addLink() {
    const url = normalizeLink(link);
    if (!url) {
      setError("Ce lien n'est pas valide. Colle une adresse complète (https://…).");
      return;
    }
    const host = url.replace(/^https?:\/\//i, "").split("/")[0];
    add([{ id: uid(), kind: "link", url, label: host }]);
    setLink("");
    setMode(null);
  }

  const actions = [
    { id: "file", Icon: Paperclip, label: "Fichiers" },
    { id: "text", Icon: FileText, label: "Texte" },
    { id: "link", Icon: Link2, label: "Lien" },
  ];

  return (
    <div>
      <span className="mb-1.5 block text-[11px] font-semibold text-[#8B84A3] font-body">
        Supports de la séance (facultatif){items.length > 0 ? ` · ${items.length}` : ""}
      </span>

      <div className="flex items-center gap-1.5">
        {actions.map(({ id, Icon, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setError("");
              if (id === "file") fileRef.current?.click();
              else setMode(mode === id ? null : id);
            }}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-2 text-[11.5px] font-bold transition ${
              mode === id
                ? "border-[#A685E2] bg-[#F1ECFD] text-[#5B21B6]"
                : "border-[#E6E1F5] bg-[#FCFBFF] text-[#7251b8] hover:bg-[#F7F4FE]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {mode === "text" && (
        <div className="mt-1.5 space-y-1.5">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Colle ici le texte de ton cours…"
            rows={4}
            className="w-full resize-y rounded-xl border border-[#E6E1F5] bg-white p-2.5 text-xs font-body text-[#2A1F45] outline-none focus:border-[#A685E2]"
          />
          <button
            type="button"
            onClick={addText}
            disabled={!text.trim()}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DCD6F7] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#7251b8] transition hover:bg-[#F5F0FF] disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter ce texte
          </button>
        </div>
      )}

      {mode === "link" && (
        <div className="mt-1.5 flex items-center gap-1.5">
          <input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") addLink(); }}
            placeholder="https://…"
            className="h-9 min-w-0 flex-1 rounded-xl border border-[#E6E1F5] bg-white px-2.5 text-xs font-body text-[#2A1F45] placeholder:text-[#A9A2BE] focus:border-[#A685E2] focus:outline-none"
          />
          <button
            type="button"
            onClick={addLink}
            disabled={!link.trim()}
            className="shrink-0 rounded-xl border border-[#DCD6F7] bg-white px-2.5 py-2 text-[11px] font-bold text-[#7251b8] transition hover:bg-[#F5F0FF] disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {items.length > 0 && (
        <ul className="mt-2 space-y-1">
          {items.map((item) => {
            const Icon = KIND_ICON[item.kind] || Paperclip;
            return (
              <li
                key={item.id}
                className="flex items-center gap-2 rounded-xl border border-[#E6E1F5] bg-[#FCFBFF] px-2.5 py-1.5"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-[#7251b8]" />
                <span className="min-w-0 flex-1 truncate text-[11.5px] font-body text-[#2A1F45]">{item.label}</span>
                <button
                  type="button"
                  onClick={() => onChange(items.filter((x) => x.id !== item.id))}
                  className="shrink-0 rounded-lg p-0.5 text-[#8B84A3] hover:bg-white hover:text-rose-500"
                  aria-label={`Retirer ${item.label}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {error && <p className="mt-1 text-[10.5px] font-body text-[#B4234A]">{error}</p>}

      <input
        ref={fileRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}