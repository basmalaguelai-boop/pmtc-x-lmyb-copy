import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Send, MessageCircle, ChevronDown } from "lucide-react";

const AGENT = "correcteur_evaluation";

const SUGGESTIONS = [
  "Explique-moi ma faute",
  "Refais l'exercice avec moi",
  "Un exercice du même type",
];

const CONTEXT_TAG = "[[copie-corrigee]]";

// Le contexte envoyé à l'agent : TOUTE la copie corrigée, exercice par exercice,
// avec ce que l'élève a réellement écrit, la correction et la règle. Les photos
// de la copie partent avec ce premier message : sans elles, Gorgey ne pouvait
// pas constater qu'une lecture confirmée était fausse.
function buildContext(result, subject, level, pageCount = 0) {
  const lignes = (result?.questions || []).map((q) => {
    const type = q.type_erreur && q.type_erreur !== "aucune" ? ` (${q.type_erreur})` : "";
    return [
      `Exercice ${q.numero}${q.intitule ? ` — ${q.intitule}` : ""} : ${q.statut}${type}`,
      q.enonce ? `  Énoncé : ${q.enonce}` : "",
      q.ce_qui_est_ecrit ? `  L'élève a écrit : « ${q.ce_qui_est_ecrit} »` : "",
      q.correction ? `  Réponse attendue : ${q.correction}` : "",
      q.criteres?.length ? `  Critères de réussite : ${q.criteres.join(" ; ")}` : "",
      q.explication ? `  Analyse : ${q.explication}` : "",
      q.regle ? `  Règle à retenir : ${q.regle}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  });
  const entete = [subject, level].filter(Boolean).join(", ");
  return [
    `VOICI LA COPIE QUE JE VIENS DE CORRIGER${entete ? ` (${entete})` : ""}.`,
    lignes.length ? lignes.join("\n\n") : "Aucun exercice n'a pu être lu sur la copie.",
    result?.bilan?.erreurs_recurrentes?.length ? `Erreurs récurrentes : ${result.bilan.erreurs_recurrentes.join(" ; ")}` : "",
    result?.bilan?.notions_a_revoir?.length ? `Notions à revoir : ${result.bilan.notions_a_revoir.join(" ; ")}` : "",
    "Cette transcription a été confirmée par l'élève : appuie-toi dessus, sans redemander ce qu'elle contient.",
    pageCount > 0
      ? `LES PHOTOS DE SA COPIE SONT JOINTES À CE MESSAGE (page 1 à ${pageCount}, dans l'ordre de la copie). Tu peux les regarder. Si une photo montre autre chose que la transcription, tu le dis franchement : ta lecture peut être fausse. Tu ne défends jamais la correction d'office, et tu l'invites à utiliser « Rectifier ma transcription » pour relancer la correction sur ce qu'il a réellement écrit.`
      : "Tu n'as pas les photos sous les yeux : ne prétends pas les voir.",
    "Aucun historique de ses copies précédentes ne t'est fourni ici : ne dis jamais qu'une erreur est récurrente ou que c'est « la deuxième fois », sauf si les compétences de l'élève que tu consultes le prouvent explicitement.",
  ]
    .filter(Boolean)
    .join("\n");
}

// Le contexte part avec la première question : la fiche de la conversation ne
// suffit pas, l'agent ne la lit pas. On masque ce bloc dans l'interface.
function visibleContent(content) {
  const s = String(content || "");
  if (!s.startsWith(CONTEXT_TAG)) return s;
  const i = s.indexOf("MA QUESTION :");
  return i >= 0 ? s.slice(i + "MA QUESTION :".length).trim() : "";
}

// Les pages sont stockées privément : on fabrique un lien temporaire au moment
// de l'envoi, jamais conservé.
async function signedPages(uris = []) {
  const out = [];
  for (const file_uri of uris.slice(0, 6)) {
    const s = await base44.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 3600 }).catch(() => null);
    const url = s?.signed_url || s?.data?.signed_url;
    if (url) out.push(url);
  }
  return out;
}

// Conversation avec le correcteur après la correction : il parle à l'élève,
// s'appuie sur ses données, regarde sa copie et repart de ses erreurs de contenu.
export default function CorrectionTutorChat({ result, subject, level, pageUris = [], autoPrompt = null }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const convRef = useRef(null);
  const unsubRef = useRef(null);
  const endRef = useRef(null);
  const autoSentRef = useRef(null);

  // Ouverture depuis « Reprendre avec le tuteur » : la question part avec le
  // contexte complet de la copie, Gorgey n'a pas à redemander de quoi on parle.
  useEffect(() => {
    if (!autoPrompt?.text || autoSentRef.current === autoPrompt.key) return;
    autoSentRef.current = autoPrompt.key;
    setOpen(true);
    send(autoPrompt.text);
  }, [autoPrompt]);

  useEffect(() => () => unsubRef.current?.(), []);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, open]);

  useEffect(() => {
    if (busy && messages[messages.length - 1]?.role === "assistant") setBusy(false);
  }, [messages, busy]);

  async function ensureConversation() {
    if (convRef.current) return convRef.current;
    const conv = await base44.agents.createConversation({
      agent_name: AGENT,
      metadata: { name: "Correction de ma copie", description: buildContext(result, subject, level, pageUris.length) },
    });
    convRef.current = conv;
    unsubRef.current = base44.agents.subscribeToConversation(conv.id, (data) => setMessages(data.messages || []));
    return conv;
  }

  async function send(text) {
    const q = String(text ?? input).trim();
    if (!q || busy) return;
    setInput("");
    setBusy(true);
    setMessages((prev) => [...prev, { role: "user", content: q }]);
    try {
      const first = !convRef.current;
      const conv = await ensureConversation();
      const content = first
        ? `${CONTEXT_TAG}\n${buildContext(result, subject, level, pageUris.length)}\n\nMA QUESTION : ${q}`
        : q;
      const file_urls = first ? await signedPages(pageUris) : [];
      await base44.agents.addMessage(conv, { role: "user", content, ...(file_urls.length ? { file_urls } : {}) });
    } catch {
      setBusy(false);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Je n'ai pas réussi à répondre. Réessaie dans un instant." },
      ]);
    }
  }

  return (
    <div className="rounded-2xl border-2 border-[#DCD6F7] bg-white">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-2.5 py-2 text-left"
      >
        <MessageCircle className="h-4 w-4 text-[#7C3AED]" />
        <span className="text-[11px] font-bold text-[#2A1F45]">Parler de ma copie avec Gorgey</span>
        <ChevronDown className={`ml-auto h-3.5 w-3.5 text-[#9575E8] transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="space-y-2 border-t border-[#F0EAFB] p-2.5">
          <div className="merci-scroll max-h-64 space-y-1.5 overflow-y-auto pr-1">
            {messages.length === 0 && (
              <p className="text-[11px] leading-snug text-[#6C5C8A] font-body">
                Je connais les erreurs de ta copie{pageUris.length > 0 ? " et je vois les photos de ce que tu as écrit" : ""}. Dis-moi
                laquelle tu veux reprendre, on la refait ensemble.
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl px-2.5 py-1.5 text-[11px] leading-snug font-body whitespace-pre-line ${
                  m.role === "user" ? "ml-6 bg-[#EDE7FB] text-[#2A1F45]" : "mr-6 bg-[#F8F5FF] text-[#4B3F63]"
                }`}
              >
                {visibleContent(m.content)}
              </div>
            ))}
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A685E2]" />}
            <div ref={endRef} />
          </div>

          {messages.length === 0 && (
            <div className="flex flex-wrap gap-1">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-[#DCD6F7] bg-white px-2 py-0.5 text-[10px] font-bold text-[#7251b8] hover:bg-[#F5F0FF]"
                >
                  {s}
                </button>
              ))}
              {pageUris.length > 0 && (
                <button
                  onClick={() => send("Regarde la photo de ma copie et dis-moi si tu as bien lu ce que j'ai écrit.")}
                  className="rounded-full border border-[#DCD6F7] bg-white px-2 py-0.5 text-[10px] font-bold text-[#7251b8] hover:bg-[#F5F0FF]"
                >
                  Vérifie ta lecture sur ma photo
                </button>
              )}
            </div>
          )}

          <div className="flex gap-1.5">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") send();
              }}
              placeholder="Ta question sur ta copie…"
              className="h-8 flex-1 rounded-xl border border-[#E6E1F5] px-2.5 text-[11px] font-body text-[#2A1F45] placeholder:text-[#A9A2BE] focus:border-[#BCA6F1] focus:outline-none"
            />
            <button
              onClick={() => send()}
              disabled={busy || !input.trim()}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#7C3AED] text-white transition hover:bg-[#6D28D9] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}