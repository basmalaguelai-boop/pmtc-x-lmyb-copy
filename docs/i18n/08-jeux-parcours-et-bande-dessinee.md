# 08 — Jeux, parcours et bande dessinée

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/bd/BDAdminPanel.jsx`

1. Sauver
2. > <div className=
3. > <ArrowLeft className=
4. >Gestion des BD</h1> </div> <div className=
5. /> <div className=
6. > <p className=
7. flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition ${saved ? "bg-emerald-500 text-white" : "bg-primary text-primary-foreground hover:scale-105"} disabled:opacity-50
8. Épisodes
9. Sauvé
10. Galerie
11. Gestion des BD

## `src/components/bd/BDEpisodeViewer.jsx`

1. Case précédente
2. Case suivante
3. Aucune case débloquée
4. Gagne 50 points pour débloquer la première case !
5. Révéler la planche complète !
6. ← Swipe pour continuer →

## `src/components/bd/BDFullReveal.jsx`

1. Full Sheet
2. Planche complète
3. Planche Complète !
4. Tu as débloqué les
5. de cet épisode ! L'histoire complète est désormais dans ta
6. Galerie de BD
7. Retour à la Galerie

## `src/components/bd/BDGallery.jsx`

1. > <BookOpen className=
2. > <Lock className=
3. > <Play className=
4. /> <p className=
5. > <div className=
6. Aucun épisode disponible
7. Les épisodes BD apparaîtront ici très bientôt !
8. Bande Dessinée
9. Complété
10. Verrouillé
11. En cours
12. Débloque avec 50 pts

## `src/components/bd/BDUnlockAnimation.jsx`

1. Suivant
2. Continuer

## `src/components/gaming/AnnalesPdfViewer.jsx`

1. Mathématiques
2. Physique-Chimie
3. SVT
4. Histoire-Géographie
5. Français [FR]
6. Langues vivantes
7. Brevet [FR]
8. Baccalauréat
9. APMEP
10. Toupty
11. Exercices & sujets corrigés de maths
12. Éduscol
13. Ressources officielles — Mathématiques
14. Labolycée
15. Annales corrigées — Physique-Chimie
16. Ressources officielles — Physique-Chimie
17. SVT au Lycée
18. Annales & sujets — SVT (Académie de Nice)
19. Ressources officielles — SVT
20. Sujets Bac SVT [FR]
21. Sujets de Bac SVT corrigés [FR]
22. Sujetdebac
23. Annales — Histoire-Géographie
24. Ressources officielles — HG-EMC
25. Ressources officielles
26. svt.ac-nice.fr, sujetsdebac.fr/svt, eduscol.education.fr, education.gouv.fr (SVT uniquement, JAMAIS apmep.fr)
27. Bac SVT 2024 — Métropole (Jour 1) [FR]
28. Éducation Nationale
29. Bac SVT 2024 — Asie (11 juin) [FR]
30. Bac Physique-Chimie 2024 — Jour 1 [FR]
31. Bac Mathématiques 2024 — Jour 2 [FR]
32. Bac Mathématiques 2025 — Métropole [FR]
33. DNB 2023 — Mathématiques
34. DNB 2024 — Français (Compréhension & Grammaire) [FR]
35. Ter
36. Brevet (DNB, 3ème) [FR]
37. Bac [FR]
38. Aucun corrigé PDF officiel direct trouvé — consulte les sources officielles à gauche.
39. Recherche du corrigé indisponible pour le moment.
40. 📄 Voir le Corrigé Officiel
41. 📄 Rechercher le Corrigé Officiel
42. Sujet PDF officiel
43. IA n
44. Ohm) — retiens l
45. élève à retenir la notion. Si tu n
46. URL .pdf exacte et vérifiée, ne l
47. 🧠 Astuce mémoire pour « ${c} » : « T.A.B. » — Terre, Atmosphère, Biosphère, les 3 enveloppes externes à relier dans tes schémas.
48. 🧠 Astuce mémoire pour « ${c} » : « U = R × I » (loi d'Ohm) — retiens l'ordre U-R-I comme « Un Radiateur Intense ».
49. 🧠 Astuce mémoire pour « ${c} » : Pythagore → « Carré de l'hypoténuse = somme des carrés des deux autres côtés ».
50. 🧠 Astuce mémoire pour « ${c} » : « C.D.C. » — Causes, Déclencheur, Conséquences pour analyser tout événement.
51. 🧠 Astuce mémoire pour « ${c} » : « Q.F.P.C. » — Qui, Fait Quoi, Pourquoi, Comment pour résumer un texte.
52. 🧠 Astuce mémoire pour « ${c} » : « S.V.O. » — Sujet + Verbe + Objet pour construire tes phrases en langue vivante.
53. 🧠 Astuce mémoire pour « ${c} » : structure tes idées en 3 axes pour retenir l'essentiel.
54. Recherche d'un sujet officiel…
55. Aucun sujet disponible.
56. Sujet
57. Corrigé
58. Onglet
59. PDF
60. Recherche du sujet officiel…
61. Un vrai sujet d'annale s'affiche ici dès qu'il est trouvé.
62. Astuce mémoire
63. ← Autres modes
64. J'ai révisé
65. Tu gères ! 💪

## `src/components/gaming/ArgumentsSection.jsx`

1. 6ème [FR]
2. 5ème [FR]
3. 4ème [FR]
4. 3ème [FR]
5. 1ère
6. Ter
7. Exprimer une opinion nuancée
8. In my opinion / From my perspective / It seems to me that… although…
9. Articuler et structurer le propos
10. First and foremost… ; Moreover… ; Eventually…
11. While it is true that…, one must admit that…
12. Cause & conséquence
13. Owing to…, therefore… / As a result…
14. Illustrer par un exemple
15. For instance… / A case in point is…
16. Conclure avec recul
17. To sum up… / All in all, it seems clear that…
18. To what extent
19. Dans quelle mesure — introduit une problématique
20. Nowadays
21. De nos jours — ancre le propos dans le présent
22. On the one hand… on the other hand
23. D'une part… d'autre part — structuration binaire
24. To enable / to empower
25. Permettre / donner les moyens — argument de capacité
26. To outweigh
27. L'emporter sur — comparaison avantages/inconvénients
28. To foster / to hinder
29. Favoriser / entraver — impact d'un phénomène
30. > <div className=
31. > <p className=
32. ><Library className=
33. ><SelectValue placeholder=
34. Ton argument ou notion clé…
35. Exemple illustratif (optionnel)…
36. une part… d
37. Aucune œuvre pour ce niveau
38. Thèmes & arguments clés
39. Citations de l'œuvre
40. Cadres d'argumentation (oral & écrit)
41. Vocabulaire académique
42. Tes arguments & exemples
43. ➕ Ajoute ton propre argument ou exemple
44. Ajouter

## `src/components/gaming/BodyPuzzleGame.jsx`

1. Cerveau
2. Cœur
3. Poumons
4. Estomac
5. Foie
6. Reins
7. xMidYMid meet
8. > <p className=
9. >Organes à placer :</p> <div className=
10. > <Check className=
11. /> <p className=
12. Puzzle du Corps: ${correctCount}/${ORGANS.length}
13. flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition ${dragging === o.id ? "border-primary bg-primary/10 scale-105" : "border-border bg-card hover:border-primary/40"}
14. Retour
15. Organes à placer :
16. Tous les organes sont placés ! 🎉
17. Rejouer
18. Valider

## `src/components/gaming/BrevetViewer.jsx`

1. Mathématiques
2. Physique-Chimie
3. Bibliothèque
4. Bibliothèque (officiel)
5. > <div className=
6. > <ArrowLeft className=
7. /> Changer de mode </button> <div className=
8. > <span className=
9. Bibliothèque — fiche officielle hébergée
10. Fiche d'exercices officielle (ciblée par chapitre)
11. Plein écran
12. Ouvrir dans un onglet
13. aperçu ne s
14. ai travaillé le sujet — Valider le niveau 🏆 </button> </div> <p className="mt-3 text-center text-[11px] text-muted-foreground font-body"> 💡 Seules des fiches d
15. relative ${fullscreen ? "fixed inset-0 z-50 bg-black/80 p-4 flex items-center justify-center" : ""}
16. Chargement des exercices ciblés du chapitre…
17. Retour
18. Changer de mode
19. Exercice Type Brevet [FR]
20. 📌 Source Officielle
21. 📚 Choisir un exercice ciblé
22. L'aperçu ne s'affiche pas ? Ouvre le PDF directement →
23. ) : ( /* Carte de fallback — aperçu bloqué : ouverture/téléchargement direct */
24. Sujet officiel prêt à consulter
25. L'aperçu inline est bloqué par la source. Ouvre le sujet dans un nouvel onglet ou télécharge-le — aucun blocage.
26. Ouvrir / Télécharger le Sujet PDF
27. Voir le Corrigé
28. Corrigé à venir
29. ↻ Réessayer l'aperçu inline
30. Télécharger le PDF
31. Voir le Corrigé PDF
32. Sujet Suivant 🔄
33. J'ai travaillé le sujet — Valider le niveau 🏆
34. 💡 Seules des fiches d'exercices OFFICIELLES ciblées par chapitre sont affichées (jamais un sujet complet de 10 pages). Pour en ajouter, héberge-les dans la Bibliothèque (chapitre = nom du chapitre).

## `src/components/gaming/CampaignLevel.jsx`

1. Niveau validé !
2. Carte des niveaux
3. Autre matière
4. Commencer la campagne IA
5. Une série longue de questions générées pour ce chapitre. L'IA évalue ton raisonnement étape par étape. Si tu bloques, affiche le raisonnement intermédiaire.
6. Niveau réussi (≥ 60%) = +10 points (1 point Boutique)

## `src/components/gaming/CampaignMap.jsx`

1. Adventure Map
2. Mathématiques
3. Physique-Chimie
4. SVT
5. > <Check className=
6. 1.5px solid ${palette.ring}
7. 1px solid ${palette.ring}
8. Catégories
9. Map d'aventure · glisse ⬅️ ➡️
10. Glisse la carte

## `src/components/gaming/DateMatchGame.jsx`

1. Excellent ! Tu maîtrises les dates
2. Continue de t'entraîner !
3. Recommencer
4. Glisse la bonne date sur l'événement
5. ÉVÉNEMENT HISTORIQUE :
6. Dépose la bonne date ici 📅
7. 📆 Dates proposées — glisse la bonne ↑
8. Bravo ! Question suivante…

## `src/components/gaming/EditableTimelineForm.jsx`

1. Histoire
2. Géographie
3. Français [FR]
4. Sciences
5. Personnel
6. ex: Chute du mur de Berlin
7. ex: Le 9 novembre 1989, le mur séparant Berlin tombe…
8. Ajouter une date
9. Année / Date
10. Titre de l'événement
11. Description courte
12. Catégorie / Matière
13. Annuler

## `src/components/gaming/FerrisWheel.jsx`

1. Maths
2. Physique-Chimie
3. SVT
4. Histoire-Géo
5. Français [FR]
6. Langues
7. xMidYMid meet
8. 🎡 La Grande Roue
9. Clique sur une nacelle pour choisir ta matière
10. Ou choisis directement ta matière :

## `src/components/gaming/FillBlanksGame.jsx`

1. Texte à trous
2. 6ème [FR]
3. 5ème [FR]
4. 4ème [FR]
5. 3ème [FR]
6. 1ère
7. Ter
8. Terminale [FR]
9. texte à trous
10. Le texte avec ___ pour chaque mot manquant
11. élève glisse-dépose une étiquette, clique pour sélectionner, ou tape le mot. // Modifiable à tout moment tant qu
12. 2px solid ${BABY.purple}
13. Exercice indisponible pour ce chapitre. Réessaie plus tard.
14. Tape ta réponse :
15. Étiquettes à placer :
16. Tous les mots sont placés ! Ajuste-les si besoin, puis valide.
17. Glisse une étiquette dans un trou, ou clique un trou puis une étiquette, ou clique un trou et tape le mot.
18. la bonne réponse était
19. Rejouer
20. Valider mes réponses

## `src/components/gaming/GamingHub.jsx`

1. Le Parc du Cerveau
2. Grand Huit des Formules
3. Mathématiques
4. Dôme Scientifique
5. Machine à Remonter le Temps
6. Histoire-Géo
7. xMidYMid slice
8. /> </linearGradient> <radialGradient id=
9. /></radialGradient> </defs> <rect width=
10. >Le Parc du Cerveau</h1> <p className=
11. > <p className=
12. Choisis ton pavillon d'attraction ✨
13. Choisis ton époque ou ta carte :
14. Histoire
15. Frises chronologiques
16. Géographie
17. Cartes & synthèses
18. Retour

## `src/components/gaming/GeoMapStickerGame.jsx`

1. 6ème [FR]
2. 5ème [FR]
3. 4ème [FR]
4. 3ème [FR]
5. 1ère
6. Ter
7. Terminale [FR]
8. MONDE
9. Niveau collège : 7-8 figurés au total.
10. Niveau lycée : 10-12 figurés au total.
11. PLANISPHÈRE MONDIAL (projection équirectangulaire, coordonnées x/y 0-100). Amérique à l'ouest (x 8-30), Europe/Afrique au centre (x 44-58), Asie à l'est (x 56-86). Place les repères à l'échelle du MONDE.
12. Domination de l'Axe
13. Germany
14. Italy
15. Japan
16. Austria
17. Hungary
18. Poland
19. Diagonale du vide
20. Bourgogne-Franche-Comté
21. Centre-Val de Loire
22. Auvergne-Rhône-Alpes
23. titre académique
24. France
25. Bretagne
26. Normandie
27. Paris
28. métropole
29. > <div className=
30. >← Modes</button> </div> <div className=
31. > <Paintbrush className=
32. >N</text> <line x1=
33. > <p className=
34. ><MapPin className=
35. ><Download className=
36. /> PDF</button> </div> <div className=
37. ><Paintbrush className=
38. régions
39. ouest (x 8-30), Europe/Afrique au centre (x 44-58), Asie à l
40. 10px solid ${c}
41. Figurés ponctuels & flux : glisse-dépose · Figurés de surface : sélectionne l'étiquette puis clique sur les ${isMonde ? "pays" : "régions"}
42. Croquis indisponible pour ce chapitre. Réessaie plus tard.
43. Légende
44. PDF
45. Tous placés ! Ajuste-les si besoin.
46. Rejouer
47. Vérifier mes réponses

## `src/components/gaming/HistoryTimelineGame.jsx`

1. Tu es un professeur d'histoire-géographie. Génère 5 événements clés (date + description courte) pour le chapitre : "${chapter?.title}". Ordonne-les chronologiquement. Réponds UNIQUEMENT en JSON.
2. Événements indisponibles pour ce chapitre. Réessaie plus tard.

## `src/components/gaming/LevelMapMascot.jsx`

1. Cerveau cool
2. Cerveau concentré
3. Cerveau Super Saiyan
4. Cerveau savant fou

## `src/components/gaming/MatchDefinitionsGame.jsx`

1. 👉 Clique sur la bonne définition à droite
2. Sélectionne un mot à gauche pour commencer
3. > <animate attributeName=
4. > <p className=
5. Définitions bientôt disponibles pour ce chapitre
6. Toutes les définitions sont associées ! 🎉
7. Recommencer
8. Match des Définitions
9. Mots
10. Définitions

## `src/components/gaming/MicroAnimations.jsx`

1. Tu déchires ! 🔥
2. Presque ! Réessaie 💪
3. Pas loin ! Continue 🌱
4. Tu vas y arriver ! 🤍
5. 2px solid ${color}

## `src/components/gaming/MnemonicCard.jsx`

1. Moyen mnémotechnique

## `src/components/gaming/ParkEdifices.jsx`

1. > <defs> <linearGradient id=
2. /></linearGradient> <radialGradient id=
3. /></radialGradient> </defs> <polygon points=
4. /></radialGradient> </defs> <circle cx=
5. /></linearGradient> </defs> <rect x=

## `src/components/gaming/PastelScenes.jsx`

1. xMidYMid slice

## `src/components/gaming/QuizMascotFeedback.jsx`

1. Tu déchires ! 🎉 Continue comme ça, je suis fier de toi !
2. Champion(ne) ! Ton cerveau carbine ! 💪
3. Bravissimo ! Tu maîtrises ton sujet ! ✨
4. Incroyable ! Tu as tout compris ! 🌟
5. Pas grave ! Chaque erreur muscle ton cerveau. On retente ensemble ? 😉
6. Tu progresses à chaque essai, je crois en toi ! 💜
7. Presque ! Le prochain coup, c'est le bon. Allez ! 🌟
8. Rien ne sert de courir, on apprend en marchant. Tu vas y arriver ! 🌈
9. Félicitations ! 🎉
10. Bon effort ! 💪

## `src/components/gaming/SpeedMathGame.jsx`

1. ).toLowerCase(); // ── EQUATIONS (Algèbre, Calcul Littéral) ── if (topics.includes(
2. Bien joué ! 💪
3. > <p className=
4. Triangle rectangle, côtés ${a} et ${b}. Hypoténuse ?
5. f(x) = ${a}x + ${b}, calculer f(${k})
6. Moyenne de ${nums.join(", ")}
7. Speed Math: ${score} réponses
8. flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold ${timeLeft <= 10 ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-700"}
9. bonnes réponses en 60s
10. Retour
11. Rejouer

## `src/components/gaming/SpinWheel.jsx`

1. Maths
2. Sciences
3. SVT
4. Histoire-Géo
5. Français [FR]
6. Langues
7. 🎯 La roue tourne...
8. 👆 Clique sur SPIN ou choisis directement une matière
9. 🎲 La Roue des Matières
10. Tourne la roue ou clique sur une matière
11. SPIN

## `src/components/gaming/StepByStepQuiz.jsx`

1. mathématiques
2. sciences de la vie et de la Terre
3. Exercice Type
4. Bac [FR]
5. Brevet [FR]
6. Matiere:
7. Source:
8. Enonce:
9. Correction:
10. Etape
11. Reponse finale:
12. Ter
13. Terminale [FR]
14. Évaluation indisponible.
15. Réessaie ou consulte l'étape par étape.
16. > <div className=
17. > <p className=
18. > <ArrowLeft className=
19. > <span className=
20. autoFocus /> <div className=
21. /> Évaluation IA…</> :
22. > <Lightbulb className=
23. Bonne réponse ! 🎉
24. Presque ! Construis ta réponse.
25. Pas tout à fait…
26. Terminer le niveau 🏆
27. Recommencer
28. Question suivante →
29. Masquer
30. Voir la correction
31. J'ai compris — Terminer 🏆
32. Exercice suivant →
33. ><strong className=
34. examen) de niveau ${gradeLabel} sur: ${level.topics.join(", ")}. Pour chaque exercice: l
35. élève ci-dessous. IGNORE les fautes d
36. élève: ${answer} Rends une appréciation constructive et un score /100. "validated" = les bons éléments et notions trouvés par l
37. IA évaluera ton raisonnement, pas l
38. Recherche d'annales ${examLabel} réelles…
39. flex items-center gap-2 p-3 rounded-2xl ${ev.correct ? "bg-green-500/10 border-2 border-green-500/30" : "bg-amber-500/10 border-2 border-amber-500/30"}
40. flex items-center gap-2 p-3 rounded-2xl ${result === "correct" ? "bg-green-500/10 border-2 border-green-500/30" : "bg-red-500/10 border-2 border-red-500/30"}
41. Impossible de générer les questions. Réessaie.
42. Retour
43. Changer de mode
44. Évaluation IA…
45. ✅ Ce qui est validé
46. Rien encore — précise ta réponse.
47. 💡 Ce qu'il faut ajouter
48. Rien à ajouter, bravo !
49. 📝 Exemple de réponse parfaite
50. PDF
51. Réponse finale:
52. Voir l'étape par étape

## `src/components/gaming/TimelineDragGame.jsx`

1. Excellent ! Tu maîtrises la chronologie
2. Continue de t'entraîner !
3. Vide
4. Afficher
5. Masquer
6. Supprimer
7. 1px solid ${isCorrect ? "rgba(34, 197, 94, 0.25)" : "rgba(239, 68, 68, 0.25)"}
8. 3px solid ${catColor}
9. Recommencer
10. Mode édition — ajoute ou supprime des dates
11. Lancer le quiz
12. Ajouter une date
13. Glisse chaque événement sur sa date
14. Éditer
15. 📅 Frise chronologique
16. 🎯 Événements à placer (glisse-les sur la frise ↑)
17. Tous les événements sont placés !
18. Valider mes réponses

## `src/components/gaming/VocabDuelGame.jsx`

1. Éphémère
2. Qui dure peu de temps
3. Qui brille fort
4. Qui vole haut
5. Qui nage vite
6. Loquace
7. Qui parle beaucoup
8. Qui mange peu
9. Qui dort tard
10. Qui court vite
11. Bienveillant
12. Qui fait preuve de bonté
13. Qui vend cher
14. Qui voit loin
15. Qui ment bien
16. Persévérant
17. Qui ne renonce pas
18. Qui voyage
19. Qui perse
20. Qui change d'avis
21. Ingénieux
22. Qui ingère
23. Qui Génère
24. Qui est généreux
25. Mélancolique
26. Joyeux
27. Colérique
28. Mélomane
29. Fastidieux
30. Long et ennuyeux
31. Rapide
32. Délicieux
33. Fastueux
34. Véhément
35. Emporté, passionné
36. Calme
37. Véhiculaire
38. Hésitant
39. Concis
40. Court et précis
41. Long
42. Confus
43. Large
44. Inébranlable
45. Solide, inébranlable
46. Fragile
47. Mobile
48. Prolixe
49. Qui produit abondamment
50. Qui dort
51. Qui proscrit
52. Qui prolifère peu
53. Sagace
54. Paresseux
55. Lent
56. Sage comme image
57. Bien joué ! 💪
58. Duel Vocabulaire: ${score}/10
59. flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold ${timeLeft <= 5 ? "bg-red-100 text-red-600" : "bg-pink-100 text-pink-700"}
60. bonnes réponses
61. Retour
62. Rejouer
63. Quelle est la bonne définition ?

## `src/components/gaming/WorldMap.jsx`

1. >OCÉAN ATLANTIQUE</text> <text x=
2. >PACIFIQUE</text> <text x=
3. OCÉAN ATLANTIQUE
4. PACIFIQUE
5. OCÉAN INDIEN

## `src/components/gaming/WorldPlanisphereMap.jsx`

1. >Équateur</text> <text x=
2. >Tropique du Cancer</text> <text x=
3. >Tropique du Capricorne</text> <text x=
4. >Cercle polaire arct.</text> <text x=
5. >OCÉAN ATLANTIQUE</text> <text x=
6. >PACIFIQUE</text> <text x=
7. >OCÉAN INDIEN</text> <text x=
8. Équateur
9. Tropique du Cancer
10. Tropique du Capricorne
11. Cercle polaire arct.
12. Cercle polaire antarct.
13. OCÉAN ATLANTIQUE
14. PACIFIQUE
15. OCÉAN INDIEN
16. OCÉAN AUSTRAL

## `src/lib/campaignData.js`

1. 6ème [FR]
2. 5ème [FR]
3. 4ème [FR]
4. 3ème [FR]
5. 1ère
6. Ter
7. Terminale [FR]
8. CHIMIE
9. Fractions
10. Puissances
11. Nombres relatifs
12. Géométrie
13. Pythagore
14. Thalès
15. Aires et volumes
16. Calcul Littéral
17. Développement
18. Factorisation
19. Équations
20. Fonctions
21. Fonctions affines
22. Représentation graphique
23. Probabilités
24. Moyenne
25. Médiane
26. Arithmétique
27. PGCD
28. Nombres premiers
29. Fractions irréductibles
30. La Matière
31. Atomes
32. Molécules
33. États de la matière
34. Énergie & Forces

## `src/lib/comicData.js`

1. Les Archives Interdites
2. L'Équation à Deux Inconnues
3. L'Éveil
4. Georgie se réveille amnésique au milieu des ruines du Savoir. Un vieux carnet codé gît à côté de lui.
5. Où... où suis-je ? Mes souvenirs... ils se sont effacés. Mais ce carnet... il contient des formules. Je dois le décoder !
6. Crée ton compte pour commencer
7. Les Premières Ruines
8. Georgie avance dans les ruines. Des colonnes de connaissances effondrées jonchent le sol. Un séismographe ancien grésille.
9. Les séismes ont détruit ces archives. Si je comprends les ondes P et S, je peux trouver où les connaissances se sont enfouies !
10. Valide ton premier quiz à 100%
11. Le Monstre du Doute
12. Une ombre gigantesque apparaît : le Monstre du Doute. Il murmure des erreurs et sème la confusion.
13. Tu ne comprends rien, petite cellule. Abandonne... Sauf si tu maîtrises les forces et la matière pour le repousser !
14. Maîtrise un chapitre difficile après des erreurs
15. Le Streak de Feu
16. Georgie découvre un autel avec 5 flammes éteintes. Chaque jour d'étude allume une flamme. La cinquième révèle un passage secret.
17. Cinq jours de suite... cinq flammes ! Le passage s'ouvre ! Une relique du savoir : la formule de l'énergie cinétique !
18. Maintiens un streak de 5 jours 🔥
19. La Salle des Reliques
20. Dans la salle secrète, Georgie rassemble les reliques : formules, concepts, et schémas. Chaque matière complétée débloque une relique.
21. Plus je maîtrise de matières, plus les reliques s'assemblent. Le mystère du Grand Effacement se rapproche !
22. Complète un module / matière entier
23. La Capsule Cryogénique
24. Au fond de la salle, une capsule cryogénique scintille. À l'intérieur : une silhouette de cerveau féminin, gelée mais vivante.
25. Une... une autre comme moi ? Qui est-elle ? Le carnet dit qu'elle s'appelle Aura. Je dois la réveiller !
26. Débloque toutes les cases de la Saison 1
27. L'Éveil d'Aura
28. étude allume une flamme. La cinquième révèle un passage secret.", dialogue: "Cinq jours de suite... cinq flammes ! Le passage s
29. intérieur : une silhouette de cerveau féminin, gelée mais vivante.", dialogue: "Une... une autre comme moi ? Qui est-elle ? Le carnet dit qu
30. Éveil d
31. ouvre. Aura ouvre les yeux, ultra-brillante mais pragmatique. Elle regarde Georgie avec un sourire complice.", dialogue: "Aura : Alors, tu es le cerveau qui m
32. ai dormi 1000 ans. Mais mon QI, lui, n

## `src/lib/constellationData.js`

1. Autre

## `src/lib/musicData.js`

1. Lo-fi beats pour réviser
2. Lo-Fi Study Beats 24/7
3. Lo-Fi Radio — Beats to Study
4. Mathématiques
5. Mozart & Bach — logique pure
6. Mozart for Studying & Brain Power
7. Français [FR]
8. Piano ambiant pour lire & écrire
9. Relaxing Piano for Study & Focus
10. Calm Piano for Studying & Reading
11. Histoire-Géo
12. Pluie & nature — immersion calme
13. Rainforest Rain Sounds
14. Rain Storm for Focus & Study
15. Synthwave & electronic focus
16. Synthwave for Focus & Study
17. Electronic Study Music Mix
18. Langues Vivantes
19. Ambient world music
20. Smooth Piano Music Mix
21. Peaceful Ambient Piano

## `src/pages/GamingPage.jsx`

1. 6ème [FR]
2. 5ème [FR]
3. 4ème [FR]
4. 3ème [FR]
5. 1ère
6. Ter
7. Terminale [FR]
8. Mathématiques
9. Physique-Chimie
10. SVT
11. Histoire-Géo
12. Français [FR]
13. Langues
14. CHIMIE
15. Speed Math
16. Calcul chronométré
17. Jeu
18. Physique
19. Chimie
20. /gaming?subject=…&level=…&chapter=…&game=…
