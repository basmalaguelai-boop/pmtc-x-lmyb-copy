import { useEffect, useMemo, useState } from "react";
import { Loader2, Send, CalendarClock, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Empty, Loader, Panel, fmtDateTime, Chip } from "./shared";

// Annonces aux élèves : aperçu, ciblage par niveau, programmation et historique.
export default function NotificationsTab({ call }) {
  const [history, setHistory] = useState(null);
  const [levels, setLevels] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("all");
  const [level, setLevel] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [sending, setSending] = useState(false);

  async function load() {
    const [n, s] = await Promise.all([call("notifications"), call("students")]);
    setHistory(n.items || []);
    setLevels(Array.from(new Set((s.students || []).map((x) => x.level).filter(Boolean))).sort());
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const batches = useMemo(() => {
    if (!history) return [];
    const map = {};
    history.forEach((n) => {
      const key = n.batch_id || n.id;
      if (!map[key]) {
        map[key] = {
          key,
          title: n.title,
          body: n.body,
          audience: n.audience,
          level: n.level,
          status: n.status,
          scheduled_for: n.scheduled_for,
          date: n.created_date,
          count: 0,
          read: 0,
        };
      }
      map[key].count += 1;
      if (n.read_at) map[key].read += 1;
    });
    return Object.values(map).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [history]);

  async function send() {
    if (title.trim().length < 3 || body.trim().length < 5) {
      toast.error("Renseigne un titre et un message.");
      return;
    }
    if (audience === "level" && !level) {
      toast.error("Choisis un niveau.");
      return;
    }
    setSending(true);
    const d = await call("broadcast", {
      title: title.trim(),
      body: body.trim(),
      audience,
      level,
      scheduled_for: scheduledFor ? new Date(scheduledFor).toISOString() : null,
    });
    setSending(false);
    if (d.ok) {
      toast.success(`${d.sent} destinataire(s) ${d.scheduled ? "programmé(s)" : "notifié(s)"}.`);
      setTitle("");
      setBody("");
      setScheduledFor("");
      load();
    } else {
      toast.error(d.message || "Envoi impossible");
    }
  }

  if (!history) return <Loader text="Chargement des annonces…" />;

  return (
    <div className="space-y-4">
      <Panel title="Nouvelle annonce" subtitle="Diffusion immédiate ou programmée, avec aperçu avant envoi">
        <div className="grid lg:grid-cols-2 gap-3">
          <div className="space-y-2">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre de l'annonce" className="h-9 text-xs" />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              placeholder="Message envoyé aux élèves (aucune donnée personnelle)"
              className="w-full rounded-xl border border-pink-100 p-2 text-xs text-pink-950 outline-none focus:border-violet-400"
            />
            <div className="flex flex-wrap gap-1.5">
              <select value={audience} onChange={(e) => setAudience(e.target.value)} className="h-8 rounded-lg border border-pink-100 px-2 text-[11px] font-semibold text-pink-900">
                <option value="all">Tous les élèves</option>
                <option value="level">Un niveau scolaire</option>
              </select>
              {audience === "level" && (
                <select value={level} onChange={(e) => setLevel(e.target.value)} className="h-8 rounded-lg border border-pink-100 px-2 text-[11px] font-semibold text-pink-900">
                  <option value="">Choisir un niveau…</option>
                  {levels.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              )}
              <input
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="h-8 rounded-lg border border-pink-100 px-2 text-[11px] text-pink-900"
              />
            </div>
            <Button size="sm" onClick={send} disabled={sending} className="gap-1 bg-violet-500 hover:bg-violet-600">
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : scheduledFor ? <CalendarClock className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              {scheduledFor ? "Programmer l'annonce" : "Envoyer maintenant"}
            </Button>
          </div>

          <div className="rounded-2xl border border-pink-100 bg-pink-50/50 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-pink-900/40 mb-2">Aperçu élève</p>
            <div className="rounded-xl bg-white border border-pink-100 p-3">
              <p className="text-xs font-bold text-pink-950 flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-violet-500" />
                {title || "Titre de l'annonce"}
              </p>
              <p className="text-[11px] text-pink-900/70 mt-1 whitespace-pre-wrap">{body || "Le message apparaîtra ici."}</p>
              <p className="text-[9px] text-pink-900/30 mt-2">
                {audience === "all" ? "Tous les élèves" : `Niveau ${level || "…"}`} ·{" "}
                {scheduledFor ? fmtDateTime(scheduledFor) : "immédiat"}
              </p>
            </div>
          </div>
        </div>
      </Panel>

      <Panel title={`Historique des annonces (${batches.length})`} subtitle="Chaque lot indique ses destinataires et ses lectures">
        {batches.length === 0 ? (
          <Empty text="Aucune annonce envoyée pour le moment." />
        ) : (
          <div className="space-y-2">
            {batches.map((b) => (
              <div key={b.key} className="rounded-xl border border-pink-100 px-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-pink-950 truncate">{b.title}</p>
                    <p className="text-[10px] text-pink-900/50 mt-0.5">{b.body}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <Chip tone={b.status === "scheduled" ? "yellow" : "green"}>{b.status === "scheduled" ? "Programmée" : "Envoyée"}</Chip>
                    <p className="text-[9px] text-pink-900/40 mt-1">{fmtDateTime(b.scheduled_for || b.date)}</p>
                  </div>
                </div>
                <p className="text-[10px] text-pink-900/50 mt-1">
                  {b.audience === "all" ? "Tous les élèves" : b.audience === "level" ? `Niveau ${b.level}` : "Élève ciblé"} ·{" "}
                  {b.count} destinataire(s) · {b.read} lu(s)
                </p>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}