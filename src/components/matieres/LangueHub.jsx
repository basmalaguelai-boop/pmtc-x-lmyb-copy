import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, SpellCheck, Clock3, SplitSquareHorizontal, BookText, GraduationCap, Check, ChevronRight, Trophy } from "lucide-react";
import OrthographeSimulator from "@/components/matieres/OrthographeSimulator";
import ConjugaisonSimulator from "@/components/matieres/ConjugaisonSimulator";
import SyntaxeExplorer from "@/components/matieres/SyntaxeExplorer";
import GrammaireExplorer from "@/components/matieres/GrammaireExplorer";
import { getPolesForLevel, getMethodoSubject } from "@/lib/methodoUnifiedData";
import MethodoQuiz from "@/components/matieres/MethodoQuiz";

const POLES = [
  { id: "orthographe", title: "Orthographe", subtitle: "20 règles & simulations", icon: SpellCheck, color: "#EC4899", gradient: "from-pink-400 to-rose-500" },
  { id: "conjugaison", title: "Conjugaison", subtitle: "Temps, modes & exercices", icon: Clock3, color: "#8B5CF6", gradient: "from-violet-400 to-purple-500" },
  { id: "syntaxe", title: "Syntaxe", subtitle: "Natures & fonctions", icon: SplitSquareHorizontal, color: "#14B8A6", gradient: "from-teal-400 to-cyan-500" },
  { id: "grammaire", title: "Grammaire", subtitle: "Discours, propositions, relatifs", icon: BookText, color: "#F59E0B", gradient: "from-amber-400 to-orange-500" },
];

function MethodStepCard({ step, index, color }) {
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

function MethodDetail({ method, color, onBack }) {
  const [quizMode, setQuizMode] = useState(false);

  if (quizMode) {
    return (
      <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}>
        <MethodoQuiz methodTitle={method.title} steps={method.steps} color={color} onBack={() => setQuizMode(false)} />
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 200, damping: 25 }}>
      <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105" style={{ background: `${color}15`, color }}>
        <ArrowLeft className="w-4 h-4" /> Méthodo Langue
      </button>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">{method.icon}</span>
        <h3 className="font-heading font-bold text-lg" style={{ color }}>{method.title}</h3>
        <span className="text-xs text-slate-400 ml-auto font-body">{method.steps.length} étapes</span>
      </div>
      <div className="space-y-3 mb-5">
        {method.steps.map((step, i) => (
          <MethodStepCard key={i} step={step} index={i} color={color} />
        ))}
      </div>
      {method.example && (
        <div className="rounded-2xl p-4 mb-5 bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-100">
          <p className="text-[10px] font-bold uppercase tracking-wide text-pink-600 mb-2">✨ Exemple de réussite</p>
          <p className="text-xs text-slate-600 font-body leading-relaxed whitespace-pre-line">{method.example}</p>
        </div>
      )}
      <button onClick={() => setQuizMode(true)} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg text-white transition hover:scale-[1.01]" style={{ background: color }}>
        <Trophy className="w-4 h-4" /> S'entraîner (10 questions)
      </button>
    </motion.div>
  );
}

export default function LangueHub({ onBack, level }) {
  const [activePole, setActivePole] = useState(null);
  const [activeMethod, setActiveMethod] = useState(null);

  const subject = getMethodoSubject("langue-fr");
  const methodoPoles = getPolesForLevel("langue-fr", level);

  // Simulator view (interactive exercises)
  if (activePole) {
    const pole = POLES.find((p) => p.id === activePole);
    return (
      <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}>
        <button
          onClick={() => setActivePole(null)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105"
          style={{ background: `${pole.color}15`, color: pole.color }}
        >
          <ArrowLeft className="w-4 h-4" /> Les 4 pôles
        </button>
        {activePole === "orthographe" && <OrthographeSimulator level={level} />}
        {activePole === "conjugaison" && <ConjugaisonSimulator level={level} />}
        {activePole === "syntaxe" && <SyntaxeExplorer level={level} />}
        {activePole === "grammaire" && <GrammaireExplorer level={level} />}
      </motion.div>
    );
  }

  // Method detail view (step-by-step guide)
  if (activeMethod) {
    return (
      <MethodDetail
        method={activeMethod}
        color={activeMethod.poleColor}
        onBack={() => setActiveMethod(null)}
      />
    );
  }

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 transition hover:scale-105"
        style={{ background: "#EC489915", color: "#EC4899" }}
      >
        <ArrowLeft className="w-4 h-4" /> Français
      </button>
      {level && (
        <div className="mb-4 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200">
            <GraduationCap className="w-3.5 h-3.5" /> Niveau {level}
          </span>
          <span className="text-xs text-slate-400 font-body">Les fiches et simulations s'adaptent à ton niveau.</span>
        </div>
      )}

      {/* Interactive simulators */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {POLES.map((pole, i) => {
          const Icon = pole.icon;
          return (
            <motion.button
              key={pole.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
              transition={{
                opacity: { delay: i * 0.08 },
                scale: { delay: i * 0.08, type: "spring", stiffness: 200, damping: 15 },
                y: { repeat: Infinity, duration: 3 + i * 0.4, ease: "easeInOut", delay: i * 0.1 },
              }}
              whileHover={{ scale: 1.06, y: -14, transition: { type: "spring", stiffness: 400, damping: 12 } }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActivePole(pole.id)}
              className={`rounded-3xl p-5 shadow-xl text-left bg-gradient-to-br ${pole.gradient} text-white`}
            >
              <Icon className="w-8 h-8 mb-2" />
              <h3 className="font-heading font-bold text-base">{pole.title}</h3>
              <p className="text-xs opacity-90 font-body mt-1">{pole.subtitle}</p>
            </motion.button>
          );
        })}
      </div>

      {/* Méthodo sheets — filtered by level from the unified data source */}
      {methodoPoles.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4 px-1">
            <span className="text-xl">📋</span>
            <h3 className="font-heading font-bold text-sm text-slate-700">Fiches Méthodo</h3>
            <div className="flex-1 h-px bg-slate-200" />
            {level && (
              <span className="text-[10px] text-slate-400 font-body">Adapté au niveau {level}</span>
            )}
          </div>
          {methodoPoles.map((pole, pi) => (
            <motion.div key={pole.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: pi * 0.1 }} className="mb-5">
              <div className="flex items-center gap-2 mb-3 px-1">
                <span className="text-lg">{pole.emoji}</span>
                <h4 className="font-heading font-bold text-xs" style={{ color: pole.color }}>{pole.label}</h4>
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
                    onClick={() => { setActiveMethod({ ...method, poleColor: pole.color }); }}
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
          ))}
        </div>
      )}
    </div>
  );
}