// Mode Découverte — accès invité 10 min au tableau de bord (contenu statique,
// sans backend). Compte à rebours + popup de fin invitant à se connecter.
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, LogIn, X } from "lucide-react";

const LOGO_URL = "https://media.base44.com/images/public/6a379ec1a411bff27f067f2a/418198b4e_logo.png";
const DURATION = 10 * 60; // 10 minutes

const MODULES = [
  { emoji: "📚", title: "Cours & Fiches", desc: "Tes PDF par matière et chapitre" },
  { emoji: "📅", title: "Planning intelligent", desc: "Ton emploi du temps généré par IA" },
  { emoji: "🧠", title: "Tuteur IA Georgie", desc: "Un mentor qui t'explique tout" },
  { emoji: "🎯", title: "Quiz gamifiés", desc: "Révise en t'amusant" },
  { emoji: "🐍", title: "Apprendre Python", desc: "Un IDE interactif pour débuter" },
  { emoji: "🧪", title: "Mon Cerveau", desc: "Ton compagnon à faire grandir" },
  { emoji: "📐", title: "Formules", desc: "Le répertoire maths & sciences" },
  { emoji: "📖", title: "Œuvres au programme", desc: "Tes lectures analysées" },
];

function fmt(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function DemoDashboard({ onExit }) {
  const [secondsLeft, setSecondsLeft] = useState(DURATION);
  const [ended, setEnded] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    if (ended) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) { clearInterval(id); setEnded(true); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [ended]);

  function lock(name) {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(`🔒 Connecte-toi pour débloquer « ${name} »`);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }

  const low = secondsLeft <= 60;

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(180deg,#FFF7E0 0%, #FBEFC4 100%)" }}>
      {/* Top bar avec badge minuteur */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 bg-white/80 backdrop-blur border-b border-amber-200 shadow-sm">
        <div className="flex items-center gap-2">
          <img src={LOGO_URL} alt="Logo" className="w-8 h-8 object-contain rounded-lg" />
          <span className="font-heading font-bold text-slate-700 text-sm hidden sm:block">Prête-moi ton cerveau</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border-2 transition ${
              low ? "bg-rose-50 border-rose-200 text-rose-600 animate-pulse" : "bg-amber-50 border-amber-200 text-amber-700"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            Mode Découverte : {fmt(secondsLeft)}
          </div>
          <button
            onClick={() => onExit(false)}
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 transition"
            title="Quitter le mode découverte"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hero */}
      <div className="max-w-5xl mx-auto px-4 pt-8 pb-4 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading font-extrabold text-2xl sm:text-3xl text-slate-800"
        >
          Bienvenue en Mode Découverte 👋
        </motion.h1>
        <p className="font-body text-sm text-slate-600 mt-2 max-w-lg mx-auto">
          Tu explores l'application pendant 10 minutes. Pour sauvegarder ta progression et débloquer tous les modules, connecte-toi avec ton adresse <strong className="text-violet-700">@mylfigp.org</strong>.
        </p>
      </div>

      {/* Grille de modules (aperçu visuel) */}
      <div className="max-w-5xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {MODULES.map((m, i) => (
            <motion.button
              key={m.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => lock(m.title)}
              className="text-left bg-white rounded-2xl p-4 shadow-sm border border-amber-100 hover:shadow-md hover:-translate-y-0.5 transition group cursor-pointer"
            >
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{m.emoji}</div>
              <p className="font-heading font-bold text-sm text-slate-800 leading-tight">{m.title}</p>
              <p className="text-[11px] text-slate-500 font-body mt-1 leading-snug">{m.desc}</p>
              <span className="inline-flex items-center gap-1 mt-2 text-[10px] font-bold text-amber-500">🔒 À débloquer</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Toast verrouillage */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popup de fin */}
      <AnimatePresence>
        {ended && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl p-7 max-w-sm w-full text-center shadow-2xl"
            >
              <div className="text-5xl mb-3">🧠</div>
              <h2 className="font-heading font-extrabold text-lg text-slate-800 mb-2">Ton temps de découverte est terminé !</h2>
              <p className="font-body text-sm text-slate-600 mb-5 leading-relaxed">
                Pour continuer à utiliser toutes les fonctionnalités, connecte-toi avec ton adresse <strong className="text-violet-700">@mylfigp.org</strong>.
              </p>
              <button
                onClick={() => onExit(true)}
                className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-sm text-white shadow-lg transition hover:scale-[1.02] active:scale-95"
                style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}
              >
                <LogIn className="w-4 h-4" /> Se connecter
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}