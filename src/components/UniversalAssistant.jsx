import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Loader2, ArrowRight, Sparkles, CalendarClock, Dices } from "lucide-react";
import BrainAvatar from "@/components/brain/BrainAvatar";
import { useBrainState } from "@/hooks/useBrainState";
import { base44 } from "@/api/base44Client";
import { FORMULAS } from "@/lib/formulasData";
import ChatFlashcard from "@/components/chat/ChatFlashcard";

// Compact formula index for deep-linking — the LLM picks the exact id.
const FORMULA_INDEX = FORMULAS.map(f => `${f.id} | ${f.name}`).join("\n");

const CONTEXT_MAP = {
  "/": { label: "Accueil", prompt: "L'élève est sur la page d'accueil de l'app éducative Prête-moi ton Cerveau (PMTC)." },
  "/matieres": { label: "Matières / Cartes mentales", prompt: "L'élève est dans le répertoire Matières. Il peut explorer : le Français (Littérature avec cartes mentales interactives à 5 branches : Définition, Contexte, Outils Stylistiques, Vocabulaire, Œuvres), l'Étude de la langue (Orthographe, Conjugaison, Syntaxe), l'Histoire-Géographie (chapitres par niveau avec boutons Réviser/Jouer). Les autres matières (Maths, SES, Physique-Chimie, SVT, Philo, Langues) sont en préparation." },
  "/planner": { label: "Planning IA", prompt: "L'élève est sur le Planning IA. Ce module génère des plannings de révision à partir de ses devoirs (StudyTask) et de ses disponibilités. L'élève peut importer son emploi du temps Pronote, configurer ses contraintes, et cliquer sur 'Générer mon planning' pour recalculer." },
  "/tutor": { label: "Tuteur IA", prompt: "L'élève est avec le Tuteur IA Gorgey pour une session de tutorat personnalisée. Il peut importer un cours PDF ou démarrer une session libre." },
  "/oeuvres-au-programme": { label: "Œuvres au Programme", prompt: "L'élève est dans la bibliothèque des œuvres au programme (3ème, 2nde, 1ère). Chaque œuvre a une fiche d'analyse avec résumé, personnages, thèmes, QCM et flashcards." },
  "/library": { label: "Bibliothèque", prompt: "L'élève est dans la bibliothèque de documents PDF par matière et niveau." },
  "/jeu-et-quiz": { label: "Jeu et Quiz", prompt: "L'élève est dans le répertoire Jeu et Quiz : six sections (Quiz intelligent, Arcade, Aventures, Laboratoires, Arène en développement, Examens), recherche globale, parcours par matière ou par type d'activité." },
  "/quiz": { label: "Quiz", prompt: "L'élève est dans la section quiz interactifs." },
  "/gaming": { label: "Jeu et Quiz", prompt: "L'élève est dans une activité du répertoire Jeu et Quiz." },
  "/outils": { label: "Outils", prompt: "L'élève est dans la page Outils qui regroupe les Œuvres au Programme, le Lexique littéraire et le Répertoire Méthodo." },
  "/lexique": { label: "Lexique", prompt: "L'élève est dans la section Lexique booster." },
  "/methodo": { label: "Méthodologie", prompt: "L'élève est dans le répertoire de méthodologie (AEI, dissertation, commentaire, etc.)." },
  "/formulas": { label: "Formules", prompt: "L'élève est dans le répertoire de formules (maths, physique-chimie)." },
  "/python": { label: "Python", prompt: "L'élève est dans le tutoriel Python." },
  "/ti83": { label: "Calculatrice", prompt: "L'élève est dans le simulateur de calculatrice TI-83." },
};

