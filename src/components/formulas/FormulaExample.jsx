// FormulaExample — cas pratique d'application pour une formule du répertoire.
// Génère à la demande (via InvokeLLM, modèle rapide) un énoncé d'examen avec
// de vraies valeurs, puis la résolution rédigée pas à pas et la phrase réponse.
// Résultat mis en cache (localStorage, TTL 30 jours) pour un affichage instantané
// à la seconde ouverture.

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FlaskConical, Loader2, ChevronDown, Lightbulb, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { buildSharedKey, readShared, writeShared } from "@/lib/sharedContent";

const CACHE_PREFIX = "fxex_";
const CACHE_TTL = 30 * 24 * 60 * 60 * 1000; // 30 jours

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    problem: { type: "string", description: "Énoncé concret d'examen avec de vraies valeurs numériques" },
    steps: {
      type: "array",
      items: { type: "string" },
      description: "4 à 6 étapes de résolution rédigées, chacune montrant un calcul"
    },
    finalAnswer: { type: "string", description: "Phrase de réponse finale avec unité" }
  },
  required: ["problem", "steps", "finalAnswer"]
};

function buildPrompt(formula) {
  const vars = (formula.variables || []).map(v => `${v.symbol} = ${v.desc} (${v.unit})`).join(", ");
  return `Tu es un professeur de ${formula.subject === "Mathématiques" ? "mathématiques" : "sciences physiques"} expérimenté, niveau ${formula.level}.
Génère UN exemple d'application concret pour la formule suivante :

Nom : ${formula.name}
Formule (LaTeX) : ${formula.latex}
Niveau : ${formula.level} — Chapitre : ${formula.chapter}
Variables : ${vars}
Usage : ${formula.usage}

EXIGENCES :
- "problem" : un énoncé de type examen, une mise en situation concrète et réaliste avec DE VRAIES valeurs numériques simples et adaptées au niveau ${formula.level}.
- "steps" : 4 à 6 étapes de résolution rédigées pas à pas. Chaque étape montre explicitement comment on insère les valeurs, le calcul intermédiaire et l'unité. Sois précis et pédagogique.
- "finalAnswer" : une phrase de réponse complète et formulée (avec l'unité), comme un élève la rédigerait en fin de copie.
- Pas de mention que c'est généré par IA. Réponds en français.

Réponds STRICTEMENT selon le schéma JSON fourni.`;
}

function loadCache(formulaId) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + formulaId);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts > CACHE_TTL) return null;
    return parsed.data;
  } catch { return null; }
}

function saveCache(formulaId, data) {
  try { localStorage.setItem(CACHE_PREFIX + formulaId, JSON.stringify({ ts: Date.now(), data })); } catch {}
}

export default function FormulaExample({ formula }) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const accent = "#0F766E";

  async function fetchExample() {
    const cached = loadCache(formula.id);
    if (cached) { setData(cached); return; }
    setLoading(true);
    setError(null);
    const sharedKey = buildSharedKey(["formula_example", formula.id]);
    try {
      // Exemple identique pour tous les élèves : version préparée d'abord.
      const prepared = await readShared(sharedKey);
      if (prepared?.problem) {
        saveCache(formula.id, prepared);
        setData(prepared);
        return;
      }
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: buildPrompt(formula),
        response_json_schema: RESPONSE_SCHEMA,
        model: "gemini_3_flash",
      });
      if (!res?.problem) throw new Error("Réponse vide");
      saveCache(formula.id, res);
      await writeShared(sharedKey, "content", res, {
        subject: formula.subject,
        level: formula.level,
        topic: formula.name,
      });
      setData(res);
    } catch (e) {
      setError("Impossible de générer l'exemple. Réessaie.");
    } finally {
      setLoading(false);
    }
  }

  function toggle() {
    setOpen(o => !o);
    if (!open && !data && !loading && !error) fetchExample();
  }

  function regenerate() {
    try { localStorage.removeItem(CACHE_PREFIX + formula.id); } catch {}
    setData(null);
    setError(null);
    fetchExample();
  }

  return (
    <div className="mt-4 rounded-2xl border-2 overflow-hidden" style={{ borderColor: accent + "33", background: "#F0FDFA" }}>
      <button
        onClick={toggle}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left transition hover:bg-teal-50"
      >
        <span className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4" style={{ color: accent }} />
          <span className="font-heading font-bold text-sm" style={{ color: accent }}>
            Voir un exemple d'application
          </span>
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }}>
          <ChevronDown className="w-4 h-4" style={{ color: accent }} />
        </motion.span>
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
            <div className="px-4 pb-4 pt-1 space-y-3">
              {loading && (
                <div className="flex flex-col items-center gap-2 py-8">
                  <Loader2 className="w-6 h-6 animate-spin" style={{ color: accent }} />
                  <p className="text-xs font-body" style={{ color: accent }}>Rédaction d'un exemple concret…</p>
                </div>
              )}

              {!loading && error && (
                <div className="rounded-xl p-3 flex flex-col items-center gap-2 text-center" style={{ background: "#FEF2F2", border: "1px solid #FECACA" }}>
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <p className="text-xs text-red-700 font-body">{error}</p>
                  <button onClick={regenerate} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-red-500 hover:scale-105 transition">
                    <RefreshCw className="w-3 h-3" /> Réessayer
                  </button>
                </div>
              )}

              {!loading && !error && data && (
                <>
                  {/* Énoncé */}
                  <div className="rounded-xl p-3" style={{ background: "#FFFFFF", borderLeft: `3px solid ${accent}` }}>
                    <p className="text-[11px] font-bold uppercase tracking-wide mb-1.5 flex items-center gap-1" style={{ color: accent }}>
                      <Lightbulb className="w-3.5 h-3.5" /> Énoncé
                    </p>
                    <p className="text-sm font-body leading-relaxed" style={{ color: "#1A2332" }}>{data.problem}</p>
                  </div>

                  {/* Résolution pas à pas */}
                  <div className="rounded-xl p-3" style={{ background: "#FFFFFF" }}>
                    <p className="text-[11px] font-bold uppercase tracking-wide mb-2" style={{ color: accent }}>Résolution pas à pas</p>
                    <ol className="space-y-2">
                      {(data.steps || []).map((s, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-heading font-bold text-xs" style={{ background: accent + "15", color: accent }}>
                            {i + 1}
                          </span>
                          <span className="text-xs font-body leading-relaxed pt-0.5" style={{ color: "#334155" }}>{s}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Réponse finale */}
                  <div className="rounded-xl p-3 flex items-start gap-2" style={{ background: accent + "12", border: `1.5px solid ${accent}44` }}>
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: accent }} />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide mb-1" style={{ color: accent }}>Réponse finale</p>
                      <p className="text-sm font-body leading-relaxed font-medium" style={{ color: "#0F4F4A" }}>{data.finalAnswer}</p>
                    </div>
                  </div>

                  <button onClick={regenerate} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition hover:scale-105" style={{ background: accent + "15", color: accent }}>
                    <RefreshCw className="w-3 h-3" /> Générer un autre exemple
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}