// FillBlanksGame — "Texte à trous" pour réviser le vocabulaire.
// L'élève glisse-dépose une étiquette, clique pour sélectionner, ou tape le mot.
// Modifiable à tout moment tant qu'il n'a pas cliqué « Valider ».
// Palette pastel "baby colors" : rose, bleu, jaune, violet.

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, RefreshCw, Loader2, X, Type } from "lucide-react";
import { base44 } from "@/api/base44Client";

const BABY = {
  pink: "#FCE7F3",
  blue: "#BEE3F8",
  yellow: "#FFF1A8",
  purple: "#C4B5FD",
  text: "#2D1A47",
  shadow: "0 4px 12px rgba(0,0,0,0.05)",
};

const LEVEL_MAP = { "6e": "6ème", "5e": "5ème", "4e": "4ème", "3e": "3ème", "2nde": "2nde", "1re": "1ère", "Ter": "Terminale" };

export default function FillBlanksGame({ chapter, level, onBack }) {
  const fullLevel = LEVEL_MAP[level] || level || "3ème";
  const [exercise, setExercise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({}); // { blankId: word }
  const [activeBlank, setActiveBlank] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [draggingWord, setDraggingWord] = useState(null);
  const [ghost, setGhost] = useState({ x: 0, y: 0 });
  const [hoverBlank, setHoverBlank] = useState(null);
  const blankRefs = useRef({});
  const inputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    async function gen() {
      try {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `Tu es un professeur. Génère un exercice de "texte à trous" pour réviser le vocabulaire du chapitre "${chapter?.title}" (niveau ${fullLevel}).

Crée un texte court (2-3 phrases) avec 4-6 mots manquants. Chaque mot manquant est marqué par ___ (trois underscores consécutifs).

RÈGLES:
- Le texte doit être pédagogique et pertinent pour le chapitre.
- Les mots manquants doivent être des mots-clés importants (vocabulaire, concepts, dates, noms).
- Fournis la liste des mots corrects dans l'ordre d'apparition.
- Ajoute 2-3 distracteurs (mots plausibles mais incorrects) dans le wordPool.
- Tous les textes en FRANÇAIS correct, caractères standards.
- Le texte doit utiliser ___ (exactement trois underscores) pour chaque trou.

Réponds UNIQUEMENT en JSON:
{
  "text": "Le texte avec ___ pour chaque mot manquant",
  "blanks": [{ "id": "b1", "answer": "mot1" }, { "id": "b2", "answer": "mot2" }],
  "wordPool": ["mot1", "mot2", "distracteur1", "distracteur2"]
}`,
          response_json_schema: {
            type: "object",
            additionalProperties: true,
            properties: {
              text: { type: "string" },
              blanks: { type: "array", items: { type: "object", additionalProperties: true, properties: {
                id: { type: "string" }, answer: { type: "string" },
              } } },
              wordPool: { type: "array", items: { type: "string" } },
            },
          },
        });
        if (!cancelled) { setExercise(res); setLoading(false); }
      } catch {
        if (!cancelled) { setExercise(null); setLoading(false); }
      }
    }
    gen();
    return () => { cancelled = true; };
  }, [chapter?.title, fullLevel]);

  const segments = exercise?.text?.split("___") || [];
  const blanks = exercise?.blanks || [];
  const usedWords = new Set(Object.values(answers).filter(Boolean));
  const availableWords = (exercise?.wordPool || []).filter(w => !usedWords.has(w));

  // ── Drag from pool ──
  function onWordPointerDown(e, word) {
    if (showResult) return;
    e.preventDefault();
    setDraggingWord(word);
    setGhost({ x: e.clientX, y: e.clientY });
  }

  useEffect(() => {
    if (!draggingWord) return;
    function move(e) {
      setGhost({ x: e.clientX, y: e.clientY });
      let found = null;
      for (const [id, el] of Object.entries(blankRefs.current)) {
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) { found = id; break; }
      }
      setHoverBlank(found);
    }
    function up() {
      if (hoverBlank) {
        setAnswers(prev => ({ ...prev, [hoverBlank]: draggingWord }));
      }
      setDraggingWord(null);
      setHoverBlank(null);
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  }, [draggingWord, hoverBlank]);

  // ── Click to fill ──
  function handleBlankClick(blankId) {
    if (showResult) return;
    setActiveBlank(prev => prev === blankId ? null : blankId);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  function handleWordClick(word) {
    if (showResult || !activeBlank) return;
    setAnswers(prev => ({ ...prev, [activeBlank]: word }));
    setActiveBlank(null);
  }

  function handleRemoveWord(blankId) {
    if (showResult) return;
    setAnswers(prev => { const next = { ...prev }; delete next[blankId]; return next; });
  }

  // ── Scoring ──
  function scoreFor(blankId) {
    const answer = answers[blankId];
    if (!answer) return null;
    const blank = blanks.find(b => b.id === blankId);
    if (!blank) return null;
    const norm = (s) => (s || "").toLowerCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return { correct: norm(answer) === norm(blank.answer) };
  }
  const correctCount = blanks.filter(b => scoreFor(b.id)?.correct).length;
  const filledCount = blanks.filter(b => answers[b.id]).length;

  if (loading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="w-8 h-8 animate-spin" style={{ color: BABY.purple }} /></div>;
  }
  if (!exercise || blanks.length === 0) {
    return (
      <div className="text-center py-8" style={{ color: BABY.text }}>
        <span className="text-4xl block mb-2">✏️</span>
        <p className="text-sm font-body">Exercice indisponible pour ce chapitre. Réessaie plus tard.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5" style={{ color: BABY.text }}>
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: BABY.purple, boxShadow: BABY.shadow }}>
            <Type className="w-4 h-4" style={{ color: BABY.text }} />
          </div>
          <span className="text-xs font-bold">Texte à trous — {chapter?.title}</span>
        </div>
        <button onClick={onBack} className="text-xs px-3 py-1.5 rounded-2xl font-bold transition" style={{ background: BABY.blue, color: BABY.text, boxShadow: BABY.shadow }}>← Modes</button>
      </div>

      {/* Exercise text with blanks */}
      <div className="rounded-2xl p-5" style={{ background: BABY.blue, boxShadow: BABY.shadow }}>
        <p className="text-sm font-body leading-relaxed" style={{ color: BABY.text }}>
          {segments.map((seg, i) => {
            const blank = blanks[i];
            if (!blank) return <span key={i}>{seg}</span>;
            const answer = answers[blank.id];
            const isActive = activeBlank === blank.id;
            const isHover = hoverBlank === blank.id;
            const score = showResult ? scoreFor(blank.id) : null;
            return (
              <span key={i}>
                {seg}
                <span
                  ref={el => { blankRefs.current[blank.id] = el; }}
                  className="inline-flex items-center mx-0.5 align-middle"
                >
                  {showResult ? (
                    <span className="px-2 py-0.5 rounded-lg text-xs font-bold" style={{
                      background: score?.correct ? "#10B98120" : answer ? "#EF444420" : "#EF444410",
                      color: score?.correct ? "#10B981" : "#EF4444",
                    }}>
                      {answer || "—"}
                      {!score?.correct && <span className="ml-1 opacity-70">→ {blank.answer}</span>}
                    </span>
                  ) : answer ? (
                    <button
                      onClick={() => handleRemoveWord(blank.id)}
                      className="px-2 py-0.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition hover:scale-105"
                      style={{ background: BABY.yellow, color: BABY.text, boxShadow: "0 2px 4px rgba(0,0,0,0.05)" }}
                    >
                      {answer} <X className="w-3 h-3" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBlankClick(blank.id)}
                      className="px-3 py-0.5 rounded-lg text-xs font-bold transition"
                      style={{
                        background: isHover ? BABY.purple : isActive ? BABY.purple : BABY.pink,
                        border: `2px dashed ${isActive || isHover ? BABY.purple : "#C4B5FD88"}`,
                        color: BABY.text,
                        minWidth: 56,
                      }}
                    >
                      {isActive ? "…" : "___"}
                    </button>
                  )}
                </span>
              </span>
            );
          })}
        </p>
      </div>

      {/* Typing input — appears when a blank is active */}
      {activeBlank && !showResult && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 rounded-2xl p-3" style={{ background: BABY.yellow, boxShadow: BABY.shadow }}>
          <span className="text-xs font-bold" style={{ color: BABY.text }}>Tape ta réponse :</span>
          <input
            ref={inputRef}
            value={answers[activeBlank] || ""}
            onChange={(e) => setAnswers(prev => ({ ...prev, [activeBlank]: e.target.value }))}
            onKeyDown={(e) => { if (e.key === "Enter") setActiveBlank(null); }}
            placeholder="Mot manquant…"
            className="flex-1 px-3 py-1.5 rounded-xl text-xs font-bold outline-none"
            style={{ background: "#fff", color: BABY.text, border: `2px solid ${BABY.purple}` }}
          />
          <button onClick={() => setActiveBlank(null)} className="text-xs px-3 py-1.5 rounded-xl font-bold transition" style={{ background: BABY.purple, color: BABY.text }}>OK</button>
        </motion.div>
      )}

      {/* Word pool */}
      {!showResult && (
        <div>
          <p className="text-xs font-bold mb-2" style={{ color: BABY.text }}>Étiquettes à placer :</p>
          <div className="flex flex-wrap gap-2">
            {availableWords.length === 0 ? (
              <p className="text-xs italic font-body" style={{ color: BABY.text, opacity: 0.6 }}>Tous les mots sont placés ! Ajuste-les si besoin, puis valide.</p>
            ) : (
              availableWords.map((word, i) => (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.95 }}
                  onPointerDown={(e) => onWordPointerDown(e, word)}
                  onClick={() => handleWordClick(word)}
                  className="px-3 py-2 rounded-2xl text-xs font-bold transition cursor-grab active:cursor-grabbing"
                  style={{ background: BABY.purple, color: BABY.text, boxShadow: "0 2px 6px rgba(0,0,0,0.05)", touchAction: "none" }}
                >
                  {word}
                </motion.button>
              ))
            )}
          </div>
          <p className="text-[10px] mt-2" style={{ color: BABY.text, opacity: 0.5 }}>Glisse une étiquette dans un trou, ou clique un trou puis une étiquette, ou clique un trou et tape le mot.</p>
        </div>
      )}

      {/* Valider / Results — always enabled, no blocking */}
      <AnimatePresence>
        {showResult ? (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <div className="rounded-2xl p-4" style={{ background: correctCount === blanks.length ? "#10B98110" : "#F59E0B10", border: `2px solid ${correctCount === blanks.length ? "#10B98144" : "#F59E0B44"}` }}>
              <p className="font-heading font-bold text-sm" style={{ color: correctCount === blanks.length ? "#10B981" : "#F59E0B" }}>
                {correctCount} / {blanks.length} bien placés !
              </p>
              {filledCount < blanks.length && <p className="text-xs mt-1" style={{ color: BABY.text, opacity: 0.7 }}>{blanks.length - filledCount} trou(s) non rempli(s).</p>}
            </div>
            {blanks.filter(b => !scoreFor(b.id)?.correct).length > 0 && (
              <div className="space-y-2">
                {blanks.filter(b => !scoreFor(b.id)?.correct).map(b => (
                  <div key={b.id} className="rounded-xl p-3 text-xs" style={{ background: "#EF444408", color: BABY.text }}>
                    <span className="font-bold">Trou {b.id.replace("b", "")} :</span> la bonne réponse était <span className="font-bold" style={{ color: "#10B981" }}>{b.answer}</span>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => { setAnswers({}); setShowResult(false); setActiveBlank(null); }} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition hover:scale-[1.01]" style={{ background: BABY.purple, color: BABY.text, boxShadow: BABY.shadow }}>
              <RefreshCw className="w-4 h-4" /> Rejouer
            </button>
          </motion.div>
        ) : (
          <button onClick={() => setShowResult(true)} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition hover:scale-[1.01]" style={{ background: BABY.purple, color: BABY.text, boxShadow: BABY.shadow }}>
            <Check className="w-4 h-4" /> Valider mes réponses
          </button>
        )}
      </AnimatePresence>

      {/* Drag ghost */}
      {draggingWord && (
        <div className="pointer-events-none fixed z-[9999]" style={{ left: ghost.x - 30, top: ghost.y - 16 }}>
          <div className="px-3 py-2 rounded-2xl text-xs font-bold" style={{ background: BABY.purple, color: BABY.text, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
            {draggingWord}
          </div>
        </div>
      )}
    </div>
  );
}