import { useEffect, useState } from "react";
import { KeyRound, Loader2, Lock, ShieldCheck, UserPlus, Crown, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SocialLinksConfig from "@/components/moderation/SocialLinksConfig";
import { Empty, Panel, fmtDate, fmtDateTime, Chip } from "./shared";

// Paramètres de sécurité : PIN, verrouillage, équipe, journal d'audit et
// configuration des réseaux sociaux (fonctionnalité existante conservée).
export default function SecurityTab({ call, changePin, onLock, pinIsDefault, pinUpdatedAt, admin }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [audit, setAudit] = useState(null);
  const [users, setUsers] = useState([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("user");
  const [inviting, setInviting] = useState(false);

  async function load() {
    const d = await call("security");
    setAudit(d.ok ? d : { actions: [], logins: [], errors: [] });
    const list = await base44.entities.User.list("-created_date", 100).catch(() => []);
    setUsers(list || []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submitPin() {
    if (!/^\d{6}$/.test(next)) return toast.error("Le nouveau PIN doit contenir 6 chiffres.");
    if (next !== confirm) return toast.error("Les deux saisies ne correspondent pas.");
    setSaving(true);
    const d = await changePin(current, next);
    setSaving(false);
    if (d.ok) {
      toast.success("PIN modifié. Session fermée : reconnecte-toi avec le nouveau PIN.");
      setCurrent("");
      setNext("");
      setConfirm("");
    } else {
      toast.error(d.message || "Modification impossible");
    }
  }

  async function invite(e) {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      await base44.users.inviteUser(inviteEmail.trim(), inviteRole);
      toast.success(`Invitation envoyée à ${inviteEmail.trim()}`);
      setInviteEmail("");
      load();
    } catch (err) {
      toast.error("Erreur lors de l'invitation : " + (err?.message || "réessaie"));
    }
    setInviting(false);
  }

  async function changeRole(id, role) {
    await base44.entities.User.update(id, { role });
    toast.success(`Rôle mis à jour → ${role === "admin" ? "Admin" : "Élève"}`);
    load();
  }

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="Code d'accès" subtitle="Vérifié côté serveur, jamais stocké en clair">
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            <Chip tone={pinIsDefault ? "red" : "green"}>{pinIsDefault ? "PIN initial 676767" : "PIN personnalisé"}</Chip>
            <Chip tone="neutral">Modifié le {pinUpdatedAt ? fmtDate(pinUpdatedAt) : "—"}</Chip>
          </div>
          <div className="space-y-2">
            <Input value={current} onChange={(e) => setCurrent(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="PIN actuel" inputMode="numeric" className="h-9 text-center tracking-[0.4em] text-sm" />
            <Input value={next} onChange={(e) => setNext(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Nouveau PIN (6 chiffres)" inputMode="numeric" className="h-9 text-center tracking-[0.4em] text-sm" />
            <Input value={confirm} onChange={(e) => setConfirm(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Confirmer le nouveau PIN" inputMode="numeric" className="h-9 text-center tracking-[0.4em] text-sm" />
            <Button size="sm" onClick={submitPin} disabled={saving} className="w-full gap-1 bg-violet-500 hover:bg-violet-600">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              Modifier le PIN
            </Button>
            <Button size="sm" variant="outline" onClick={onLock} className="w-full gap-1">
              <Lock className="w-4 h-4" /> Verrouiller l'espace
            </Button>
          </div>
          <p className="text-[10px] text-pink-900/40 mt-2">
            Cinq PIN erronés verrouillent l'espace 15 minutes. La session expire automatiquement après 8 heures.
          </p>
        </Panel>

        <Panel title="Équipe et accès" subtitle="Invitations et rôles (fonctionnalité existante conservée)">
          <form onSubmit={invite} className="flex flex-col sm:flex-row gap-1.5 mb-2">
            <Input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="email@mylfigp.org" className="h-8 flex-1 text-[11px]" required />
            <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="h-8 rounded-lg border border-pink-100 px-2 text-[11px] font-semibold text-pink-900">
              <option value="user">Élève</option>
              <option value="admin">Admin</option>
            </select>
            <Button type="submit" size="sm" disabled={inviting} className="h-8 text-[11px] gap-1">
              {inviting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />} Inviter
            </Button>
          </form>
          <ul className="space-y-1 max-h-52 overflow-y-auto">
            {users.map((u) => (
              <li key={u.id} className="flex items-center gap-2 rounded-lg border border-pink-100 px-2 py-1.5">
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold text-pink-950 truncate">{u.full_name || u.email}</p>
                  <p className="text-[9px] text-pink-900/40 truncate">{u.email}</p>
                </div>
                <Chip tone={u.role === "admin" ? "purple" : "neutral"}>
                  {u.role === "admin" ? <Crown className="w-3 h-3" /> : null} {u.role === "admin" ? "Admin" : "Élève"}
                </Chip>
                {u.email !== admin?.email && (
                  <Button size="sm" variant="ghost" className="h-6 text-[9px] px-1.5" onClick={() => changeRole(u.id, u.role === "admin" ? "user" : "admin")}>
                    {u.role === "admin" ? "Rétrograder" : "Promouvoir"}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Journal d'audit" subtitle="Décisions de modération et connexions récentes">
        {!audit ? (
          <p className="text-[11px] text-pink-900/40">Chargement…</p>
        ) : (
          <div className="grid lg:grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] font-bold text-pink-950 flex items-center gap-1.5 mb-1.5">
                <History className="w-3.5 h-3.5" /> Décisions sur les comptes
              </p>
              {audit.actions.length === 0 ? (
                <Empty text="Aucune décision enregistrée." />
              ) : (
                <ul className="space-y-1 max-h-52 overflow-y-auto">
                  {audit.actions.map((a) => (
                    <li key={a.id} className="rounded-lg bg-pink-50/60 border border-pink-100 px-2 py-1.5">
                      <p className="text-[10px] font-bold text-pink-950">
                        {a.action} · {a.target_email || a.target_name}
                      </p>
                      <p className="text-[9px] text-pink-900/50">{a.justification} — {a.admin_email}, {fmtDateTime(a.created_date)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <p className="text-[11px] font-bold text-pink-950 flex items-center gap-1.5 mb-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Connexions récentes
              </p>
              {audit.logins.length === 0 ? (
                <Empty text="Aucune connexion journalisée." />
              ) : (
                <ul className="space-y-1 max-h-52 overflow-y-auto">
                  {audit.logins.map((l) => (
                    <li key={l.id} className="text-[10px] text-pink-900/60 border-b border-pink-50 py-1">
                      {l.user_email || "—"} · {fmtDateTime(l.created_date)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Panel>

      <Panel title="Configuration" subtitle="Réseaux sociaux affichés aux élèves (conservé)">
        <SocialLinksConfig />
      </Panel>
    </div>
  );
}