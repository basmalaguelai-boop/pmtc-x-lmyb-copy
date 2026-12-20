// tutorMood — 9-state mascot controller for the Tutor IA.
// Maps 9 semantic states to the 7 official BrainMascot GIFs.
// Some states share a GIF (differentiated by their trigger + label).
//
// The 9 mascottes:
// 1. SURCHAUFFE    → inquiet    — student mistake / insult / repeated errors
// 2. RÉUSSITE      → victoire   — strong success (quiz, Feynman, chapter)
// 3. THUMBS UP     → content    — intermediate validation ("c'est exact")
// 4. ÉMERVEILLEMENT→ surpris    — enthusiasm / joy (distinct from THUMBS UP)
// 5. IDÉE          → surpris    — AI gives a hint / unlocks a concept (shares ÉMERVEILLE GIF)
// 6. MÉDITATION    → endormi    — student reflects / pause / anti-stress
// 7. WINK          → neutre     — complicit tips / light jokes
// 8. RÉVISION      → reflechit  — studying / AI explaining / session open
// 9. NEUTRE/ÉCOUTE → reflechit  — default waiting (shares RÉVISION GIF)

const LABELS = {
  surchauffe: "Ça chauffe… 🔥",
  reussite:   "Bravo ! 🎉",
  thumbsup:   "C'est exact ! 👍",
  emerveille: "Génial ! 🌟",
  idee:       "Ah, idée ! 💡",
  meditation: "Pause… 🧘",
  wink:       "😉 Hé !",
  revision:   "On révise ! 📚",
  ecoute:     "Je t'écoute… 👂",
  enseigne:   "J'explique ! 🎓",
};

// CRITICAL: "ecoute" (default/idle) uses "reflechit" (revision) NOT "neutre" (winkmalicieux).
// The winkmalicieux GIF is STRICTLY reserved for the WINK state (complicit tips).
// "enseigne" (AI speaking) uses "reflechit" (MASCOTTEREVISION) — the mascot is teaching.
// "emerveille" uses "surpris" (idea GIF) — distinct from "thumbsup" which uses "content".
const STATE_TO_GIF = {
  surchauffe: "inquiet",
  reussite:   "victoire",
  thumbsup:   "content",    // THUMBS UP — its own GIF (thumbs up), never converted
  emerveille: "surpris",     // ÉMERVEILLEMENT — wonder/joy (distinct from thumbsup)
  idee:       "surpris",
  meditation: "endormi",
  wink:       "neutre",
  revision:   "reflechit",
  ecoute:     "reflechit",   // NEUTRE/ÉCOUTE — uses reflechit (NOT endormi/meditation, NOT neutre/wink)
  enseigne:   "reflechit",
};

// ── Sentiment patterns (French + English + emojis) ──

// Student mistake / difficulty / insults → SURCHAUFFE
const MISTAKE = /(?:pas tout à fait|pas exactement|non[,!.]|erreur|incorrect|presque|tu as oublié|c'est faux|recommence|❌|🤔|pas ça|tu t'es trompé|mauvaise réponse|raté|faux|pas juste|ce n'est pas ça|essaie encore|tu as fait une erreur|il y a une erreur|pas la bonne|ce n'est pas la bonne|toujours pas|la même erreur|tu refais|encore la même|toujours la même|pas du tout|c'est pas ça|c'est pas ça du tout)/i;
const FRUSTRATION = /(?:recommence|encore une fois|toujours pas|c'est faux|tu ne|ça ne va pas|🤬|😠|frustré|non mais|je n'y arrive pas|trop dur|je comprends pas|aide-moi|je bloque|je cale|je galère|c'est trop difficile|je suis perdu|n'importe quoi|ça sert à rien|perdu temps|perte de temps)/i;
const NEGATIVE_WORDS = /(?:idiot|nul|naze|stupide|débile|\bcon\b|connard|merde|putain|emmerde|chiant|casse-toi|ta gueule|ferme-la|imbecile|crétin|bouffon|ringard|pourri|je te déteste|tu sers à rien|inutile|tu pues|barre-toi|mauvais|minable|pathétique|loser|fail|n'importe quoi|tu suces|incompétent|débil|abruti|andouille|clown|boulet|crapule|espèce de|sale|vermine|ordure|poubelle|catastrophe|désastre|horrible|affreux|nul à chier|fait chier|emmerdant|j'en ai marre|marre|chier)/i;

// Student reflection / pause → MÉDITATION
const REFLECTION = /(?:je réfléchis|laisse-moi|attends|pause|je pense|réfléchir|calme|respire|anti-stress|donne-moi un instant|un moment|je cherche|je vais y réfléchir)/i;

