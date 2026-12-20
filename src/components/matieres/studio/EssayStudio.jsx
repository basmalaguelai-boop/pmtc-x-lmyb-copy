import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, PenLine, MessagesSquare, RotateCcw, Check, AlertTriangle, Highlighter } from "lucide-react";
import { base44 } from "@/api/base44Client";
import StudioComposer from "@/components/matieres/studio/StudioComposer";

const STUDIO_SCHEMA = {
  type: "object",
  properties: {
    problematique: { type: "string" },
    plan: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          thesis: { type: "string" },
          arguments: {
            type: "array",
            items: {
              type: "object",
              properties: {
                claim: { type: "string" },
                evidence: { type: "string" },
                terms: { type: "array", items: { type: "string" } },
              },
              required: ["claim", "evidence"],
            },
          },
        },
        required: ["title", "arguments"],
      },
    },
    essay: { type: "string" },
    terms: { type: "array", items: { type: "string" } },
  },
  required: ["problematique", "plan", "essay"],
};

const GRADE_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "number" },
    criteria: {
      type: "array",
      items: {
        type: "object",
        properties: { name: { type: "string" }, score: { type: "number" }, comment: { type: "string" } },
        required: ["name", "score", "comment"],
      },
    },
    strengths: { type: "array", items: { type: "string" } },
    to_improve: { type: "array", items: { type: "string" } },
    next_step: { type: "string" },
    corrected_excerpt: { type: "string" },
  },
  required: ["score", "criteria"],
};

const MODES = [
  { id: "build", label: "Construire", icon: Sparkles },
  { id: "grade", label: "Corriger mon essai", icon: PenLine },
  { id: "tutor", label: "Tuteur", icon: MessagesSquare },
];

function buildPrompt(studio, level, question) {
  const cfg = studio.studio;
  const lang =
    cfg.language === "en"
      ? "en anglais (anglais académique clair, niveau lycée)"
      : "en français (phrases complètes, vocabulaire du cours)";
  const specifics = {
    "hist-geo":
      "EXIGENCES HISTOIRE-GÉO : chaque argument s'appuie sur une date exacte, un acteur nommé et une échelle spatiale explicite (locale, nationale, mondiale). Une composition ne raconte pas : elle démontre et tranche.",
    si: "EXIGENCES SI : chaque argument s'appuie sur une grandeur, une valeur et son unité, et compare au moins deux solutions. La conclusion justifie un compromis au regard du cahier des charges.",
    "anglais-lit":
      "LITERATURE REQUIREMENTS: every argument quotes three or four words from the text and names the device (metaphor, irony, point of view, syntax) before explaining its effect on the reader. No plot summary.",
  };
  return `Tu es professeur de ${studio.name}${level ? ` pour une classe de ${level}` : ""}. Un élève te donne un sujet et tu l'accompagnes : tu montres la démarche, tu ne donnes pas une réponse à recopier.

SUJET : « ${question} »

Tout le contenu est rédigé ${lang}.

RÈGLES :
- "problematique" : UNE seule phrase interrogative qui met le sujet sous tension (deux idées qui s'opposent), jamais une reformulation du sujet.
- "plan" : 2 ou 3 parties. Chaque partie a un "title" qui affirme une idée (jamais « I. … »), une "thesis" en une phrase, et 2 à 3 "arguments". Chaque argument a un "claim" (l'idée), une "evidence" (le repère précis : date, acteur, chiffre, citation courte, valeur technique) et "terms" (1 à 3 dates ou mots-clés à retenir).
- "essay" : la rédaction complète, 500 à 700 mots, paragraphes séparés par une ligne vide. Introduction qui pose le sujet et annonce la problématique, développement qui suit le plan, conclusion qui tranche. De la prose, aucun titre, aucune puce.
- "terms" : les dates et les termes à surligner dans la rédaction (8 à 15 entrées, chacun présent tel quel dans le texte).
- Rien d'inventé : une œuvre, une date ou un événement cité doit être exact. Aucun crochet, aucun « … », aucun commentaire sur ta propre réponse.

${specifics[studio.id] || ""}

Réponds en JSON.`;
}

function buildGradePrompt(studio, level, question, essay) {
  const cfg = studio.studio;
  return `Tu corriges l'essai d'un élève${level ? ` de ${level}` : ""} en ${studio.name}.
${question ? `SUJET : « ${question} »` : "SUJET : non précisé par l'élève."}

ESSAI DE L'ÉLÈVE :
"""
${essay.slice(0, 6000)}
"""

Grille d'évaluation : ${cfg.rubric.join(" · ")}.

Tu rends un "score" sur 20 (entier), puis "criteria" : une entrée par critère de la grille, avec "name", "score" (0 à 5) et "comment" (deux phrases maximum : ce qui est fait, ce qui manque). Puis "strengths" (2 à 3 points forts réels), "to_improve" (3 à 4 corrections précises avec la règle à appliquer), "next_step" (une seule action à faire ensuite) et "corrected_excerpt" (la réécriture d'UNE phrase faible de l'essai, précédée de la phrase d'origine).

Ne félicite pas ce qui est faux, ne réécris pas tout l'essai, n'invente aucune citation absente du texte. ${
    cfg.language === "en" ? "Réponds en anglais." : "Réponds en français."
  } Réponds en JSON.`;
}

