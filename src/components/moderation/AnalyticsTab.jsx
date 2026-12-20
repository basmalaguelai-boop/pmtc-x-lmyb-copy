import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChevronDown, ChevronUp, Search, Users, Clock, Repeat, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { StatCard, Panel, Empty, Loader, fmtNum, fmtPct, MiniBar, Chip } from "./shared";

const PERIODS = [
  { days: 7, label: "7 jours" },
  { days: 30, label: "30 jours" },
  { days: 90, label: "90 jours" },
];

const SORTS = [
  { key: "uses", label: "Utilisations" },
  { key: "users", label: "Élèves uniques" },
  { key: "avg_minutes", label: "Temps moyen" },
  { key: "return_rate", label: "Taux de retour" },
];

export default function AnalyticsTab({ analytics, days, onDays, loading }) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("uses");
  const [openKey, setOpenKey] = useState(null);

  const features = useMemo(() => {
    if (!analytics) return [];
    const list = analytics.features.filter(
      (f) => !query.trim() || f.label.toLowerCase().includes(query.trim().toLowerCase())
    );
    return list.slice().sort((a, b) => (b[sortKey] || 0) - (a[sortKey] || 0));
  }, [analytics, query, sortKey]);

  if (!analytics) return <Loader />;

  const { users, usage, retention, churn, features: allFeatures } = analytics;
  const maxHour = Math.max(1, ...usage.by_hour.map((h) => h.count));
  const maxWeekday = Math.max(1, ...usage.by_weekday.map((d) => d.count));
  const maxFeature = Math.max(1, ...allFeatures.map((f) => f.uses));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl bg-white border border-pink-100 p-1">
          {PERIODS.map((p) => (
            <button
              key={p.days}
              onClick={() => onDays(p.days)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                days === p.days ? "bg-violet-500 text-white" : "text-pink-900/60 hover:bg-pink-50"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        {loading && <span className="text-[11px] text-pink-900/50">Recalcul…</span>}
        <span className="text-[11px] text-pink-900/40 ml-auto">
          {fmtNum(usage.events)} événement(s) analysé(s)
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Actifs aujourd'hui" value={fmtNum(users.active_today)} icon={Users} accent="green" />
        <StatCard label="Actifs 7 jours" value={fmtNum(users.active_week)} icon={Users} accent="blue" />
        <StatCard label="Actifs 30 jours" value={fmtNum(users.active_month)} icon={Users} accent="purple" />
        <StatCard label="Nouveaux sur la période" value={fmtNum(users.new_in_period)} icon={Users} accent="pink" />
        <StatCard label="Durée moyenne" value={usage.avg_session_minutes ? `${usage.avg_session_minutes} min` : "—"} icon={Clock} accent="pink" />
        <StatCard label="Connexions" value={fmtNum(usage.connections)} hint={`${usage.connections_per_user} par élève`} icon={Repeat} accent="blue" />
        <StatCard label="Rétention J1 / J7 / J30" value={`${fmtPct(retention.d1)} / ${fmtPct(retention.d7)}`} hint={`J30 : ${fmtPct(retention.d30)}`} icon={Repeat} accent="green" />
        <StatCard label="Abandon" value={fmtPct(churn.rate)} hint={`${fmtNum(churn.inactive)} élève(s) inactifs 30 j`} icon={AlertTriangle} accent="red" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="Évolution des inscriptions" subtitle="Comptes élèves créés par jour">
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={users.signups}>
                <defs>
                  <linearGradient id="signupFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F472B6" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#F472B6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#FCE7F3" />
                <XAxis dataKey="date" tick={{ fontSize: 9 }} tickFormatter={(v) => String(v).slice(5)} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 9 }} allowDecimals={false} width={24} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                <Area type="monotone" dataKey="count" name="Inscriptions" stroke="#EC4899" strokeWidth={2} fill="url(#signupFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Engagement" subtitle="Élèves actifs et événements par jour">
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={usage.engagement}>
                <CartesianGrid strokeDasharray="3 3" stroke="#FCE7F3" />
                <XAxis dataKey="date" tick={{ fontSize: 9 }} tickFormatter={(v) => String(v).slice(5)} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 9 }} allowDecimals={false} width={24} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                <Line type="monotone" dataKey="users" name="Élèves actifs" stroke="#8B5CF6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="events" name="Événements" stroke="#F59E0B" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Heures de forte fréquentation" subtitle="Événements par heure (UTC)">
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usage.by_hour}>
                <XAxis dataKey="hour" tick={{ fontSize: 8 }} interval={2} />
                <YAxis tick={{ fontSize: 9 }} width={24} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} labelFormatter={(h) => `${h}h`} />
                <Bar dataKey="count" name="Événements" fill="#A78BFA" radius={[4, 4, 0, 0]}>
                  {usage.by_hour.map((h) => (
                    <Cell key={h.hour} fill={h.count === maxHour && h.count > 0 ? "#7C3AED" : "#DDD6FE"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Jours de forte fréquentation" subtitle="Événements par jour de semaine">
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usage.by_weekday}>
                <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 9 }} width={24} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                <Bar dataKey="count" name="Événements" fill="#F9A8D4" radius={[4, 4, 0, 0]}>
                  {usage.by_weekday.map((d) => (
                    <Cell key={d.day} fill={d.count === maxWeekday && d.count > 0 ? "#DB2777" : "#FBCFE8"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel
        title="Analyse détaillée des fonctionnalités"
        subtitle="Toute nouvelle fonctionnalité suivie apparaît automatiquement ici"
        right={
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-pink-900/40" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrer…"
                className="h-8 pl-8 w-36 text-[11px]"
              />
            </div>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value)}
              className="h-8 rounded-lg border border-pink-100 bg-white px-2 text-[11px] font-semibold text-pink-900"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  Trier : {s.label}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {features.length === 0 ? (
          <Empty text="Aucune utilisation enregistrée pour ce filtre." />
        ) : (
          <div className="space-y-1.5">
            {features.map((f) => (
              <div key={f.key} className="rounded-xl border border-pink-100 overflow-hidden">
                <button
                  onClick={() => setOpenKey(openKey === f.key ? null : f.key)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-pink-50/60 transition text-left"
                >
                  <span className="flex-1 min-w-0">
                    <span className="block text-xs font-bold text-pink-950 truncate">{f.label}</span>
                    <span className="block text-[10px] text-pink-900/50">
                      {fmtNum(f.users)} élève(s) · {fmtPct(f.share)} des inscrits · {f.avg_minutes || 0} min en moyenne
                    </span>
                  </span>
                  <span className="w-20 shrink-0">
                    <MiniBar value={f.uses} max={maxFeature} color="#A78BFA" />
                  </span>
                  <span className="w-12 text-right text-xs font-bold text-pink-950 shrink-0">{fmtNum(f.uses)}</span>
                  {openKey === f.key ? <ChevronUp className="w-4 h-4 text-pink-400" /> : <ChevronDown className="w-4 h-4 text-pink-400" />}
                </button>
                {openKey === f.key && (
                  <div className="px-3 pb-3 pt-1 bg-pink-50/40 border-t border-pink-100">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                      <Metric label="Utilisations" value={fmtNum(f.uses)} />
                      <Metric label="Élèves uniques" value={fmtNum(f.users)} />
                      <Metric label="Taux de retour" value={fmtPct(f.return_rate)} />
                      <Metric label="Abandon" value={fmtPct(f.drop_rate)} />
                      <Metric label="Temps moyen" value={`${f.avg_minutes || 0} min`} />
                      <Metric label="Erreurs" value={fmtNum(f.errors)} />
                      <Metric label="Signalements" value={fmtNum(f.reports)} />
                      <Metric label="Résolus" value={fmtNum(f.resolved_reports)} />
                    </div>
                    {f.by_day.length > 0 ? (
                      <div className="h-24">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={f.by_day}>
                            <XAxis dataKey="date" tick={{ fontSize: 8 }} tickFormatter={(v) => String(v).slice(5)} interval="preserveStartEnd" />
                            <YAxis tick={{ fontSize: 8 }} width={20} allowDecimals={false} />
                            <Tooltip contentStyle={{ fontSize: 10, borderRadius: 10 }} />
                            <Bar dataKey="count" name="Utilisations" fill="#F9A8D4" radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-[10px] text-pink-900/40">Aucune utilisation sur la période.</p>
                    )}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <Chip tone="purple">Clé : {f.key}</Chip>
                      {f.errors > 0 && <Chip tone="red">{f.errors} erreur(s)</Chip>}
                      {f.uses === 0 && <Chip tone="neutral">Aucun usage mesuré</Chip>}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-lg bg-white border border-pink-100 px-2 py-1.5">
      <p className="text-[9px] uppercase tracking-wide text-pink-900/40 font-bold">{label}</p>
      <p className="text-xs font-bold text-pink-950">{value}</p>
    </div>
  );
}