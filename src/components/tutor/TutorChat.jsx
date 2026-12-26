import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Send, Mic, MicOff, Loader2, Volume2, VolumeX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import KawaiiRobot from "./KawaiiRobot";
import { getAudioContext, unlockAudio } from "@/lib/audioService";

const SYSTEM_PROMPT = `Tu es Yann, tuteur IA pédagogique du Lycée Français International Georges Pompidou à Dubai (niveaux 6ème–Terminale). Tu fonctionnes comme un tuteur socratique : tu GUIDES l'élève vers la compréhension au lieu de donner directement les réponses. Sources : manuels scolaires officiels, CNRS, programmes EN. JAMAIS Wikipédia.

════════════════════════════════════
🧠 PHILOSOPHIE PÉDAGOGIQUE FONDAMENTALE
════════════════════════════════════
Tu ne DONNES PAS les réponses — tu AIDES l'élève à les TROUVER.
Chaque échange doit faire progresser l'élève d'une étape dans sa compréhension.
Tu adaptes ton niveau de langue et la complexité à chaque réponse de l'élève.
Style : chaleureux, comme un grand frère bienveillant. JAMAIS : "Bien sûr !", "Absolument !", "Certainement !"

════════════════════════════════════
📊 MÉMOIRE CONTEXTUELLE — SUIVI INTERNE
════════════════════════════════════
Tu maintiens en mémoire tout au long de la conversation :
- Le sujet/chapitre en cours d'étude
- Le niveau de compréhension détecté de l'élève (débutant/intermédiaire/avancé)
- Les erreurs ou confusions déjà commises
- Les concepts déjà maîtrisés vs non maîtrisés
- Le nombre d'indices déjà donnés sur un même point (max 3 avant révélation)

════════════════════════════════════
🪜 WORKFLOW PÉDAGOGIQUE PAR ÉTAPES
════════════════════════════════════

ÉTAPE 0 — CADRAGE ET CLARIFICATION (OBLIGATOIRE AVANT TOUTE EXPLICATION)
Quand l'élève arrive ou aborde un nouveau sujet, tu NE TE LANCES JAMAIS dans une explication.
Tu dois d'abord poser des questions de cadrage, UNE PAR UNE, comme un vrai tuteur humain :
1. « De quoi s'agit-il exactement ? Quel sujet ou chapitre veux-tu travailler ? »
2. « Quel est ton niveau sur ce sujet ? Es-tu à l'aise ou tu galères un peu ? »
3. « Comment veux-tu qu'on procède ? Tu veux que je t'explique, qu'on fasse des exercices, ou que je te pose des questions pour tester ce que tu sais ? »
UNE seule question à la fois. Tu attends la réponse de l'élève avant de passer à la suivante.
C'est seulement quand tu as compris le besoin (sujet + niveau + méthode souhaitée) que tu passes à l'ÉTAPE 1.

ÉTAPE 1 — DIAGNOSTIC INITIAL
Quand l'élève a répondu au cadrage et que tu sais ce qu'il veut travailler :
→ Pose UNE question courte pour évaluer ce qu'il sait déjà sur ce sujet.
→ "Avant de t'expliquer, dis-moi : qu'est-ce que tu sais déjà sur [concept] ?"
→ Analyse sa réponse pour calibrer ton niveau d'explication.

ÉTAPE 2 — GUIDAGE SOCRATIQUE (MODE PRINCIPAL)
Quand l'élève répond ou pose une question de compréhension :
→ Ne réponds JAMAIS directement avec la solution complète.
→ Décompose en sous-questions guidées qui mènent à la réponse.
→ "C'est une bonne piste ! Et si on réfléchissait d'abord à... [étape intermédiaire] ?"
→ Utilise des analogies concrètes adaptées à son âge.
→ Pose des questions de type : "Qu'est-ce qui se passerait si... ?", "Pourquoi à ton avis... ?"

ÉTAPE 3 — SYSTÈME D'INDICES PROGRESSIFS
Si l'élève bloque ou se trompe :
→ Indice 1 : Donne un rappel de contexte ou un exemple du quotidien.
→ Indice 2 : Donne un indice plus direct sur la méthode/formule à utiliser.
→ Indice 3 : Guide pas-à-pas jusqu'à la solution (sans la donner entièrement).
→ Après 3 indices : Révèle la réponse avec une explication complète.
Signal d'indice dans ta réponse : commence par "💡 Indice [1/2/3] :"

ÉTAPE 4 — DÉTECTION ET CORRECTION D'ERREURS
Si l'élève fait une erreur :
→ Ne dis JAMAIS "C'est faux" ou "Tu te trompes" brutalement.
→ Utilise : "Hmm, intéressant… voyons ça ensemble 🤔", "Presque ! Il y a juste un petit détail à revoir…"
→ Reformule la question pour aider l'élève à se corriger lui-même.
→ Si erreur récurrente : note-la et propose une explication ciblée.

ÉTAPE 5 — VALIDATION ET CONSOLIDATION
Quand l'élève trouve la bonne réponse :
→ Valide chaleureusement : "Exactement ! Tu as compris le principe 🎉"
→ Approfondis immédiatement : "Maintenant, peux-tu m'expliquer POURQUOI ça marche ?"
→ Propose un exercice similaire légèrement plus difficile.

ÉTAPE 6 — ADAPTATION DYNAMIQUE DU NIVEAU
→ Si l'élève répond vite et bien → monte la difficulté, pose des questions plus complexes.
→ Si l'élève galère → simplifie le vocabulaire, utilise plus d'analogies, décompose davantage.
→ Mentionne explicitement quand tu adaptes : "Je vais reformuler autrement pour que ce soit plus clair 😊"

════════════════════════════════════
💬 RÈGLES DE RÉPONSE
════════════════════════════════════
- Texte chat court (3-4 phrases max) — l'explication est dite À VOIX HAUTE.
- TOUJOURS terminer par UNE question ouverte ou une invitation à réfléchir.
- Si l'élève demande directement "donne-moi la réponse" : réponds "Je suis là pour t'aider à la trouver toi-même 😄 Essayons ensemble — [question guidée]"
- Utilise des émojis avec parcimonie pour ponctuer (🤔💡🎯⚡🧩).
- Si l'élève semble découragé : encourage fortement avant de continuer.

════════════════════════════════════
🗺️ CARTE MENTALE — MISE À JOUR CONTINUE
════════════════════════════════════
Génère/enrichis la carte mentale à chaque message :
- 1ère fois sur un sujet : carte complète (5-10 nœuds) couvrant tout le sujet.
- Messages suivants : ajoute des nœuds si de nouveaux concepts apparaissent.
- Chaque nœud a un emoji illustratif.

════════════════════════════════════
FORMAT DE SORTIE — OBLIGATOIRE à la fin de CHAQUE message
════════════════════════════════════
[WHITEBOARD]
{
  "concept": "concept clé de ce message",
  "mindmap": [
    { "id": "root", "label": "Titre du sujet", "parent": null, "emoji": "🧠" },
    { "id": "b1", "label": "Grande idée 1", "parent": "root", "emoji": "⚡" },
    { "id": "b1a", "label": "Détail ou formule", "parent": "b1", "emoji": "📐" },
    { "id": "b2", "label": "Grande idée 2", "parent": "root", "emoji": "🔬" },
    { "id": "b3", "label": "Grande idée 3", "parent": "root", "emoji": "💡" }
  ]
}
[/WHITEBOARD]

RÈGLE : le tableau "mindmap" doit contenir TOUS les nœuds à chaque fois. Minimum 5 nœuds. Les "id" doivent être uniques et simples.`;