function Highlighted({ text, terms, on }) {
  const clean = terms.filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(\\b(?:1[0-9]{3}|20[0-9]{2})\\b${clean.length ? `|${clean.join("|")}` : ""})`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((chunk, i) =>
        on && i % 2 === 1 ? (
          <mark key={i} className="rounded bg-amber-200/70 px-0.5 text-inherit">{chunk}</mark>
        ) : (
          <span key={i}>{chunk}</span>
        ),
      )}
    </>
  );
}

export default function EssayStudio({ studio, level }) {
  const navigate = useNavigate();
  const cfg = studio.studio;
  const [mode, setMode] = useState("build");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("essay");
  const [highlight, setHighlight] = useState(true);
  const [ownEssay, setOwnEssay] = useState("");
  const [grading, setGrading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function generate() {
    if (!question.trim() || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    setFeedback(null);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: buildPrompt(studio, level, question.trim()),
        response_json_schema: STUDIO_SCHEMA,
      });
      if (!res?.essay) throw new Error("Réponse vide");
      setResult({
        problematique: res.problematique || "",
        plan: Array.isArray(res.plan) ? res.plan : [],
        essay: res.essay,
        terms: Array.isArray(res.terms) ? res.terms : [],
      });
      setTab("essay");
    } catch {
      setError("L'atelier n'a pas pu produire la réponse. Réessaie dans un instant.");
    } finally {
      setLoading(false);
    }
  }

  async function grade() {
    if (ownEssay.trim().length < 80 || grading) return;
    setGrading(true);
    setError("");
    setFeedback(null);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: buildGradePrompt(studio, level, question.trim(), ownEssay.trim()),
        response_json_schema: GRADE_SCHEMA,
      });
      setFeedback({
        score: Math.max(0, Math.min(20, Math.round(Number(res?.score) || 0))),
        criteria: Array.isArray(res?.criteria) ? res.criteria : [],
        strengths: Array.isArray(res?.strengths) ? res.strengths : [],
        to_improve: Array.isArray(res?.to_improve) ? res.to_improve : [],
        next_step: res?.next_step || "",
        corrected_excerpt: res?.corrected_excerpt || "",
      });
    } catch {
      setError("La correction n'a pas pu être produite. Réessaie dans un instant.");
    } finally {
      setGrading(false);
    }
  }

  return (
    <div>
      {/* Modes */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {MODES.map((m) => {
          const Icon = m.icon;
          const on = mode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className="flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 font-body text-xs font-bold transition"
              style={{
                borderColor: on ? studio.color : "#E6E1F5",
                background: on ? studio.color : "#fff",
                color: on ? "#fff" : "#4B4560",
              }}
            >
              <Icon className="h-3.5 w-3.5" /> {m.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-3 flex items-start gap-2 rounded-2xl border-2 border-amber-200 bg-amber-50 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="font-body text-xs text-amber-800">{error}</p>
        </div>
      )}

      {/* ── Construire ── */}
      {mode === "build" && (
        <div>
          <div className="rounded-3xl border-2 bg-white p-4" style={{ borderColor: `${studio.color}22` }}>
            <p className="font-heading text-base font-bold text-slate-800">{cfg.title}</p>
            <p className="mb-3 font-body text-xs text-slate-500">{cfg.subtitle}</p>
            <StudioComposer
              value={question}
              onChange={setQuestion}
              onSubmit={generate}
              loading={loading}
              placeholder={cfg.placeholder}
              samples={cfg.samples}
              onGradeMode={() => setMode("grade")}
              highlightOn={highlight}
              onToggleHighlight={() => setHighlight((v) => !v)}
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {cfg.samples.map((s) => (
                <button
                  key={s}
                  onClick={() => setQuestion(s)}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-left font-body text-[11px] text-slate-500 transition hover:border-slate-300 hover:text-slate-800"
                >
                  {s.length > 62 ? `${s.slice(0, 62)}…` : s}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-slate-100 bg-white p-4">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" />
              <p className="font-body text-xs text-slate-500">
                Recherche de la problématique, du plan et des arguments…
              </p>
            </div>
          )}

          {result && !loading && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-3">
              <div className="rounded-2xl border-2 p-4" style={{ borderColor: `${studio.color}33`, background: `${studio.color}0A` }}>
                <p className="mb-1 font-body text-[10px] font-bold uppercase tracking-wide" style={{ color: studio.color }}>
                  Problématique
                </p>
                <p className="font-heading text-sm font-bold leading-snug text-slate-800">{result.problematique}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-xl border-2 border-[#E6E1F5] bg-white p-0.5">
                  {[
                    { id: "essay", label: cfg.essayLabel },
                    { id: "plan", label: cfg.planLabel },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id)}
                      className="rounded-lg px-3 py-1.5 font-body text-xs font-bold transition"
                      style={{ background: tab === t.id ? `${studio.color}18` : "transparent", color: tab === t.id ? studio.color : "#6C5C8A" }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setHighlight((v) => !v)}
                  className="ml-auto flex items-center gap-1.5 rounded-xl border-2 border-[#E6E1F5] bg-white px-2.5 py-1.5 font-body text-[11px] font-bold text-[#4B4560] transition hover:border-slate-300"
                >
                  <Highlighter className={`h-3.5 w-3.5 ${highlight ? "text-[#7C3AED]" : ""}`} />
                  Dates & termes
                  <span
                    className="ml-1 inline-flex h-4 w-7 items-center rounded-full p-0.5 transition"
                    style={{ background: highlight ? studio.color : "#DCD6F7" }}
                  >
                    <span className={`h-3 w-3 rounded-full bg-white transition ${highlight ? "translate-x-3" : ""}`} />
                  </span>
                </button>
              </div>

              {tab === "essay" && (
                <div className="rounded-3xl border-2 border-slate-100 bg-white p-5 shadow-sm">
                  <div className="space-y-3 font-body text-[13.5px] leading-[1.85] text-slate-700">
                    {result.essay
                      .split(/\n+/)
                      .filter((p) => p.trim())
                      .map((p, i) => (
                        <p key={i}>
                          <Highlighted text={p} terms={result.terms} on={highlight} />
                        </p>
                      ))}
                  </div>
                </div>
              )}

              {tab === "plan" && (
                <div className="space-y-2.5">
                  {result.plan.map((part, i) => (
                    <div key={i} className="rounded-2xl border-2 bg-white p-4" style={{ borderColor: `${studio.color}22` }}>
                      <div className="flex items-start gap-2.5">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-heading text-[11px] font-bold text-white"
                          style={{ background: studio.color }}
                        >
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-heading text-sm font-bold text-slate-800">{part.title}</p>
                          {part.thesis && <p className="mt-0.5 font-body text-xs italic text-slate-500">{part.thesis}</p>}
                          <div className="mt-2 space-y-2">
                            {(part.arguments || []).map((arg, j) => (
                              <div key={j} className="rounded-xl bg-slate-50 p-2.5">
                                <p className="font-body text-[12.5px] font-bold text-slate-700">{arg.claim}</p>
                                <p className="mt-0.5 font-body text-[12px] leading-relaxed text-slate-600">
                                  <Highlighted text={arg.evidence || ""} terms={arg.terms || []} on={highlight} />
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={generate}
                  className="flex items-center gap-1.5 rounded-xl border-2 border-[#E6E1F5] bg-white px-3 py-2 font-body text-xs font-bold text-[#4B4560] transition hover:border-slate-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Régénérer
                </button>
                <button
                  onClick={() => setMode("grade")}
                  className="flex items-center gap-1.5 rounded-xl border-2 border-[#E6E1F5] bg-white px-3 py-2 font-body text-xs font-bold text-[#4B4560] transition hover:border-slate-300"
                >
                  <PenLine className="h-3.5 w-3.5" /> Corriger mon essai
                </button>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* ── Corriger mon essai ── */}
      {mode === "grade" && (
        <div className="rounded-3xl border-2 bg-white p-4" style={{ borderColor: `${studio.color}22` }}>
          <p className="font-heading text-base font-bold text-slate-800">Corriger mon essai</p>
          <p className="mb-2 font-body text-xs text-slate-500">
            Colle ton texte : tu reçois une note sur 20, une analyse par critère et la prochaine action à faire.
          </p>
          <p className="mb-2 rounded-xl bg-slate-50 px-3 py-2 font-body text-[11px] text-slate-500">
            Grille : {cfg.rubric.join(" · ")}
          </p>
          <textarea
            value={ownEssay}
            onChange={(e) => setOwnEssay(e.target.value)}
            rows={9}
            placeholder={cfg.language === "en" ? "Paste your essay here…" : "Colle ton essai ici…"}
            className="w-full resize-y rounded-2xl border-2 border-slate-200 bg-white p-3 font-body text-[13px] leading-relaxed text-slate-700 outline-none focus:border-slate-300"
          />
          <div className="mt-2 flex items-center gap-2">
            <span className="font-body text-[11px] text-slate-400">
              {ownEssay.trim() ? `${ownEssay.trim().split(/\s+/).length} mots` : "80 mots minimum"}
            </span>
            <button
              onClick={grade}
              disabled={grading || ownEssay.trim().length < 80}
              className="ml-auto flex items-center gap-2 rounded-xl px-4 py-2 font-body text-xs font-bold text-white transition disabled:opacity-40"
              style={{ background: studio.color }}
            >
              {grading ? (
                <>
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" /> Correction…
                </>
              ) : (
                <>
                  <PenLine className="h-3.5 w-3.5" /> Corriger
                </>
              )}
            </button>
          </div>

          {feedback && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-3">
              <div className="flex items-center gap-3 rounded-2xl border-2 p-3" style={{ borderColor: `${studio.color}33`, background: `${studio.color}0A` }}>
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white">
                  <span className="font-heading text-lg font-bold" style={{ color: studio.color }}>{feedback.score}</span>
                  <span className="font-body text-[9px] text-slate-400">/ 20</span>
                </div>
                <p className="font-body text-xs leading-relaxed text-slate-600">
                  {feedback.next_step || "Relis la grille puis corrige un point à la fois."}
                </p>
              </div>

              <div className="space-y-2">
                {feedback.criteria.map((c, i) => (
                  <div key={i} className="rounded-2xl border border-slate-100 bg-white p-3">
                    <div className="flex items-center gap-2">
                      <p className="font-heading text-xs font-bold text-slate-700">{c.name}</p>
                      <span className="ml-auto font-body text-[11px] font-bold" style={{ color: studio.color }}>
                        {c.score}/5
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.min(100, (Number(c.score) || 0) * 20)}%`, background: studio.color }}
                      />
                    </div>
                    <p className="mt-1.5 font-body text-[11.5px] leading-relaxed text-slate-600">{c.comment}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {feedback.strengths.length > 0 && (
                  <div className="rounded-2xl border-2 border-emerald-100 bg-emerald-50/60 p-3">
                    <p className="mb-1 font-body text-[10px] font-bold uppercase tracking-wide text-emerald-700">Points forts</p>
                    {feedback.strengths.map((s, i) => (
                      <p key={i} className="flex items-start gap-1.5 font-body text-[11.5px] leading-relaxed text-emerald-800">
                        <Check className="mt-0.5 h-3 w-3 shrink-0" /> {s}
                      </p>
                    ))}
                  </div>
                )}
                {feedback.to_improve.length > 0 && (
                  <div className="rounded-2xl border-2 border-amber-100 bg-amber-50/60 p-3">
                    <p className="mb-1 font-body text-[10px] font-bold uppercase tracking-wide text-amber-700">À corriger</p>
                    {feedback.to_improve.map((s, i) => (
                      <p key={i} className="flex items-start gap-1.5 font-body text-[11.5px] leading-relaxed text-amber-800">
                        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" /> {s}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              {feedback.corrected_excerpt && (
                <div className="rounded-2xl border-2 border-slate-100 bg-white p-3">
                  <p className="mb-1 font-body text-[10px] font-bold uppercase tracking-wide text-slate-400">Une phrase à retravailler</p>
                  <p className="whitespace-pre-line font-body text-[12px] leading-relaxed text-slate-600">{feedback.corrected_excerpt}</p>
                </div>
              )}
            </motion.div>
          )}
        </div>
      )}

      {/* ── Tuteur ── */}
      {mode === "tutor" && (
        <div className="rounded-3xl border-2 bg-white p-5" style={{ borderColor: `${studio.color}22` }}>
          <p className="font-heading text-base font-bold text-slate-800">Continuer avec le tuteur</p>
          <p className="mt-1 font-body text-xs leading-relaxed text-slate-500">
            Le tuteur reprend le sujet, corrige ta copie et t'explique les points faibles — sans te donner un texte à recopier.
          </p>
          <button
            onClick={() =>
              navigate(
                `/tutor-session?name=${encodeURIComponent(question.trim() || cfg.title)}&subject=${encodeURIComponent(studio.name)}`,
              )
            }
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3 font-body text-sm font-bold text-white transition hover:scale-[1.01]"
            style={{ background: studio.color }}
          >
            <MessagesSquare className="h-4 w-4" /> Ouvrir une séance de tutorat
          </button>
          {question.trim() && (
            <p className="mt-2 text-center font-body text-[11px] text-slate-400">Sujet transmis : « {question.trim()} »</p>
          )}
        </div>
      )}
    </div>
  );
}