import { useEffect, useMemo, useState } from "react";
import { Check, Eye, FileText, Loader2, MessageSquareWarning, Sparkles, X, PenLine, Archive, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Empty, Loader, Panel, fmtDate, fmtDateTime, Chip } from "./shared";

const STATUS = {
  en_attente: { label: "En attente", tone: "yellow" },
  en_verification: { label: "En vérification", tone: "blue" },
  corrections_demandees: { label: "Corrections demandées", tone: "purple" },
  validee: { label: "Validée et publiée", tone: "green" },
  refusee: { label: "Refusée", tone: "red" },
  signalee: { label: "Signalée", tone: "red" },
  archivee: { label: "Archivée", tone: "neutral" },
};

const FILTERS = [
  { key: "attente", label: "À traiter" },
  { key: "all", label: "Toutes" },
  { key: "en_attente", label: "En attente" },
  { key: "en_verification", label: "En vérification" },
  { key: "corrections_demandees", label: "Corrections" },
  { key: "validee", label: "Publiées" },
  { key: "refusee", label: "Refusées" },
  { key: "archivee", label: "Archivées" },
];

export default function SheetsTab({ call }) {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("attente");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [assist, setAssist] = useState(null);
  const [cls, setCls] = useState({ level: "", subject: "", chapter: "" });

  async function load() {
    const d = await call("sheets");
    setData({ sheets: d.sheets || [], quizzes: d.quizzes || [] });
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sheets = useMemo(() => {
    if (!data) return [];
    return data.sheets.filter((s) => {
      const status = s.moderation_status || "en_attente";
      if (filter === "attente" && !["en_attente", "en_verification", "corrections_demandees", "signalee"].includes(status)) return false;
      if (filter !== "attente" && filter !== "all" && status !== filter) return false;
      const q = query.trim().toLowerCase();
      if (q && !`${s.title} ${s.subject} ${s.chapter} ${s.submitted_by_email || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data, filter, query]);

  function open(sheet) {
    setSelected(sheet);
    setNote("");
    setAssist(null);
    setCls({ level: sheet.level || "", subject: sheet.subject || "", chapter: sheet.chapter || "" });
  }

  async function act(kind, extra = {}) {
    if (!selected) return;
    setBusy(true);
    const d = await call("sheet_action", { id: selected.id, kind, note, ...extra });
    setBusy(false);
    if (d.ok) {
      toast.success("Décision enregistrée, élève notifié le cas échéant.");
      setSelected(d.sheet);
      setNote("");
      load();
    } else {
      toast.error(d.message || "Action impossible");
    }
  }

  async function runAssist() {
    if (!selected) return;
    setBusy(true);
    const d = await call("sheet_assist", { id: selected.id });
    setBusy(false);
    if (d.ok) {
      setAssist({ flags: d.flags || [], summary: d.summary || "" });
      setSelected(d.sheet);
    } else {
      toast.error(d.message || "Assistance indisponible");
    }
  }

  async function quizAction(quiz, status) {
    await base44.entities.Quiz.update(quiz.id, { status });
    toast.success(status === "approved" ? "Quiz approuvé" : "Quiz refusé");
    load();
  }

  if (!data) return <Loader text="Chargement des fiches soumises…" />;

  return (
    <div className="space-y-4">
      <Panel
        title="Fiches de révision"
        subtitle="Toute fiche soumise arrive ici avant publication"
        right={
          <div className="flex flex-wrap items-center gap-2">
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Titre, matière, auteur…" className="h-8 w-44 text-[11px]" />
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-8 rounded-lg border border-pink-100 px-2 text-[11px] font-semibold text-pink-900">
              {FILTERS.map((f) => (
                <option key={f.key} value={f.key}>{f.label}</option>
              ))}
            </select>
          </div>
        }
      >
        {sheets.length === 0 ? (
          <Empty text="Aucune fiche ne correspond à ce filtre." icon={FileText} />
        ) : (
          <div className="space-y-2">
            {sheets.map((s) => {
              const st = STATUS[s.moderation_status || "en_attente"] || STATUS.en_attente;
              return (
                <button
                  key={s.id}
                  onClick={() => open(s)}
                  className="w-full text-left rounded-xl border border-pink-100 px-3 py-2.5 hover:bg-pink-50/60 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-pink-950 truncate">{s.title}</p>
                      <p className="text-[10px] text-pink-900/50 mt-0.5">
                        {[s.level, s.subject, s.chapter].filter(Boolean).join(" · ")} · soumis le {fmtDate(s.created_date)}
                        {s.submitted_by_name || s.submitted_by_email ? ` · ${s.submitted_by_name || s.submitted_by_email}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Chip tone={st.tone}>{st.label}</Chip>
                      {s.ai_flags && s.ai_flags.length > 0 && <Chip tone="purple">{s.ai_flags.length} signal(s) IA</Chip>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </Panel>

      <Panel title={`Quiz en attente (${data.quizzes.length})`} subtitle="Modération conservée à l'identique">
        {data.quizzes.length === 0 ? (
          <Empty text="Aucun quiz en attente de validation." />
        ) : (
          <div className="space-y-2">
            {data.quizzes.map((q) => (
              <div key={q.id} className="flex items-center gap-2 rounded-xl border border-pink-100 px-3 py-2">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-pink-950 truncate">{q.title}</p>
                  <p className="text-[10px] text-pink-900/50">{q.level} · {q.subject} · {q.questions?.length || 0} questions</p>
                </div>
                <Button size="sm" variant="outline" className="h-7 text-[10px] gap-1" onClick={() => quizAction(q, "rejected")}>
                  <X className="w-3 h-3" /> Refuser
                </Button>
                <Button size="sm" className="h-7 text-[10px] gap-1" onClick={() => quizAction(q, "approved")}>
                  <Check className="w-3 h-3" /> Approuver
                </Button>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-base">{selected?.title}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <Chip tone={(STATUS[selected.moderation_status || "en_attente"] || STATUS.en_attente).tone}>
                  {(STATUS[selected.moderation_status || "en_attente"] || STATUS.en_attente).label}
                </Chip>
                <Chip tone="neutral">{selected.level}</Chip>
                <Chip tone="neutral">{selected.subject}</Chip>
                <Chip tone="neutral">{selected.chapter}</Chip>
                <Chip tone="blue">{selected.submitted_by_name || selected.submitted_by_email || "Auteur inconnu"}</Chip>
                <Chip tone="neutral">{fmtDate(selected.created_date)}</Chip>
              </div>

              {selected.description && <p className="text-xs text-pink-900/70">{selected.description}</p>}

              {selected.file_url && (
                <div className="rounded-xl border border-pink-100 overflow-hidden">
                  <div className="flex items-center justify-between px-2 py-1 bg-pink-50/60">
                    <span className="text-[10px] font-bold text-pink-900/60">Aperçu du document</span>
                    <a href={selected.file_url} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-violet-600 flex items-center gap-1">
                      Ouvrir <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <iframe src={selected.file_url} title="Aperçu de la fiche" className="w-full h-64 bg-white" />
                </div>
              )}

              {selected.content && (
                <div className="rounded-xl border border-pink-100 p-2 max-h-56 overflow-y-auto">
                  <p className="text-[10px] font-bold text-pink-900/40 mb-1">Contenu intégral</p>
                  <p className="text-xs text-pink-950 whitespace-pre-wrap">{selected.content}</p>
                </div>
              )}

              {(selected.sources || []).length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-pink-900/40 mb-1">Sources</p>
                  <ul className="text-[11px] text-pink-900/70 list-disc pl-4">
                    {selected.sources.map((src, i) => (
                      <li key={i}>{src.label || src.url || JSON.stringify(src)}</li>
                    ))}
                  </ul>
                </div>
              )}

              {(selected.versions || []).length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-pink-900/40 mb-1">Historique des versions</p>
                  <ul className="space-y-1">
                    {selected.versions.map((v, i) => (
                      <li key={i} className="text-[10px] text-pink-900/60">
                        {fmtDateTime(v.date)} · {v.action} · {v.by}{v.note ? ` — ${v.note}` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(selected.internal_notes || []).length > 0 && (
                <div>
                  <p className="text-[10px] font-bold text-pink-900/40 mb-1">Commentaires internes</p>
                  <ul className="space-y-1">
                    {selected.internal_notes.map((n, i) => (
                      <li key={i} className="text-[10px] text-pink-900/60">« {n.text} » — {n.author}, {fmtDateTime(n.date)}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-xl border border-violet-100 bg-violet-50/40 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold text-violet-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Assistance IA (décision humaine)
                  </p>
                  <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={runAssist} disabled={busy}>
                    {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : "Analyser"}
                  </Button>
                </div>
                {(assist?.flags || selected.ai_flags || []).length > 0 ? (
                  <ul className="mt-1.5 space-y-1">
                    {(assist?.flags || selected.ai_flags).map((f, i) => (
                      <li key={i} className="text-[10px] text-violet-900/80">• <b>{f.type}</b> — {f.message}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[10px] text-violet-900/50 mt-1">Aucun signal enregistré pour cette fiche.</p>
                )}
              </div>

              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder="Message à l'élève ou commentaire interne (obligatoire pour un refus)"
                className="w-full rounded-xl border border-pink-100 p-2 text-xs text-pink-950 outline-none focus:border-violet-400"
              />

              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" className="h-8 text-[11px] gap-1 bg-emerald-500 hover:bg-emerald-600" onClick={() => act("approve")} disabled={busy}>
                  <Check className="w-3.5 h-3.5" /> Valider et publier
                </Button>
                <Button size="sm" variant="outline" className="h-8 text-[11px] gap-1" onClick={() => act("request_changes")} disabled={busy}>
                  <PenLine className="w-3.5 h-3.5" /> Corrections
                </Button>
                <Button size="sm" variant="outline" className="h-8 text-[11px] gap-1 text-rose-600" onClick={() => act("reject")} disabled={busy}>
                  <X className="w-3.5 h-3.5" /> Refuser
                </Button>
                <Button size="sm" variant="outline" className="h-8 text-[11px] gap-1" onClick={() => act("verify")} disabled={busy}>
                  <Eye className="w-3.5 h-3.5" /> En vérification
                </Button>
                <Button size="sm" variant="outline" className="h-8 text-[11px] gap-1" onClick={() => act("flag")} disabled={busy}>
                  <MessageSquareWarning className="w-3.5 h-3.5" /> Signaler
                </Button>
                <Button size="sm" variant="outline" className="h-8 text-[11px] gap-1" onClick={() => act("unpublish")} disabled={busy}>
                  <Archive className="w-3.5 h-3.5" /> Retirer
                </Button>
                <Button size="sm" variant="outline" className="h-8 text-[11px] gap-1" onClick={() => act("archive")} disabled={busy}>
                  <Archive className="w-3.5 h-3.5" /> Archiver
                </Button>
                <Button size="sm" variant="ghost" className="h-8 text-[11px]" onClick={() => act("comment")} disabled={busy}>
                  Commentaire interne
                </Button>
              </div>

              <div className="rounded-xl border border-pink-100 p-2.5">
                <p className="text-[11px] font-bold text-pink-950 mb-1.5">Modifier la classification</p>
                <div className="grid grid-cols-3 gap-1.5">
                  <Input value={cls.level} onChange={(e) => setCls({ ...cls, level: e.target.value })} placeholder="Niveau" className="h-8 text-[11px]" />
                  <Input value={cls.subject} onChange={(e) => setCls({ ...cls, subject: e.target.value })} placeholder="Matière" className="h-8 text-[11px]" />
                  <Input value={cls.chapter} onChange={(e) => setCls({ ...cls, chapter: e.target.value })} placeholder="Chapitre" className="h-8 text-[11px]" />
                </div>
                <Button size="sm" variant="outline" className="h-7 mt-1.5 text-[10px]" onClick={() => act("classify", cls)} disabled={busy}>
                  Enregistrer la classification
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}