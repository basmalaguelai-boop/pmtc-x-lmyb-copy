// RevisionQuestions — module d'auto-évaluation dynamique pour une œuvre au programme.
// Génère 10 questions clés via InvokeLLM en 2 lots de 5 (rendu progressif : les 5
// premières questions s'affichent rapidement, puis les 5 suivantes). Résultats mis
// en cache (localStorage, TTL 24h) pour un affichage instantané à la réouverture.
// Modèle rapide (gemini_3_flash) pour minimiser la latence.

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, Loader2, ChevronDown, HelpCircle, AlertCircle, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";

const PER_BATCH = 5;
const CACHE_PREFIX = "revq_";
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24h

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          category: { type: "string", enum: ["Intrigue", "Personnages", "Style", "Contexte historique", "Thèmes"] },
          bulletPoints: { type: "array", items: { type: "string" } },
          fullAnswer: { type: "string" }
        },
        required: ["question", "category", "bulletPoints", "fullAnswer"]
      }
    }
  },
  required: ["questions"]
};

function buildPrompt(book, batchIndex, seed) {
  const offset = batchIndex * PER_BATCH;
  const range = `les questions n°${offset + 1} à ${offset + PER_BATCH}`;
  return `Tu es un professeur de lettres françaises, spécialiste des œuvres au programme.
Génère EXACTEMENT ${PER_BATCH} questions de révision sur « ${book.title} » de ${book.author}.
Œuvre : ${book.title} — ${book.author} (${book.year}). Genre : ${book.genre}. Niveau : ${book.level}.
Résumé : ${book.summary}
Thèmes : ${(book.keyThemes || []).join(", ")}
Personnages : ${(book.characters || []).map(c => c.name).join(", ")}

Tu génères UNIQUEMENT ${range} d'un ensemble de 10 questions.
${batchIndex === 0
    ? "Commence par les questions sur l'intrigue et les personnages."
    : "Concentre-toi sur le style, le contexte historique/littéraire et les thèmes."}
${seed > 0 ? `Variation n°${seed + 1} : propose des questions différentes.` : ""}

Pour chaque question : 4 à 6 puces claires et mémorisables, PUIS une réponse développée en 2-3 phrases. Questions ouvertes (pas du QCM). Français académique. Pas de mention d'IA.
Réponds STRICTEMENT selon le schéma JSON.`;
}

function loadCache(bookId) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + bookId);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts > CACHE_TTL) return null;
    return parsed.data;
  } catch { return null; }
}

function saveCache(bookId, data) {
  try { localStorage.setItem(CACHE_PREFIX + bookId, JSON.stringify({ ts: Date.now(), data })); } catch {}
}

