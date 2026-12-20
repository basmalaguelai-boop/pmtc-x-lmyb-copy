// LabIntroModal — shows before lab launch: chapter context + concept to observe.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, BookOpen, FlaskConical, Rocket } from "lucide-react";

export default function LabIntroModal({ title, chapter, concept, subject, onStart }) {
  const [show, setShow] = useState(true);

  const subjectColor = subject === "svt" ? "#10b981" : subject === "physique" ? "#8b5cf6" : "#f59e0b";
  const subjectEmoji = subject === "svt" ? "🌿" : subject === "physique" ? "⚡" : "⚗️";

  function handleStart() {
    setShow(false);
    onStart?.();
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.85, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.85, y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border-2"
            style={{ borderColor: subjectColor + "44" }}
          >
            {/* Header badge */}
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl" style={{ background: subjectColor + "15" }}>
                {subjectEmoji}
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: subjectColor }}>Labo interactif</p>
                <h2 className="font-heading font-bold text-base text-slate-800">{title}</h2>
              </div>
            </div>

            {/* Chapter link */}
            {chapter && (
              <div className="rounded-2xl p-3 mb-3 flex items-start gap-2.5" style={{ background: "#F0F9FF", border: "1px solid #BAE6FD" }}>
                <BookOpen className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "#0284C7" }} />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide mb-0.5" style={{ color: "#0284C7" }}>Chapitre associé</p>
                  <p className="text-xs font-body text-slate-700">{chapter}</p>
                </div>
              </div>
            )}

            {/* Concept to observe */}
            {concept && (
              <div className="rounded-2xl p-3 mb-4 flex items-start gap-2.5" style={{ background: "#FEF3C7", border: "1px solid #FDE68A" }}>
                <Target className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "#B45309" }} />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide mb-0.5" style={{ color: "#B45309" }}>Concept à observer</p>
                  <p className="text-xs font-body text-slate-700">{concept}</p>
                </div>
              </div>
            )}

            {/* Steps preview */}
            <div className="rounded-2xl p-3 mb-4" style={{ background: "#FDF2F8", border: "1px solid #FBCFE8" }}>
              <p className="text-[10px] font-bold uppercase tracking-wide mb-2" style={{ color: "#BE185D" }}>Déroulement</p>
              <div className="space-y-1.5">
                {[
                  { icon: "1️⃣", text: "Lis l'objectif et le concept à observer" },
                  { icon: "2️⃣", text: "Manipule les paramètres avec le Guide Pas à Pas" },
                  { icon: "3️⃣", text: "Réponds au quiz de validation (3 questions)" },
                  { icon: "4️⃣", text: "Télécharge ta fiche de récap" },
                ].map((s, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-600 font-body">
                    <span>{s.icon}</span>
                    <span>{s.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleStart}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition"
              style={{ background: `linear-gradient(135deg, ${subjectColor}, ${subjectColor}dd)` }}
            >
              <Rocket className="w-4 h-4" /> Lancer le labo
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}