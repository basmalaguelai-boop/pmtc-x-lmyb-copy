// useBookContent — Génère une fiche de lecture complète via LLM en 2 lots PARALLÈLES
// (au lieu de séquentiels) pour un chargement 2x plus rapide.
// Cache localStorage sans expiration pour un affichage instantané à la réouverture.
// Lot 1 : résumé enrichi, résumé simplifié, contexte, parties, personnages (catégorisés), notions clés
// Lot 2 : frise, citations, thèmes, quiz, sujets de dissertation (lycée)

import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { extractBookText, buildContextChunk } from "@/lib/pdfTextExtractor";

const CACHE_PREFIX = "bookcnt_v6_";
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 jours — évite de propager du contenu erroné indéfiniment
const TEXT_CACHE_PREFIX = "booktxt_v1_"; // texte extrait du PDF (TTL long — le livre ne change pas)

const SCHEMA_BATCH1 = {
  type: "object",
  properties: {
    enrichedSummary: { type: "string" },
    simplifiedSummary: { type: "string" },
    context: { type: "string" },
    plotParts: {
      type: "array",
      items: {
        type: "object",
        properties: { title: { type: "string" }, content: { type: "string" } },
        required: ["title", "content"]
      }
    },
    characters: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          role: { type: "string" },
          description: { type: "string" },
          traits: { type: "array", items: { type: "string" } },
          emoji: { type: "string" },
          category: { type: "string", enum: ["principal", "secondaire", "symbolique"] }
        },
        required: ["name", "role", "description", "traits", "emoji", "category"]
      }
    },
    keyNotions: {
      type: "array",
      items: {
        type: "object",
        properties: { term: { type: "string" }, definition: { type: "string" } },
        required: ["term", "definition"]
      }
    }
  },
  required: ["enrichedSummary", "simplifiedSummary", "context", "plotParts", "characters", "keyNotions"]
};

const SCHEMA_BATCH2 = {
  type: "object",
  properties: {
    timeline: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" }, chapter: { type: "string" },
          character: { type: "string" }, action: { type: "string" },
          description: { type: "string" }, emoji: { type: "string" }
        },
        required: ["label", "chapter", "character", "action", "description", "emoji"]
      }
    },
    citations: {
      type: "array",
      items: {
        type: "object",
        properties: { text: { type: "string" }, character: { type: "string" }, source: { type: "string" } },
        required: ["text", "character", "source"]
      }
    },
    themes: {
      type: "array",
      items: {
        type: "object",
        properties: { title: { type: "string" }, analysis: { type: "string" } },
        required: ["title", "analysis"]
      }
    },
    quiz: {
      type: "object",
      properties: {
        questions: {
          type: "array",
          items: {
            type: "object",
            properties: {
              question: { type: "string" },
              options: { type: "array", items: { type: "string" } },
              correct_index: { type: "number" },
              explanation: { type: "string" }
            },
            required: ["question", "options", "correct_index", "explanation"]
          }
        }
      },
      required: ["questions"]
    },
    essayTopics: {
      type: "array",
      items: {
        type: "object",
        properties: {
          topic: { type: "string" },
          type: { type: "string", enum: ["dissertation", "explication", "commentaire", "invention"] },
          planType: { type: "string" },
          planParts: {
            type: "array",
            minItems: 3,
            maxItems: 3,
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                arguments: {
                  type: "array",
                  minItems: 2,
                  maxItems: 2,
                  items: {
                    type: "object",
                    properties: {
                      text: { type: "string", description: "L'argument ou l'idée développée dans cette sous-partie (A ou B)" },
                      analysis: { type: "string", description: "Analyse stylistique OBLIGATOIRE: procédé littéraire, figure de style, effet produit sur le lecteur" },
                      quote: { type: "string", description: "Citation PRÉCISE et exacte de l'œuvre — strophe, vers, ou réplique complète. JAMAIS un simple titre." }
                    },
                    required: ["text", "analysis", "quote"]
                  }
                }
              },
              required: ["title", "arguments"]
            }
          },
          simplifiedPlan: { type: "string" }
        },
        required: ["topic", "type", "planType", "planParts", "simplifiedPlan"]
      }
    }
  },
  required: ["timeline", "citations", "themes", "quiz"]
};

