import { useState } from "react";
import { ChevronDown, RotateCcw, Sparkles, AlertTriangle, PencilLine, FileDown } from "lucide-react";
import { downloadCorrectionPdf } from "@/lib/correctionPdf";
import { STATUTS, TYPES_ERREUR } from "@/components/tutor/evaluation/correctionMeta";
import CorrectionTutorChat from "@/components/tutor/evaluation/CorrectionTutorChat";
import CorrectionPointsTable from "@/components/tutor/evaluation/CorrectionPointsTable";
import EvalGridCard from "@/components/tutor/evaluation/EvalGridCard";

// Détail de la correction d'une copie. La copie annotée reste au centre : ce
// panneau ne montre que l'essentiel, et le détail par exercice se déplie.
export default function CopyCorrectionResult({
  result,
  subject,
  level,
  pageUris = [],
  onAskTutor,
  onRectify,
  onRestart,
  restartLabel = "Changer de copie",
}) {
  const [open, setOpen] = useState(false);
  const [ask, setAsk] = useState(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  if (!result) return null;

  async function downloadPdf() {
    setPdfBusy(true);
    try {
      await downloadCorrectionPdf({
        result,
        subject,
        level,
        title: subject || "Ma copie",
        fileName: `correction-${subject || "copie"}`,
      });
    } finally {
      setPdfBusy(false);
    }
  }

  const questions = result.questions || [];
  const counts = questions.reduce((acc, q) => {
    acc[q.statut] = (acc[q.statut] || 0) + 1;
    return acc;
  }, {});
  const toFix = questions.filter((q) => q.statut !== "juste");
  const notions = toFix.map((q) => q.explication || q.correction).filter(Boolean).slice(0, 3);

  return (
    <div className="space-y-2">
      <EvalGridCard grille={result.grille} />

      <div className="flex flex-wrap items-center gap-1.5">
        {Object.entries(counts).map(([statut, n]) => {
          const s = STATUTS[statut] || STATUTS.incomplet;
          return (
            <span
              key={statut}
              className="rounded-full border px-2 py-0.5 text-[10px] font-bold"
              style={{ color: s.color, background: s.bg, borderColor: s.border }}
            >
              {n} {s.label.toLowerCase()}
            </span>
          );
        })}
        <button
          onClick={() => setOpen((v) => !v)}
          className="ml-auto flex items-center gap-1 rounded-xl border-2 border-[#DCD6F7] bg-white px-2.5 py-1 text-[11px] font-bold text-[#7251b8] hover:bg-[#F5F0FF]"
        >
          Détail par exercice
          <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* La correction est proposée en PDF dès qu'elle est prête — y compris
          après avoir rectifié la transcription et relancé la correction. */}
      <button
        onClick={downloadPdf}
        disabled={pdfBusy}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2A1F45] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#3B2C63] disabled:opacity-50"
      >
        <FileDown className="h-3.5 w-3.5" /> {pdfBusy ? "Je prépare le PDF…" : "Télécharger ma correction en PDF"}
      </button>

      {open && (
        <div className="space-y-1.5">
          {questions.map((q) => {
            const s = STATUTS[q.statut] || STATUTS.incomplet;
            return (
              <div key={q.numero} className="rounded-xl border p-2" style={{ background: s.bg, borderColor: s.border }}>
                <div className="flex flex-wrap items-center gap-1">
                  <p className="text-[11px] font-bold" style={{ color: s.color }}>
                    Exercice {q.numero} · {s.label}
                  </p>
                  {TYPES_ERREUR[q.type_erreur] && (
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                      style={{ color: TYPES_ERREUR[q.type_erreur].color, background: TYPES_ERREUR[q.type_erreur].bg }}
                    >
                      {TYPES_ERREUR[q.type_erreur].label}
                    </span>
                  )}
                </div>
                <div className="mt-1">
                  <CorrectionPointsTable exercice={q} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(result.bilan?.erreurs_recurrentes?.length > 0 || result.bilan?.notions_a_revoir?.length > 0) && (
        <div className="rounded-2xl border-2 border-[#DCD6F7] bg-white p-2.5">
          {result.bilan?.erreurs_recurrentes?.length > 0 && (
            <p className="text-[11px] leading-snug text-[#4B3F63] font-body">
              <strong>Erreurs récurrentes :</strong> {result.bilan.erreurs_recurrentes.join(" · ")}
            </p>
          )}
          {result.bilan?.notions_a_revoir?.length > 0 && (
            <p className="mt-0.5 text-[11px] leading-snug text-[#4B3F63] font-body">
              <strong>À revoir :</strong> {result.bilan.notions_a_revoir.join(" · ")}
            </p>
          )}
        </div>
      )}

      {result.limites?.length > 0 && (
        <div className="flex items-start gap-1.5 rounded-xl border-2 border-amber-200 bg-amber-50 p-2">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-600" />
          <p className="text-[10px] leading-snug text-amber-800 font-body">
            À revérifier avec ton professeur : {result.limites.join(" · ")}
          </p>
        </div>
      )}

      {result.problemes?.length > 0 && (
        <p className="text-[10px] leading-snug text-[#8B7FA8] font-body">{result.problemes.join(" · ")}</p>
      )}

      <CorrectionTutorChat result={result} subject={subject} level={level} pageUris={pageUris} autoPrompt={ask} />

      <div className="flex flex-wrap gap-1.5">
        {notions.length > 0 && (
          <button
            onClick={() =>
              setAsk({
                text: `Reprends avec moi ces points de mon évaluation, en repartant de la règle : ${notions.join(" ; ")}`,
                key: Date.now(),
              })
            }
            className="flex min-w-[180px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-3 py-2 text-xs font-bold text-white hover:bg-[#6D28D9]"
          >
            <Sparkles className="h-3.5 w-3.5" /> Reprendre avec le tuteur
          </button>
        )}
        {onRectify && (
          <button
            onClick={onRectify}
            className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#DCD6F7] bg-white px-3 py-2 text-xs font-bold text-[#7251b8] hover:bg-[#F5F0FF]"
          >
            <PencilLine className="h-3.5 w-3.5" /> Rectifier ma transcription
          </button>
        )}
        {onRestart && (
          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#DCD6F7] bg-white px-3 py-2 text-xs font-bold text-[#2A1F45] hover:bg-[#F5F0FF]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> {restartLabel}
          </button>
        )}
      </div>
    </div>
  );
}