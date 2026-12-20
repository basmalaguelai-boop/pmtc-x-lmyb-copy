import { useEffect, useState } from "react";
import { History, ChevronDown, Loader2 } from "lucide-react";
import { listCorrections, signCorrectionPages } from "@/lib/correctionHistory";
import AnnotatedPages from "@/components/tutor/evaluation/AnnotatedPages";
import CopyCorrectionResult from "@/components/tutor/evaluation/CopyCorrectionResult";

const dateFr = (iso) => {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
};

const KIND_LABEL = { copie: "Copie", examen: "Examen", papier: "Papier" };

// Les corrections passées restent consultables : on réouvre la copie annotée et
// le détail exercice par exercice, sans avoir à tout refaire.
export default function CorrectionHistory({ refreshKey = 0, title = "Mes évaluations corrigées" }) {
  const [items, setItems] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [pages, setPages] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    setItems(null);
    listCorrections(20)
      .then((rows) => alive && setItems(rows))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, [refreshKey]);

  async function toggle(rec) {
    if (openId === rec.id) {
      setOpenId(null);
      setPages([]);
      return;
    }
    setOpenId(rec.id);
    setPages([]);
    if (!rec.pages?.length) return;
    setBusy(true);
    try {
      setPages(await signCorrectionPages(rec.pages));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-3xl border border-[#E6E1F5] bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-[#7C3AED]" />
        <p className="font-heading text-sm font-bold text-[#2A1F45]">{title}</p>
        {items?.length > 0 && (
          <span className="rounded-full bg-[#EDE7FB] px-2 py-0.5 text-[10px] font-bold text-[#4C1D95]">{items.length}</span>
        )}
      </div>

      {items === null && (
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#8B7FA8] font-body">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Je charge tes corrections…
        </p>
      )}

      {items?.length === 0 && (
        <p className="mt-2 text-[11px] leading-snug text-[#8B7FA8] font-body">
          Aucune évaluation corrigée pour l'instant. Dès que j'en corrige une, elle apparaît ici.
        </p>
      )}

      <div className="mt-2 space-y-1.5">
        {(items || []).map((rec) => {
          const open = openId === rec.id;
          return (
            <div
              key={rec.id}
              className="overflow-hidden rounded-2xl border border-[#EDE9F7] bg-white transition hover:border-[#DCD2F5] hover:bg-[#FDFCFF]"
            >
              <button onClick={() => toggle(rec)} className="flex w-full items-start gap-2 px-3 py-2.5 text-left">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-heading text-xs font-bold text-[#2A1F45]">{rec.title}</span>
                  <span className="mt-0.5 block font-body text-[10px] text-[#8B7FA8]">
                    {[KIND_LABEL[rec.kind] || "Copie", rec.subject, rec.level, dateFr(rec.corrected_at)].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  {rec.questions_count > 0 && (
                    <span className="rounded-full bg-[#FFF7CC] px-1.5 py-0.5 text-[9px] font-bold text-[#7A5C00]">
                      {rec.to_fix} à revoir
                    </span>
                  )}
                  <ChevronDown className={`h-3.5 w-3.5 text-[#9575E8] transition ${open ? "rotate-180" : ""}`} />
                </span>
              </button>

              {open && (
                <div className="space-y-2 border-t border-[#F0EAFB] p-2.5">
                  {busy && (
                    <p className="flex items-center gap-1.5 text-[11px] text-[#8B7FA8] font-body">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Je réouvre ta copie…
                    </p>
                  )}
                  {pages.length > 0 && (
                    <AnnotatedPages
                      pages={pages}
                      annotations={(rec.result?.questions || []).flatMap((q) => q.annotations || [])}
                    />
                  )}
                  <CopyCorrectionResult result={rec.result} subject={rec.subject} level={rec.level} pageUris={rec.pages || []} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}