function QuestionCard({ q, index, accent }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3) }}
      className="rounded-2xl overflow-hidden border"
      style={{ background: "#FFFFFF", borderColor: accent + "22" }}
    >
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-start gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50"
        style={{ borderBottom: open ? `1px solid ${accent}1A` : "1px solid transparent" }}
      >
        <span className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center font-heading font-bold text-xs" style={{ background: accent + "15", color: accent }}>
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full" style={{ background: accent + "12", color: accent }}>
              {q.category}
            </span>
          </div>
          <p className="text-sm font-heading font-semibold leading-snug" style={{ color: "#1A2332" }}>{q.question}</p>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} className="flex-shrink-0 mt-1">
          <ChevronDown className="w-4 h-4" style={{ color: accent }} />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 py-4" style={{ background: "#FAFBFC" }}>
              <p className="text-[11px] font-bold uppercase tracking-wide mb-2" style={{ color: accent }}>Points clés à retenir</p>
              <ul className="space-y-1.5 mb-3">
                {(q.bulletPoints || []).map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs font-body leading-relaxed" style={{ color: "#334155" }}>
                    <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full mt-1.5" style={{ background: accent }} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="rounded-xl p-3 mt-2" style={{ background: accent + "0A", borderLeft: `3px solid ${accent}` }}>
                <p className="text-[11px] font-bold uppercase tracking-wide mb-1" style={{ color: accent }}>Réponse développée</p>
                <p className="text-xs font-body leading-relaxed" style={{ color: "#334155" }}>{q.fullAnswer}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function RevisionQuestions({ book, accent }) {
  const [questions, setQuestions] = useState([]);
  const [loadingBatch, setLoadingBatch] = useState(false); // chargement en cours d'un lot
  const [error, setError] = useState(null);
  const [seed, setSeed] = useState(0);
  const mounted = useRef(true);
  const total = 10;

  const fetchBatch = useCallback(async (batchIndex, currentSeed) => {
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: buildPrompt(book, batchIndex, currentSeed),
      response_json_schema: RESPONSE_SCHEMA,
      model: "gemini_3_flash",
    });
    const list = Array.isArray(res?.questions) ? res.questions : [];
    if (list.length === 0) throw new Error("Réponse vide");
    return list;
  }, [book]);

  const loadAll = useCallback(async (currentSeed) => {
    setError(null);

    // Cache : affichage instantané si disponible (hors régénération)
    if (currentSeed === 0) {
      const cached = loadCache(book.id);
      if (cached && Array.isArray(cached) && cached.length > 0) {
        setQuestions(cached);
        return;
      }
    }

    setQuestions([]);
    setLoadingBatch(true);
    try {
      // Lot 1 — rendu progressif dès réception
      const first = await fetchBatch(0, currentSeed);
      if (!mounted.current) return;
      setQuestions(first);

      // Lot 2 — les 5 suivantes s'ajoutent
      setLoadingBatch(true);
      const second = await fetchBatch(1, currentSeed);
      if (!mounted.current) return;
      const all = [...first, ...second];
      setQuestions(all);
      if (currentSeed === 0) saveCache(book.id, all);
    } catch (e) {
      if (mounted.current) setError("Impossible de générer les questions pour le moment. Réessaie.");
    } finally {
      if (mounted.current) setLoadingBatch(false);
    }
  }, [book, fetchBatch]);

  useEffect(() => {
    mounted.current = true;
    loadAll(seed);
    return () => { mounted.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  function regenerate() {
    setSeed(s => s + 1);
  }

  const done = questions.length >= total;

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5" style={{ color: accent }} />
          <h2 className="font-heading font-bold text-lg" style={{ color: "#1A2332" }}>Questions de révision</h2>
          {questions.length > 0 && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: accent + "15", color: accent }}>
              {questions.length}/10
            </span>
          )}
        </div>
        <button
          onClick={regenerate}
          disabled={loadingBatch}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition hover:scale-105 disabled:opacity-60 shadow-sm"
          style={{ background: accent, color: "#FFFFFF" }}
        >
          {loadingBatch ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          Régénérer
        </button>
      </div>

      <p className="text-xs font-body mb-4 flex items-center gap-1.5" style={{ color: "#5B6470" }}>
        <Sparkles className="w-3.5 h-3.5" style={{ color: accent }} />
        Auto-évalue-toi : essaie de répondre à voix haute avant d'afficher la correction.
      </p>

      {questions.length === 0 && loadingBatch && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: accent }} />
          <p className="text-sm font-body" style={{ color: "#5B6470" }}>Préparation de tes 10 questions…</p>
        </div>
      )}

      {error && !loadingBatch && (
        <div className="rounded-2xl p-4 flex flex-col items-center gap-3 text-center" style={{ background: "#FEF2F2", border: "1px solid #FECACA" }}>
          <AlertCircle className="w-6 h-6 text-red-500" />
          <p className="text-sm font-body text-red-700">{error}</p>
          <button onClick={regenerate} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-500 transition hover:scale-105">
            <RefreshCw className="w-3.5 h-3.5" /> Réessayer
          </button>
        </div>
      )}

      {questions.length > 0 && (
        <div className="space-y-2.5">
          {questions.map((q, i) => (
            <QuestionCard key={i} q={q} index={i} accent={accent} />
          ))}
          {!done && loadingBatch && (
            <div className="flex items-center justify-center gap-2 py-4">
              <Loader2 className="w-4 h-4 animate-spin" style={{ color: accent }} />
              <span className="text-xs font-body" style={{ color: accent }}>Chargement des questions suivantes…</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}