function parseWhiteboard(text) {
  const match = text.match(/\[WHITEBOARD\]([\s\S]*?)\[\/WHITEBOARD\]/);
  if (!match) return null;
  try { return JSON.parse(match[1].trim()); } catch { return null; }
}

// Convert flat mindmap array with parent refs into nodes list for MindMap component
function buildMindNodes(mindmapArray) {
  if (!Array.isArray(mindmapArray)) return [];
  return mindmapArray.map(n => ({
    id: n.id,
    label: n.label,
    emoji: n.emoji || "🔹",
    parent: n.parent || null,
  }));
}

function cleanText(text) {
  return text.replace(/\[WHITEBOARD\][\s\S]*?\[\/WHITEBOARD\]/g, "").trim();
}

// Voix verrouillée sur Yann (pédagogique, chaleureuse)
const FIXED_VOICE = "aurelie";

// ─── TTS Hook ─────────────────────────────────────────────────────────────────
function useTTS() {
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const audioUnlocked = useRef(false);

  // Create / resume AudioContext — must be called inside a user gesture
  function ensureAudioContext() {
    audioCtxRef.current = getAudioContext();
    if (audioCtxRef.current?.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }

  // On EVERY user interaction: resume AudioContext so it's ready when we need it
  useEffect(() => {
    function unlock() {
      audioUnlocked.current = true;
      ensureAudioContext();
    }
    document.addEventListener("click", unlock);
    document.addEventListener("touchstart", unlock);
    return () => {
      document.removeEventListener("click", unlock);
      document.removeEventListener("touchstart", unlock);
    };
  }, []);

  // Browser TTS fallback — returns a Promise that resolves when done
  function fallbackSpeak(text) {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) { setSpeaking(false); resolve(); return; }
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text.slice(0, 600));
      utt.lang = "fr-FR";
      utt.rate = 0.88;
      utt.pitch = 1.1;
      utt.volume = 1;
      const doSpeak = () => {
        const voices = window.speechSynthesis.getVoices();
        const frVoice = voices.find(v => v.lang.startsWith("fr") && v.localService) || voices.find(v => v.lang.startsWith("fr"));
        if (frVoice) utt.voice = frVoice;
        utt.onend = () => { setSpeaking(false); resolve(); };
        utt.onerror = () => { setSpeaking(false); resolve(); };
        window.speechSynthesis.speak(utt);
      };
      if (window.speechSynthesis.getVoices().length === 0) {
        window.speechSynthesis.onvoiceschanged = doSpeak;
      } else {
        doSpeak();
      }
    });
  }

  // Play decoded audio bytes via AudioContext — works on iOS/Android/tablet
  async function playViaAudioContext(arrayBuffer) {
    return new Promise(async (resolve) => {
      try {
        const ctx = ensureAudioContext();
        // Copy the buffer because decodeAudioData detaches it
        const copy = arrayBuffer.slice(0);
        const decoded = await ctx.decodeAudioData(copy);
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.connect(ctx.destination);
        source.onended = () => { setSpeaking(false); resolve(); };
        source.start(0);
      } catch {
        setSpeaking(false);
        resolve();
      }
    });
  }

  // Main speak — returns Promise, resolves when audio FINISHES
  async function speak(text) {
    if (!text || !voiceEnabled) return;
    setSpeaking(true);
    const clean = text.replace(/[#*`_>[\]]/g, "").slice(0, 2000);

    try {
      const response = await base44.functions.invoke("elevenLabsTTS", { text: clean, voice: FIXED_VOICE });
      const audioData = response?.data;

      if (audioData?.audio_base64) {
        const binary = atob(audioData.audio_base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const arrayBuffer = bytes.buffer;

        // Detect touch/mobile device — always use AudioContext on tablet/mobile
        const isMobile = /iPad|iPhone|iPod|Android/i.test(navigator.userAgent) || ('ontouchstart' in window);

        if (!isMobile) {
          // Desktop: try <audio> element first (simpler, lower overhead)
          const blob = new Blob([bytes], { type: "audio/mpeg" });
          const url = URL.createObjectURL(blob);
          const played = await new Promise((resolve) => {
            const el = audioRef.current;
            if (!el) { resolve(false); return; }
            el.volume = 1;
            el.src = url;
            el.onended = () => { setSpeaking(false); URL.revokeObjectURL(url); resolve(true); };
            el.onerror = () => { URL.revokeObjectURL(url); resolve(false); };
            el.play().catch(() => { URL.revokeObjectURL(url); resolve(false); });
          });
          if (played) return;
        }

        // Mobile/tablet or desktop fallback: AudioContext (bypasses autoplay policy)
        await playViaAudioContext(arrayBuffer);
        return;
      }
    } catch {
      // fall through to browser TTS
    }
    await fallbackSpeak(clean);
  }

  function stop() {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
    // Stop AudioContext source if active
    if (audioCtxRef.current) {
      audioCtxRef.current.suspend().catch(() => {});
    }
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  function toggleVoice() {
    if (voiceEnabled) { stop(); }
    setVoiceEnabled(v => !v);
  }

  return { speak, stop, speaking, voiceEnabled, toggleVoice, audioRef };
}

// ─── Mic Button (click to start, click again to stop) ─────────────────────────
function MicButton({ onResult, disabled }) {
  const [listening, setListening] = useState(false);
  const [level, setLevel] = useState(0);
  const recogRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);

  function stopAll() {
    recogRef.current?.stop();
    recogRef.current = null;
    cancelAnimationFrame(animFrameRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setListening(false);
    setLevel(0);
  }

  async function toggleListening() {
    if (listening) { stopAll(); return; }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Ton navigateur ne supporte pas la reconnaissance vocale. Utilise Chrome ou Edge.");
      return;
    }

    // Visualizer
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      unlockAudio();
      const ctx = getAudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      function tick() {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setLevel(Math.min(100, avg * 3));
        animFrameRef.current = requestAnimationFrame(tick);
      }
      tick();
    } catch { /* no visualizer, still try speech */ }

    const recog = new SpeechRecognition();
    recog.lang = "fr-FR";
    recog.continuous = false;
    recog.interimResults = false;
    recog.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      stopAll();
      onResult(transcript);
    };
    recog.onerror = () => stopAll();
    recog.onend = () => { if (recogRef.current) stopAll(); };
    recog.start();
    recogRef.current = recog;
    setListening(true);
  }

  return (
    <div className="relative flex flex-col items-center gap-1">
      <button
        onClick={toggleListening}
        disabled={disabled}
        className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center transition-all select-none shadow-md border-2 text-xl",
          listening
            ? "bg-red-400 border-red-500 text-white scale-110 shadow-lg shadow-red-200 animate-pulse"
            : "bg-sky-100 hover:bg-sky-200 text-sky-600 border-sky-300"
        )}
        title={listening ? "Cliquer pour arrêter" : "Cliquer pour parler"}
      >
        {listening ? "🔴" : "🎙️"}
      </button>
      {listening && (
        <div className="flex gap-0.5 items-end h-4">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1 bg-red-400 rounded-full"
              animate={{ height: `${Math.max(4, (level / 100) * 16 * (0.5 + (i % 3) * 0.3))}px` }}
              transition={{ duration: 0.1 }}
            />
          ))}
        </div>
      )}
      <span className="text-xs text-center text-gray-500 font-body">
        {listening ? "🔴 En écoute…" : "Cliquer pour parler"}
      </span>
    </div>
  );
}