function generateFallbackTimeline(book) {
  const events = [];
  const yearLabel = book.year > 0 ? String(book.year) : "Antiquité";
  events.push({ id: "fb_ctx", label: yearLabel, chapter: "Contexte", character: book.author, action: "écrit l'œuvre", description: `${book.author} écrit « ${book.title} » (${yearLabel}). Genre : ${book.genre}.`, emoji: "✍️" });
  if (book.summary) {
    events.push({ id: "fb_plot", label: "L'intrigue", chapter: "Intrigue", character: "Les personnages", action: "évoluent", description: book.summary.substring(0, 177) + "…", emoji: "📖" });
  }
  if (book.keyThemes?.length > 0) {
    events.push({ id: "fb_themes", label: "Thèmes clés", chapter: "Analyse", character: book.author, action: "explore les thèmes", description: book.keyThemes.map((t) => `« ${t} »`).join(", "), emoji: "💡" });
  }
  events.push({ id: "fb_post", label: "Postérité", chapter: "Postérité", character: "L'œuvre", action: "marque la littérature", description: `« ${book.title} » est une œuvre majeure inscrite au programme de ${book.level}.`, emoji: "⭐" });
  return events;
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

// Cache du texte extrait du PDF — TTL long (30 jours) car le livre ne change pas.
function loadTextCache(bookId) {
  try {
    const raw = localStorage.getItem(TEXT_CACHE_PREFIX + bookId);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts > 30 * 24 * 60 * 60 * 1000) return null;
    return parsed.data;
  } catch { return null; }
}

function saveTextCache(bookId, data) {
  try { localStorage.setItem(TEXT_CACHE_PREFIX + bookId, JSON.stringify({ ts: Date.now(), data })); } catch {}
}

function buildPromptBatch1(book, bookTextChunk = "") {
  const sourceBlock = bookTextChunk
    ? `\n\n═══════ TEXTE INTÉGRAL DE L'ŒUVRE (extrait du PDF — SOURCE UNIQUE ET OBLIGATOIRE) ═══════\nTout ce que tu génères DOIT découler directement de ce texte. Aucune information générique, vague ou inventée. Cite des éléments précis présents ci-dessous.\n\n${bookTextChunk}\n`
    : `\nRésumé de référence : ${book.summary}\n`;
  return `Tu es un professeur de lettres françaises, spécialiste des œuvres au programme.
Génère une fiche de lecture complète et RIGOUREUSE pour « ${book.title} » de ${book.author} (${book.year}).
Niveau : ${book.level}. Genre : ${book.genre}.
Thèmes clés attendus : ${(book.keyThemes || []).join(", ")}
${sourceBlock}
Génère :
1. enrichedSummary : résumé enrichi en 3-4 paragraphes (intrigue complète, enjeux, évolution) — fondé sur les détails réels du texte ci-dessus.
2. simplifiedSummary : version SIMPLIFIÉE du résumé en français facile — phrases courtes, vocabulaire accessible, idéal pour un élève en difficulté. 1 paragraphe de 5-6 phrases max.
3. context : contexte historique et littéraire (1 paragraphe).
4. plotParts : 3-5 grandes parties (title + content 2-3 phrases) reflétant le découpage réel de l'œuvre.
5. characters : 5-8 personnages. Pour chacun : name, role, description (2-3 phrases), traits (3-4 adjectifs), emoji, ET category ("principal" pour les personnages principaux, "secondaire" pour les personnages secondaires, "symbolique" pour les figures allégoriques ou éléments symboliques).
6. keyNotions : 4-6 notions littéraires (term + definition).

Réponds STRICTEMENT selon le schéma JSON. Français académique. Pas de mention d'IA. Si le texte source est fourni, n'invente AUCUN détail absent du texte.`;
}

