import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, RefreshCw, Lightbulb, Eye, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { getChapterStageContent } from "@/lib/chapterCampaign";
import SourcesRow from "@/components/tutor/SourcesRow";

// Étape 3 — Défi : exercices plus difficiles, indice puis correction détaillée.
export default function CampaignChallenge({ subject, level, chapter, language = "", onDone, onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tries, setTries] = useState(0);
  const [shown, setShown] = useState({});
  const [hint, setHint] = useState({});

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    getChapterStageContent({ subject, level, chapter, stage: "defi", language })
      .then((res) => { if (alive) setData(res); })
      .catch(() => { if (alive) setError(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [subject, level, chapter?.id, language, tries]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Loader2 className="w-10 h-10 animate-spin text-[#D97706]" />
        <p className="text-sm font-body text-muted-foreground">Préparation du défi sur « {chapter?.title} »…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <p className="mb-4 text-sm font-body text-muted-foreground">Le défi n'a pas pu être préparé.</p>
        <button onClick={() => setTries((t) => t + 1)} className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-4 py-2 text-sm font-bold text-white">
          <RefreshCw className="h-4 w-4" /> Réessayer
        </button>
      </div>
    );
  }

  const defis = data.defis;
  const allShown = defis.every((_, i) => shown[i]);

  return (
    <div className="mx-auto max-w-2xl px-4 pb-10 pt-2">
      <button onClick={onBack} className="mb-4 flex items-center gap-1.5 rounded-xl border-2 border-border bg-card px-3 py-2 text-xs font-bold text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Parcours du chapitre
      </button>

      <div className="space-y-4">
        {defis.map((d, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="rounded-3xl border-2 border-[#FDE68A] bg-card p-5 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">Défi {i + 1}</span>
              {d.titre ? <span className="text-[11px] font-semibold text-muted-foreground">{d.titre}</span> : null}
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-[#2A1F45]">{d.enonce}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              {d.indice ? (
                <button onClick={() => setHint((h) => ({ ...h, [i]: !h[i] }))} className="inline-flex items-center gap-1.5 rounded-xl border border-[#FDE68A] bg-[#FEFCE8] px-3 py-1.5 text-xs font-bold text-amber-800">
                  <Lightbulb className="h-3.5 w-3.5" /> {hint[i] ? "Masquer l'indice" : "Un indice"}
                </button>
              ) : null}
              <button onClick={() => setShown((s) => ({ ...s, [i]: !s[i] }))} className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD6F7] bg-[#F5F0FF] px-3 py-1.5 text-xs font-bold text-[#6D28D9]">
                <Eye className="h-3.5 w-3.5" /> {shown[i] ? "Masquer la correction" : "Voir la correction"}
              </button>
            </div>

            {hint[i] && d.indice ? (
              <p className="mt-2 rounded-xl bg-[#FEFCE8] p-3 text-xs leading-relaxed text-amber-900">{d.indice}</p>
            ) : null}

            {shown[i] ? (
              <div className="mt-3 rounded-2xl bg-[#FAF8FF] p-3">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#7C3AED]">Résolution</p>
                <ol className="space-y-1">
                  {d.etapes.map((e, k) => (
                    <li key={k} className="text-xs leading-relaxed text-[#5F5878]">{k + 1}. {e}</li>
                  ))}
                </ol>
                <p className="mt-2 text-sm font-bold text-[#2A1F45]">Réponse : {d.solution}</p>
              </div>
            ) : null}
          </motion.div>
        ))}
      </div>

      <SourcesRow sources={data.sources} />

      <button
        onClick={onDone}
        disabled={!allShown}
        className={`mt-5 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 font-heading text-sm font-bold text-white ${allShown ? "bg-[#D97706]" : "bg-[#9CA3AF]"}`}
      >
        <Trophy className="h-4 w-4" /> Terminer le chapitre
      </button>
      {!allShown ? (
        <p className="mt-2 text-center text-[11px] font-body text-muted-foreground">Cherche d'abord sur papier, puis compare avec la correction.</p>
      ) : null}
    </div>
  );
}