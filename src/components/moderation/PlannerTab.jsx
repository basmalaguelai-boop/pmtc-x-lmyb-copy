import { CalendarDays, CheckCircle2, Clock, Flag, Sparkles, TrendingUp, Upload } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Empty, Panel, StatCard, fmtNum, fmtPct, MiniBar, Chip } from "./shared";

// Statistiques du planning intelligent : un calendrier piloté par l'IA,
// mesuré sur les plans réellement enregistrés.
export default function PlannerTab({ analytics }) {
  if (!analytics) return <Empty text="Statistiques du planning indisponibles." />;
  const p = analytics.planner;
  const maxSubject = Math.max(1, ...p.subjects.map((s) => s.count));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Élèves avec un planning" value={fmtNum(p.users)} icon={CalendarDays} accent="purple" />
        <StatCard label="Plannings générés" value={fmtNum(p.generations)} hint={`${fmtNum(p.reorganizations)} réorganisation(s)`} icon={Sparkles} accent="pink" />
        <StatCard label="Sessions planifiées" value={fmtNum(p.sessions)} hint={`${fmtNum(p.planned_hours)} h planifiées`} icon={Clock} accent="blue" />
        <StatCard label="Taux de réalisation" value={fmtPct(p.session_completion_rate)} hint={`${fmtNum(p.sessions_done)} session(s) terminée(s)`} icon={CheckCircle2} accent="green" />
        <StatCard label="Devoirs créés" value={fmtNum(p.tasks_created)} icon={Flag} accent="yellow" />
        <StatCard label="Devoirs terminés" value={fmtNum(p.tasks_done)} hint={`${fmtPct(p.completion_rate)} de réalisation`} icon={CheckCircle2} accent="green" />
        <StatCard label="Devoirs en retard" value={fmtNum(p.tasks_overdue)} icon={Clock} accent="red" />
        <StatCard label="Imports de devoirs" value={fmtNum(p.imports)} hint={`${fmtNum(p.errors)} erreur(s) de génération`} icon={Upload} accent="purple" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="Matières les plus travaillées" subtitle="Sessions planifiées, agrégées par matière">
          {p.subjects.length === 0 ? (
            <Empty text="Aucune session planifiée enregistrée." />
          ) : (
            <ul className="space-y-2.5">
              {p.subjects.slice(0, 8).map((s) => (
                <li key={s.subject}>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-pink-950 mb-1">
                    <span>{s.subject}</span>
                    <span>{fmtNum(s.count)}</span>
                  </div>
                  <MiniBar value={s.count} max={maxSubject} color="#A78BFA" />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Contextes d'utilisation" subtitle="Vacances, cours et examens">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-pink-100 bg-pink-50/50 px-3 py-2">
                <p className="text-[10px] uppercase font-bold text-pink-900/40">Pendant les cours</p>
                <p className="text-lg font-heading font-bold text-pink-950">{fmtNum(p.school_sessions)}</p>
              </div>
              <div className="rounded-xl border border-pink-100 bg-amber-50/60 px-3 py-2">
                <p className="text-[10px] uppercase font-bold text-amber-700/60">Pendant les vacances</p>
                <p className="text-lg font-heading font-bold text-amber-900">{fmtNum(p.vacation_sessions)}</p>
              </div>
            </div>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[{ name: "Cours", value: p.school_sessions }, { name: "Vacances", value: p.vacation_sessions }]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#FCE7F3" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 9 }} width={24} allowDecimals={false} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12 }} />
                  <Bar dataKey="value" name="Sessions" fill="#F9A8D4" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Chip tone="purple">Mode Bac : {fmtNum(p.bac_sessions)} épreuve(s)</Chip>
              <Chip tone={p.errors > 0 ? "red" : "neutral"}>{fmtNum(p.errors)} erreur(s)</Chip>
              <Chip tone="neutral">Acceptation IA : non mesurée</Chip>
              <Chip tone="neutral">Coût IA : non disponible</Chip>
            </div>
            <p className="text-[10px] text-pink-900/40">
              Le planning reste un calendrier : aucune conversation n'est mesurée ici. Les taux sont calculés sur les sessions
              réellement enregistrées dans les profils élèves.
            </p>
          </div>
        </Panel>
      </div>

      <Panel title="Lecture des indicateurs" subtitle="Ce qui est mesuré, et ce qui ne l'est pas encore">
        <ul className="text-[11px] text-pink-900/60 space-y-1 list-disc pl-4">
          <li>Les générations et réorganisations proviennent de l'historique du planificateur.</li>
          <li>Le taux de réalisation compare les sessions terminées aux sessions planifiées.</li>
          <li>Le taux d'acceptation des propositions de l'IA et le coût des générations ne sont pas encore instrumentés : aucune valeur n'est inventée.</li>
        </ul>
      </Panel>
    </div>
  );
}