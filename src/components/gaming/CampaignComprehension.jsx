import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, RefreshCw, BookOpen, CheckCircle2, Lightbulb, Sigma } from "lucide-react";
import { motion } from "framer-motion";
import { getChapterStageContent } from "@/lib/chapterCampaign";
import SourcesRow from "@/components/tutor/SourcesRow";
import MathRenderer from "@/components/MathRenderer";
import SciBlock from "@/components/tutor/blocks/SciBlock";

// Teintes douces, une par section : le cours se lit comme une fiche illustrée,
// jamais comme un mur de texte.
const TINTS = [
  { bg: "#FAF8FF", border: "#DCD6F7", badge: "#A685E2" },
  { bg: "#FFF6FA", border: "#F7D3E3", badge: "#E4799F" },
  { bg: "#F5FAFF", border: "#CFE3F7", badge: "#5C9BD6" },
  { bg: "#FFFDF3", border: "#F2E2AC", badge: "#C79A2E" },
];

// « Géométrie : d'après la méthode… » → étiquette courte en gras + explication.
// Rend les étapes de l'exemple scannables au lieu d'un bloc de texte.
function splitStep(text) {
  const t = String(text || "");
  const i = t.indexOf(":");
  if (i > 0 && i <= 34) return { label: t.slice(0, i).trim(), rest: t.slice(i + 1).trim() };
  return { label: "", rest: t };
}

// Étape 1 — Compréhension : le cours essentiel du chapitre, avant tout exercice.
export default function CampaignComprehension({ subject, level, chapter, language = "", onDone, onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    getChapterStageContent({ subject, level, chapter, stage: "comprehension", language })
      .then((res) => { if (alive) setData(res); })
      .catch(() => { if (alive) setError(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [subject, level, chapter?.id, language, tries]);

  if (loading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-[#A685E2]" />
        <p className="text-sm font-body text-muted-foreground">Préparation du cours sur « {chapter?.title} »…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center text-center">
        <p className="mb-4 text-sm font-body text-muted-foreground">Le cours n'a pas pu être préparé.</p>
        <button onClick={() => setTries((t) => t + 1)} className="inline-flex items-center gap-2 rounded-xl bg-[#A685E2] px-4 py-2 text-sm font-bold text-white">
          <RefreshCw className="h-4 w-4" /> Réessayer
        </button>
      </div>
    );
  }

  // Une seule vue, sans défilement : le cours se lit en colonnes côte à côte.
  return (
    <div className="flex h-full min-h-0 flex-col gap-2 px-3 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onBack} className="flex items-center gap-1.5 rounded-xl border-2 border-border bg-card px-2.5 py-1.5 text-[11px] font-bold text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Parcours
        </button>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-[#7C3AED]">
            <BookOpen className="h-3 w-3" /> Compréhension
          </p>
          <h2 className="truncate font-heading text-sm font-bold text-[#2A1F45]">{data.titre || chapter?.title}</h2>
        </div>
        <div className="hidden min-w-0 flex-1 md:block">
          {data.objectif ? <p className="truncate text-[11px] font-body text-[#5F5878]">{data.objectif}</p> : null}
          <SourcesRow sources={data.sources} />
        </div>
        <button onClick={onDone} className="shrink-0 rounded-xl bg-[#A685E2] px-3 py-2 font-heading text-[11px] font-bold text-white shadow-sm transition hover:scale-[1.02]">
          J'ai compris →
        </button>
      </div>

      <div className="grid min-h-0 flex-1 auto-rows-min grid-cols-1 content-start gap-2 overflow-auto merci-scroll md:grid-cols-2">
        {data.sections.map((s, i) => {
          const tint = TINTS[i % TINTS.length];
          // Dernière section seule sur sa ligne : elle prend toute la largeur
          // plutôt que de laisser un trou à côté d'elle.
          const wide = data.sections.length % 2 === 1 && i === data.sections.length - 1;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.3) }}
              className={`min-w-0 rounded-2xl border p-3 ${wide ? "md:col-span-2" : ""}`}
              style={{ background: tint.bg, borderColor: tint.border }}
            >
              <div className="mb-1 flex items-start gap-1.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ background: tint.badge }}>
                  {i + 1}
                </span>
                <p className="font-heading text-[12.5px] font-bold leading-snug text-[#2A1F45]">{s.titre}</p>
              </div>

              <div className="text-[12px] leading-[1.5] text-[#3B3355]">
                <MathRenderer text={s.contenu} />
              </div>

              {s.formule ? (
                <div className="mt-1 flex items-center gap-1.5 rounded-lg bg-white/85 px-2 py-1">
                  <Sigma className="h-3 w-3 shrink-0 text-[#7C3AED]" />
                  <div className="min-w-0 overflow-x-auto text-[12px] text-[#2A1F45]">
                    <MathRenderer text={`$$${s.formule}$$`} />
                  </div>
                </div>
              ) : null}

              {s.bloc ? (
                <div className="bloc-compact mt-1.5 overflow-x-auto rounded-xl bg-white p-1.5 shadow-sm">
                  <SciBlock block={s.bloc} />
                </div>
              ) : null}
            </motion.div>
          );
        })}

        {data.exemple && (
          <div className="min-w-0 rounded-2xl border border-[#FFE169] bg-[#FEFCE8] p-3 md:col-span-2">
            <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold text-amber-800">
              <Lightbulb className="h-3 w-3" /> Exemple résolu
            </p>
            <div className="rounded-lg bg-white/70 px-2 py-1.5 text-[12px] leading-[1.5] text-[#3B3355]">
              <MathRenderer text={data.exemple.enonce} />
            </div>
            <div className="mt-2 grid gap-2 md:grid-cols-2">
              {data.exemple.bloc ? (
                <div className="bloc-compact overflow-x-auto rounded-xl border border-[#F2E2AC] bg-white p-2 shadow-sm">
                  <SciBlock block={data.exemple.bloc} />
                </div>
              ) : null}
              <div className="space-y-1">
              {data.exemple.etapes.map((e, i) => {
                const { label, rest } = splitStep(e);
                return (
                  <div key={i} className="flex gap-1.5 rounded-lg bg-white/70 px-2 py-1 text-[11.5px] leading-[1.5] text-[#3B3355]">
                    <span className="mt-[3px] flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[8px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      {label ? <span className="font-bold text-[#2A1F45]">{label} : </span> : null}
                      <MathRenderer text={rest} />
                    </span>
                  </div>
                );
              })}
              </div>
            </div>
          </div>
        )}

        {data.a_retenir.length > 0 && (
          <div className="min-w-0 rounded-2xl border border-[#A685E2]/40 bg-[#F5F0FF] p-3 md:col-span-2">
            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-[#7C3AED]">À retenir</p>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3">
              {data.a_retenir.map((a, i) => (
                <div key={i} className="flex gap-1.5 rounded-lg bg-white/85 px-2 py-1 text-[11px] font-body leading-[1.45] text-[#2A1F45]">
                  <CheckCircle2 className="mt-[2px] h-3 w-3 shrink-0 text-[#A685E2]" />
                  <span className="min-w-0">{a}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}