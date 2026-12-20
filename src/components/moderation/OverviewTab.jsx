import { AlertTriangle, Users, Activity, FileText, MessageCircle, TrendingUp, Clock, ShieldAlert } from "lucide-react";
import { StatCard, Panel, Empty, fmtNum, fmtPct, fmtDateTime, MiniBar, Chip } from "./shared";

// Vue d'ensemble : l'état du centre de contrôle en un écran, uniquement avec
// des chiffres issus de la base (aucune donnée inventée).
export default function OverviewTab({ analytics, onTab }) {
  if (!analytics) return <Empty text="Statistiques indisponibles pour le moment." />;

  const { users, usage, sheets, feedback, planner, technical } = analytics;
  const alerts = [];
  if (sheets.pending > 0) alerts.push({ tone: "yellow", icon: FileText, text: `${sheets.pending} fiche(s) en attente de validation`, tab: "sheets" });
  if (feedback.pending > 0) alerts.push({ tone: "blue", icon: MessageCircle, text: `${feedback.pending} signalement(s) non traité(s)`, tab: "reports" });
  if (feedback.high > 0) alerts.push({ tone: "red", icon: ShieldAlert, text: `${feedback.high} signalement(s) de priorité haute`, tab: "reports" });
  if (technical.errors > 0) alerts.push({ tone: "red", icon: AlertTriangle, text: `${technical.errors} erreur(s) technique(s) enregistrée(s)`, tab: "performance" });
  if (users.inactive > 0) alerts.push({ tone: "neutral", icon: Users, text: `${users.inactive} élève(s) sans activité depuis 30 jours`, tab: "students" });

  const maxLevel = Math.max(1, ...users.by_level.map((l) => l.count));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Élèves inscrits" value={fmtNum(users.students)} hint={`${fmtNum(users.admins)} administrateur(s)`} icon={Users} accent="purple" onClick={() => onTab("students")} />
        <StatCard label="Connectés (15 min)" value={fmtNum(users.active_now)} hint={`${fmtNum(users.active_today)} actifs aujourd'hui`} icon={Activity} accent="green" />
        <StatCard label="Fiches en attente" value={fmtNum(sheets.pending)} hint={`${fmtNum(sheets.approved)} publiées`} icon={FileText} accent="yellow" onClick={() => onTab("sheets")} />
        <StatCard label="Signalements ouverts" value={fmtNum(feedback.pending)} hint={`${fmtNum(feedback.high)} en priorité haute`} icon={MessageCircle} accent="red" onClick={() => onTab("reports")} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Actifs 7 jours" value={fmtNum(users.active_week)} icon={TrendingUp} accent="blue" />
        <StatCard label="Actifs 30 jours" value={fmtNum(users.active_month)} icon={TrendingUp} accent="blue" />
        <StatCard label="Durée moyenne" value={usage.avg_session_minutes ? `${usage.avg_session_minutes} min` : "—"} hint="par session mesurée" icon={Clock} accent="pink" />
        <StatCard label="Sessions planifiées" value={fmtNum(planner.sessions)} hint={`${fmtPct(planner.session_completion_rate)} réalisées`} icon={Activity} accent="purple" onClick={() => onTab("planner")} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="À traiter" subtitle="Priorités calculées sur les données réelles">
          {alerts.length === 0 ? (
            <Empty text="Rien à traiter : aucun signalement, aucune fiche en attente." />
          ) : (
            <ul className="space-y-2">
              {alerts.map((a) => (
                <li key={a.text}>
                  <button
                    onClick={() => onTab(a.tab)}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-pink-50/60 hover:bg-pink-50 border border-pink-100 text-left transition"
                  >
                    <a.icon className="w-4 h-4 text-pink-600 shrink-0" />
                    <span className="text-xs font-semibold text-pink-950 flex-1">{a.text}</span>
                    <Chip tone={a.tone}>Ouvrir</Chip>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Répartition par niveau" subtitle="Élèves inscrits par classe">
          {users.by_level.length === 0 ? (
            <Empty text="Aucun profil élève enregistré." />
          ) : (
            <ul className="space-y-2.5">
              {users.by_level.slice(0, 7).map((l) => (
                <li key={l.level}>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-pink-950 mb-1">
                    <span>{l.level}</span>
                    <span>{fmtNum(l.count)}</span>
                  </div>
                  <MiniBar value={l.count} max={maxLevel} color="#A78BFA" />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Dernière génération de statistiques" subtitle="Les chiffres sont recalculés à chaque ouverture">
        <p className="text-[11px] text-pink-900/60">
          Instantané du {fmtDateTime(analytics.generated_at)} · période analysée : {analytics.days} jours · {fmtNum(usage.events)} événement(s)
          d'usage enregistré(s) depuis la mise en place du suivi.
        </p>
      </Panel>
    </div>
  );
}