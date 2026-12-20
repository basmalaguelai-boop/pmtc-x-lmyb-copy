import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle, FileDown, Gamepad2, Image as ImageIcon, Layers, ListOrdered,
  Loader2, PenLine, Undo2, Wand2, X,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import TimelineFrise from "./TimelineFrise";
import TimelineMnemonics from "./TimelineMnemonics";
import { buildFaithfulEvents, emojiFor, parseTimelineText, yearOf } from "@/lib/timelineParse";
import { downloadTimelinePdf, downloadTimelinePng } from "@/lib/timelineExport";

// TimelineBuilder — plein écran. L'élève colle ses dates (avec ou sans
// description) puis choisit : toutes ses dates telles quelles, ou seulement
// les plus importantes regroupées par section. Le contenu affiché reste celui
// de l'élève ; l'IA ne fait que sélectionner, regrouper et simplifier.
export default function TimelineBuilder({ onClose, onUse }) {
  const [raw, setRaw] = useState("");
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(null);
  const [exporting, setExporting] = useState(null);
  const [error, setError] = useState("");
  const [sections, setSections] = useState(null);
  const [fullSections, setFullSections] = useState(null);
  const [view, setView] = useState(null);
  const [mnemonics, setMnemonics] = useState([]);
  const [mnemonicBusy, setMnemonicBusy] = useState(false);
  const [mnemonicError, setMnemonicError] = useState(false);
  const friseRef = useRef(null);

  const entries = parseTimelineText(raw);
  const hasText = entries.some((e) => e.text);

  function reset() {
    setSections(null);
    setFullSections(null);
    setView(null);
    setMnemonics([]);
    setMnemonicError(false);
    setError("");
  }

  async function generateDates() {
    const res = await base44.functions.invoke("buildTimeline", {
      dates: entries.map((e) => e.date),
      topic,
    });
    const data = res?.data || {};
    if (data.error) throw new Error(data.error);
    return data.events || [];
  }

  async function runMnemonics(events) {
    setMnemonicBusy(true);
    setMnemonicError(false);
    try {
      const res = await base44.functions.invoke("buildTimeline", {
        mode: "mnemonics",
        topic,
        entries: events.map((e) => ({ date: e.date, text: e.description || "" })),
      });
      const list = res?.data?.mnemonics || [];
      setMnemonics(list);
      if (!list.length) setMnemonicError(true);
    } catch {
      setMnemonicError(true);
    } finally {
      setMnemonicBusy(false);
    }
  }

  function finish(nextSections, nextView, { keepFull = false } = {}) {
    setSections(nextSections);
    setView(nextView);
    if (keepFull) setFullSections(nextSections);
    const events = nextSections.flatMap((s) => s.events);
    if (events.length) runMnemonics(events);
  }

  async function runAll() {
    if (!entries.length) { setError("Colle au moins une date."); return; }
    setError("");
    setMnemonics([]);
    if (hasText) {
      finish([{ title: "", events: buildFaithfulEvents(entries) }], "all", { keepFull: true });
      return;
    }
    setBusy("all");
    try {
      const events = await generateDates();
      if (!events.length) setError("Aucun événement reconnu. Écris tes dates avec leur description.");
      finish([{ title: "", events }], "all", { keepFull: true });
    } catch {
      setError("La frise n'a pas pu être construite. Réessaie.");
    } finally {
      setBusy(null);
    }
  }

  async function runSections() {
    if (!entries.length) { setError("Colle au moins une date."); return; }
    setBusy("sections");
    setError("");
    setMnemonics([]);
    try {
      let base = entries;
      if (!hasText) {
        const events = await generateDates();
        base = events.map((e) => ({ date: e.date, text: e.description || "" }));
      }
      if (!base.length) { setError("Aucune date exploitable. Vérifie ta liste."); return; }

      const res = await base44.functions.invoke("buildTimeline", { mode: "sections", entries: base, topic });
      const data = res?.data || {};
      if (data.error) throw new Error(data.error);
      const secs = (data.sections || [])
        .filter((s) => s.entries?.length)
        .map((s) => ({ title: s.title, events: buildFaithfulEvents(s.entries) }));

      if (secs.length) finish(secs, "sections");
      else {
        finish([{ title: "", events: buildFaithfulEvents(base) }], "sections");
        setError("Regroupement indisponible : voici toutes tes dates.");
      }
    } catch {
      setError("Le classement par section a échoué. Réessaie ou prends toutes tes dates.");
    } finally {
      setBusy(null);
    }
  }

  async function simplify() {
    if (!fullSections) return;
    setBusy("simplify");
    setError("");
    try {
      const events = fullSections.flatMap((s) => s.events);
      const res = await base44.functions.invoke("buildTimeline", {
        mode: "simplify",
        entries: events.map((e) => ({ date: e.date, text: e.description || "" })),
      });
      const data = res?.data || {};
      if (data.error) throw new Error(data.error);
      const simplified = (data.entries || []).map((e) => ({
        date: e.date,
        year: yearOf(e.date) ?? 0,
        title: "",
        description: e.text,
        emoji: events.find((x) => x.date === e.date)?.emoji || emojiFor(e.text),
        verified: true,
      }));
      setSections([{ title: "", events: simplified }]);
      setView("simplified");
    } catch {
      setError("La version simplifiée n'a pas pu être créée. Réessaie.");
    } finally {
      setBusy(null);
    }
  }

  function restoreFull() {
    if (!fullSections) return;
    setSections(fullSections);
    setView("all");
  }

  async function exportAs(kind) {
    if (!friseRef.current) return;
    setExporting(kind);
    setError("");
    try {
      const slug = (topic || "chronologique").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "chronologique";
      if (kind === "png") await downloadTimelinePng(friseRef.current, `frise-${slug}.png`);
      else await downloadTimelinePdf(friseRef.current, `frise-${slug}.pdf`);
    } catch {
      setError("L'export a échoué. Réessaie.");
    } finally {
      setExporting(null);
    }
  }

  const total = sections?.reduce((n, s) => n + s.events.length, 0) || 0;
  const shownEvents = sections?.flatMap((s) => s.events) || [];

  const errorBox = error ? (
    <div className="flex items-center gap-2 rounded-2xl px-3 py-2" style={{ background: "#FFF4E5", border: "1px solid #F3D9AE" }}>
      <AlertTriangle className="h-4 w-4 shrink-0" style={{ color: "#B07A2E" }} />
      <p className="font-body text-[11.5px]" style={{ color: "#8A6320" }}>{error}</p>
    </div>
  ) : null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: "#FBF7FF" }}>
      <div
        className="flex flex-shrink-0 items-center gap-2 border-b px-4 py-3"
        style={{ background: "linear-gradient(135deg, #F3ECFF, #FFF2F8)", borderColor: "#E6DCF7" }}
      >
        <div className="mr-auto">
          <p className="font-heading text-sm font-bold" style={{ color: "#2A1F45" }}>✨ Ma frise chronologique</p>
          <p className="font-body text-[11px]" style={{ color: "#6D5BA8" }}>Colle ton cours, je construis la frise</p>
        </div>
        <button onClick={onClose} className="rounded-xl p-2 transition hover:bg-black/5" aria-label="Fermer">
          <X className="h-5 w-5" style={{ color: "#6B6480" }} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-4">
          {!sections && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold" style={{ color: "#4B3F72" }}>
                  Tes dates — une par ligne, avec ou sans description
                </label>
                <textarea
                  value={raw}
                  onChange={(e) => setRaw(e.target.value)}
                  rows={14}
                  placeholder={"1913 : La production industrielle américaine dépasse celle du Royaume-Uni\n1914-1918 : Première Guerre mondiale ; l'Europe s'endette\n24 octobre 1929 : Krach boursier à Wall Street"}
                  className="w-full resize-y rounded-2xl border px-3 py-2.5 font-body text-sm leading-relaxed outline-none"
                  style={{ borderColor: "#D9CDF5", color: "#2A1F45", background: "#FFFFFF" }}
                />
                <p className="mt-1 text-[10.5px]" style={{ color: "#8A82A0" }}>
                  {entries.length ? `${entries.length} date${entries.length > 1 ? "s" : ""} détectée${entries.length > 1 ? "s" : ""}.` : "Format : « date : contenu », comme dans ton cours."}
                </p>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold" style={{ color: "#4B3F72" }}>Thème (facultatif)</label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="La crise des années 1930, la guerre froide…"
                  className="w-full rounded-2xl border px-3 py-2 font-body text-sm outline-none"
                  style={{ borderColor: "#D9CDF5", color: "#2A1F45", background: "#FFFFFF" }}
                />
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  onClick={runAll}
                  disabled={!!busy}
                  className="flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-bold text-white transition hover:scale-[1.01] disabled:opacity-70"
                  style={{ background: "linear-gradient(135deg, #7C3AED, #9575E8)" }}
                >
                  {busy === "all" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ListOrdered className="h-4 w-4" />}
                  Toutes mes dates
                </button>
                <button
                  onClick={runSections}
                  disabled={!!busy}
                  className="flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-bold transition hover:scale-[1.01] disabled:opacity-70"
                  style={{ background: "#FFF3D6", border: "1px solid #FFE169", color: "#8A6320" }}
                >
                  {busy === "sections" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Layers className="h-4 w-4" />}
                  Par section — les plus importantes
                </button>
              </div>

              {errorBox}
            </motion.div>
          )}

          {sections && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-body text-[11.5px]" style={{ color: "#6D5BA8" }}>
                  {total} date{total > 1 ? "s" : ""} sur ta frise{sections.length > 1 ? ` · ${sections.length} sections` : ""}
                  {view === "simplified" ? " · version simplifiée" : ""}
                </p>
                <div className="ml-auto flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => exportAs("png")}
                    disabled={!!exporting}
                    className="flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition hover:bg-white disabled:opacity-60"
                    style={{ borderColor: "#D9CDF5", color: "#6D5BA8" }}
                  >
                    {exporting === "png" ? <Loader2 className="h-3 w-3 animate-spin" /> : <ImageIcon className="h-3 w-3" />} Image
                  </button>
                  <button
                    onClick={() => exportAs("pdf")}
                    disabled={!!exporting}
                    className="flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition hover:bg-white disabled:opacity-60"
                    style={{ borderColor: "#D9CDF5", color: "#6D5BA8" }}
                  >
                    {exporting === "pdf" ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileDown className="h-3 w-3" />} PDF
                  </button>
                  <button
                    onClick={reset}
                    className="flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition hover:bg-white"
                    style={{ borderColor: "#D9CDF5", color: "#6D5BA8" }}
                  >
                    <PenLine className="h-3 w-3" /> Modifier
                  </button>
                </div>
              </div>

              {errorBox}

              <div ref={friseRef} className="rounded-3xl p-4" style={{ background: "#FBF7FF" }}>
                <p className="mb-3 font-heading text-base font-bold" style={{ color: "#2A1F45" }}>
                  Ma frise chronologique{topic ? ` — ${topic}` : ""}
                </p>
                <div className="space-y-5">
                  {sections.map((s, i) => (
                    <div key={i} className="space-y-2">
                      {s.title && (
                        <div className="flex items-center gap-2 pt-1">
                          <span className="h-2 w-2 rounded-full" style={{ background: "#A685E2" }} />
                          <p className="font-heading text-sm font-bold" style={{ color: "#2A1F45" }}>{s.title}</p>
                          <span className="font-body text-[10px]" style={{ color: "#8A82A0" }}>{s.events.length} dates</span>
                        </div>
                      )}
                      <TimelineFrise events={s.events} />
                    </div>
                  ))}
                </div>
              </div>

              {view === "all" && (
                <button
                  onClick={simplify}
                  disabled={!!busy}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-bold transition hover:scale-[1.01] disabled:opacity-70"
                  style={{ background: "#F3ECFF", border: "1px solid #D9CDF5", color: "#6D5BA8" }}
                >
                  {busy === "simplify" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                  Version simplifiée pour mémoriser plus vite
                </button>
              )}
              {view === "simplified" && (
                <button
                  onClick={restoreFull}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-bold transition hover:scale-[1.01]"
                  style={{ background: "#F3ECFF", border: "1px solid #D9CDF5", color: "#6D5BA8" }}
                >
                  <Undo2 className="h-4 w-4" /> Revenir au texte complet
                </button>
              )}

              <TimelineMnemonics
                items={mnemonics}
                loading={mnemonicBusy}
                error={mnemonicError}
                onRetry={() => runMnemonics(shownEvents)}
              />

              {onUse && (
                <button
                  onClick={() => onUse(shownEvents)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold text-white transition hover:scale-[1.01]"
                  style={{ background: "linear-gradient(135deg, #7C3AED, #9575E8)" }}
                >
                  <Gamepad2 className="h-4 w-4" /> Jouer avec ces dates
                </button>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}