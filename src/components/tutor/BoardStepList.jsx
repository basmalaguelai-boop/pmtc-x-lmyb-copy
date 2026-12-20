import { useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { CheckCircle2, ChevronDown, RotateCcw } from "lucide-react";

// Étapes du Tableau : chaque étape se replie, se marque « comprise » et reste
// accessible depuis la barre d'étapes — l'élève revient sur une étape déjà vue
// sans parcourir tout le tableau.
export default function BoardStepList({ steps = [], visibleCount = Infinity, renderBullet, onAsk }) {
  const [collapsed, setCollapsed] = useState({});
  const [done, setDone] = useState({});
  const refs = useRef({});
  const doneCount = steps.filter((s) => done[s.key]).length;

  function showStep(key) {
    setCollapsed((c) => ({ ...c, [key]: false }));
    requestAnimationFrame(() => {
      refs.current[key]?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  return (
    <div className="mb-1">
      {/* Barre d'étapes — revenir sur une étape déjà vue */}
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <span className="font-hand text-[10px] font-bold uppercase tracking-wide text-violet-400">Étapes</span>
        {steps.map((s, i) => {
          const isDone = done[s.key];
          return (
            <button
              key={s.key}
              onClick={() => showStep(s.key)}
              title={`Revenir sur « ${s.label} »`}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-hand text-[11px] font-bold transition ${
                isDone
                  ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  : "border-violet-200 bg-white/80 text-[#4B3F63] hover:bg-violet-50"
              }`}
            >
              <span
                className={`flex h-3.5 w-3.5 items-center justify-center rounded-full text-[9px] font-bold ${
                  isDone ? "bg-emerald-500 text-white" : "bg-violet-100 text-violet-700"
                }`}
              >
                {isDone ? "✓" : i + 1}
              </span>
              <span className="max-w-[9rem] truncate">{s.label}</span>
            </button>
          );
        })}
        <span className="ml-auto font-hand text-[10px] font-bold text-violet-400">
          {doneCount}/{steps.length} comprises
        </span>
      </div>

      <div className="space-y-2">
        {steps.map((s, i) => {
          const isCollapsed = Boolean(collapsed[s.key]);
          const isDone = Boolean(done[s.key]);
          const bullets = s.bullets.filter((b) => b.index < visibleCount);

          return (
            <div
              key={s.key}
              ref={(el) => { refs.current[s.key] = el; }}
              className={`rounded-2xl border transition-colors ${
                isDone ? "border-emerald-200 bg-emerald-50/40" : "border-violet-100 bg-white/70"
              }`}
            >
              <div className="flex items-center gap-2 px-3 py-2">
                <button
                  onClick={() => setCollapsed((c) => ({ ...c, [s.key]: !c[s.key] }))}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  title={isCollapsed ? "Ouvrir l'étape" : "Réduire l'étape"}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                      isDone ? "bg-emerald-500 text-white" : "bg-violet-100 text-violet-700"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="truncate font-fredoka text-sm font-semibold text-[#2A1F45]">{s.label}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-violet-400 transition-transform ${isCollapsed ? "-rotate-90" : ""}`}
                  />
                </button>
                {onAsk && (
                  <button
                    onClick={() => onAsk(`Reprends l'étape « ${s.label} » : réexplique-la autrement, avec un exemple.`)}
                    title="Reprendre cette étape avec le tuteur"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-violet-200 bg-white text-violet-600 transition hover:bg-violet-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setDone((d) => ({ ...d, [s.key]: !d[s.key] }))}
                  title={isDone ? "Marquer cette étape comme à revoir" : "Marquer cette étape comme comprise"}
                  className={`flex shrink-0 items-center gap-1 rounded-xl border px-2 py-1 text-[10px] font-bold transition ${
                    isDone
                      ? "border-emerald-300 bg-white text-emerald-700"
                      : "border-violet-200 bg-white text-violet-600 hover:bg-violet-50"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isDone ? "Comprise" : "Compris"}
                </button>
              </div>

              {!isCollapsed && (
                <div className="space-y-2.5 px-3 pb-3">
                  {bullets.length === 0 ? (
                    <p className="font-hand text-xs italic text-violet-300">…</p>
                  ) : (
                    <AnimatePresence>{bullets.map((b) => renderBullet(b, b.index))}</AnimatePresence>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}