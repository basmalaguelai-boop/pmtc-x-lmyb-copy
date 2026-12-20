import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScrollText, ChevronDown, ChevronUp, Sparkles, MessageCircle, Send, Loader2, AlertTriangle, BookOpen, Table2, PenLine, Pencil, Plus, Trash2, Maximize2, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

const TYPE_LABELS = {
  dissertation: "Dissertation",
  explication: "Explication",
  commentaire: "Commentaire",
  invention: "Invention",
};

// Baby Pink & Baby Yellow palette for axis badges — NO purple
const AXIS_COLORS = [
  { bg: "#FBCFE8", text: "#9D174D" }, // Baby Pink
  { bg: "#FEF3C7", text: "#92400E" }, // Baby Yellow
  { bg: "#FBCFE8", text: "#9D174D" }, // Baby Pink
];

// Normalize old data (string args + separate examples) to unified object args
function normalizeExamples(examples) {
  if (!examples) return [];
  return examples.map((ex) => (typeof ex === "string" ? { quote: ex, analysis: "" } : ex));
}

function normalizePlanParts(planParts) {
  return (planParts || []).map((part) => {
    const args = part.arguments || [];
    // New structure: arguments are objects
    if (args.length && typeof args[0] === "object") {
      return {
        ...part,
        arguments: args.map((a) => ({
          text: a.text || "",
          analysis: a.analysis || "",
          quote: a.quote || "",
        })),
      };
    }
    // Old structure: arguments are strings, examples is separate array
    const examples = normalizeExamples(part.examples);
    return {
      ...part,
      arguments: args.map((arg, i) => ({
        text: arg,
        analysis: examples[i]?.analysis || "",
        quote: examples[i]?.quote || "",
      })),
    };
  });
}

