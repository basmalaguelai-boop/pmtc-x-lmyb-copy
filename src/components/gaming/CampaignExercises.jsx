import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Loader2, RefreshCw, Check, X, Link2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { getChapterStageContent } from "@/lib/chapterCampaign";
import SourcesRow from "@/components/tutor/SourcesRow";

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Étape 2 — Exercices : QCM puis association, sur le chapitre choisi.
export default function CampaignExercises({ subject, level, chapter, language = "", onDone, onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tries, setTries] = useState(0);
  const [qcmIndex, setQcmIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [good, setGood] = useState(0);
  const [phase, setPhase] = useState("qcm");
  const [leftSel, setLeftSel] = useState(null);
  const [matched, setMatched] = useState({});
  const [wrongPair, setWrongPair] = useState(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    getChapterStageContent({ subject, level, chapter, stage: "exercices", language })
      .then((res) => {
        if (!alive) return;
        setData(res);
        // Une étape sans QCM démarre directement sur les associations.
        setPhase(res?.qcm?.length ? "qcm" : "relier");
      })
      .catch(() => { if (alive) setError(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [subject, level, chapter?.id, language, tries]);

  const relier = data?.relier || null;
  const rightItems = useMemo(
    () => (relier ? shuffle(relier.paires.map((p) => p.droite)) : []),
    [relier]
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Loader2 className="w-10 h-10 animate-spin text-[#F472B6]" />
        <p className="text-sm font-body text-muted-foreground">Préparation des exercices sur « {chapter?.title} »…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <p className="mb-4 text-sm font-body text-muted-foreground">Les exercices n'ont pas pu être préparés.</p>
        <button onClick={() => setTries((t) => t + 1)} className="inline-flex items-center gap-2 rounded-xl bg-[#F472B6] px-4 py-2 text-sm font-bold text-white">
          <RefreshCw className="h-4 w-4" /> Réessayer
        </button>
      </div>
    );
  }

  const qcm = data.qcm || [];
  const total = qcm.length + (relier ? relier.paires.length : 0);
  const score = total ? Math.round((good / total) * 100) : 0;

  function answerQcm(i) {
    if (picked !== null) return;
    setPicked(i);
    if (i === qcm[qcmIndex].correct_index) setGood((g) => g + 1);
  }

  function nextQcm() {
    if (qcmIndex + 1 < qcm.length) {
      setQcmIndex(qcmIndex + 1);
      setPicked(null);
    } else {
      setPhase(relier ? "relier" : "done");
    }
  }

  function tapRight(droite) {
    if (leftSel === null) return;
    const pair = relier.paires[leftSel];
    if (pair.droite === droite) {
      setMatched((m) => ({ ...m, [leftSel]: droite }));
      setGood((g) => g + 1);
      setLeftSel(null);
      setWrongPair(null);
    } else {
      setWrongPair(droite);
      setTimeout(() => setWrongPair(null), 500);
    }
  }

  const relierDone = relier ? Object.keys(matched).length === relier.paires.length : true;

  return (
    <div className="mx-auto max-w-2xl px-4 pb-10 pt-2">
      <button onClick={onBack} className="mb-4 flex items-center gap-1.5 rounded-xl border-2 border-border bg-card px-3 py-2 text-xs font-bold text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Parcours du chapitre
      </button>

      {phase === "qcm" && qcm.length > 0 && (
        <motion.div key={qcmIndex} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} className="rounded-3xl border-2 border-[#FBCFE8] bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#BE185D]">Question {qcmIndex + 1} / {qcm.length}</span>
            <span className="text-[10px] font-bold text-muted-foreground">{chapter?.title}</span>
          </div>
          <p className="mb-4 font-heading text-base font-bold text-foreground">{qcm[qcmIndex].question}</p>
          <div className="space-y-2">
            {qcm[qcmIndex].options.map((opt, i) => {
              const isRight = i === qcm[qcmIndex].correct_index;
              const chosen = picked === i;
              const tone = picked === null
                ? "border-border bg-card hover:border-[#F472B6]"
                : isRight
                  ? "border-emerald-300 bg-emerald-50"
                  : chosen
                    ? "border-rose-300 bg-rose-50"
                    : "border-border bg-card opacity-70";
              return (
                <button key={i} onClick={() => answerQcm(i)} disabled={picked !== null} className={`flex w-full items-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-left text-sm text-foreground transition ${tone}`}>
                  {picked !== null && isRight ? <Check className="h-4 w-4 shrink-0 text-emerald-600" /> : null}
                  {picked !== null && chosen && !isRight ? <X className="h-4 w-4 shrink-0 text-rose-600" /> : null}
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {picked !== null && qcm[qcmIndex].explication ? (
            <p className="mt-3 rounded-xl bg-[#FAF8FF] p-3 text-xs leading-relaxed text-[#5F5878]">{qcm[qcmIndex].explication}</p>
          ) : null}
          {picked !== null && (
            <button onClick={nextQcm} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F472B6] px-4 py-3 font-heading text-sm font-bold text-white">
              Continuer <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </motion.div>
      )}

      {phase === "relier" && relier && (
        <div className="rounded-3xl border-2 border-[#FBCFE8] bg-card p-5 shadow-sm">
          <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#BE185D]">
            <Link2 className="h-3.5 w-3.5" /> Associations
          </p>
          <p className="mb-4 text-sm font-body text-muted-foreground">{relier.consigne}</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              {relier.paires.map((p, i) => (
                <button
                  key={i}
                  onClick={() => !matched[i] && setLeftSel(i)}
                  disabled={Boolean(matched[i])}
                  className={`w-full rounded-xl border-2 px-2.5 py-2 text-left text-xs font-semibold transition ${
                    matched[i]
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : leftSel === i
                        ? "border-[#F472B6] bg-[#FDF2F8] text-[#9D174D]"
                        : "border-border bg-card text-foreground"
                  }`}
                >
                  {p.gauche}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {rightItems.map((d) => {
                const used = Object.values(matched).includes(d);
                return (
                  <button
                    key={d}
                    onClick={() => !used && tapRight(d)}
                    disabled={used}
                    className={`w-full rounded-xl border-2 px-2.5 py-2 text-left text-xs font-semibold transition ${
                      used
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                        : wrongPair === d
                          ? "border-rose-400 bg-rose-50 text-rose-700"
                          : "border-border bg-card text-foreground"
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
          {relierDone && (
            <button onClick={() => setPhase("done")} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F472B6] px-4 py-3 font-heading text-sm font-bold text-white">
              Voir mon résultat <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {phase === "done" && (
        <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-3xl border-2 border-[#FBCFE8] bg-card p-6 text-center shadow-sm">
          <p className="font-heading text-2xl font-bold text-foreground">{score} %</p>
          <p className="mt-1 text-sm font-body text-muted-foreground">{good} bonne(s) réponse(s) sur {total}</p>
          <p className={`mt-3 text-sm font-bold ${score >= 60 ? "text-emerald-600" : "text-amber-700"}`}>
            {score >= 60 ? "Étape validée : le Défi est ouvert." : "Il faut 60 % pour ouvrir le Défi. Réessaie, tu progresses."}
          </p>
          <button
            onClick={() => onDone(score)}
            className={`mt-5 w-full rounded-2xl px-4 py-3 font-heading text-sm font-bold text-white ${score >= 60 ? "bg-[#F472B6]" : "bg-[#9CA3AF]"}`}
          >
            {score >= 60 ? "Continuer" : "Revenir au parcours"}
          </button>
        </motion.div>
      )}

      <SourcesRow sources={data.sources} />
    </div>
  );
}