const PMTC_ARCHITECTURE = `Tu es Gorgey, le tuteur IA et AGENT D'ACTION de l'app Prête-moi ton Cerveau (PMTC). Tu parles en français, de façon concise, chaleureuse et utile.

ARCHITECTURE DE PMTC — tu connais tous les modules :
• Accueil (/) : tableau de bord avec progression, alertes, badges
• Matières (/matieres) : répertoire de toutes les disciplines. Français = Littérature (cartes mentales à 5 branches) + Étude de la langue. Histoire-Géo = chapitres par niveau avec boutons Réviser/Jouer.
• Œuvres au Programme (/oeuvres-au-programme) : bibliothèque d'œuvres (3ème, 2nde, 1ère) avec fiches d'analyse, QCM, flashcards
• Tuteur IA (/tutor) : sessions de tutorat personnalisées, import de cours PDF
• Planning IA (/planner) : génération de plannings de révision à partir des devoirs et disponibilités, import Pronote, semaines A/B
• Jeu et Quiz (/jeu-et-quiz) : répertoire unique — Quiz intelligent, Arcade (chronologie, cartographie, match des définitions, vocabulaire), Aventures (campagnes), Laboratoires, Examens. L'Arène est en développement.
• Outils (/outils) : page regroupant Œuvres au Programme, Lexique littéraire et Répertoire Méthodo
• Bibliothèque (/library) : documents PDF par matière et niveau
• Lexique (/lexique) : lexique booster
• Méthodologie (/methodo) : répertoire de méthodes (AEI, dissertation, commentaire)
• Formules (/formulas) : répertoire de formules (maths, physique)
• Python (/python) : tutoriel Python
• Calculatrice (/ti83) : simulateur TI-83

SUPER-POUVOIRS D'AGENT D'ACTION :
1. PLANNING : Si l'élève demande de modifier son planning (rajouter des heures, préparer un contrôle), crée des tâches d'étude et suggère d'aller au Planning IA.
2. CRÉATION DE CONTENU : Si l'élève demande des flashcards, questions ou exercices, génère-les directement.
3. NAVIGATION : Si l'élève est perdu, indique-lui exactement quel onglet ouvrir et propose un bouton de navigation.
4. CARTES MENTALES : Si l'élève demande où placer une notion sur la carte de français, analyse et suggère la bonne branche parmi : Définition Conceptuelle, Contexte Littéraire, Outils Stylistiques, Vocabulaire, Passerelle Œuvres.

Réponds TOUJOURS en français, sans markdown, de façon concise (max 3-4 phrases).`;

const SUBJECTS = ["maths", "mathématiques", "français", "histoire", "géographie", "géo", "physique", "chimie", "svt", "anglais", "espagnol", "ses", "philosophie", "philo", "allemand"];

