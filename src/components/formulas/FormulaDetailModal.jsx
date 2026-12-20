import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { X, BookOpen, FlaskConical, Lightbulb, Calculator, Volume2, Loader2, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import KTex from "./KTex";
import FormulaCalculator from "./FormulaCalculator";
import { base44 } from "@/api/base44Client";

// Pop-up de détail d'une formule : regroupe TOUTE l'info qui existait avant
// (quand l'utiliser, légende & unités SI, fun facts/histoire, calculateur avec unités).
export default function FormulaDetailModal({ formula, onClose }) {
  const [showCalc, setShowCalc] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const audioRef = useRef(null);

  if (!formula) return null;

  const subjectBadge = formula.subject === "Mathématiques"
    ? "bg-violet-100 text-violet-700 border-violet-200"
    : "bg-teal-100 text-teal-700 border-teal-200";
  const levelColor = {
    "6ème": "bg-blue-100 text-blue-700",
    "5ème": "bg-cyan-100 text-cyan-700",
    "4ème": "bg-green-100 text-green-700",
    "3ème": "bg-yellow-100 text-yellow-700",
    "2nde": "bg-orange-100 text-orange-700",
    "1ère": "bg-red-100 text-red-700",
    "Terminale": "bg-pink-100 text-pink-700",
  }[formula.level] || "bg-gray-100 text-gray-700";

  async function handleSpeak() {
    const text = `${formula.name}. ${formula.usage} ${formula.anecdote || ""}`;
    setAudioLoading(true);
    try {
      const response = await base44.functions.invoke("elevenLabsTTS", { text });
      const blob = new Blob([response.data], { type: "audio/mpeg" });
      const url = URL.createObjectURL(blob);
      if (audioRef.current) { audioRef.current.src = url; audioRef.current.play(); }
    } catch (e) { console.error(e); }
    setAudioLoading(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "16px" }}
    >
      <motion.div
        initial={{ scale: 0.92, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 24, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card text-card-foreground rounded-2xl shadow-2xl border border-border w-full max-w-2xl max-h-[88vh] overflow-y-auto merci-scroll"
      >
        {/* En-tête */}
        <div className="sticky top-0 z-10 bg-card/95 backdrop-blur border-b border-border px-5 py-4 flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-1.5 mb-2">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${subjectBadge}`}>
                {formula.subject === "Mathématiques" ? "📐 Maths" : "⚗️ SPC"}
              </span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${levelColor}`}>{formula.level}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{formula.chapter}</span>
            </div>
            <h2 className="font-heading font-bold text-xl leading-tight">{formula.name}</h2>
          </div>
          <button onClick={onClose} aria-label="Fermer" className="shrink-0 w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-5 space-y-5">
          {/* Formule LaTeX */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/15 text-center overflow-x-auto">
            <KTex math={formula.latex} display />
          </div>

          {/* Boutons d'action */}
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setShowCalc((s) => !s)} className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-background hover:bg-muted transition text-sm font-medium">
              <Calculator className="w-4 h-4" />
              {showCalc ? "Masquer le calculateur" : "Calculer avec unités SI"}
              {showCalc ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <button onClick={handleSpeak} disabled={audioLoading} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-background hover:bg-muted transition text-sm font-medium disabled:opacity-60">
              {audioLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
              Écouter
            </button>
          </div>
          <audio ref={audioRef} className="hidden" />

          {/* Calculateur */}
          {showCalc && (
            <div className="rounded-xl border border-border overflow-hidden">
              <FormulaCalculator formula={formula} />
            </div>
          )}

          {/* Quand l'utiliser */}
          {formula.usage && (
            <div className="rounded-xl bg-blue-50 border border-blue-100 p-4">
              <p className="text-xs font-semibold text-blue-700 mb-1 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" /> Quand utiliser cette formule
              </p>
              <p className="text-sm text-blue-900 leading-relaxed">{formula.usage}</p>
            </div>
          )}

          {/* Légende & Unités (SI) */}
          {formula.variables?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1.5 uppercase tracking-wide">
                <FlaskConical className="w-4 h-4" /> Légende & Unités
              </p>
              <div className="space-y-1.5">
                {formula.variables.map((v, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm bg-muted/50 rounded-lg px-3 py-2">
                    <span className="font-mono font-bold text-primary min-w-[3rem] shrink-0">
                      <KTex math={v.symbol} />
                    </span>
                    <span className="text-foreground flex-1">{v.desc}</span>
                    <span className="text-xs text-muted-foreground bg-background border border-border rounded px-1.5 py-0.5 shrink-0">{v.unit}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fun facts / Culture */}
          {formula.anecdote && (
            <div className="rounded-xl bg-amber-50 border border-amber-100 p-4">
              <p className="text-xs font-semibold text-amber-700 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Le savais-tu ?
              </p>
              <p className="text-sm text-amber-900 italic leading-relaxed">{formula.anecdote}</p>
            </div>
          )}

          {/* Mots-clés */}
          {formula.keywords?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {formula.keywords.map((k) => (
                <span key={k} className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">#{k}</span>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}