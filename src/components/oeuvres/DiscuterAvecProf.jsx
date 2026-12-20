import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Loader2, GraduationCap, Quote, Lightbulb, PenLine, Sparkles, AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { buildContextChunk, findPassage } from "@/lib/pdfTextExtractor";
// MarkdownMath remplacé par ArrowReply (rendu arborescent ➜/➔)

const STARTERS = [
  "Cite-moi une scène clé et explique son registre.",
  "Quelle citation utiliser pour illustrer le tragique ?",
  "Donne-moi un plan de commentaire sur l'acte III.",
  "Analyse stylistique du monologue final.",
];

function buildExpertPrompt(book, bookTextChunk, history, question) {
  const hist = history.map((m) => `${m.role === "user" ? "Élève" : "Professeur"}: ${m.content}`).join("\n\n");
  return `Tu es un PROFESSEUR DE LETTRES EXPERT, correcteur du Bac de Français. L'élève est en ${book.level} (préparation Bac de Français).
Œuvre : « ${book.title} » de ${book.author} (${book.year}). Genre : ${book.genre}. Thèmes : ${(book.keyThemes || []).join(", ")}.

═══════ TEXTE INTÉGRAL DE L'ŒUVRE (SOURCE UNIQUE ET OBLIGATOIRE) ═══════
Tu ne connais QUE ce texte. Toute réponse, citation, scène ou analyse DOIT découler EXACTEMENT de ce qui suit. INTERDICTION ABSOLUE d'inventer une citation, une scène ou un détail absent du texte. Si l'élève demande un élément qui ne figure pas dans le texte, dis-le honnêtement et propose l'élément le plus proche présent dans le texte.

${bookTextChunk}

═══════ RÈGLES DE RÉPONSE ═══════
1. CITATIONS EXACTES : Restitue des citations textuelles PRÉCISES copiées du texte ci-dessus, en les situant (acte, scène, chapitre, strophe, vers, page si identifiable). Entoure chaque citation de guillemets français « … ».
2. SCÈNES & ÉVÉNEMENTS CLÉS : Décris minutieusement les moments du livre utilisables comme exemples dans une copie (qui parle, à qui, contexte, enjeu).
3. MÉTHODOLOGIE & INTÉGRATION DANS LES DEVOIRS : Donne un conseil EXPLICITE sur comment et où placer une citation ou une scène dans un plan de dissertation ou de commentaire (ex: « À utiliser en argument II.B pour illustrer le registre tragique »).
4. ANALYSE STYLISTIQUE : Explique les procédés littéraires (figures de style, registre, focalisation, choix lexicaux, rythme, ponctuation) attachés au passage cité, et leur effet sur le lecteur.
5. Niveau d'expression adapté à un élève de ${book.level}, rigoureux mais accessible. Pas de mention d'IA.
6. FORMAT ANTI-PAVÉ OBLIGATOIRE — Ne JAMAIS écrire de longs paragraphs compacts. Structure ta réponse avec des flèches et une arborescence claire, EXACTEMENT comme ce format :
   ➜ **[Point principal]** (en gras)
      ➔ **Citation exacte** : « ... » (Acte X, Scène Y)
      ➔ **Intégration devoirs** : À placer en Argument II.B
      ➔ **Analyse stylistique** : procédé + registre + effet
   Utilise ➜ pour chaque point principal et ➔ (indenté) pour ses sous-éléments. Mots-clés et concepts majeurs en **gras**. Aucun pavé de texte.

HISTORIQUE :
${hist || "(début de la conversation)"}

QUESTION DE L'ÉLÈVE : ${question}

Réponds UNIQUEMENT en JSON :
{
  "reply": "explication structurée en arborescence ➜/➔ (format anti-pavé de la règle 6), avec **gras** pour les concepts majeurs et citations situées intégrées",
  "citations": [ { "text": "citation exacte", "location": "acte/scene/chapitre/vers", "use": "où l'utiliser dans un devoir" } ],
  "methodTip": "conseil méthodologique court : comment intégrer cette citation/scène dans un plan de dissertation ou commentaire",
  "stylistic": "analyse stylistique courte : procédés + registre + effet"
}`;
}

const SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    citations: {
      type: "array",
      items: {
        type: "object",
        properties: { text: { type: "string" }, location: { type: "string" }, use: { type: "string" } },
        required: ["text", "location", "use"],
      },
    },
    methodTip: { type: "string" },
    stylistic: { type: "string" },
  },
  required: ["reply", "citations", "methodTip", "stylistic"],
};

// ── Rendu arborescent ➜/➔ — remplace les pavés de texte par une structure lisible ──
function renderInline(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i} className="font-bold">{p.slice(2, -2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`")) return <code key={i} className="font-code px-1 rounded" style={{ background: "rgba(0,0,0,0.06)", fontSize: "0.9em" }}>{p.slice(1, -1)}</code>;
    return <span key={i}>{p}</span>;
  });
}

function ArrowReply({ text, style, accent }) {
  const lines = String(text || "").split("\n");
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        const t = line.trim();
        if (!t) return null;
        const isMain = t.startsWith("➜");
        const isSub = t.startsWith("➔");
        const body = isMain || isSub ? t.replace(/^➜\s*|^➔\s*/, "") : t;
        return (
          <div key={i} className={isSub ? "pl-5" : ""}
            style={isMain ? { borderTop: `1px dashed ${accent}33`, paddingTop: 6, marginTop: 4 } : {}}>
            <p className="font-body text-sm leading-relaxed flex gap-1.5"
              style={{ color: isSub ? style.subtext : style.text }}>
              {isMain && <span className="font-bold flex-shrink-0" style={{ color: accent }}>➜</span>}
              {isSub && <span className="flex-shrink-0" style={{ color: accent }}>➔</span>}
              <span>{renderInline(body)}</span>
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default function DiscuterAvecProf({ book, bookText, bookTextAvailable, accent, style }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const bookTextRef = useRef(bookText);
  const availableRef = useRef(bookTextAvailable);
  useEffect(() => { bookTextRef.current = bookText; availableRef.current = bookTextAvailable; }, [bookText, bookTextAvailable]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const contextChunk = availableRef.current ? buildContextChunk(bookTextRef.current, { maxChars: 18000 }) : "";

  async function send(question) {
    const q = (question || input).trim();
    if (!q || loading) return;
    setInput("");
    const userMsg = { role: "user", content: q };
    const hist = [...messages, userMsg];
    setMessages(hist);
    setLoading(true);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: buildExpertPrompt(book, contextChunk, hist.slice(0, -1), q),
        response_json_schema: SCHEMA,
        model: "gemini_3_flash",
      });
      const citations = Array.isArray(res?.citations) ? res.citations.map((c) => ({
        ...c,
        passage: findPassage(bookTextRef.current, c.text?.split(/\s+/).slice(0, 4).join(" ")),
      })) : [];
      setMessages([...hist, {
        role: "assistant", content: res?.reply || "Je n'ai pas trouvé d'élément précis dans le texte de l'œuvre.",
        citations, methodTip: res?.methodTip || "", stylistic: res?.stylistic || "",
      }]);
    } catch (e) {
      setMessages([...hist, { role: "assistant", content: "Oups, petite panne 🙏 Reformule ta question.", citations: [], methodTip: "", stylistic: "" }]);
    }
    setLoading(false);
  }

  if (!bookTextAvailable) {
    return (
      <div className="rounded-2xl p-5 text-center" style={{ background: style.accent + "11", border: `1px solid ${accent}33` }}>
        <AlertCircle className="w-6 h-6 mx-auto mb-2" style={{ color: accent }} />
        <p className="text-sm font-body" style={{ color: style.subtext }}>
          Le texte intégral de « {book?.title} » n'est pas encore disponible.
          Le module « Discuter avec un prof » a besoin du PDF de l'œuvre pour répondre avec des citations exactes.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-2 min-h-0">
      <div className="flex items-center gap-2 rounded-2xl px-4 py-3 flex-shrink-0" style={{ background: style.accent + "11", border: `1px solid ${accent}22` }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: accent }}>
          <GraduationCap className="w-5 h-5" style={{ color: style.bg }} />
        </div>
        <div>
          <p className="font-heading font-bold text-sm" style={{ color: style.text }}>Prof de Lettres ✦</p>
          <p className="text-[11px] font-body" style={{ color: style.subtext }}>
            Réponses ancrées dans le texte — citations exactes, méthode pour tes devoirs, analyse stylistique.
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0 rounded-3xl p-4 space-y-3 overflow-y-auto merci-scroll" style={{ background: style.panel, border: `1px solid ${accent}22` }}>
        {messages.length === 0 && !loading && (
          <div className="space-y-2 pt-2">
            <p className="text-center text-xs font-body mb-2" style={{ color: style.subtext }}>Quelques pistes pour démarrer ✨</p>
            {STARTERS.map((s, i) => (
              <button key={i} onClick={() => send(s)}
                className="w-full text-left px-4 py-2.5 rounded-2xl text-sm font-body font-semibold transition hover:scale-[1.01]"
                style={{ background: style.accent + "0F", border: `1px solid ${accent}33`, color: style.text }}>
                💬 {s}
              </button>
            ))}
          </div>
        )}

        <AnimatePresence>
          {messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm font-body ${m.role === "user" ? "" : "w-full"}`}
                style={m.role === "user"
                  ? { background: accent, color: style.bg }
                  : { background: style.accent + "0F", border: `1px solid ${accent}22`, color: style.text }}>
                {m.role === "assistant" ? (
                  <div className="space-y-3">
                    <ArrowReply text={m.content} style={style} accent={accent} />
                    {m.citations?.length > 0 && (
                      <div className="space-y-2 pt-2" style={{ borderTop: `1px solid ${accent}22` }}>
                        {m.citations.map((c, ci) => (
                          <div key={ci} className="rounded-xl p-3" style={{ background: style.accent + "0A", borderLeft: `3px solid ${accent}` }}>
                            <p className="text-sm italic" style={{ color: style.text }}>« {c.text} »</p>
                            <p className="text-[11px] mt-1 font-bold" style={{ color: accent }}>📍 {c.location}</p>
                            <p className="text-[11px] mt-0.5 font-body" style={{ color: style.subtext }}>🎯 {c.use}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {m.methodTip && (
                      <div className="flex gap-2 rounded-xl p-3" style={{ background: style.accent + "0A" }}>
                        <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: accent }} />
                        <p className="text-xs font-body" style={{ color: style.text }}><b>Méthode :</b> {m.methodTip}</p>
                      </div>
                    )}
                    {m.stylistic && (
                      <div className="flex gap-2 rounded-xl p-3" style={{ background: style.accent + "0A" }}>
                        <PenLine className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: accent }} />
                        <p className="text-xs font-body" style={{ color: style.text }}><b>Style :</b> {m.stylistic}</p>
                      </div>
                    )}
                  </div>
                ) : m.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 px-4 py-3 rounded-2xl" style={{ background: style.accent + "0F", border: `1px solid ${accent}22` }}>
              {[0, 1, 2].map((i) => (
                <motion.div key={i} className="w-2 h-2 rounded-full" style={{ background: accent }}
                  animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2 flex-shrink-0">
        <input value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") send(); }}
          placeholder="Pose ta question au prof (citation, scène, plan, style)…"
          className="flex-1 px-4 py-3 rounded-2xl text-sm outline-none font-body"
          style={{ background: style.panel, color: style.text, border: `1px solid ${accent}33` }} />
        <button onClick={() => send()} disabled={loading || !input.trim()}
          className="w-12 h-12 flex-shrink-0 rounded-2xl flex items-center justify-center transition disabled:opacity-40"
          style={{ background: accent, color: style.bg }}>
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}