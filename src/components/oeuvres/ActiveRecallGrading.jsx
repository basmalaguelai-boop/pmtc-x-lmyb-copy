import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check, X, RefreshCw, Send, BookOpen, ChevronDown } from "lucide-react";

function gradeAnswer(answer, keywords) {
  if (!answer.trim()) return { score: 0, matched: [], missed: keywords };
  const lower = answer.toLowerCase();
  const matched = keywords.filter((k) => lower.includes(k.toLowerCase()));
  const missed = keywords.filter((k) => !lower.includes(k.toLowerCase()));
  const ratio = matched.length / keywords.length;
  // Bonus for answer length (encourages real writing, not just keyword stuffing)
  const lengthBonus = answer.trim().split(/\s+/).length > 30 ? 0.5 : 0;
  let score = Math.round((ratio + lengthBonus * 0.15) * 5);
  score = Math.min(5, Math.max(0, score));
  return { score, matched, missed };
}

const SCORE_STYLES = {
  0: { color: "#EF4444", label: "À retravailler", emoji: "📚" },
  1: { color: "#F97316", label: "Insuffisant", emoji: "💪" },
  2: { color: "#F59E0B", label: "Passable", emoji: "✏️" },
  3: { color: "#EAB308", label: "Correct", emoji: "👍" },
  4: { color: "#22C55E", label: "Très bien", emoji: "🌟" },
  5: { color: "#16A34A", label: "Excellent !", emoji: "🏆" },
};

export default function ActiveRecallGrading({ questions, style }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [graded, setGraded] = useState(false);
  const [result, setResult] = useState(null);
  const [showModel, setShowModel] = useState(false);

  if (!questions?.length) {
    return (
      <div className="text-center py-8">
        <p className="text-sm" style={{ color: style.subtext }}>Aucune question disponible pour cette œuvre.</p>
      </div>
    );
  }

  const q = questions[currentIdx % questions.length];
  const sc = SCORE_STYLES[result?.score ?? -1] || null;

  function handleGrade() {
    const r = gradeAnswer(answer, q.keywords);
    setResult(r);
    setGraded(true);
  }

  function handleRefresh() {
    setCurrentIdx((prev) => prev + 1);
    setAnswer("");
    setGraded(false);
    setResult(null);
    setShowModel(false);
  }

  function handleRetry() {
    setGraded(false);
    setResult(null);
    setAnswer("");
    setShowModel(false);
  }

  return (
    <div className="space-y-4">
      {/* Question header + refresh */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: style.accent + "22", color: style.accent }}>
              Question {currentIdx + 1} / {questions.length}
            </span>
            <span className="text-xs" style={{ color: style.subtext }}>Active Recall ✍️</span>
          </div>
          <p className="text-sm font-bold leading-relaxed" style={{ color: style.text }}>
            {q.question}
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition hover:scale-105"
          style={{ background: style.accent + "22", color: style.accent }}
          title="Nouvelle question"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Nouvelle
        </button>
      </div>

      {/* Textarea */}
      <div className="relative">
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={graded}
          placeholder="Rédige ta réponse ici… Sois précis(e) et utilise le vocabulaire du cours ✍️"
          rows={6}
          className="w-full text-sm px-4 py-3 rounded-2xl border-2 resize-none font-body leading-relaxed transition outline-none"
          style={{
            background: graded ? style.accent + "08" : "#fff",
            borderColor: graded ? (sc?.color || style.accent) + "55" : style.accent + "33",
            color: "#1e293b",
          }}
        />
        {!graded && (
          <p className="text-[10px] mt-1 text-right" style={{ color: style.subtext }}>
            {answer.trim().split(/\s+/).filter(Boolean).length} mot(s)
          </p>
        )}
      </div>

      {/* Validate button */}
      {!graded ? (
        <button
          onClick={handleGrade}
          disabled={!answer.trim()}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm shadow-lg transition hover:scale-[1.02] disabled:opacity-40"
          style={{ background: style.accent, color: style.bg }}
        >
          <Send className="w-4 h-4" /> Valider ma réponse
        </button>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Score */}
            <div
              className="rounded-2xl p-4 flex items-center gap-4 border-2"
              style={{ borderColor: sc?.color + "44", background: sc?.color + "11" }}
            >
              <div
                className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-heading font-bold shrink-0"
                style={{ background: sc?.color, color: "#fff" }}
              >
                <span className="text-2xl leading-none">{result.score}</span>
                <span className="text-[10px] opacity-80">/ 5</span>
              </div>
              <div>
                <p className="font-heading font-bold text-lg" style={{ color: sc?.color }}>
                  {sc?.emoji} {sc?.label}
                </p>
                <p className="text-xs font-body" style={{ color: style.subtext }}>
                  {result.matched.length} mot(s)-clé(s) sur {q.keywords.length} retrouvé(s)
                </p>
              </div>
              <button
                onClick={handleRetry}
                className="ml-auto shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition hover:scale-105"
                style={{ background: style.accent + "22", color: style.accent }}
              >
                <RefreshCw className="w-3.5 h-3.5" /> Réessayer
              </button>
            </div>

            {/* Keyword breakdown */}
            <div className="rounded-2xl p-4" style={{ background: style.accent + "08", border: `1px solid ${style.accent}22` }}>
              <p className="text-xs font-bold mb-2" style={{ color: style.accent }}>Mots-clés attendus :</p>
              <div className="flex flex-wrap gap-1.5">
                {q.keywords.map((kw, i) => {
                  const found = result.matched.includes(kw);
                  return (
                    <span
                      key={i}
                      className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full"
                      style={{
                        background: found ? "#22C55E15" : "#EF444415",
                        color: found ? "#16A34A" : "#EF4444",
                      }}
                    >
                      {found ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                      {kw}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Correction */}
            <div className="rounded-2xl p-4" style={{ background: "#fff", border: `1px solid ${style.accent}33` }}>
              <p className="text-xs font-bold mb-2" style={{ color: style.accent }}>📋 Correction analytique :</p>
              <ul className="space-y-1.5">
                {q.correction.map((c, i) => (
                  <li key={i} className="text-xs font-body flex items-start gap-2" style={{ color: "#475569" }}>
                    <span className="shrink-0">{c.startsWith("✓") ? "✅" : c.startsWith("✗") ? "❌" : "•"}</span>
                    <span>{c.replace(/^[✓✗]\s*/, "")}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Model answer */}
            <button
              onClick={() => setShowModel(!showModel)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition hover:scale-[1.01]"
              style={{ background: style.accent + "15", color: style.accent, border: `1px solid ${style.accent}33` }}
            >
              <BookOpen className="w-3.5 h-3.5" />
              {showModel ? "▲ Masquer la réponse modèle" : "▼ Voir la réponse entièrement rédigée"}
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showModel ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {showModel && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div
                    className="rounded-2xl p-4 text-sm font-body leading-relaxed"
                    style={{ background: style.bg, color: style.text, border: `2px solid ${style.accent}44` }}
                  >
                    <p className="text-xs font-bold mb-2" style={{ color: style.accent }}>🏆 Réponse modèle :</p>
                    {q.modelAnswer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}