function buildPromptBatch2(book, bookTextChunk = "") {
  const isLycee = ["2nde", "1ère"].includes(book.level);
  const essayInstruction = isLycee
    ? `5. essayTopics : 3-4 sujets possibles au Bac (dissertation, explication, commentaire ou invention). Pour chaque sujet : topic (intitulé du sujet), type, planType (type de plan: thématique, dialectique, analytique...).

STRUCTURE DU PLAN STRICTE ET OBLIGATOIRE (format académique français standard) :
- planParts DOIT contenir EXACTEMENT 3 parties (les grands axes I, II, III). JAMAIS 2, JAMAIS 4 — TOUJOURS 3.
- Chaque partie (planParts[i]) DOIT contenir EXACTEMENT 2 sous-parties (arguments[0] = sous-partie A, arguments[1] = sous-partie B). JAMAIS 1, JAMAIS 3 — TOUJOURS 2.
- Pour CHAQUE sous-partie (A et B), donne un objet avec :
  * text : l'argument ou l'idée claire développé dans cette sous-partie (1-2 phrases).
  * quote : EXACTEMENT 1 citation précise et exacte de l'œuvre (entre guillemets), tirée du texte source ci-dessous — strophe, vers, ou réplique complète. JAMAIS un simple titre. OBLIGATOIRE pour chaque sous-partie.
  * analysis : l'analyse stylistique de cette citation (procédé littéraire, figure de style, effet produit sur le lecteur). OBLIGATOIRE pour chaque sous-partie.

RÈGLE ABSOLUE : 3 parties × 2 sous-parties = 6 arguments au total, chacun avec son argument + sa citation + son analyse. Aucune sous-partie sans citation, aucune citation sans analyse. simplifiedPlan (version simplifiée du plan en 2-3 phrases accessibles).`
    : `5. essayTopics : tableau vide (niveau collège, pas de sujets de Bac).`;
  const sourceBlock = bookTextChunk
    ? `\n\n═══════ TEXTE INTÉGRAL DE L'ŒUVRE (extrait du PDF — SOURCE UNIQUE ET OBLIGATOIRE) ═══════\nToutes les citations, scènes et événements DOIVENT être tirés de ce texte. Aucune citation inventée.\n\n${bookTextChunk}\n`
    : `\nRésumé : ${book.summary}\n`;

  return `Tu es un professeur de lettres françaises. Génère une analyse RIGOUREUSE pour « ${book.title} » de ${book.author} (${book.year}).
Niveau : ${book.level}. Genre : ${book.genre}.
Thèmes : ${(book.keyThemes || []).join(", ")}
${sourceBlock}
Génère :
1. timeline : AU MOINS 6 événements réels du texte (label, chapter, character, action, description, emoji).
2. citations : 3-5 citations emblématiques COPIÉES EXACTEMENT du texte source (text, character, source avec acte/scène/chapitre si identifiable).
3. themes : 3-4 thèmes majeurs (title + analysis 2-3 phrases fondée sur le texte).
4. quiz : 5 questions QCM (question, 4 options, correct_index, explanation).
${essayInstruction}

Réponds STRICTEMENT selon le schéma JSON. Français académique. Pas de mention d'IA. N'invente AUCUNE citation : cite le texte source.`;
}

