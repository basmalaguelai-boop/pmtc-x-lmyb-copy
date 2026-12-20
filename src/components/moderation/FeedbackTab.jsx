import { useEffect, useMemo, useState } from "react";
import { Loader2, MessageCircle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Empty, Loader, Panel, fmtDateTime, Chip } from "./shared";

const REPORT_REASONS = ["bug", "info_incorrecte", "explication_confuse"];

const PRIORITIES = [
  { key: "basse", label: "Basse", tone: "neutral" },
  { key: "moyenne", label: "Moyenne", tone: "yellow" },
  { key: "haute", label: "Haute", tone: "red" },
];

const CATEGORIES = ["contenu", "technique", "suggestion", "experience", "autre"];

// Signalements et suggestions : une seule mécanique de traitement, deux vues.
export default function FeedbackTab({ call, scope = "reports" }) {
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState("open");
  const [busyId, setBusyId] = useState(null);
  const [notes, setNotes] = useState({});

  async function load() {
    const d = await call("feedback");
    setItems(d.items || []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = useMemo(() => {
    if (!items) return [];
    const scoped = items.filter((f) =>
      scope === "reports" ? REPORT_REASONS.includes(f.reason) : !REPORT_REASONS.includes(f.reason)
    );
    if (filter === "open") return scoped.filter((f) => f.status === "pending" || f.status === "reviewed");
    if (filter === "high") return scoped.filter((f) => f.priority === "haute");
    if (filter === "done") return scoped.filter((f) => f.status === "resolved" || f.status === "rejected");
    return scoped;
  }, [items, scope, filter]);

  const topRequests = useMemo(() => {
    if (!items) return [];
    const map = {};
    items
      .filter((f) => !REPORT_REASONS.includes(f.reason))
      .forEach((f) => {
        const key = f.feature || f.category || "Général";
        map[key] = (map[key] || 0) + 1;
      });
    return Object.keys(map).map((k) => ({ key: k, count: map[k] })).sort((a, b) => b.count - a.count).slice(0, 6);
  }, [items]);

  async function save(item, patch) {
    setBusyId(item.id);
    const d = await call("feedback_action", { id: item.id, note: notes[item.id] ?? item.decision_note ?? "", ...patch });
    setBusyId(null);
    if (d.ok) {
      toast.success("Traitement enregistré");
      load();
    } else {
      toast.error(d.message || "Impossible d'enregistrer");
    }
  }

  if (!items) return <Loader text="Chargement des retours élèves…" />;

  return (
    <div className="space-y-4">
      {scope === "feedback" && (
        <Panel title="Améliorations les plus demandées" subtitle="Classement par fonctionnalité citée">
          {topRequests.length === 0 ? (
            <Empty text="Aucune suggestion enregistrée." />
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {topRequests.map((t) => (
                <Chip key={t.key} tone="purple">{t.key} · {t.count}</Chip>
              ))}
            </div>
          )}
        </Panel>
      )}

      <Panel
        title={scope === "reports" ? `Signalements (${list.length})` : `Feedback et suggestions (${list.length})`}
        subtitle="Priorité, classification, décision et historique"
        right={
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-8 rounded-lg border border-pink-100 px-2 text-[11px] font-semibold text-pink-900">
            <option value="open">À traiter</option>
            <option value="high">Priorité haute</option>
            <option value="done">Traités</option>
            <option value="all">Tous</option>
          </select>
        }
      >
        {list.length === 0 ? (
          <Empty text="Rien à traiter dans cette vue." icon={MessageCircle} />
        ) : (
          <div className="space-y-2">
            {list.map((f) => (
              <div key={f.id} className="rounded-xl border border-pink-100 p-3">
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <Chip tone={f.status === "resolved" ? "green" : f.status === "rejected" ? "neutral" : "yellow"}>
                    {f.status === "resolved" ? "Résolu" : f.status === "rejected" ? "Écarté" : f.status === "reviewed" ? "En cours" : "Nouveau"}
                  </Chip>
                  <Chip tone="blue">{f.reason}</Chip>
                  <Chip tone={(PRIORITIES.find((p) => p.key === f.priority) || PRIORITIES[1]).tone}>
                    {f.priority || "moyenne"}
                  </Chip>
                  {f.feature && <Chip tone="purple">{f.feature}</Chip>}
                  <span className="text-[10px] text-pink-900/40 ml-auto">{fmtDateTime(f.created_date)}</span>
                </div>
                {f.message_content && (
                  <p className="text-[11px] text-pink-900/60 italic mb-1">« {f.message_content.slice(0, 240)} »</p>
                )}
                {f.comment && <p className="text-xs text-pink-950 whitespace-pre-wrap">{f.comment}</p>}
                {f.decision_note && (
                  <p className="text-[10px] text-emerald-700 mt-1">Décision : {f.decision_note}{f.resolved_by ? ` — ${f.resolved_by}` : ""}</p>
                )}

                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <select
                    value={f.priority || "moyenne"}
                    onChange={(e) => save(f, { priority: e.target.value })}
                    className="h-7 rounded-lg border border-pink-100 px-1.5 text-[10px] font-semibold text-pink-900"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p.key} value={p.key}>Priorité : {p.label}</option>
                    ))}
                  </select>
                  <select
                    value={f.category || "autre"}
                    onChange={(e) => save(f, { category: e.target.value })}
                    className="h-7 rounded-lg border border-pink-100 px-1.5 text-[10px] font-semibold text-pink-900"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>Classer : {c}</option>
                    ))}
                  </select>
                  <input
                    value={notes[f.id] ?? f.decision_note ?? ""}
                    onChange={(e) => setNotes({ ...notes, [f.id]: e.target.value })}
                    placeholder="Décision / réponse interne"
                    className="h-7 flex-1 min-w-40 rounded-lg border border-pink-100 px-2 text-[10px] text-pink-950 outline-none focus:border-violet-400"
                  />
                  <Button size="sm" variant="outline" className="h-7 text-[10px] gap-1" disabled={busyId === f.id} onClick={() => save(f, { status: "reviewed" })}>
                    {busyId === f.id ? <Loader2 className="w-3 h-3 animate-spin" /> : null} En cours
                  </Button>
                  <Button size="sm" className="h-7 text-[10px] gap-1 bg-emerald-500 hover:bg-emerald-600" disabled={busyId === f.id} onClick={() => save(f, { status: "resolved" })}>
                    <Check className="w-3 h-3" /> Résoudre
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 text-[10px]" disabled={busyId === f.id} onClick={() => save(f, { status: "rejected" })}>
                    Écarter
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}