function PlanDiscussion({ topic, plan, book, accent, style }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setInput("");
    setLoading(true);

    const planSummary = (plan.planParts || []).map((p, i) => `Partie ${i + 1}: ${p.title} — Args: ${(p.arguments || []).map(a => a.text || a).join(", ")}`).join("\n") || "";

    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un professeur de français spécialiste du Bac. Un élève pose une question sur un plan de dissertation.
Œuvre : « ${book.title} » de ${book.author} (${book.year}).
Sujet : ${topic.topic}
Type de plan : ${plan.planType}
Plan proposé :
${planSummary}

Question de l'élève : ${userMsg}

FORMAT DE RÉPONSE OBLIGATOIRE — structure en arbre avec flèches, PAS de longs paragraphes :
- ➜ pour chaque point principal (idée, axe, conseil méthodologique).
- ➔ pour chaque sous-élément (citation précise, analyse stylistique, exemple), placé sous le point correspondant et indenté avec 2 espaces.
Chaque flèche sur sa propre ligne. 3 à 6 lignes maximum. Français académique. Sois encourageant. Rappelle qu'il n'existe pas de plan unique. Pas de mention d'IA.`,
        model: "gemini_3_flash",
      });
      setMessages((prev) => [...prev, { role: "assistant", content: typeof res === "string" ? res : res?.text || "Je ne peux pas répondre pour le moment." }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Désolé, je n'ai pas pu répondre. Réessaie." }]);
    }
    setLoading(false);
  }

  function renderReply(content) {
    return String(content || "").split(/\n+/).map((line, i) => {
      const t = line.replace(/^\s+/, "");
      if (!t) return null;
      if (t.startsWith("➜")) {
        return <p key={i} className="text-xs font-body leading-relaxed font-bold mb-1.5" style={{ color: style.text }}>{t}</p>;
      }
      if (t.startsWith("➔")) {
        return <p key={i} className="text-xs font-body leading-relaxed pl-5 mb-1" style={{ color: style.subtext }}>{t}</p>;
      }
      return <p key={i} className="text-xs font-body leading-relaxed mb-1" style={{ color: style.text }}>{t}</p>;
    });
  }

  return (
    <div className="rounded-2xl overflow-hidden flex flex-col h-full" style={{ background: style.panel, border: `1px solid ${accent}22` }}>
      <div className="px-4 py-2.5 flex items-center gap-2 flex-shrink-0" style={{ background: accent + "0A" }}>
        <MessageCircle className="w-4 h-4" style={{ color: accent }} />
        <span className="text-xs font-bold" style={{ color: style.text }}>Discuter du plan</span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 merci-scroll" style={{ minHeight: "220px" }}>
        {messages.length === 0 && (
          <p className="text-xs italic text-center py-3" style={{ color: style.subtext }}>
            Pose une question sur ce plan, ex : « Puis-je utiliser un plan dialectique ? »
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className="max-w-[90%] rounded-xl px-3 py-2 text-xs font-body" style={m.role === "user" ? { background: accent, color: "#fff" } : { background: accent + "0A", color: style.text }}>
              {m.role === "assistant" ? renderReply(m.content) : m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-xl px-3 py-2" style={{ background: accent + "0A" }}>
              <Loader2 className="w-4 h-4 animate-spin" style={{ color: accent }} />
            </div>
          </div>
        )}
      </div>
      <div className="flex gap-1.5 p-2 border-t flex-shrink-0" style={{ borderColor: accent + "15" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ta question sur le plan…"
          className="flex-1 px-3 py-1.5 rounded-lg text-xs outline-none"
          style={{ background: accent + "08", color: style.text, border: `1px solid ${accent}22` }}
        />
        <button onClick={send} disabled={loading} className="px-2.5 py-1.5 rounded-lg text-white transition disabled:opacity-50" style={{ background: accent }}>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ── View Mode Toggle ──
function ViewModeToggle({ viewMode, setViewMode, accent }) {
  const modes = [
    { id: "detail", label: "Plan Détaillé", icon: ScrollText },
    { id: "table", label: "Mode Tableau", icon: Table2 },
    { id: "full", label: "Tout Rédiger", icon: PenLine },
  ];
  return (
    <div className="flex items-center gap-1 p-1 rounded-xl mb-3" style={{ background: accent + "0A" }}>
      {modes.map((m) => (
        <button
          key={m.id}
          onClick={() => setViewMode(m.id)}
          className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[10px] font-bold transition ${viewMode === m.id ? "text-white" : ""}`}
          style={viewMode === m.id ? { background: accent } : { color: accent }}
        >
          <m.icon className="w-3 h-3" />
          {m.label}
        </button>
      ))}
    </div>
  );
}

// ── Plan Détaillé View ──
function PlanDetailleView({ plan, setPlan, accent, style, editMode, simplified }) {
  const parts = normalizePlanParts(plan.planParts);

  function updateArgument(partIdx, argIdx, field, value) {
    setPlan((p) => ({
      ...p,
      planParts: p.planParts.map((part, i) =>
        i === partIdx ? { ...part, arguments: (part.arguments || []).map((arg, j) => (j === argIdx ? { ...arg, [field]: value } : arg)) } : part
      ),
    }));
  }
  function addArgument(partIdx) {
    setPlan((p) => ({
      ...p,
      planParts: p.planParts.map((part, i) => (i === partIdx ? { ...part, arguments: [...(part.arguments || []), { text: "", analysis: "", quote: "" }] } : part)),
    }));
  }
  function deleteArgument(partIdx, argIdx) {
    setPlan((p) => ({
      ...p,
      planParts: p.planParts.map((part, i) => (i === partIdx ? { ...part, arguments: (part.arguments || []).filter((_, j) => j !== argIdx) } : part)),
    }));
  }

  if (simplified) {
    return (
      <div className="rounded-xl p-3" style={{ background: accent + "0A", borderLeft: `3px solid ${accent}` }}>
        <p className="text-xs font-body leading-relaxed" style={{ color: style.text }}>{plan.simplifiedPlan}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {parts.map((part, i) => {
        const axisColor = AXIS_COLORS[i % AXIS_COLORS.length];
        const args = part.arguments || [];
        return (
          <div key={i} className="rounded-xl p-3" style={{ background: style.panel, border: `1px solid ${accent}15`, borderLeft: `3px solid ${axisColor.bg}` }}>
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full font-heading font-bold text-xs" style={{ background: axisColor.bg, color: axisColor.text }}>
                {["I", "II", "III"][i] || i + 1}
              </span>
              <p className="font-heading font-bold text-sm inline-block rounded px-1" style={{ color: style.text, background: "linear-gradient(180deg, transparent 55%, #FDE68A 55%)" }}>{part.title}</p>
            </div>
            <div className="space-y-2.5">
              {args.map((arg, j) => (
                <div key={j} className="rounded-lg p-2.5" style={{ background: accent + "06" }}>
                  {editMode ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full font-heading font-bold text-[10px]" style={{ background: axisColor.bg, color: axisColor.text }}>{["A", "B"][j] || String(j + 1)}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: style.subtext }}>Sous-partie {["A", "B"][j] || String(j + 1)}</span>
                      </div>
                      <textarea value={arg.text} onChange={(e) => updateArgument(i, j, "text", e.target.value)} placeholder="Argument…" className="w-full px-2 py-1 rounded text-[11px] outline-none resize-none" style={{ background: style.panel, color: style.text, border: `1px solid ${accent}22`, minHeight: "36px" }} />
                      <textarea value={arg.quote} onChange={(e) => updateArgument(i, j, "quote", e.target.value)} placeholder="Citation précise…" className="w-full px-2 py-1 rounded text-[11px] italic outline-none resize-none" style={{ background: style.panel, color: style.text, border: `1px solid ${accent}22`, minHeight: "36px" }} />
                      <textarea value={arg.analysis} onChange={(e) => updateArgument(i, j, "analysis", e.target.value)} placeholder="Analyse stylistique…" className="w-full px-2 py-1 rounded text-[11px] outline-none resize-none" style={{ background: style.panel, color: style.text, border: `1px solid ${accent}22`, minHeight: "36px" }} />
                      <button onClick={() => deleteArgument(i, j)} className="flex items-center gap-1 text-[10px] text-red-400 hover:opacity-70">
                        <Trash2 className="w-3 h-3" /> Supprimer
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full font-heading font-bold text-[10px]" style={{ background: axisColor.bg, color: axisColor.text }}>{["A", "B"][j] || String(j + 1)}</span>
                        <p className="text-[11px] font-body leading-relaxed flex-1" style={{ color: style.text }}>
                          <span className="font-bold">→</span> {arg.text}
                        </p>
                      </div>
                      {arg.quote && (
                        <p className="text-[11px] italic font-body mb-1 pl-3 border-l-2 ml-5" style={{ color: style.text, borderColor: axisColor.bg }}>
                          « {arg.quote} »
                        </p>
                      )}
                      {arg.analysis && (
                        <p className="text-[10px] font-body leading-relaxed pl-3 ml-5" style={{ color: style.subtext }}>{arg.analysis}</p>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
            {editMode && (
              <button onClick={() => addArgument(i)} className="flex items-center gap-1 text-[10px] font-bold mt-2 transition hover:opacity-70" style={{ color: accent }}>
                <Plus className="w-3 h-3" /> Ajouter un argument
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Mode Tableau View (rowspan merged axis cells, NO empty cells) ──
function PlanTableView({ plan, setPlan, accent, style, editMode }) {
  const parts = normalizePlanParts(plan.planParts);

  function updateArgument(partIdx, argIdx, field, value) {
    setPlan((p) => ({
      ...p,
      planParts: p.planParts.map((part, i) =>
        i === partIdx ? { ...part, arguments: (part.arguments || []).map((arg, j) => (j === argIdx ? { ...arg, [field]: value } : arg)) } : part
      ),
    }));
  }
  function addArgument(partIdx) {
    setPlan((p) => ({
      ...p,
      planParts: p.planParts.map((part, i) => (i === partIdx ? { ...part, arguments: [...(part.arguments || []), { text: "", analysis: "", quote: "" }] } : part)),
    }));
  }
  function deleteArgument(partIdx, argIdx) {
    setPlan((p) => ({
      ...p,
      planParts: p.planParts.map((part, i) => (i === partIdx ? { ...part, arguments: (part.arguments || []).filter((_, j) => j !== argIdx) } : part)),
    }));
  }

  return (
    <div className="overflow-x-auto rounded-xl border" style={{ borderColor: accent + "22" }}>
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr style={{ background: accent + "0A" }}>
            <th className="px-3 py-2.5 text-left font-bold text-[10px] uppercase tracking-wide border-b-2" style={{ color: accent, borderColor: accent + "22" }}>Axe</th>
            <th className="px-3 py-2.5 text-left font-bold text-[10px] uppercase tracking-wide border-b-2" style={{ color: accent, borderColor: accent + "22" }}>Argument</th>
            <th className="px-3 py-2.5 text-left font-bold text-[10px] uppercase tracking-wide border-b-2" style={{ color: accent, borderColor: accent + "22" }}>Explication stylistique</th>
            <th className="px-3 py-2.5 text-left font-bold text-[10px] uppercase tracking-wide border-b-2" style={{ color: accent, borderColor: accent + "22" }}>Exemple précis & Citation</th>
            {editMode && <th className="px-2 py-2.5 border-b-2" style={{ borderColor: accent + "22" }} />}
          </tr>
        </thead>
        <tbody>
          {parts.map((part, partIdx) => {
            const args = part.arguments || [];
            const axisColor = AXIS_COLORS[partIdx % AXIS_COLORS.length];
            return args.map((arg, argIdx) => (
              <tr key={`${partIdx}-${argIdx}`} className="border-b" style={{ borderColor: accent + "11", background: argIdx % 2 === 0 ? "#FAFBFC" : "#FFFFFF" }}>
                {/* Axis cell — rowspan merges all argument rows for this axis */}
                {argIdx === 0 && (
                  <td rowSpan={args.length} className="px-3 py-3 align-top" style={{ minWidth: "100px", borderRight: `2px solid ${axisColor.bg}`, background: axisColor.bg + "33" }}>
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full font-heading font-bold text-xs mb-1.5" style={{ background: axisColor.bg, color: axisColor.text }}>
                      {["I", "II", "III"][partIdx] || partIdx + 1}
                    </span>
                    <p className="text-[11px] font-heading font-bold leading-snug" style={{ color: style.text }}>{part.title}</p>
                    {editMode && (
                      <button onClick={() => addArgument(partIdx)} className="flex items-center gap-1 text-[10px] font-bold mt-2 transition hover:opacity-70" style={{ color: accent }}>
                        <Plus className="w-3 h-3" /> Ajouter
                      </button>
                    )}
                  </td>
                )}
                {/* Argument — always has content */}
                <td className="px-3 py-2.5 align-top" style={{ color: style.text, minWidth: "150px" }}>
                  {editMode ? (
                    <textarea value={arg.text} onChange={(e) => updateArgument(partIdx, argIdx, "text", e.target.value)} className="w-full px-2 py-1.5 rounded text-[11px] outline-none resize-none" style={{ background: "#FAFBFC", color: style.text, border: `1px solid ${accent}22`, minHeight: "40px" }} />
                  ) : (
                    <p className="font-body leading-relaxed">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full font-heading font-bold text-[10px] mr-1.5 align-middle" style={{ background: axisColor.bg, color: axisColor.text }}>{["A", "B"][argIdx] || String(argIdx + 1)}</span>
                      {arg.text}
                    </p>
                  )}
                </td>
                {/* Stylistic analysis — always has content */}
                <td className="px-3 py-2.5 align-top" style={{ color: style.subtext, minWidth: "150px" }}>
                  {editMode ? (
                    <textarea value={arg.analysis} onChange={(e) => updateArgument(partIdx, argIdx, "analysis", e.target.value)} placeholder="Analyse stylistique…" className="w-full px-2 py-1.5 rounded text-[11px] outline-none resize-none" style={{ background: "#FAFBFC", color: style.text, border: `1px solid ${accent}22`, minHeight: "40px" }} />
                  ) : (
                    <p className="font-body leading-relaxed">{arg.analysis}</p>
                  )}
                </td>
                {/* Precise quote — always has content */}
                <td className="px-3 py-2.5 align-top" style={{ color: style.text, minWidth: "180px" }}>
                  {editMode ? (
                    <textarea value={arg.quote} onChange={(e) => updateArgument(partIdx, argIdx, "quote", e.target.value)} placeholder="Citation précise…" className="w-full px-2 py-1.5 rounded text-[11px] italic outline-none resize-none" style={{ background: "#FAFBFC", color: style.text, border: `1px solid ${accent}22`, minHeight: "40px" }} />
                  ) : (
                    <p className="font-body italic leading-relaxed">« {arg.quote} »</p>
                  )}
                </td>
                {editMode && (
                  <td className="px-2 py-2.5 align-top">
                    <button onClick={() => deleteArgument(partIdx, argIdx)} className="p-1 rounded hover:bg-red-50 transition">
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </td>
                )}
              </tr>
            ));
          })}
        </tbody>
      </table>
    </div>
  );
}

// ── Mode Tout Rédiger ──
function FullEssayView({ plan, book, accent, style }) {
  const [essay, setEssay] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const generatedRef = useRef(false);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const planSummary = normalizePlanParts(plan.planParts).map((p, i) => {
        const args = (p.arguments || []).map((a) => `${a.text} — « ${a.quote} » (${a.analysis})`).join("\n  ");
        return `Partie ${i + 1} (${p.title}):\n  ${args}`;
      }).join("\n\n");

      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Tu es un professeur de français spécialiste du Bac. Rédige une dissertation COMPLÈTE et MODÈLE.
Œuvre : « ${book.title} » de ${book.author} (${book.year}).
Sujet : ${plan.topic}
Type : ${plan.type}
Plan ${plan.planType} :
${planSummary}

Rédige en français académique de niveau Bac :
1. INTRODUCTION : amorce littéraire, présentation de l'œuvre, problématique, annonce du plan.
2. DÉVELOPPEMENT : rédige intégralement chaque partie avec des transitions fluides entre les parties. Cite précisément l'œuvre (vers, strophes, répliques).
3. CONCLUSION : bilan de la réflexion, ouverture sur un autre sujet ou une autre œuvre.

Ne mets pas de titres de parties (I, II, III) dans le texte final. Rédige de façon fluide et continue. Pas de mention d'IA.`,
        model: "gemini_3_flash",
      });
      setEssay(typeof res === "string" ? res : res?.text || "");
    } catch {
      setError("Impossible de générer la rédaction. Réessaie.");
    }
    setLoading(false);
  }

  useEffect(() => {
    if (!generatedRef.current) {
      generatedRef.current = true;
      generate();
    }
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: accent }} />
        <p className="text-xs font-body" style={{ color: style.subtext }}>Rédaction du modèle en cours…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl p-4 text-center" style={{ background: accent + "08" }}>
        <p className="text-xs font-body mb-2" style={{ color: style.subtext }}>{error}</p>
        <button onClick={generate} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white" style={{ background: accent }}>Réessayer</button>
      </div>
    );
  }

  return (
    <div>
      <div className="rounded-xl p-4 max-h-[500px] overflow-y-auto" style={{ background: style.panel, border: `1px solid ${accent}22` }}>
        <p className="text-xs font-body leading-relaxed whitespace-pre-wrap" style={{ color: style.text }}>{essay}</p>
      </div>
      <button onClick={generate} className="flex items-center gap-1.5 mt-2 text-[10px] font-bold transition hover:opacity-70" style={{ color: accent }}>
        <Sparkles className="w-3 h-3" /> Régénérer la rédaction
      </button>
    </div>
  );
}

// ── Topic Card ──
function TopicCard({ topic, index, book, accent, style }) {
  const [expanded, setExpanded] = useState(false);
  const [viewMode, setViewMode] = useState("detail");
  const [editMode, setEditMode] = useState(false);
  const [simplified, setSimplified] = useState(false);
  const [plan, setPlan] = useState(() => ({
    ...topic,
    planParts: normalizePlanParts(topic.planParts),
  }));
  const [showDiscussion, setShowDiscussion] = useState(false);
  const [showFullscreen, setShowFullscreen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="rounded-2xl overflow-hidden"
      style={{ background: style.panel, border: `1px solid ${accent}22` }}
    >
      {/* Topic header */}
      <button onClick={() => setExpanded((e) => !e)} className="w-full flex items-start gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50">
        <span className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center font-heading font-bold text-xs" style={{ background: accent + "15", color: accent }}>
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full" style={{ background: accent + "15", color: accent }}>
              {TYPE_LABELS[topic.type] || topic.type}
            </span>
            {plan.planType && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full" style={{ background: accent + "0A", color: style.subtext }}>
                Plan {plan.planType}
              </span>
            )}
          </div>
          <p className="text-sm font-heading font-semibold leading-snug" style={{ color: style.text }}>{topic.topic}</p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 flex-shrink-0 mt-1" style={{ color: accent }} /> : <ChevronDown className="w-4 h-4 flex-shrink-0 mt-1" style={{ color: accent }} />}
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-4 py-4" style={{ background: "#FAFBFC" }}>
              <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} accent={accent} />

              {/* Simplified + Edit + Fullscreen toggles */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {viewMode === "detail" && (
                    <button onClick={() => setSimplified((s) => !s)} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold transition hover:scale-105" style={{ background: simplified ? accent : accent + "12", color: simplified ? "#fff" : accent }}>
                      <Sparkles className="w-3 h-3" />
                      {simplified ? "Version standard" : "Simplifier"}
                    </button>
                  )}
                  {viewMode === "table" && (
                    <button onClick={() => setShowFullscreen(true)} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold transition hover:scale-105" style={{ background: accent + "12", color: accent }}>
                      <Maximize2 className="w-3 h-3" /> Plein écran
                    </button>
                  )}
                </div>
                {viewMode !== "full" && (
                  <button onClick={() => setEditMode((e) => !e)} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold transition hover:scale-105" style={{ background: editMode ? accent : accent + "12", color: editMode ? "#fff" : accent }}>
                    <Pencil className="w-3 h-3" />
                    {editMode ? "✓ Terminer" : "✏️ Modifier"}
                  </button>
                )}
              </div>

              {/* Discussion toggle */}
              <button onClick={() => setShowDiscussion((s) => !s)} className="mt-3 flex items-center gap-1.5 text-xs font-bold transition hover:opacity-70" style={{ color: accent }}>
                <MessageCircle className="w-3.5 h-3.5" />
                {showDiscussion ? "Masquer la discussion" : "Discuter de ce plan"}
              </button>

              {/* Content — side-by-side (plan | discussion) when discussion active */}
              {showDiscussion ? (
                <div className="grid md:grid-cols-2 gap-3 mt-1">
                  <div className="md:max-h-[70vh] md:overflow-y-auto merci-scroll pr-1">
                    {viewMode === "detail" && <PlanDetailleView plan={plan} setPlan={setPlan} accent={accent} style={style} editMode={editMode} simplified={simplified} />}
                    {viewMode === "table" && <PlanTableView plan={plan} setPlan={setPlan} accent={accent} style={style} editMode={editMode} />}
                    {viewMode === "full" && <FullEssayView plan={plan} book={book} accent={accent} style={style} />}
                  </div>
                  <div className="md:h-[70vh]">
                    <PlanDiscussion topic={topic} plan={plan} book={book} accent={accent} style={style} />
                  </div>
                </div>
              ) : (
                <>
                  {viewMode === "detail" && <PlanDetailleView plan={plan} setPlan={setPlan} accent={accent} style={style} editMode={editMode} simplified={simplified} />}
                  {viewMode === "table" && <PlanTableView plan={plan} setPlan={setPlan} accent={accent} style={style} editMode={editMode} />}
                  {viewMode === "full" && <FullEssayView plan={plan} book={book} accent={accent} style={style} />}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen table modal */}
      <AnimatePresence>
        {showFullscreen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-white flex flex-col p-4">
            <div className="flex items-center justify-between mb-3 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Table2 className="w-5 h-5" style={{ color: accent }} />
                <h3 className="font-heading font-bold text-sm" style={{ color: style.text }}>{topic.topic}</h3>
              </div>
              <button onClick={() => setShowFullscreen(false)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition" style={{ background: accent + "12", color: accent }}>
                <X className="w-4 h-4" /> Fermer
              </button>
            </div>
            <div className="flex-1 overflow-auto">
              <PlanTableView plan={plan} setPlan={setPlan} accent={accent} style={style} editMode={editMode} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function EssayTopicsSection({ essayTopics, book, accent, style, loading }) {
  if (loading && !essayTopics?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: accent + "33", borderTopColor: accent }} />
        <p className="text-sm font-body" style={{ color: style.subtext }}>Préparation des sujets possibles…</p>
      </div>
    );
  }

  if (!essayTopics?.length) {
    return (
      <div className="rounded-2xl p-6 text-center" style={{ background: accent + "08" }}>
        <ScrollText className="w-8 h-8 mx-auto mb-2" style={{ color: accent }} />
        <p className="text-sm font-body" style={{ color: style.subtext }}>
          Aucun sujet de dissertation pour ce niveau (collège). Les sujets de Bac sont disponibles pour les œuvres de 2nde et 1ère.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Disclaimer */}
      <div className="rounded-2xl p-4 mb-4 flex items-start gap-3" style={{ background: "#FEF3C7", border: "1px solid #FCD34D" }}>
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-bold text-amber-800 mb-0.5">⚠️ Attention</p>
          <p className="text-xs font-body text-amber-700 leading-relaxed">
            En Français, il n'existe pas de plan unique ou parfait. D'autres types de plans sont tout à fait valables !
            Ces corrections sont des propositions, pas des modèles obligatoires.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5" style={{ color: accent }} />
        <h2 className="font-heading font-bold text-lg" style={{ color: style.text }}>Sujets possibles au Bac</h2>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: accent + "15", color: accent }}>
          {essayTopics.length}
        </span>
      </div>

      <div className="space-y-2.5">
        {essayTopics.map((t, i) => (
          <TopicCard key={i} topic={t} index={i} book={book} accent={accent} style={style} />
        ))}
      </div>
    </div>
  );
}