export function useBookContent(book) {
  const [content, setContent] = useState(null);
  const [loadingBatch1, setLoadingBatch1] = useState(false);
  const [loadingBatch2, setLoadingBatch2] = useState(false);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    if (!book) return;

    async function loadAll() {
      // ── Étape 0 : charger le contenu PRÉ-GÉNÉRÉ depuis la base (fixe pour tous) ──
      try {
        const page = await base44.entities.OeuvreContent.filter(
          { book_id: book.id },
          { limit: 1 }
        );
        if (page?.items?.length > 0) {
          const stored = page.items[0].content;
          // Le texte intégral est conservé dans un cache dédié (TTL long)
          const txt = loadTextCache(book.id);
          if (txt?.available && txt.fullText) {
            stored.bookText = txt.fullText;
            stored.bookTextAvailable = true;
            stored.bookNumPages = txt.numPages || 0;
          }
          setContent(stored);
          return;
        }
      } catch { /* fallback sur génération à la volée */ }

      const cached = loadCache(book.id);
      if (cached) {
        // Le texte intégral est conservé dans un cache dédié (TTL long) pour
        // ne pas alourdir le cache de contenu. On le réinjecte ici.
        const txt = loadTextCache(book.id);
        if (txt?.available && txt.fullText) {
          cached.bookText = txt.fullText;
          cached.bookTextAvailable = true;
          cached.bookNumPages = txt.numPages || 0;
        }
        setContent(cached);
        return;
      }

      setError(null);
      setLoadingBatch1(true);
      setLoadingBatch2(true);

      // ── Étape 1 : extraire le TEXTE RÉEL du PDF (source unique de l'analyse) ──
      let bookText = "";
      let bookTextAvailable = false;
      try {
        let extracted = loadTextCache(book.id);
        if (!extracted) {
          const res = await extractBookText(book.pdfUrl);
          extracted = { available: res.available, fullText: res.fullText || "", numPages: res.numPages || 0 };
          if (extracted.available) saveTextCache(book.id, extracted);
        }
        if (extracted.available && extracted.fullText) {
          bookText = extracted.fullText;
          bookTextAvailable = true;
        }
      } catch { /* fallback silencieux sur résumé de base */ }
      const bookTextChunk = bookTextAvailable ? buildContextChunk(bookText, { maxChars: 14000 }) : "";

      // ── Étape 2 : les deux lots EN PARALLÈLE, nourris par le texte réel ──
      const p1 = base44.integrations.Core.InvokeLLM({
        prompt: buildPromptBatch1(book, bookTextChunk),
        response_json_schema: SCHEMA_BATCH1,
        model: "gemini_3_flash",
      }).then(res => ({ ok: true, data: res }))
        .catch(e => ({ ok: false, error: e }));

      const p2 = base44.integrations.Core.InvokeLLM({
        prompt: buildPromptBatch2(book, bookTextChunk),
        response_json_schema: SCHEMA_BATCH2,
        model: "gemini_3_flash",
      }).then(res => ({ ok: true, data: res }))
        .catch(e => ({ ok: false, error: e }));

      const [r1, r2] = await Promise.all([p1, p2]);
      if (!mounted.current) return;

      if (!r1.ok && !r2.ok) {
        setError("Impossible de charger le contenu. Réessaie.");
        setLoadingBatch1(false);
        setLoadingBatch2(false);
        return;
      }

      const merged = {
        ...(r1.ok ? r1.data : {}),
        ...(r2.ok ? r2.data : {}),
        batch1Done: r1.ok,
        batch2Done: r2.ok,
        bookText: bookText,           // texte intégral exposé pour « Discuter avec un prof »
        bookTextAvailable,
        bookNumPages: bookTextAvailable ? (loadTextCache(book.id)?.numPages || 0) : 0,
      };

      // Fallback timeline si batch 2 a échoué
      if (!r2.ok || !merged.timeline?.length) {
        merged.timeline = generateFallbackTimeline(book);
      }

      setContent(merged);
      // Ne pas persister le texte intégral dans le cache de contenu (trop lourd) ;
      // il vit déjà dans le cache de texte dédié. On garde juste les flags.
      const { bookText: _omit, ...persistable } = merged;
      saveCache(book.id, persistable);
      setLoadingBatch1(false);
      setLoadingBatch2(false);
    }

    loadAll();
    return () => { mounted.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book?.id, reloadKey]);

  function regenerate() {
    if (book) {
      try { localStorage.removeItem(CACHE_PREFIX + book.id); } catch {}
    }
    setContent(null);
    setReloadKey(k => k + 1);
  }

  return { content, loadingBatch1, loadingBatch2, error, regenerate };
}