// Strong success → RÉUSSITE (quiz, Feynman, chapter completion)
const STRONG_SUCCESS = /(?:félicitation|incroyable|tu as tout compris|parfait|excellent travail|tu as maîtrisé|bravo pour|session réussie|validé|tu as réussi|chapitre terminé|complet|sans faute|tu as parfaitement|magnifique travail|tu as tout assimilé)/i;

// Intermediate validation → THUMBS UP ("c'est exact", "bien joué")
const VALIDATION = /(?:correct|exact|c'est ça|exactement|bien joué|tu as raison|✓|✅|👏|bravo|c'est juste|c'est bien|très bien|super bien|c'est cela|tu as trouvé)/i;

// Enthusiasm → ÉMERVEILLEMENT
const ENTHUSIASM = /(?:j'adore|super|génial|incroyable|top|cool|j'aime|i love|excited|excité|excitée|trop bien|trop cool|🎉|🌟|✨|💪|🔥|❤️|😄|🤩|wahoo|ouah|magique|trop classe|motivé|motivée|prêt|prête|j'ai hâte|hâte|enthousiaste)/i;
const AI_ENTHUSIASM = /(?:c'est fantastique|quelle progression|tu cartonnes|je suis impressionné|merveilleux|fabuleux|incroyable travail|super travail|c'est merveilleux|quelle évolution|tu progresses à vue d'œil)/i;

// AI hint → IDÉE
const HINT = /(?:voici un indice|indice|pense à|essaie de|réfléchis à|un conseil|astuce|autre façon|imagine|considère|et si|pourquoi pas|sachant que|rappelle-toi|vois-tu|tu peux aussi|tu pourrais|essaie cette|nouvelle approche|voici comment)/i;

// Joke / complicit → WINK
const JOKE = /(?:blague|rigolo|drôle|lol|😂|joke|funny|😉|petite astuce|le secret|entre nous|au fait|le petit truc|tu sais le|le truc c'est que)/i;

// Detect sentiment from the latest exchange → returns a state key or null.
// Priority: SURCHAUFFE > MÉDITATION > RÉUSSITE > THUMBS UP > ÉMERVEILLEMENT > IDÉE > WINK
// RULE: Wink never triggers on a wrong answer; RÉUSSITE never triggers when the student is stuck.
export function detectSentimentState(messages = []) {
  const lastAssistant = [...messages].reverse().find(m => m.role === "assistant")?.content || "";
  const lastUser = [...messages].reverse().find(m => m.role === "user")?.content || "";

  // 1. SURCHAUFFE — insult, mistake, or difficulty (highest priority, blocks all others)
  if (NEGATIVE_WORDS.test(lastUser) || MISTAKE.test(lastAssistant) || FRUSTRATION.test(lastUser)) return "surchauffe";

  // 2. MÉDITATION — student takes time to reflect
  if (REFLECTION.test(lastUser)) return "meditation";

  // 3. RÉUSSITE — strong success
  if (STRONG_SUCCESS.test(lastAssistant)) return "reussite";

  // 4. THUMBS UP — intermediate validation
  if (VALIDATION.test(lastAssistant)) return "thumbsup";

  // 5. ÉMERVEILLEMENT — enthusiasm
  if (ENTHUSIASM.test(lastUser) || AI_ENTHUSIASM.test(lastAssistant)) return "emerveille";

  // 6. IDÉE — AI gives a hint
  if (HINT.test(lastAssistant)) return "idee";

  // 7. WINK — joke/complicit (lowest priority, never on mistakes)
  if (JOKE.test(lastUser) || JOKE.test(lastAssistant)) return "wink";

  return null;
}

export function getStateMood(state) {
  return { mood: STATE_TO_GIF[state], label: LABELS[state] };
}

// Base mood (without sentiment override):
// - session open / loading / speaking → RÉVISION (student is studying)
// - idle → NEUTRE/ÉCOUTE (waiting for input)
// Sentiment reactions (SURCHAUFFE, RÉUSSITE, etc.) are handled by
// detectSentimentState + 5s override in SessionChat.
export function getTutorMood({ speaking, loading, messages = [], sessionJustOpened = false }) {
  let state;
  if (sessionJustOpened) {
    state = "revision";        // RÉVISION — session starts
  } else if (loading) {
    state = "revision";        // RÉVISION — AI is thinking
  } else if (speaking) {
    state = "enseigne";        // ENSEIGNE — AI is explaining (reflechit GIF, "J'explique !" label)
  } else {
    state = "ecoute";          // NEUTRE/ÉCOUTE — calm waiting (meditation GIF, NOT winking)
  }
  return { mood: STATE_TO_GIF[state], label: LABELS[state], state };
}