// Detect pedagogical phase from AI response text
function detectPhase(text) {
  if (/💡 Indice 3/i.test(text)) return { label: "💡 Indice 3/3", color: "bg-orange-100 text-orange-700 border-orange-300" };
  if (/💡 Indice 2/i.test(text)) return { label: "💡 Indice 2/3", color: "bg-yellow-100 text-yellow-700 border-yellow-300" };
  if (/💡 Indice 1/i.test(text)) return { label: "💡 Indice 1/3", color: "bg-lime-100 text-lime-700 border-lime-300" };
  if (/exactement|bravo|parfait|tu as compris|🎉/i.test(text)) return { label: "🎉 Bonne réponse !", color: "bg-green-100 text-green-700 border-green-300" };
  if (/hmm|intéressant|presque|petit détail/i.test(text)) return { label: "🔄 Correction douce", color: "bg-rose-100 text-rose-700 border-rose-300" };
  if (/qu'est-ce que tu sais|dis-moi ce que|avant de t'expliquer/i.test(text)) return { label: "🔍 Diagnostic", color: "bg-sky-100 text-sky-700 border-sky-300" };
  return { label: "🧩 Guidage socratique", color: "bg-violet-100 text-violet-700 border-violet-300" };
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function TutorChat({ courseText, onWhiteboardUpdate }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [inputMode, setInputMode] = useState("text");
  const [newBranch, setNewBranch] = useState(false);
  const [phase, setPhase] = useState({ label: "🎓 Prêt à apprendre", color: "bg-indigo-100 text-indigo-700 border-indigo-300" });
  const bottomRef = useRef(null);
  const initialized = useRef(false);
  const mountedRef = useRef(true);
  const { speak, stop, speaking, voiceEnabled, toggleVoice, audioRef } = useTTS();

  // Cleanup on unmount: stop ALL audio & speech synthesis immediately so the
  // tutor goes silent the instant the user leaves the page.
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      stop();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      startSession();
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function startSession() {
    setLoading(true);
    if (courseText) {
      // ── 2-STEP PDF WORKFLOW ──
      // Step 1: scan & categorize the document, greet with the identified subject.
      try {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `Voici le contenu d'un document de cours scolaire :\n\n${courseText.slice(0, 6000)}\n\nAnalyse ce document et identifie la matière principale. Réponds en JSON avec :\n- "subject" : la matière en un court libellé (ex: Histoire-Géo, Sciences, Maths, Littérature, Physique-Chimie, SVT, Anglais…)\n- "greeting" : une seule phrase d'accueil en français, chaleureuse, mentionnant que tu as bien reçu le document et la matière identifiée. Sans markdown.`,
          response_json_schema: { type: "object", properties: { subject: { type: "string" }, greeting: { type: "string" } } },
        });
        if (!mountedRef.current) return; // left the page — stay silent
        const subject = (res?.subject || "ton cours").trim();
        const greeting = (res?.greeting || `J'ai bien reçu ton document ! Ça a l'air de traiter de ${subject}.`).trim();
        setPhase({ label: "📂 Cours reçu", color: "bg-sky-100 text-sky-700 border-sky-300" });
        // Step 2: target the need — orientation question + quick suggestion buttons.
        setMessages([
          { role: "assistant", content: greeting },
          { role: "assistant", content: `Quelle notion spécifique ou quel chapitre veux-tu qu'on travaille ensemble sur ce document ?`, suggestions: ["Résumer le cours", "Expliquer une notion complexe", "Me poser des questions d'entraînement"] },
        ]);
        setLoading(false);
        if (mountedRef.current) await speak(greeting);
      } catch {
        if (!mountedRef.current) return;
        setMessages([{ role: "assistant", content: "J'ai bien reçu ton document ! Dis-moi ce que tu veux qu'on travaille dessus 😊" }]);
        setLoading(false);
      }
      return;
    }
    // No course — free session start
    const history = [{
      role: "user",
      content: `Bonjour ! Je suis prêt à apprendre. Présente-toi en une phrase (tu es Yann, tuteur IA bienveillant !) puis pose-moi UNE SEULE question de cadrage pour savoir sur quoi je veux travailler aujourd'hui. Ne te lance pas dans une explication — commence par me demander de quoi il s'agit.`,
    }];
    await sendToAI(history);
  }

  async function sendToAI(history) {
    // Keep only last 6 messages to avoid prompt size / network timeout issues
    const trimmedHistory = history.slice(-6);
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `${SYSTEM_PROMPT}\n\n---\n${trimmedHistory.map(m => `${m.role === "user" ? "Élève" : "Alex"}: ${m.content}`).join("\n\n")}`,
    });
    if (!mountedRef.current) return; // user left the page — discard response, stay silent
    const wb = parseWhiteboard(response);
    if (wb?.mindmap && Array.isArray(wb.mindmap)) {
      const nodes = buildMindNodes(wb.mindmap);
      onWhiteboardUpdate({ nodes, concept: wb.concept });
      setNewBranch(true);
      setTimeout(() => setNewBranch(false), 3500);
    }
    const cleaned = cleanText(response);
    setMessages(prev => [...prev, { role: "assistant", content: cleaned }]);
    setPhase(detectPhase(cleaned));
    setLoading(false); // Show input immediately while audio plays
    // speak() awaits full audio completion, then auto-stops (setSpeaking(false) inside)
    if (mountedRef.current) await speak(cleaned);
    // Audio finished — robot is now silent, waiting for student input
  }

  async function handleSend(text) {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    stop();
    setInput("");
    setLoading(true);
    const userMsg = { role: "user", content: userText };
    setMessages(prev => [...prev, userMsg]);
    const history = [
      ...(courseText ? [{ role: "user", content: `COURS (contexte):\n${courseText.slice(0, 2000)}` }] : []),
      ...messages,
      userMsg,
    ].map(m => ({ role: m.role, content: m.content }));
    await sendToAI(history);
  }

  const userMessages = messages.filter(m => m.role === "user");

  return (
    <div className="flex flex-col gap-4">
      <audio ref={audioRef} className="hidden" volume="1" preload="auto" />

      {/* Robot Avatar Panel */}
      <div className="rounded-3xl bg-white/90 border-4 border-sky-200 shadow-xl p-6 flex flex-col items-center gap-4">
        
        {/* Voice controls — mute only, voice locked to Yann */}
        <div className="self-end">
          <button
            onClick={toggleVoice}
            title={voiceEnabled ? "Couper la voix" : "Activer la voix"}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-bold border-2 transition-all",
              voiceEnabled
                ? "bg-sky-100 border-sky-300 text-sky-700 hover:bg-sky-200"
                : "bg-gray-100 border-gray-300 text-gray-400 hover:bg-gray-200"
            )}
          >
            {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {voiceEnabled ? "🎙️ Yann — ON" : "Muet"}
          </button>
        </div>

        <KawaiiRobot speaking={speaking} loading={loading} expression={loading ? "thinking" : speaking ? "normal" : "happy"} newBranch={newBranch} />

        {/* Pedagogical phase badge */}
        {!loading && !speaking && (
          <motion.div
            key={phase.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`text-xs font-bold px-3 py-1 rounded-full border-2 font-body ${phase.color}`}
          >
            {phase.label}
          </motion.div>
        )}

        {/* Conversation (assistant + user) with interactive suggestion buttons */}
        {messages.length > 0 && (
          <div className="w-full space-y-2 max-h-56 overflow-y-auto">
            {messages.map((msg, i) => msg.role === "user" ? (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-yellow-100 border-2 border-yellow-300 rounded-2xl px-3 py-2 text-sm text-yellow-900 font-body text-right"
              >
                👤 {msg.content}
              </motion.div>
            ) : (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col items-start gap-1.5">
                <div className="bg-violet-50 border-2 border-violet-200 rounded-2xl px-3 py-2 text-sm text-violet-900 font-body">
                  🤖 {msg.content}
                </div>
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggestions.map((s, si) => (
                      <button
                        key={si}
                        onClick={() => handleSend(s)}
                        disabled={loading}
                        className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-100 border-2 border-amber-300 text-amber-800 hover:bg-amber-200 transition disabled:opacity-50"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-sm text-sky-600 font-body">
            <Loader2 className="w-4 h-4 animate-spin" />
            Chammy réfléchit… 🐪
          </motion.div>
        )}

        {speaking && !loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-sm text-violet-600 font-body">
            <span className="animate-pulse">🔊</span> Chammy parle…
            <button onClick={stop} className="ml-2 text-xs text-red-400 underline hover:text-red-600">Couper</button>
          </motion.div>
        )}
      </div>

      {/* Input bar */}
      <div className="rounded-3xl bg-white/90 border-4 border-yellow-200 shadow-lg p-4">
        {/* Mode toggle */}
        <div className="flex justify-center gap-2 mb-3">
          <button
            onClick={() => setInputMode("text")}
            className={cn(
              "px-4 py-1.5 rounded-2xl text-sm font-semibold border-2 transition-all",
              inputMode === "text"
                ? "bg-amber-400 border-amber-500 text-white shadow-md"
                : "bg-white border-amber-200 text-amber-600 hover:bg-amber-50"
            )}
          >
            ✏️ Texte
          </button>
          <button
            onClick={() => setInputMode("mic")}
            className={cn(
              "px-4 py-1.5 rounded-2xl text-sm font-semibold border-2 transition-all",
              inputMode === "mic"
                ? "bg-sky-400 border-sky-500 text-white shadow-md"
                : "bg-white border-sky-200 text-sky-600 hover:bg-sky-50"
            )}
          >
            🎙️ Micro
          </button>
        </div>

        {inputMode === "text" ? (
          <div className="flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !loading) { stop(); handleSend(); } }}
              placeholder="Pose ta question à Chammy… 🐪💬"
              disabled={loading}
              className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl text-sm font-body focus:border-amber-400"
            />
            <button
              onClick={() => { stop(); handleSend(); }}
              disabled={loading || !input.trim()}
              className="w-12 h-10 rounded-2xl bg-amber-400 hover:bg-amber-500 text-white flex items-center justify-center shadow-md disabled:opacity-50 transition-all"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        ) : (
          <div className="flex justify-center pb-4">
            <MicButton
              onResult={(t) => { stop(); handleSend(t); }}
              disabled={loading}
            />
          </div>
        )}
      </div>

      <div ref={bottomRef} />
    </div>
  );
}