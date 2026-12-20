import { useEffect, useState } from "react";
import { AlertTriangle, Cpu, Database, Gauge, ServerCrash, Sparkles, Clock } from "lucide-react";
import { Empty, Panel, StatCard, fmtDateTime, fmtNum, Chip } from "./shared";

// Performance technique et IA : uniquement ce qui est réellement mesuré.
export default function PerformanceTab({ analytics, call }) {
  const [audit, setAudit] = useState(null);

  useEffect(() => {
    call("security").then((d) => setAudit(d.ok ? d : { errors: [] }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!analytics) return <Empty text="Indicateurs techniques indisponibles." />;
  const t = analytics.technical;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Erreurs techniques" value={fmtNum(t.errors)} icon={AlertTriangle} accent="red" />
        <StatCard label="Requêtes IA" value={fmtNum(t.ai_calls)} hint={`${fmtNum(t.ai_failures)} échec(s)`} icon={Sparkles} accent="purple" />
        <StatCard label="Problèmes d'import" value={fmtNum(t.import_issues)} icon={ServerCrash} accent="yellow" />
        <StatCard label="Fichiers stockés" value={fmtNum(t.storage_files)} hint="documents de la bibliothèque" icon={Database} accent="blue" />
        <StatCard label="Temps de chargement" value="—" hint="non instrumenté" icon={Gauge} accent="neutral" />
        <StatCard label="Disponibilité" value="—" hint="non mesurée" icon={Cpu} accent="neutral" />
        <StatCard label="Coût IA" value="—" hint="non disponible" icon={Sparkles} accent="neutral" />
        <StatCard label="Échecs de génération" value={fmtNum(t.ai_failures)} icon={AlertTriangle} accent="yellow" />
      </div>

      <Panel title="Alertes techniques" subtitle="Déclenchées à partir des erreurs réellement enregistrées">
        {!audit ? (
          <p className="text-[11px] text-pink-900/40">Chargement…</p>
        ) : audit.errors.length === 0 ? (
          <Empty text="Aucune erreur technique enregistrée." />
        ) : (
          <ul className="space-y-1.5">
            {audit.errors.map((e) => (
              <li key={e.id} className="rounded-lg border border-rose-100 bg-rose-50/60 px-2.5 py-1.5">
                <p className="text-[11px] font-bold text-rose-700">{e.label || e.feature || "Erreur"}</p>
                <p className="text-[10px] text-rose-900/60">{fmtDateTime(e.created_date)} · {e.user_email || "utilisateur inconnu"}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Limites assumées" subtitle="Aucune valeur inventée">
        <ul className="text-[11px] text-pink-900/60 space-y-1 list-disc pl-4">
          <li>Le temps de chargement, la disponibilité des services et le coût exact des appels IA ne sont pas encore collectés.</li>
          <li>Les erreurs affichées proviennent du journal d'usage applicatif ; les journaux serveur détaillés restent dans le tableau de bord Base44.</li>
          <li>Le stockage est exprimé en nombre de fichiers, pas en octets.</li>
        </ul>
        <div className="flex flex-wrap gap-1.5 mt-2">
          <Chip tone="neutral"><Clock className="w-3 h-3" /> Suivi actif depuis la mise en place</Chip>
        </div>
      </Panel>
    </div>
  );
}