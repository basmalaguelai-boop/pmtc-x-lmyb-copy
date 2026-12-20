import { useEffect, useMemo, useState } from "react";
import { Search, ShieldAlert, UserCheck, UserX, History, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Empty, Loader, Panel, fmtDate, fmtDateTime, Chip } from "./shared";

// Gestion des élèves : comptes réels, recherche, filtres, tri et décisions
// tracées. Aucune conversation privée ni note personnelle n'est exposée.
export default function StudentsTab({ call }) {
  const [rows, setRows] = useState(null);
  const [actions, setActions] = useState([]);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("recent");
  const [target, setTarget] = useState(null);
  const [kind, setKind] = useState("warning");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const d = await call("students");
    if (d.ok) {
      setRows(d.students || []);
      setActions(d.actions || []);
    } else {
      setRows([]);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const levels = useMemo(() => Array.from(new Set((rows || []).map((r) => r.level))).sort(), [rows]);

  const list = useMemo(() => {
    let out = (rows || []).filter((r) => {
      const q = query.trim().toLowerCase();
      if (q && !`${r.name} ${r.email}`.toLowerCase().includes(q)) return false;
      if (level !== "all" && r.level !== level) return false;
      if (status !== "all" && (r.account_status || "active") !== status) return false;
      return true;
    });
    const sorters = {
      recent: (a, b) => (b.last_activity || "").localeCompare(a.last_activity || ""),
      name: (a, b) => a.name.localeCompare(b.name),
      created: (a, b) => new Date(b.created_date) - new Date(a.created_date),
      frequency: (a, b) => b.frequency - a.frequency,
    };
    return out.sort(sorters[sort] || sorters.recent);
  }, [rows, query, level, status, sort]);

  async function submit() {
    if (reason.trim().length < 5) {
      toast.error("La justification doit contenir au moins 5 caractères.");
      return;
    }
    setSaving(true);
    const d = await call("student_action", { target_id: target.id, kind, justification: reason.trim() });
    setSaving(false);
    if (d.ok) {
      toast.success(
        kind === "suspension" ? "Compte suspendu" : kind === "warning" ? "Avertissement envoyé" : "Compte réactivé"
      );
      setTarget(null);
      setReason("");
      load();
    } else {
      toast.error(d.message || "Action impossible");
    }
  }

  if (rows === null) return <Loader text="Chargement des comptes élèves…" />;

  return (
    <div className="space-y-4">
      <Panel
        title={`Comptes élèves (${rows.length})`}
        subtitle="Recherche, filtres et tri sur des données réelles"
        right={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-pink-900/40" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nom ou email…" className="h-8 pl-8 w-44 text-[11px]" />
            </div>
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="h-8 rounded-lg border border-pink-100 px-2 text-[11px] font-semibold text-pink-900">
              <option value="all">Tous niveaux</option>
              {levels.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-8 rounded-lg border border-pink-100 px-2 text-[11px] font-semibold text-pink-900">
              <option value="all">Tous statuts</option>
              <option value="active">Actif</option>
              <option value="suspended">Suspendu</option>
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-8 rounded-lg border border-pink-100 px-2 text-[11px] font-semibold text-pink-900">
              <option value="recent">Activité récente</option>
              <option value="name">Nom</option>
              <option value="created">Inscription</option>
              <option value="frequency">Fréquence</option>
            </select>
          </div>
        }
      >
        {list.length === 0 ? (
          <Empty text="Aucun compte ne correspond à ces filtres." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] uppercase tracking-wide text-pink-900/40">
                  <th className="py-2 pr-2 font-bold">Élève</th>
                  <th className="py-2 px-2 font-bold">Niveau</th>
                  <th className="py-2 px-2 font-bold">Inscription</th>
                  <th className="py-2 px-2 font-bold">Dernière activité</th>
                  <th className="py-2 px-2 font-bold">Connexions</th>
                  <th className="py-2 px-2 font-bold">Fonctionnalités</th>
                  <th className="py-2 px-2 font-bold">Fiches</th>
                  <th className="py-2 px-2 font-bold">Statut</th>
                  <th className="py-2 pl-2 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s.id} className="border-t border-pink-50 align-top">
                    <td className="py-2 pr-2">
                      <p className="text-xs font-bold text-pink-950">{s.name}</p>
                      <p className="text-[10px] text-pink-900/40">{s.email}</p>
                    </td>
                    <td className="py-2 px-2 text-[11px] text-pink-900/70">{s.level}</td>
                    <td className="py-2 px-2 text-[11px] text-pink-900/70">{fmtDate(s.created_date)}</td>
                    <td className="py-2 px-2 text-[11px] text-pink-900/70">{s.last_activity ? fmtDateTime(s.last_activity) : "Jamais"}</td>
                    <td className="py-2 px-2 text-[11px] text-pink-900/70">{s.logins}</td>
                    <td className="py-2 px-2 text-[11px] text-pink-900/70">{s.features_used} · {s.frequency}/j</td>
                    <td className="py-2 px-2 text-[11px] text-pink-900/70">
                      {s.sheets_submitted} <span className="text-pink-900/40">({s.sheets_approved} validées)</span>
                    </td>
                    <td className="py-2 px-2">
                      <Chip tone={s.account_status === "suspended" ? "red" : "green"}>
                        {s.account_status === "suspended" ? "Suspendu" : "Actif"}
                      </Chip>
                      {s.actions_count > 0 && (
                        <p className="text-[9px] text-pink-900/40 mt-1">{s.actions_count} décision(s)</p>
                      )}
                    </td>
                    <td className="py-2 pl-2 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-[10px] gap-1"
                        onClick={() => {
                          setTarget(s);
                          setKind(s.account_status === "suspended" ? "reactivation" : "warning");
                          setReason("");
                        }}
                      >
                        <ShieldAlert className="w-3 h-3" /> Gérer
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Dialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        <DialogContent className="max-w-lg max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-base">
              {target ? `${target.name} · ${target.level}` : ""}
            </DialogTitle>
          </DialogHeader>
          {target && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <Info label="Email" value={target.email} />
                <Info label="Inscrit le" value={fmtDate(target.created_date)} />
                <Info label="Dernière activité" value={target.last_activity ? fmtDateTime(target.last_activity) : "Jamais"} />
                <Info label="Connexions" value={target.logins} />
                <Info label="Fréquence" value={`${target.frequency}/jour`} />
                <Info label="Fiches validées" value={`${target.sheets_approved}/${target.sheets_submitted}`} />
              </div>

              <div className="rounded-xl border border-pink-100 p-3 space-y-2">
                <p className="text-[11px] font-bold text-pink-950">Décision</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { k: "warning", label: "Avertir", icon: ShieldAlert },
                    { k: "suspension", label: "Suspendre", icon: UserX },
                    { k: "reactivation", label: "Réactiver", icon: UserCheck },
                  ].map((o) => (
                    <button
                      key={o.k}
                      onClick={() => setKind(o.k)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                        kind === o.k ? "bg-violet-500 text-white border-violet-500" : "bg-white text-pink-900/70 border-pink-100 hover:bg-pink-50"
                      }`}
                    >
                      <o.icon className="w-3.5 h-3.5" /> {o.label}
                    </button>
                  ))}
                </div>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  placeholder="Justification (obligatoire, conservée dans l'historique et envoyée à l'élève)"
                  className="w-full rounded-xl border border-pink-100 p-2 text-xs text-pink-950 outline-none focus:border-violet-400"
                />
                <Button size="sm" onClick={submit} disabled={saving} className="gap-1 w-full bg-violet-500 hover:bg-violet-600">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserCheck className="w-4 h-4" />}
                  Enregistrer la décision
                </Button>
              </div>

              <div>
                <p className="text-[11px] font-bold text-pink-950 flex items-center gap-1.5 mb-1.5">
                  <History className="w-3.5 h-3.5" /> Historique des décisions
                </p>
                {actions.filter((a) => a.target_user_id === target.id).length === 0 ? (
                  <p className="text-[11px] text-pink-900/40">Aucune décision enregistrée.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {actions
                      .filter((a) => a.target_user_id === target.id)
                      .map((a) => (
                        <li key={a.id} className="rounded-lg bg-pink-50/60 border border-pink-100 px-2.5 py-1.5">
                          <p className="text-[10px] font-bold text-pink-950">
                            {a.action === "warning" ? "Avertissement" : a.action === "suspension" ? "Suspension" : "Réactivation"} · {fmtDateTime(a.created_date)}
                          </p>
                          <p className="text-[10px] text-pink-900/60">{a.justification}</p>
                          <p className="text-[9px] text-pink-900/40">par {a.admin_email}</p>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-lg bg-pink-50/50 border border-pink-100 px-2 py-1.5">
      <p className="text-[9px] uppercase tracking-wide text-pink-900/40 font-bold">{label}</p>
      <p className="text-[11px] font-semibold text-pink-950 break-words">{value}</p>
    </div>
  );
}