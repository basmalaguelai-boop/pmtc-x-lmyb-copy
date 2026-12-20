// App-wide tour steps — covers Home, Tutor, Library, Gaming, and Planner.
// Each step can have:
//   page: route to navigate to (default "/")
//   selector: CSS selector of the element to highlight (omit for a centered intro tooltip)
//   placement: tooltip position relative to the highlighted element (top/bottom/left/right)

export const APP_TOUR_STEPS = [
  // ── Home page ──
  {
    page: "/",
    selector: '[data-tour="mascot"]',
    title: "Georgie, ton tuteur IA",
    description: "C'est ton compagnon intelligent ! Il t'aide à comprendre tes leçons, crée des cartes mentales et répond à tes questions.",
    emoji: "🧠",
    placement: "bottom",
  },
  {
    page: "/",
    selector: '[data-tour="notions"]',
    title: "Mes notions",
    description: "Tes notions en mémoire ! Chaque carte montre ton niveau. Clique dessus pour lancer un quiz et les renforcer.",
    emoji: "🫧",
    placement: "bottom",
  },
  {
    page: "/",
    selector: '[data-tour="stats"]',
    title: "Tableau de bord",
    description: "Suis ton streak quotidien, ta progression hebdomadaire et tes devoirs du jour. Reviens chaque jour pour maintenir ta flamme !",
    emoji: "📊",
    placement: "bottom",
  },
  {
    page: "/",
    selector: '[data-tour="badges"]',
    title: "Badges",
    description: "Débloque des badges en étudiant ! Clique sur un badge verrouillé pour voir comment le débloquer.",
    emoji: "🏅",
    placement: "bottom",
  },
  {
    page: "/",
    selector: '[data-tour="progression"]',
    title: "Ma progression",
    description: "Clique ici pour voir tes statistiques détaillées : sessions, quiz, maîtrise par matière et tous tes badges !",
    emoji: "🌸",
    placement: "bottom",
  },
  {
    page: "/",
    selector: '[data-tour="quickaccess"]',
    title: "Accès rapide",
    description: "Tes outils principaux : le tuteur IA, la bibliothèque de cours, les jeux, le planning, les matières et ton cerveau !",
    emoji: "✨",
    placement: "top",
  },
  {
    page: "/",
    selector: '[data-tour="tools"]',
    title: "Outils pratiques",
    description: "Formules, calculatrice et Python — tout ce qu'il te faut pour les maths et les sciences !",
    emoji: "🛠️",
    placement: "top",
  },

  // ── Tutor page ──
  {
    page: "/tutor",
    title: "Le Tuteur IA Georgie",
    description: "Pose tes questions à Georgie, importe tes fiches de cours en PDF, et laisse-le créer des cartes mentales et tableaux interactifs pour t'expliquer chaque notion.",
    emoji: "🧠",
  },

  // ── Library page ──
  {
    page: "/library",
    title: "Bibliothèque de cours",
    description: "Trouve tes fiches de révision par matière et niveau. Tu peux aussi soumettre tes propres fiches — un admin les validera avant de les partager avec toute la communauté !",
    emoji: "📚",
  },

  // ── Jeu et Quiz ──
  {
    page: "/jeu-et-quiz",
    selector: '[data-tour="jeuquiz-sections"]',
    title: "Jeu et Quiz",
    description: "Choisis une section : Quiz intelligent, Arcade, Aventures, Laboratoires ou Examens. Tu peux aussi chercher un chapitre, ou partir de tes matières et de ta progression.",
    emoji: "🎮",
    placement: "bottom",
  },

  // ── Planner page ──
  {
    page: "/planner",
    title: "Planning intelligent",
    description: "Organise ton temps de révision avec un planning généré par IA selon ton rythme scolaire, tes contraintes et tes objectifs. Ajoute tes devoirs et suit ta progression !",
    emoji: "📅",
  },
];