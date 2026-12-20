import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, ChevronRight, Trophy, GraduationCap } from "lucide-react";
import { getPolesForLevel, getMethodoSubject } from "@/lib/methodoUnifiedData";
import MethodoQuiz from "@/components/matieres/MethodoQuiz";

function StepCard({ step, index, color }) {
  const [done, setDone] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.08, type: "spring", stiffness: 200, damping: 20 }} className="rounded-2xl p-4 border-2 transition-all" style={{ background: done ? `${color}08` : "#fff", borderColor: done ? `${color}40` : `${color}22` }}>
      <div className="flex items-start gap-3">
        <motion.button onClick={() => setDone(!done)} whileTap={{ scale: 0.85 }} className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center font-heading font-bold text-xs transition-all" style={{ background: done ? color : `${color}15`, color: done ? "#fff" : color, border: `2px solid ${color}` }}>
          {done ? <Check className="w-3.5 h-3.5" /> : index + 1}
        </motion.button>
        <div className="flex-1 min-w-0">
          <h4 className="font-heading font-bold text-sm mb-1 transition-all" style={{ color: done ? "#94a3b8" : "#1e293b", textDecoration: done ? "line-through" : "none" }}>{step.title}</h4>
          <p className="text-xs font-body leading-relaxed transition-all" style={{ color: done ? "#cbd5e1" : "#475569" }}>{step.description}</p>
        </div>
      </div>
    </motion.div>
  );
}

export default function FrenchMethodoHub({ onBack, level }) {
  const [activeMethod, setActiveMethod] = useState(null);
  const [quizMode, setQuizMode] = useState(false);

  const subject = getMethodoSubject("francais");
  const poles = getPolesForLevel("francais", level);
  const color = subject?.color || "#EC4899";

  if (activeMethod && quizMode) {
    return (
      <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}>
        <MethodoQuiz methodTitle={activeMethod.title} steps={activeMethod.steps} color={activeMethod.poleColor} onBack={() => setQuizMode(false)} />
      </motion.div>
    );
  }

  if (activeMethod) {
    const mColor = activeMethod.poleColor;
    return (
      <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
        <button onClick={() => setActiveMethod(null)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105" style={{ background: `${mColor}15`, color: mColor }}>
          <ArrowLeft className="w-4 h-4" /> Méthodo Français
        </button>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">{activeMethod.icon}</span>
          <h3 className="font-heading font-bold text-lg" style={{ color: mColor }}>{activeMethod.title}</h3>
          <span className="text-xs text-slate-400 ml-auto font-body">{activeMethod.steps.length} étapes</span>
        </div>
        <div className="space-y-3 mb-5">
          {activeMethod.steps.map((step, i) => (
            <StepCard key={i} step={step} index={i} color={mColor} />
          ))}
        </div>
        {activeMethod.example && (
          <div className="rounded-2xl p-4 mb-5 bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-100">
            <p className="text-[10px] font-bold uppercase tracking-wide text-pink-600 mb-2">✨ Exemple de réussite</p>
            <p className="text-xs text-slate-600 font-body leading-relaxed whitespace-pre-line">{activeMethod.example}</p>
          </div>
        )}
        <button onClick={() => setQuizMode(true)} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg text-white transition hover:scale-[1.01]" style={{ background: mColor }}>
          <Trophy className="w-4 h-4" /> S'entraîner (10 questions)
        </button>
      </motion.div>
    );
  }

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105" style={{ background: `${color}15`, color }}>
        <ArrowLeft className="w-4 h-4" /> Français
      </button>
      <div className="text-center mb-6">
        <span className="text-3xl block mb-2">📚</span>
        <h2 className="font-heading font-bold text-lg text-slate-800">Méthodo — Français</h2>
        <p className="text-xs text-slate-500 font-body mt-1">
          Fiches guidées + simulations d'entraînement ✨
          {level && (
            <span className="inline-flex items-center gap-1 ml-2 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold border border-indigo-200">
              <GraduationCap className="w-3 h-3" /> {level}
            </span>
          )}
        </p>
      </div>

      {poles.length === 0 ? (
        <div className="text-center py-10 px-5 rounded-2xl bg-white border-2 border-pink-100">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-sm text-slate-500 font-body">Aucune méthode disponible pour le niveau {level}.</p>
        </div>
      ) : (
        poles.map((pole, pi) => (
          <motion.div key={pole.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: pi * 0.1 }} className="mb-6">
            <div className="flex items-center gap-2 mb-3 px-1">
              <span className="text-xl">{pole.emoji}</span>
              <h3 className="font-heading font-bold text-sm" style={{ color: pole.color }}>{pole.label}</h3>
              <div className="flex-1 h-px" style={{ background: `${pole.color}22` }} />
            </div>
            <div className="space-y-2">
              {pole.methods.map((method, mi) => (
                <motion.button
                  key={method.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: pi * 0.1 + mi * 0.05 }}
                  whileHover={{ scale: 1.02, x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => { setActiveMethod({ ...method, poleColor: pole.color }); setQuizMode(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white border-2 transition text-left"
                  style={{ borderColor: `${pole.color}22` }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${pole.color}15` }}>
                    <span className="text-lg">{method.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-heading font-bold text-sm text-slate-800">{method.title}</p>
                    <p className="text-[10px] text-slate-400 font-body">{method.steps.length} étapes + quiz d'entraînement</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
                </motion.button>
              ))}
            </div>
          </motion.div>
        ))
      )}
    </div>
  );
}