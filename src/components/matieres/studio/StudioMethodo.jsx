import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Check, ChevronRight, Trophy } from "lucide-react";
import MethodoQuiz from "@/components/matieres/MethodoQuiz";

// Méthode d'un atelier : la fiche (étapes cochables), un exemple de réussite,
// puis le quiz d'entraînement de 10 questions.
export default function StudioMethodo({ studio, level }) {
  const [active, setActive] = useState(null);
  const [quiz, setQuiz] = useState(false);
  const [done, setDone] = useState({});

  if (active && quiz) {
    return <MethodoQuiz methodTitle={active.title} steps={active.steps} color={studio.color} onBack={() => setQuiz(false)} />;
  }

  if (active) {
    return (
      <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
        <button
          onClick={() => setActive(null)}
          className="mb-5 flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition hover:scale-105"
          style={{ background: `${studio.color}15`, color: studio.color }}
        >
          <ArrowLeft className="h-4 w-4" /> Les fiches méthode
        </button>

        <div className="mb-4 flex items-center gap-2">
          <span className="text-2xl">{active.icon}</span>
          <h3 className="font-heading text-lg font-bold" style={{ color: studio.color }}>{active.title}</h3>
          <span className="ml-auto font-body text-xs text-slate-400">{active.steps.length} étapes</span>
        </div>

        <div className="mb-4 space-y-2.5">
          {active.steps.map((step, i) => {
            const key = `${active.id}-${i}`;
            const checked = !!done[key];
            return (
              <div
                key={key}
                className="rounded-2xl border-2 bg-white p-4 transition"
                style={{ borderColor: checked ? `${studio.color}40` : `${studio.color}1f`, background: checked ? `${studio.color}08` : "#fff" }}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => setDone((d) => ({ ...d, [key]: !d[key] }))}
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 font-heading text-xs font-bold transition"
                    style={{
                      borderColor: studio.color,
                      background: checked ? studio.color : `${studio.color}15`,
                      color: checked ? "#fff" : studio.color,
                    }}
                    aria-label={checked ? "Marquer comme à revoir" : "Marquer comme acquis"}
                  >
                    {checked ? <Check className="h-3.5 w-3.5" /> : i + 1}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className="font-heading text-sm font-bold"
                      style={{ color: checked ? "#94a3b8" : "#1e293b", textDecoration: checked ? "line-through" : "none" }}
                    >
                      {step.title}
                    </p>
                    <p className="mt-1 font-body text-xs leading-relaxed" style={{ color: checked ? "#cbd5e1" : "#475569" }}>
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {active.example && (
          <div className="mb-4 rounded-2xl border-2 border-amber-100 bg-gradient-to-br from-amber-50 to-rose-50 p-4">
            <p className="mb-2 font-body text-[10px] font-bold uppercase tracking-wide text-amber-600">✨ Exemple de réussite</p>
            <p className="whitespace-pre-line font-body text-xs leading-relaxed text-slate-600">{active.example}</p>
          </div>
        )}

        <button
          onClick={() => setQuiz(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold text-white shadow-lg transition hover:scale-[1.01]"
          style={{ background: studio.color }}
        >
          <Trophy className="h-4 w-4" /> S'entraîner (10 questions)
        </button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-2">
      {level && (
        <p className="mb-1 px-1 font-body text-[11px] text-slate-400">
          Fiches valables pour tout le lycée · entraînement adapté au niveau {level}.
        </p>
      )}
      {studio.methods.map((method, i) => (
        <motion.button
          key={method.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.06 }}
          whileHover={{ scale: 1.01, x: 4 }}
          onClick={() => setActive(method)}
          className="flex w-full items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3.5 text-left transition"
          style={{ borderColor: `${studio.color}22` }}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: `${studio.color}15` }}>
            <span className="text-lg">{method.icon}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-heading text-sm font-bold text-slate-800">{method.title}</p>
            <p className="font-body text-[11px] text-slate-400">
              {method.subtitle} · {method.steps.length} étapes + quiz
            </p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
        </motion.button>
      ))}
    </div>
  );
}