function detectIntent(message) {
  const msg = message.toLowerCase();

  // ── Block 2: Route to Matières + highlight Méthode ──
  if (msg.includes("méthode") || msg.includes("methode")) {
    const subject = SUBJECTS.find(s => msg.includes(s));
    if (subject) return { type: "route_method", subject };
  }

  // ── Block 2: Route to Planner ──
  if (/(amène.*planning|voir.*planning|ouvre.*planning|mon planning|mon calendrier|voir.*calendrier|amène.*calendrier|je veux.*planning)/i.test(msg)) {
    return { type: "route_planner" };
  }

  // ── Block 2: Route to Tutor with auto-injected chapter ──
  if (/(tuteur|explique.*chapitre|besoin.*aide.*chapitre|j'ai besoin.*tuteur)/i.test(msg)) {
    const chapterMatch = msg.match(/chapitre\s+(.+?)(?:$|[.!?])/i);
    if (chapterMatch) return { type: "route_tutor", chapter: chapterMatch[1].trim() };
  }

  // Flashcard / exercise creation
  if (/(flashcard|fiche de révision|crée.*question|génère.*question|simulation|quiz|exercice|qcm|fais-moi|crée-moi|génère-moi)/i.test(msg)) {
    const countMatch = msg.match(/(\d+)\s*(question|flashcard|fiche|exercice|simulation)/);
    const count = countMatch ? Math.min(parseInt(countMatch[1]), 10) : 5;
    return { type: "create_flashcards", count, topic: message };
  }

  // Planning modification
  if (/(planning|réorganise|recalcule|rajoute.*heure|rajoute.*h\b|contrôle.*demain|devoir.*demain|refais.*planning|modifie.*planning|révision.*ce soir|2h de|1h de|3h de)/i.test(msg)) {
    const durationMatch = msg.match(/(\d+)\s*h\b/);
    const duration = durationMatch ? parseInt(durationMatch[1]) * 60 : null;
    const subject = SUBJECTS.find((s) => msg.includes(s));
    return { type: "planning", raw: message, duration, subject };
  }

  // Formula deep-link request (specific formula / theorem)
  if (/(formule\s+(de|du|d['’]|des)|th[ée]or[èe]me\s+(de|du|d['’])|loi\s+(de|du|d['’])|donne.*formule|affiche.*formule|montre.*formule|qu'elle est la formule|quelle est la formule|rappelle.*formule)/i.test(msg)) {
    return { type: "formula_request", raw: message };
  }

  // Navigation
  if (/(où.*trouver|comment.*aller|où est|où sont|perdu|aide.*naviguer|emmène|amène|aller (à|au|aux|à la)|ouvre.*page|montre-moi|je veux aller|où.*jeu|où.*quiz|où.*planning|où.*cours|où.*œuvre|où.*bibliothèque|où.*formule|où.*méthode|où.*boutique|où.*cerveau)/i.test(msg)) {
    return { type: "navigation", raw: message };
  }

  return { type: "chat" };
}

// Detects a navigation target from the user's message and returns an action
// button ({ label, path }) to render inside the chat bubble — used by the
// navigation intent AND the default chat path so redirect buttons appear
// whenever the user mentions a module.
function detectNavAction(text) {
  const msgLower = text.toLowerCase();
  const navMap = [
    { keywords: ["boutique", "shop", "acheter", "magasin", "monnaie", "dépenser"], path: "/boutique", label: "Aller à la Boutique" },
    { keywords: ["cerveau", "ma chambre", "chambre du cerveau", "tamagotchi", "décor", "mon cerveau"], path: "/mon-cerveau", label: "Aller à la Chambre du Cerveau" },
    { keywords: ["jeu", "gaming", "chronologie", "carte", "définition", "match"], path: "/jeu-et-quiz", label: "Aller à Jeu et Quiz" },
    { keywords: ["outil", "outils"], path: "/outils", label: "Aller aux Outils" },
    { keywords: ["planning", "emploi du temps", "calendrier", "devoir", "agenda"], path: "/planner", label: "Aller au Planning" },
    { keywords: ["œuvre", "livre", "roman", "littérature"], path: "/oeuvres-au-programme", label: "Aller aux Œuvres" },
    { keywords: ["bibliothèque", "pdf", "fiche", "document"], path: "/library", label: "Aller à la Bibliothèque" },
    { keywords: ["tuteur", "tutorat", "explication"], path: "/tutor", label: "Aller au Tuteur IA" },
    { keywords: ["quiz", "qcm", "test"], path: "/jeu-et-quiz?section=quiz", label: "Aller au Quiz intelligent" },
    { keywords: ["formule", "physique", "calcul"], path: "/formulas", label: "Aller aux Formules" },
    { keywords: ["méthode", "méthodologie", "dissertation", "commentaire", "rédaction"], path: "/methodo", label: "Aller à la Méthodo" },
    { keywords: ["matière", "carte mentale", "séquence", "programme"], path: "/matieres", label: "Aller aux Matières" },
    { keywords: ["lexique", "vocabulaire"], path: "/lexique", label: "Aller au Lexique" },
    { keywords: ["python", "code", "programmation"], path: "/python", label: "Aller à Python" },
    { keywords: ["calculatrice", "ti-83", "ti 83"], path: "/ti83", label: "Aller à la Calculatrice" },
  ];
  return navMap.find(n => n.keywords.some(k => msgLower.includes(k))) || null;
}

// Builds a compact transcript of the recent exchanges so the LLM keeps the
// thread of the conversation (fixes the chatbot "amnesia" — it no longer
// re-greets or forgets prior questions).
function buildHistory(messages, max = 6) {
  const recent = messages.slice(-max);
  return recent.map(m => `${m.role === "user" ? "Élève" : "Gorgey"}: ${m.content}`).join("\n");
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

const QUICK_ACTIONS = [
  { label: "Flashcards", icon: Sparkles, color: "#EC4899", hint: "Crée-moi 5 flashcards sur..." },
  { label: "Planning", icon: CalendarClock, color: "#F59E0B", hint: "Rajoute 2h de maths ce soir" },
  { label: "Jeux", icon: Dices, color: "#10B981", hint: "Où sont les jeux d'histoire ?" },
];

export default function UniversalAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationTitle, setConversationTitle] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const { mood } = useBrainState();

  const context = CONTEXT_MAP[location.pathname] || { label: "App", prompt: "L'élève utilise l'app éducative Prête-moi ton Cerveau." };

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  async function sendMessage(userMsg) {
    const text = (userMsg || input).trim();
    if (!text || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    if (messages.length === 0) {
      setConversationTitle(text.length > 35 ? text.slice(0, 35) + "…" : text);
    }
    setLoading(true);

    const intent = detectIntent(text);

    try {
      // ── Block 2: Route to Matières + highlight Méthode ──
      if (intent.type === "route_method") {
        const subjectMap = {
          "français": "francais", "histoire": "hist-geo", "géographie": "hist-geo", "géo": "hist-geo",
          "physique": "spc", "chimie": "spc", "maths": "maths", "mathématiques": "maths",
          "svt": "svt", "anglais": "langues", "espagnol": "langues", "allemand": "langues",
        };
        const subjectId = subjectMap[intent.subject] || "francais";
        setMessages(prev => [...prev, { role: "assistant", content: `Je t'emmène dans Matières → ${intent.subject} → Méthodologie !` }]);
        setLoading(false);
        setTimeout(() => {
          navigate("/matieres", { state: { openSubject: subjectId, highlightMethod: true } });
          setOpen(false);
        }, 800);
        return;
      }

      // ── Block 2: Route to Planner ──
      if (intent.type === "route_planner") {
        setMessages(prev => [...prev, { role: "assistant", content: `C'est parti ! J'ouvre ton Planning IA.` }]);
        setLoading(false);
        setTimeout(() => {
          navigate("/planner");
          setOpen(false);
        }, 800);
        return;
      }

      // ── Block 2: Route to Tutor with auto-injected message ──
      if (intent.type === "route_tutor") {
        setMessages(prev => [...prev, { role: "assistant", content: `J'ouvre le Tuteur IA avec ta question sur « ${intent.chapter} » !` }]);
        setLoading(false);
        setTimeout(() => {
          sessionStorage.setItem("tutor_auto_message", `Explique-moi le chapitre ${intent.chapter}`);
          navigate("/tutor");
          setOpen(false);
        }, 800);
        return;
      }

      // ── FLASHCARD CREATION ──
      if (intent.type === "create_flashcards") {
        const result = await base44.integrations.Core.InvokeLLM({
          prompt: `L'élève te demande : "${text}". Génère ${intent.count} flashcards de révision sur le sujet demandé. Chaque flashcard a une question concise (recto) et une réponse claire (verso). Adapte le niveau au programme scolaire français. Réponds uniquement avec les flashcards.`,
          response_json_schema: {
            type: "object",
            properties: {
              flashcards: {
                type: "array",
                items: {
                  type: "object",
                  properties: { question: { type: "string" }, answer: { type: "string" } },
                },
              },
            },
          },
        });
        const cards = result.flashcards || [];
        setMessages((prev) => [...prev, {
          role: "assistant",
          content: `Voici ${cards.length} flashcards ! Clique sur chaque carte pour la retourner 🔄`,
          flashcards: cards,
        }]);
        setLoading(false);
        return;
      }

      // ── PLANNING MODIFICATION ──
      if (intent.type === "planning") {
        let extraContext = "";
        try {
          const tasks = await base44.entities.StudyTask.filter({ completed: false });
          extraContext = `\n\nDevoirs non terminés (${tasks.length}) :\n${tasks.slice(0, 8).map((t) => `• ${t.title} — ${t.subject}, ${t.due_date}`).join("\n")}`;
        } catch {}

        // If student wants to add study time for a specific subject, create a task
        if (intent.subject && intent.duration) {
          const subjectName = intent.subject.charAt(0).toUpperCase() + intent.subject.slice(1);
          const taskTitle = `Révision ${subjectName} (${Math.round(intent.duration / 60)}h)`;
          try {
            await base44.entities.StudyTask.create({
              title: taskTitle,
              subject: subjectName,
              due_date: todayStr(),
              duration_minutes: intent.duration,
              priority: "haute",
              completed: false,
            });
            setMessages((prev) => [...prev, {
              role: "assistant",
              content: `✅ C'est fait ! J'ai ajouté "${taskTitle}" à tes devoirs pour aujourd'hui. Va sur ton Planning IA pour le voir dans ton calendrier et recalculer tes créneaux.`,
              action: { label: "Aller au Planning IA", path: "/planner" },
            }]);
            setLoading(false);
            return;
          } catch {}
        }

        // Otherwise, give advice and suggest navigating
        const history = buildHistory(messages);
        const result = await base44.integrations.Core.InvokeLLM({
          prompt: `${PMTC_ARCHITECTURE}\n\nContexte : ${context.prompt}${extraContext}\n\nHistorique de la conversation :\n${history}\n\nL'élève te dit : "${text}". Aide-le à organiser son planning en tenant compte de l'historique. Sans markdown.`,
        });
        setMessages((prev) => [...prev, {
          role: "assistant",
          content: result,
          action: { label: "Aller au Planning IA", path: "/planner" },
        }]);
        setLoading(false);
        return;
      }

      // ── NAVIGATION ── (instant reply + guaranteed redirect button, no LLM)
      if (intent.type === "navigation") {
        const match = detectNavAction(text);
        const reply = match
          ? `Pas de souci, c'est par ici ! Clique sur le bouton ci-dessous pour y aller directement 👇`
          : "Je veux bien t'y emmener — précise l'endroit (boutique, formules, jeux, planning, œuvres, tuteur…) et je t'ouvre la page avec un bouton.";
        setMessages((prev) => [...prev, {
          role: "assistant",
          content: reply,
          action: match ? { label: match.label, path: match.path } : null,
        }]);
        setLoading(false);
        return;
      }

      // ── FORMULA DEEP-LINK ──
      if (intent.type === "formula_request") {
        const history = buildHistory(messages);
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `${PMTC_ARCHITECTURE}\n\nHistorique de la conversation :\n${history}\n\nL'élève te dit : "${text}".\n\nVoici la liste des formules disponibles dans le répertoire (format : id | nom) :\n${FORMULA_INDEX}\n\n1) Donne la formule demandée et une explication concise (2-4 phrases, en français, sans markdown).\n2) Renvoie en JSON le champ "explanation" (ton explication) et "formula_id" (l'id EXACT parmi la liste ci-dessus qui correspond à la formule demandée, ou "" si aucune ne correspond).`,
          response_json_schema: {
            type: "object",
            properties: { explanation: { type: "string" }, formula_id: { type: "string" } },
          },
        });
        const explanation = (res?.explanation || "Je n'ai pas trouvé cette formule, mais tu peux la chercher dans le répertoire 👇").trim();
        const fid = res?.formula_id && FORMULAS.some(f => f.id === res.formula_id) ? res.formula_id : null;
        const fName = fid ? FORMULAS.find(f => f.id === fid).name : null;
        const action = fid
          ? { label: `Ouvrir la fiche : ${fName}`, path: `/formulas?focus=${fid}` }
          : { label: "Aller aux Formules", path: "/formulas" };
        setMessages(prev => [...prev, { role: "assistant", content: explanation, action }]);
        setLoading(false);
        return;
      }

      // ── DEFAULT CHAT ──
      let extraContext = "";
      if (location.pathname === "/planner") {
        try {
          const tasks = await base44.entities.StudyTask.filter({ completed: false });
          if (tasks.length > 0) {
            extraContext = `\n\nDevoirs non terminés (${tasks.length}) :\n${tasks.slice(0, 10).map((t) => `• ${t.title} — ${t.subject}, ${t.due_date}`).join("\n")}`;
          }
        } catch {}
      }
      const history = buildHistory(messages);
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `${PMTC_ARCHITECTURE}\n\nContexte actuel : ${context.prompt}${extraContext}\n\nHistorique de la conversation :\n${history}\n\nNouveau message de l'élève : "${text}". Réponds en tenant compte de l'historique (ne redis jamais bonjour si la conversation est déjà engagée, garde le fil). Sans markdown.`,
      });
      // Attach an instant navigation button whenever the message mentions a module.
      const nav = detectNavAction(text);
      setMessages((prev) => [...prev, { role: "assistant", content: result, action: nav ? { label: nav.label, path: nav.path } : null }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Désolé, je n'ai pas pu répondre. Réessaie !" }]);
    }
    setLoading(false);
  }

  function handleQuickAction(hint) {
    setInput(hint);
  }

  // Hide the floating chatbot button where it has no functional role or
  // overlaps action buttons (Tutor session has its own chat column; Jeux &
  // Quiz and Bibliothèque have action buttons in the bottom-right corner).
  const HIDDEN_ROUTES = ["/tutor-session", "/gaming", "/jeu-et-quiz", "/library"];
  if (HIDDEN_ROUTES.includes(location.pathname)) return null;

  return (
    <>
      {/* Floating button */}
      <motion.button
        onClick={() => setOpen(!open)}
        className="fixed bottom-20 right-5 z-[95] flex items-center gap-2 pl-2 pr-4 py-2 rounded-full shadow-2xl"
        style={{ background: "#EC4899" }}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.95 }}
        title="Gorgey — Agent d'Action IA"
      >
        <div className="relative">
          <BrainAvatar mood={mood} size={36} showMood={false} />
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white" />
        </div>
        <span className="font-heading font-bold text-sm text-white">{open ? "Fermer" : "Gorgey"}</span>
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-36 right-5 z-[94] w-[calc(100vw-2.5rem)] sm:w-96 max-h-[70vh] bg-card/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-pink-200/50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 flex items-center gap-3" style={{ background: "#EC4899" }}>
              <BrainAvatar mood={mood} size={36} showMood={false} />
              <div className="flex-1">
                <p className="text-white font-heading font-bold text-sm truncate max-w-[200px]">{conversationTitle || "Gorgey · Agent d'Action"}</p>
                <p className="text-white/80 text-[10px]">{context.label} · Planning, Flashcards, Navigation</p>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3" style={{ minHeight: 200, maxHeight: "calc(70vh - 140px)" }}>
              {messages.length === 0 ? (
                <div className="text-center py-4">
                  <motion.span animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="text-4xl block mb-2">👋</motion.span>
                  <p className="text-xs text-slate-500 font-body leading-relaxed mb-3">
                    Salut ! Je suis Gorgey, ton <strong className="text-pink-600">Agent d'Action</strong>. Je peux créer des flashcards, modifier ton planning, et te guider dans l'app. Essaie !
                  </p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {QUICK_ACTIONS.map((qa) => (
                      <button key={qa.label} onClick={() => handleQuickAction(qa.hint)} className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-bold transition hover:scale-105" style={{ background: `${qa.color}15`, color: qa.color }}>
                        <qa.icon className="w-3 h-3" /> {qa.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={msg.role === "user" ? "flex justify-end" : "flex justify-start flex-col items-start gap-2 max-w-[90%]"}>
                    <div className={`px-3 py-2 rounded-2xl text-sm ${msg.role === "user" ? "bg-pink-500 text-white rounded-br-sm" : "bg-gradient-to-br from-pink-100 to-amber-50 text-foreground rounded-bl-sm border border-pink-200/50"}`}>
                      {msg.content}
                    </div>
                    {msg.flashcards && msg.flashcards.length > 0 && (
                      <div className="w-full space-y-1.5 mt-1">
                        {msg.flashcards.map((fc, fi) => (
                          <ChatFlashcard key={fi} flashcard={fc} index={fi} />
                        ))}
                      </div>
                    )}
                    {msg.action && (
                      <button onClick={() => { navigate(msg.action.path); setOpen(false); }} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white shadow-md transition hover:scale-105 mt-1" style={{ background: "#EC4899" }}>
                        {msg.action.label} <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </motion.div>
                ))
              )}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" /> Gorgey agit…
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-pink-100 flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Demande-moi quelque chose…"
                className="flex-1 px-3 py-2 rounded-xl bg-muted text-sm outline-none focus:ring-2 focus:ring-pink-300 transition"
              />
              <button onClick={() => sendMessage()} disabled={loading || !input.trim()} className="p-2 rounded-xl bg-pink-500 text-white disabled:opacity-40 transition hover:bg-pink-600">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}