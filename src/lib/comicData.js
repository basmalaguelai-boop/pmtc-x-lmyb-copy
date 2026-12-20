// Comic Data — Season 1 & 2 panels with unlock conditions.
// Season 1: "Les Archives Interdites" — Georgie solo, amnesiac brain in ruins.
// Season 2: "L'Équation à Deux Inconnues" — Duo with Aura (teaser).

export const COMIC_PANELS = [
  // ── SAISON 1 — Les Archives Interdites ──
  {
    id: "S1_P01", saison: 1, title: "L'Éveil",
    emoji: "🧠",
    scene: "Georgie se réveille amnésique au milieu des ruines du Savoir. Un vieux carnet codé gît à côté de lui.",
    dialogue: "Où... où suis-je ? Mes souvenirs... ils se sont effacés. Mais ce carnet... il contient des formules. Je dois le décoder !",
    unlock_condition: "onboarding",
    unlock_label: "Crée ton compte pour commencer",
  },
  {
    id: "S1_P02", saison: 1, title: "Les Premières Ruines",
    emoji: "🏛️",
    scene: "Georgie avance dans les ruines. Des colonnes de connaissances effondrées jonchent le sol. Un séismographe ancien grésille.",
    dialogue: "Les séismes ont détruit ces archives. Si je comprends les ondes P et S, je peux trouver où les connaissances se sont enfouies !",
    unlock_condition: "first_quiz_100",
    unlock_label: "Valide ton premier quiz à 100%",
  },
  {
    id: "S1_P03", saison: 1, title: "Le Monstre du Doute",
    emoji: "👹",
    scene: "Une ombre gigantesque apparaît : le Monstre du Doute. Il murmure des erreurs et sème la confusion.",
    dialogue: "Tu ne comprends rien, petite cellule. Abandonne... Sauf si tu maîtrises les forces et la matière pour le repousser !",
    unlock_condition: "hard_chapter_mastered",
    unlock_label: "Maîtrise un chapitre difficile après des erreurs",
  },
  {
    id: "S1_P04", saison: 1, title: "Le Streak de Feu",
    emoji: "🔥",
    scene: "Georgie découvre un autel avec 5 flammes éteintes. Chaque jour d'étude allume une flamme. La cinquième révèle un passage secret.",
    dialogue: "Cinq jours de suite... cinq flammes ! Le passage s'ouvre ! Une relique du savoir : la formule de l'énergie cinétique !",
    unlock_condition: "streak_5_days",
    unlock_label: "Maintiens un streak de 5 jours 🔥",
  },
  {
    id: "S1_P05", saison: 1, title: "La Salle des Reliques",
    emoji: "🏺",
    scene: "Dans la salle secrète, Georgie rassemble les reliques : formules, concepts, et schémas. Chaque matière complétée débloque une relique.",
    dialogue: "Plus je maîtrise de matières, plus les reliques s'assemblent. Le mystère du Grand Effacement se rapproche !",
    unlock_condition: "module_completed",
    unlock_label: "Complète un module / matière entier",
  },
  {
    id: "S1_P06", saison: 1, title: "La Capsule Cryogénique",
    emoji: "❄️",
    scene: "Au fond de la salle, une capsule cryogénique scintille. À l'intérieur : une silhouette de cerveau féminin, gelée mais vivante.",
    dialogue: "Une... une autre comme moi ? Qui est-elle ? Le carnet dit qu'elle s'appelle Aura. Je dois la réveiller !",
    unlock_condition: "all_s1_panels",
    unlock_label: "Débloque toutes les cases de la Saison 1",
  },
  // ── SAISON 2 — L'Équation à Deux Inconnues (TEASER) ──
  {
    id: "S2_P01", saison: 2, title: "L'Éveil d'Aura",
    emoji: "✨",
    scene: "La capsule s'ouvre. Aura ouvre les yeux, ultra-brillante mais pragmatique. Elle regarde Georgie avec un sourire complice.",
    dialogue: "Aura : Alors, tu es le cerveau qui m'a réveillée ? J'ai dormi 1000 ans. Mais mon QI, lui, n'a pas pris une ride. En route, partenaire !",
    unlock_condition: "s2_locked",
    unlock_label: "Saison 2 — Bientôt disponible",
    teaser: true,
  },
];