import { useState } from "react";
import { jsPDF } from "jspdf";
import { Download, FileSpreadsheet, FileText, Loader2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Panel, fmtNum, fmtPct } from "./shared";

const REPORTS = [
  { key: "hebdo", label: "Rapport hebdomadaire", period: "7 derniers jours" },
  { key: "mensuel", label: "Rapport mensuel", period: "30 derniers jours" },
  { key: "annuel", label: "Rapport annuel", period: "12 derniers mois" },
];

function downloadCSV(rows, filename) {
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(escape).join(";")).join("\r\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Rapports et exports : CSV pour les tableaux, PDF pour les synthèses et la
// présentation institutionnelle (agrégats anonymisés uniquement).
export default function ExportsTab({ analytics, call }) {
  const [kind, setKind] = useState("mensuel");
  const [busy, setBusy] = useState("");

  async function exportStudents() {
    setBusy("students");
    const d = await call("students");
    setBusy("");
    if (!d.ok) return toast.error("Export impossible");
    downloadCSV(
      [
        ["Nom", "Email", "Niveau", "Inscription", "Dernière activité", "Statut", "Connexions", "Fonctionnalités", "Fréquence/jour", "Fiches soumises", "Fiches validées", "Décisions"],
        ...d.students.map((s) => [
          s.name, s.email, s.level, s.creation_date || s.created_date, s.last_activity || "",
          s.account_status, s.logins, s.features_used, s.frequency, s.sheets_submitted, s.sheets_approved, s.actions_count,
        ]),
      ],
      "pmtc-eleves.csv"
    );
    toast.success("Export élèves téléchargé");
  }

  async function exportSheets() {
    setBusy("sheets");
    const d = await call("sheets");
    setBusy("");
    if (!d.ok) return toast.error("Export impossible");
    downloadCSV(
      [
        ["Titre", "Auteur", "Matière", "Chapitre", "Niveau", "Statut", "Soumis le", "Consultations", "Téléchargements"],
        ...d.sheets.map((s) => [
          s.title, s.submitted_by_email || "", s.subject, s.chapter, s.level,
          s.moderation_status || s.status, s.created_date, s.views || 0, s.downloads || 0,
        ]),
      ],
      "pmtc-fiches.csv"
    );
    toast.success("Export fiches téléchargé");
  }

  function exportStats() {
    if (!analytics) return toast.error("Statistiques non chargées");
    downloadCSV(
      [
        ["Indicateur", "Valeur"],
        ["Élèves inscrits", analytics.users.students],
        ["Actifs aujourd'hui", analytics.users.active_today],
        ["Actifs 7 jours", analytics.users.active_week],
        ["Actifs 30 jours", analytics.users.active_month],
        ["Nouveaux sur la période", analytics.users.new_in_period],
        ["Rétention J1 (%)", analytics.retention.d1 ?? ""],
        ["Rétention J7 (%)", analytics.retention.d7 ?? ""],
        ["Rétention J30 (%)", analytics.retention.d30 ?? ""],
        ["Taux d'abandon (%)", analytics.churn.rate],
        ["Durée moyenne de session (min)", analytics.usage.avg_session_minutes],
        ["Sessions planifiées", analytics.planner.sessions],
        ["Fiches en attente", analytics.sheets.pending],
        ["Fiches publiées", analytics.sheets.approved],
        ["Signalements ouverts", analytics.feedback.pending],
        ...analytics.features.map((f) => [`Fonctionnalité · ${f.label}`, f.uses]),
      ],
      "pmtc-statistiques.csv"
    );
    toast.success("Export statistiques téléchargé");
  }

  function buildPdf(institutional) {
    if (!analytics) return toast.error("Statistiques non chargées");
    const report = REPORTS.find((r) => r.key === kind) || REPORTS[1];
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 48;
    let y = 64;

    const line = (text, size = 10, bold = false, color = "#3F2A4D") => {
      if (y > 780) {
        doc.addPage();
        y = 64;
      }
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(size);
      doc.setTextColor(color);
      doc.text(String(text), margin, y);
      y += size + 6;
    };

    doc.setFillColor(252, 231, 243);
    doc.rect(0, 0, 595, 26, "F");

    line(institutional ? "PMTC — Dossier de présentation" : `PMTC — ${report.label}`, 18, true, "#7C3AED");
    line(institutional ? "Prête-moi ton cerveau · statistiques agrégées et anonymisées" : report.period, 10, false, "#6B7280");
    y += 6;
    line("Aucune donnée nominative n'est incluse dans ce document.", 9, false, "#9CA3AF");
    y += 10;

    line("Communauté et engagement", 13, true, "#111827");
    line(`Élèves inscrits : ${fmtNum(analytics.users.students)}`);
    line(`Actifs aujourd'hui / 7 jours / 30 jours : ${fmtNum(analytics.users.active_today)} / ${fmtNum(analytics.users.active_week)} / ${fmtNum(analytics.users.active_month)}`);
    line(`Nouveaux inscrits sur la période : ${fmtNum(analytics.users.new_in_period)}`);
    line(`Rétention J1 / J7 / J30 : ${fmtPct(analytics.retention.d1)} / ${fmtPct(analytics.retention.d7)} / ${fmtPct(analytics.retention.d30)}`);
    line(`Durée moyenne d'une session : ${analytics.usage.avg_session_minutes ? `${analytics.usage.avg_session_minutes} min` : "non mesurée"}`);
    y += 8;

    line("Usages pédagogiques", 13, true, "#111827");
    line(`Sessions de planning planifiées : ${fmtNum(analytics.planner.sessions)}`);
    line(`Taux de réalisation des sessions : ${fmtPct(analytics.planner.session_completion_rate)}`);
    line(`Fiches publiées / en attente : ${fmtNum(analytics.sheets.approved)} / ${fmtNum(analytics.sheets.pending)}`);
    line(`Délai moyen de validation : ${analytics.sheets.avg_validation_days !== null ? `${analytics.sheets.avg_validation_days} j` : "non mesuré"}`);
    y += 8;

    if (!institutional) {
      line("Fonctionnalités (utilisations / élèves uniques)", 13, true, "#111827");
      analytics.features.slice(0, 14).forEach((f) => {
        line(`• ${f.label} : ${fmtNum(f.uses)} utilisations · ${fmtNum(f.users)} élèves · retour ${fmtPct(f.return_rate)}`, 10);
      });
      y += 8;
      line("Répartition par niveau", 13, true, "#111827");
      analytics.users.by_level.forEach((l) => line(`• ${l.level} : ${fmtNum(l.count)} élèves`));
      y += 8;
    }

    line("Qualité et support", 13, true, "#111827");
    line(`Signalements ouverts : ${fmtNum(analytics.feedback.pending)} · traités : ${fmtNum(analytics.feedback.resolved)}`);
    line(`Satisfaction moyenne (notes de session) : ${analytics.feedback.satisfaction ?? "non mesurée"}`);
    y += 16;
    line(`Document généré le ${new Date().toLocaleDateString("fr-FR")} depuis l'espace de modération PMTC.`, 9, false, "#9CA3AF");

    doc.save(institutional ? "pmtc-dossier-institutionnel.pdf" : `pmtc-rapport-${kind}.pdf`);
    toast.success("PDF généré");
  }

  return (
    <div className="space-y-4">
      <Panel title="Rapports périodiques" subtitle="Synthèse prête à partager, à partir des chiffres affichés dans l'espace">
        <div className="flex flex-wrap items-center gap-2">
          <select value={kind} onChange={(e) => setKind(e.target.value)} className="h-9 rounded-xl border border-pink-100 px-2 text-[11px] font-semibold text-pink-900">
            {REPORTS.map((r) => (
              <option key={r.key} value={r.key}>{r.label}</option>
            ))}
          </select>
          <Button size="sm" variant="outline" className="gap-1 text-[11px]" onClick={() => buildPdf(false)}>
            <FileText className="w-4 h-4" /> Générer le PDF
          </Button>
          <Button size="sm" className="gap-1 text-[11px] bg-violet-500 hover:bg-violet-600" onClick={() => buildPdf(true)}>
            <Building2 className="w-4 h-4" /> Dossier institutionnel
          </Button>
        </div>
        <p className="text-[10px] text-pink-900/40 mt-2">
          Le dossier institutionnel ne contient que des statistiques agrégées et anonymisées, utilisable devant la direction,
          les sponsors et les partenaires.
        </p>
      </Panel>

      <Panel title="Exports de données" subtitle="CSV compatible tableur, données réelles uniquement">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" className="gap-1 text-[11px]" onClick={exportStats} disabled={busy !== ""}>
            <FileSpreadsheet className="w-4 h-4" /> Statistiques (CSV)
          </Button>
          <Button size="sm" variant="outline" className="gap-1 text-[11px]" onClick={exportStudents} disabled={busy !== ""}>
            {busy === "students" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Élèves (CSV)
          </Button>
          <Button size="sm" variant="outline" className="gap-1 text-[11px]" onClick={exportSheets} disabled={busy !== ""}>
            {busy === "sheets" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Fiches (CSV)
          </Button>
        </div>
        <p className="text-[10px] text-pink-900/40 mt-2">
          Les exports élèves contiennent des données de suivi pédagogique, pas de contenu privé. Ils sont destinés à
          l'administration de l'établissement.
        </p>
      </Panel>
    </div>
  );
}