import { useRef, useState } from "react";
import { Loader2, Paperclip, Link2, X, CheckCircle2, AlertTriangle } from "lucide-react";
import { readCourseFile, readCourseLink } from "@/lib/courseSource";

// Le cours que l'élève apporte, dans le format qu'il veut : texte collé,
// photos, PDF, fichier texte ou lien (page, PDF en ligne, vidéo). Tout est
// ramené à un seul texte de cours que le générateur d'évaluation utilise.

const compose = (typed, list) =>
  [typed.trim(), ...list.map((s) => (s.text || "").trim())].filter(Boolean).join("\n\n");

const newId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

export default function CourseSourceInput({ value = "", onChange }) {
  const [typed, setTyped] = useState(value || "");
  const [sources, setSources] = useState([]);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  function commit(nextTyped, nextSources) {
    setTyped(nextTyped);
    setSources(nextSources);
    onChange?.(compose(nextTyped, nextSources));
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length || busy) return;
    setBusy(true);
    let list = [...sources];
    for (const file of files) {
      const item = { id: newId(), label: file.name || "Fichier", status: "lecture", text: "" };
      list = [...list, item];
      commit(typed, list);
      try {
        const text = await readCourseFile(file);
        list = list.map((s) => (s.id === item.id ? { ...s, status: "lu", text } : s));
      } catch (e) {
        list = list.map((s) =>
          s.id === item.id ? { ...s, status: "erreur", error: String(e?.message || "Lecture impossible.") } : s,
        );
      }
      commit(typed, list);
    }
    setBusy(false);
  }

  async function addLink() {
    const url = link.trim();
    if (!url || busy) return;
    setBusy(true);
    setLink("");
    const item = { id: newId(), label: url, status: "lecture", text: "" };
    let list = [...sources, item];
    commit(typed, list);
    try {
      const text = await readCourseLink(url);
      list = list.map((s) => (s.id === item.id ? { ...s, status: "lu", text } : s));
    } catch (e) {
      list = list.map((s) =>
        s.id === item.id ? { ...s, status: "erreur", error: String(e?.message || "Lecture impossible.") } : s,
      );
    }
    commit(typed, list);
    setBusy(false);
  }

  function remove(id) {
    commit(typed, sources.filter((s) => s.id !== id));
  }

  const words = compose(typed, sources).trim() ? compose(typed, sources).trim().split(/\s+/).length : 0;

  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wide text-[#8B7FA8]">Mon cours (facultatif)</p>
      <p className="text-[10px] leading-snug text-[#8B7FA8] font-body">
        Colle ton cours, dépose un PDF, des photos ou un fichier texte, ou donne un lien : le sujet ne portera que sur ce que tu as appris.
      </p>

      <textarea
        value={typed}
        onChange={(e) => commit(e.target.value, sources)}
        rows={3}
        placeholder="Colle ici ton cours, tes définitions ou les notions vues en classe…"
        className="mt-1 w-full resize-none rounded-xl border-2 border-[#D3C5F3] bg-white p-2.5 text-[11px] font-body text-[#2A1F45] placeholder:text-[#A9A2BE] focus:border-[#BCA6F1] focus:outline-none"
      />

      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="flex items-center gap-1 rounded-lg border border-[#E6E1F5] bg-white px-2 py-1 text-[11px] font-semibold font-body text-[#4B4560] transition hover:bg-[#F7F4FE] disabled:opacity-50"
        >
          <Paperclip className="h-3 w-3 text-[#7251b8]" /> PDF, photos, fichier texte
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/*,application/pdf,text/plain,.txt,.md,.csv"
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <div className="mt-1 flex items-center gap-1.5">
        <div className="flex min-w-0 flex-1 items-center gap-1 rounded-lg border border-[#E6E1F5] bg-white px-2">
          <Link2 className="h-3 w-3 shrink-0 text-[#7251b8]" />
          <input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addLink();
              }
            }}
            placeholder="Lien d'une vidéo, d'une page ou d'un PDF…"
            className="h-8 w-full min-w-0 bg-transparent text-[11px] font-body text-[#2A1F45] placeholder:text-[#A9A2BE] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={addLink}
          disabled={busy || !link.trim()}
          className="shrink-0 rounded-lg border border-[#E6E1F5] bg-white px-2 py-1.5 text-[11px] font-semibold font-body text-[#4B4560] transition hover:bg-[#F7F4FE] disabled:opacity-50"
        >
          Lire
        </button>
      </div>

      {sources.length > 0 && (
        <div className="mt-1.5 space-y-1">
          {sources.map((s) => (
            <div
              key={s.id}
              className="flex items-start gap-1.5 rounded-lg border border-[#E6E1F5] bg-white px-2 py-1"
            >
              {s.status === "lecture" && <Loader2 className="mt-0.5 h-3 w-3 shrink-0 animate-spin text-[#9575E8]" />}
              {s.status === "lu" && <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />}
              {s.status === "erreur" && <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-600" />}
              <span className="min-w-0 flex-1 text-[10px] leading-snug font-body text-[#4B4560]">
                <span className="block truncate font-semibold">{s.label}</span>
                {s.status === "lecture" && <span className="text-[#8B7FA8]">Je lis ce support…</span>}
                {s.status === "lu" && (
                  <span className="text-emerald-700">Lu — {(s.text || "").split(/\s+/).length} mots</span>
                )}
                {s.status === "erreur" && <span className="text-amber-700">{s.error}</span>}
              </span>
              <button
                type="button"
                onClick={() => remove(s.id)}
                className="shrink-0 text-[#A9A2BE] transition hover:text-rose-600"
                aria-label="Retirer ce support"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {words > 0 && <p className="mt-1 text-[10px] font-body text-emerald-700">{words} mots — le sujet suivra ton cours.</p>}
    </div>
  );
}