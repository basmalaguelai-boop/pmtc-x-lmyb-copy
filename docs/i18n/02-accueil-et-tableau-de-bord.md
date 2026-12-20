# 02 — Accueil et tableau de bord

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/home/BadgeHintModal.jsx`

1. > <div className=
2. Continue comme ça ! Il te reste
3. Je m'y mets ! 💪

## `src/components/home/BadgeRow.jsx`

1. Premier pas
2. En feu
3. 🏆 Tous les badges débloqués !

## `src/components/home/BadgesSection.jsx`

1. Premier pas
2. Complète ta 1ère tâche
3. En feu
4. Complète 5 tâches
5. 🏅 Mes badges & niveau
6. Niveau maximum atteint ! 🏆

## `src/components/home/BadgeUnlockModal.jsx`

1. Découvrir ma BD
2. Couronne de légende
3. Wow !
4. Tu as débloqué le badge
5. Découvrir ma BD exclusive 🎬
6. Plus tard

## `src/components/home/BrainMarketplace.jsx`

1. Équiper
2. flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${selectedCat === c.id ? "bg-violet-500 text-white" : "bg-violet-50 text-violet-600"}
3. Le Cerveau 🧠
4. Boutique
5. Sa chambre
6. Boutique du Cerveau
7. Équipé
8. Acheter

## `src/components/home/ComboBadge.jsx`

1. Combo x2 / x3

## `src/components/home/ConstellationModal.jsx`

1. > <div className=
2. /> <span className=
3. Tester à nouveau
4. Raviver l'étoile
5. Constellation du Savoir
6. Explore ton univers — clique une étoile pour la raviver
7. Maîtrise

## `src/components/home/DailyInfoCard.jsx`

1. L'Info du Jour
2. Le miel éternel
3. Le miel est l'un des rares aliments qui ne se périme jamais, grâce à sa très faible teneur en eau et son acidité naturelle.
4. Le miel a une teneur en eau inférieure à 18 %, ce qui empêche les bactéries de proliférer.
5. Son pH acide (3,2 à 4,5) crée un environnement hostile aux micro-organismes.
6. Des pots scellés retrouvés dans des tombeaux égyptiens vieux de 3000 ans étaient encore comestibles.
7. Le miel a longtemps été utilisé comme remède pour soigner les plaies grâce à ses propriétés antibactériennes.
8. Sciences
9. Le saviez-vous ?
10. Napoléon explications
11. Révolution française Lumni [FR]
12. Ressource
13. Illustration éducative, style aquarelle pastel doux, sans texte, représentant exactement : "${title}" (domaine : ${category}). Image encyclopédique claire, colorée, minimaliste, adapted for students.
14. Recherche YouTube : ${term}
15. ✨ À découvrir
16. Chargement du fait du jour…
17. En savoir plus
18. Points clés
19. Ressources & Liens pour aller plus loin
20. Recherche de ressources…
21. Aucune ressource trouvée pour ce sujet.
22. Compris, merci !

## `src/components/home/DailyRewardModal.jsx`

1. Disponible !
2. Récompense quotidienne
3. Ouvrir le cadeau
4. Rituel Quotidien
5. Cadeau du Jour ! 🎁
6. Reviens chaque jour récupérer ton bonus de pièces et garder ta série active !
7. Prochain cadeau dans 24h
8. Récupérer

## `src/components/home/FeedbackModal.jsx`

1. Tes idées, suggestions, ce que tu aimes, ce qui manque…
2. app et partage tes idées pour l
3. Merci !
4. Ton feedback nous aide à améliorer l'app pour tous les élèves.
5. Ton avis compte !
6. Note l'app et partage tes idées pour l'améliorer.
7. Envoi…
8. Envoyer

## `src/components/home/GorgeyAlerts.jsx`

1. Masquer
2. Oups… la tâche "${task.title}" était due ${Math.abs(days)} jour${Math.abs(days) > 1 ? "s" : ""} avant ! Pense à la marquer comme faite ou à reprogrammer. 😬
3. C'est pour aujourd'hui ! "${task.title}" (${task.subject}) doit être rendu aujourd'hui. Fonce ! 💪
4. Demain c'est le jour J pour "${task.title}" (${task.subject}). Tu es prêt(e) ? 🎯
5. Dans ${days} jours : "${task.title}" (${task.subject}). Commence dès maintenant pour arriver serein(e) ! ✨
6. 🔔 Georgie te rappelle
7. Voir dans le planner

## `src/components/home/MemoryBubbles.jsx`

1. Maîtrisé
2. En cours
3. À réviser
4. Urgent
5. Réviser
6. Quiz
7. Aucune notion pour le moment
8. Fais un quiz ou une session de révision pour voir tes notions apparaître ici et suivre leur mémorisation !
9. > <ChevronLeft className=
10. > <ChevronRight className=
11. 3px solid ${style.color}
12. radial-gradient(circle at top, ${style.color}, transparent 70%)

## `src/components/home/MiniConstellation.jsx`

1. Constellation du Savoir
2. Agrandir

## `src/components/home/MiniQuizModal.jsx`

1. ) .trim() .toLowerCase() .replace(/[éèêë]/g,
2. ) .replace(/[àâä]/g,
3. ) .replace(/[îï]/g,
4. ) .replace(/[ôö]/g,
5. ) .replace(/[ûü]/g,
6. ) .replace(/ç/g,
7. Vrai
8. Faux
9. Erreur de génération
10. QCM
11. Texte à trous
12. Enter
13. Ta réponse…
14. Correct !
15. Pas tout à fait…
16. Continuer
17. Voir mon score
18. Bien joué ! 👍
19. Continue tes efforts ! 💪
20. Pas de panique, réessaie ! 🧠
21. Réviser
22. Préparation de ton mini-quiz…
23. Valider
24. 🫧 Bulle réveillée ! Force remise à 100%
25. Terminé
26. Réessayer

## `src/components/home/ProgressChart.jsx`

1. Maths
2. Physique-Chimie
3. SVT
4. Histoire-Géo
5. Français [FR]
6. Anglais
7. Philosophie
8. SES
9. NSI
10. Espagnol
11. Score
12. Ma progression par matière
13. Basé sur tes tâches complétées et ton profil académique

## `src/components/home/ProgressModal.jsx`

1. Mathématiques
2. Physique-Chimie
3. SVT
4. Français [FR]
5. Histoire-Géo
6. Anglais
7. Premier pas
8. 1ère session
9. Studieux
10. Quiz Runner
11. 10 quiz complétés
12. Master Feynman
13. Mode Feynman x5
14. Feynman
15. Ma Progression
16. Chargement de tes progrès…
17. Streak
18. Sessions
19. Quiz
20. Activité (30 jours)
21. Maîtrise par matière
22. Badges

## `src/components/home/StreakCard.jsx`

1. Débutant
2. Apprenti
3. Studieux
4. Acharné
5. Légende

## `src/components/home/WeeklyProgress.jsx`

1. Haute
2. Moyenne
3. Basse
4. Incroyable ! Toutes les tâches de la semaine sont terminées ! 🎉
5. Presque là ! Tu es sur la bonne voie 🔥
6. Beau travail ! Continue comme ça 💪
7. Tu as commencé, ne lâche rien ! ✨
8. La semaine commence, lance-toi ! 🚀
9. > <div className=
10. > <span className=
11. 1px solid ${cfg.border}
12. 📋 Mes tâches cette semaine
13. Du lundi au dimanche
14. Voir le planner
15. Ajouter une tâche

## `src/components/home/WeeklyProgressCard.jsx`

1. /> </div> <p className=

## `src/pages/Home.jsx`

1. Laisser un commentaire ou signaler un problème
2. Lancer le tutoriel guidé
3. Ouvrir les paramètres
4. Voir ma progression et mes statistiques
5. flex items-center gap-2.5 p-3.5 rounded-2xl bg-gradient-to-br ${item.gradient} text-white shadow-lg border-2 border-white/40 min-h-[44px]
