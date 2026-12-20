# 04 — Matières — français, maths, histoire-géo, philo, lexique, méthodo

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/matieres/AddNotionForm.jsx`

1. Teal
2. Rose
3. Ambre
4. Bleu
5. Violet
6. Émeraude
7. Corail
8. Indigo
9. Enter
10. Ex: Note de cours, exemple du prof…
11. Ajouter ma notion
12. Titre de ta note
13. Choisis ta couleur 🎨
14. Ta case sera placée sur le canvas. Glisse-la où tu veux ! 🎯
15. Ajouter sur le canvas

## `src/components/matieres/AnimatedCorrectionViewer.jsx`

1. Writing-With-Me
2. Mathématiques
3. développe
4. Multiplicateur
5. Facteur commun
6. Reste
7. Constante
8. Combustible
9. Comburant
10. dioxygène
11. réactif
12. Réactif
13. Produit
14. énergie
15. Énergie
16. Atome
17. molécule
18. Molécule
19. Ion
20. réaction
21. Réaction
22. Le dioxygène est le comburant
23. 💡 Rappel : dans une combustion, le comburant est la substance qui fait brûler le réactif. Ici, c'est l'oxygène de l'air !
24. On distribue: 5(x + 3) = 5x + 15
25. 🔑 On utilise la distributivité : le 5 se multiplie avec chaque terme dans la parenthèse — d'abord 5×x, puis 5×3.
26. >−a</text> </motion.g> <motion.text x=
27. >Facteur commun</text> <motion.path d=
28. Explique-moi cette étape
29. 💡 Observe bien la transformation ci-dessus — que remarques-tu ?
30. élève à côté de toi. RÈGLE ABSOLUE: Ne répète JAMAIS le texte de l
31. air !" - Étape: "On distribue: 5(x + 3) = 5x + 15" - Bon commentaire: "🔑 On utilise la distributivité : le 5 se multiplie avec chaque terme dans la parenthèse — d
32. utilise pas de markdown (** ou *). Utilise du LaTeX pour les formules ($\times$ pas *). Réponds en JSON avec un array "commentaries" (une phrase par étape, dans l
33. élève ne comprend pas une étape d
34. 1.5px solid ${accentColor}40
35. 1px solid ${accentColor}30
36. 1px solid ${term.color}40
37. Étape ${i + 1}
38. 1px solid ${tag.color}40
39. 2px solid ${accentColor}25
40. 🎬 Voir la correction animée
41. Correction animée pas à pas
42. ⚖️ Équation
43. ↩ signe change
44. 💬 Prof dit :
45. Préparation du commentaire…
46. L'étape qui pose problème:
47. Georgie réfléchit…
48. 📐 Règle utilisée

## `src/components/matieres/binder/BinderCover.jsx`

1. block w-full text-left px-3 py-1.5 rounded-lg font-patrick text-base transition ${lvl === globalLevel ? "bg-pink-100 text-pink-600" : "text-slate-600 hover:bg-slate-50"}
2. Classe de
3. Ouvrir le classeur →

## `src/components/matieres/binder/BinderLeftPage.jsx`

1. /> </svg> <p className=
2. Refermer

## `src/components/matieres/binder/BinderRightPage.jsx`

1. Choisis ta classe sur la couverture.
2. Pas de chapitres pour ${globalLevel}.
3. Choisis ta branche
4. Ouvrir tout le classeur
5. Choisir mon niveau →

## `src/components/matieres/binder/BinderTabs.jsx`

1. relative flex items-center gap-2 pl-6 pr-3 py-2.5 text-left rounded-2xl sm:rounded-l-none shrink-0 sm:shrink ${i > 0 ? "sm:-mt-1.5" : ""}

## `src/components/matieres/ConjugaisonSimulator.jsx`

1. Parfait ! Tu maîtrises ce temps
2. Continue de t'entraîner !
3. Correct !
4. Explication de la terminaison :
5. Voir mon score 🏆
6. Suivant
7. Recommencer
8. Fiche suivante
9. 🎯 Exercice d'ancrage
10. Fiche
11. Réponds pour continuer →

## `src/components/matieres/DicteeIA.jsx`

1. >Dictée IA de Type Brevet</h3> <p className= [FR]
2. >Choisis un texte — l'IA te le dictera à voix haute 🎧</p> </div> <div className=
3. L'IA scanne ta photo et traque les fautes
4. L'IA compare ton texte avec l'original
5. Zéro faute ! 🏆
6. > <span className=
7. >🎉</span> <p className=
8. >Parfait ! Aucune erreur détectée.</p> </div> ) : ( <div className=
9. > <div className=
10. > <X className=
11. /> <span className=
12. /> <Check className=
13. > <Trophy className=
14. > <RefreshCw className=
15. >🎯</motion.div> <p className=
16. >Création de ton quiz…</p> <p className=
17. >Quiz de remédiation</span> <span className=
18. > <motion.div className=
19. > <p className=
20. > <Mic className=
21. >📋 Séquence de dictée officielle</p> <div className=
22. > <Pause className=
23. > <Square className=
24. > <Camera className=
25. > <Check className=
26. élève. Analyse soigneusement l
27. une dictée : ${errorList} Génère un quiz personnalisé de ${Math.min(Math.max(correction.errors.length, 5), 10)} questions qui ciblent EXACTEMENT les points faibles de l
28. IA scanne ta photo et traque les fautes" : "L
29. Dictée IA de Type Brevet [FR]
30. Choisis un texte — l'IA te le dictera à voix haute 🎧
31. Analyse en cours…
32. Parfait ! Aucune erreur détectée.
33. Générer mon quiz de remédiation
34. Nouvelle dictée
35. Création de ton quiz…
36. L'IA génère des questions sur tes points faibles
37. Recommencer
38. Quiz de remédiation
39. Vitesse :
40. 📋 Séquence de dictée officielle
41. Pause
42. Stop
43. 📝 Saisie clavier (optionnel — sinon écris sur papier)
44. 📷 Soumettre ma dictée (photo)
45. Corriger mon texte saisi
46. Changer de texte

## `src/components/matieres/FrenchMethodoHub.jsx`

1. 2px solid ${color}
2. Méthodo Français [FR]
3. ✨ Exemple de réussite
4. S'entraîner (10 questions)
5. Français [FR]
6. Méthodo — Français [FR]

## `src/components/matieres/FrenchSequenceShelf.jsx`

1. 6ème [FR]
2. 5ème [FR]
3. 4ème [FR]
4. 3ème [FR]
5. 1ère
6. Se raconter, se représenter
7. Se chercher, se construire
8. Dénoncer les travers de la société
9. La fiction pour interroger le réel
10. Visions poétiques du monde
11. Regarder le monde, inventer des mondes
12. Agir dans la cité : individu et pouvoir
13. L'engagement individuel et collectif
14. Le monstre, aux limites de l'humain
15. Héros, héroïnes et héroïsme
16. Récits d'aventures
17. La lettre
18. Le voyage et l'aventure
19. L'être humain est-il maître de la nature ?
20. Récits de création
21. Dire l'amour
22. Individu et société : confrontation des personnages
23. Individu et société
24. Enjeux planétaires contemporains
25. Le roman et le récit du XVIIIe au XXIe siècle
26. Le roman et le récit
27. Le théâtre du XVIIe au XXIe siècle
28. Le théâtre
29. La poésie du XIXe au XXIe siècle
30. La poésie
31. La littérature d'idées et la presse du XIXe au XXIe siècle
32. La littérature d'idées
33. Personnages en marge, plaisirs du romanesque
34. Le roman
35. Émancipation créatrice
36. Le théâtre de l'absurde
37. Vivre et écrire aujourd'hui
38. définition
39. À définir
40. engagement individuel et collectif", "Le monstre, aux limites de l
41. humain", "Héros, héroïnes et héroïsme": "Héros, héroïnes et héroïsme", "Récits d
42. aventures", "La lettre": "La lettre", "Le voyage et l
43. être humain est-il maître de la nature ?", "Récits de création": "Récits de création", "Dire l
44. idées et la presse du XIXe au XXIe siècle": "La littérature d
45. absurde": "Le théâtre", "Vivre et écrire aujourd
46. Retour aux matières
47. Français • Littérature [FR]
48. Cartes mentales des séquences 🧠
49. Chaque séquence s'ouvre en carte mentale interactive : 5 branches, audio au clic, passerelle vers les œuvres.
50. Voir les étagères d'œuvres
51. Séquences à venir pour ce niveau
52. Ouvrir la carte mentale

## `src/components/matieres/GeometryCanvas.jsx`

1. Règle
2. Compas
3. Équerre
4. Rapporteur
5. Point
6. Crayon
7. Gomme
8. bold 14px Montserrat, sans-serif
9. bold 13px Montserrat, sans-serif
10. flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold transition ${active ? "text-white shadow-md" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"}
11. (le trait s'aimante au bord de la règle/équerre). Compas : tire la pointe crayon pour tracer un arc.
12. Ajoute un outil (Règle, Compas…) ou utilise le Crayon pour commencer ta construction

## `src/components/matieres/GeometryExerciseView.jsx`

1. Tes points semblent éloignés de la solution attendue. Consulte l'indice de l'étape pour te guider.
2. Bonne progression ! Continue ta construction.
3. Continue ta construction...
4. Tu n'as encore rien dessiné ! Utilise les instruments (Règle, Compas, Équerre) pour construire ta figure.
5. Une erreur est survenue lors de l'analyse. Réessaie !
6. > <div className=
7. > <p className=
8. > <span className=
9. Masquer l'indice
10. Indice / Montrer le mouvement
11. >Canvas interactif</span> <div className=
12. /> Cacher</> : <><Eye className=
13. /> Réduire</> : <><Maximize2 className=
14. élève a correctement réalisé l
15. Étape ${currentStep + 1} : ${step.title}. Ajoute un outil et commence à tracer.
16. flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${hintVisible ? "bg-amber-100 text-amber-700" : "bg-amber-50 text-amber-600 hover:bg-amber-100"}
17. flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${showSolution ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}
18. 1px solid ${fc.border}
19. Atelier
20. 📋 Énoncé
21. 📝 Étapes guidées
22. Canvas interactif
23. Cacher
24. Solution
25. Réduire
26. Plein écran
27. Analyse en cours…
28. Vérifier cette étape
29. Étape suivante →
30. Exercice terminé ! 🎉
31. Exercice suivant →

## `src/components/matieres/GrammaireExplorer.jsx`

1. Excellent ! Tu maîtrises cette notion
2. Continue de t'entraîner !
3. ✅ Bravo !
4. Voir mon score 🏆
5. Suivant
6. Exemple :
7. Recommencer
8. Notion suivante
9. Notion
10. Réponds pour continuer →

## `src/components/matieres/HistoireGeoHub.jsx`

1. Histoire
2. Chronologie, événements et personnages
3. Géographie
4. Territoires, populations et enjeux
5. EMC
6. Valeurs, droit et citoyenneté
7. Méthodo
8. Méthodes & simulations d'entraînement
9. 3ème [FR]
10. Toutes les matières
11. Histoire-Géo-EMC
12. Révision, cartes mentales et co-création ✨
13. Programme en cours de chargement 📚
14. 🧠 Carte mentale interactive

## `src/components/matieres/HistoryGeoMethodoHub.jsx`

1. 2px solid ${color}
2. Méthodo Histoire-Géo
3. ✨ Exemple de réussite
4. S'entraîner (10 questions)
5. Histoire-Géo
6. Méthodo — Histoire-Géo-EMC

## `src/components/matieres/HistoryGeoMindMap.jsx`

1. Frise Chronologique
2. Grandes thématiques
3. Personnages clés
4. Vocabulaire / Définitions
5. Acteurs et Enjeux
6. Études de cas
7. Valeurs et Principes
8. Textes de loi / Repères
9. Débats / Sujets de société
10. Histoire
11. Géographie
12. EMC
13. Pour chaque élément, donne une date et un événement historique.
14. Pour chaque élément, donne un titre court (2-4 mots) et un sous-titre descriptif.
15. (niveau ${level}) et a cliqué sur
16. dans la catégorie
17. Réduire
18. Tout déplier
19. Activer le son
20. Couper le son
21. > <Brain className=
22. /> </div> <span className=
23. Ajouter ma notion
24. flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${allExpanded ? "bg-amber-500 text-white" : "bg-slate-50 text-slate-500 hover:bg-slate-100"}
25. flex flex-col ${alignClass} gap-3
26. 2px solid ${branch.color}
27. 1px solid ${branch.color}22
28. Chapitres
29. Branches
30. Chargement…
31. Aucun élément.
32. Clique une branche pour la déployer — une feuille pour l'écouter 🔊
33. Explication en cours…
34. Réécouter
35. 🔊 Audio + texte synchronisés · Glisse-moi ↗

## `src/components/matieres/LangueHub.jsx`

1. Orthographe
2. 20 règles & simulations
3. Conjugaison
4. Syntaxe
5. Grammaire
6. 2px solid ${color}
7. Méthodo Langue
8. ✨ Exemple de réussite
9. S'entraîner (10 questions)
10. Les 4 pôles
11. Français [FR]
12. Les fiches et simulations s'adaptent à ton niveau.
13. Fiches Méthodo

## `src/components/matieres/MatiereTreeExplorer.jsx`

1. 3ème [FR]
2. 1ère
3. Terminale [FR]
4. Brevet [FR]
5. Bac [FR]
6. Ter
7. Marquer comme non fait
8. Marquer comme fait
9. Toutes les matières
10. Sélectionne ton niveau pour accéder aux chapitres
11. Matières
12. Vrais sujets officiels PDF
13. Méthode

## `src/components/matieres/MethodoQuiz.jsx`

1. Excellent ! Tu maîtrises cette méthode
2. Continue de t'entraîner !
3. ✅ Bravo !
4. Voir mon score 🏆
5. Suivant
6. Étape ${i + 1}: ${s.title} — ${s.description}
7. Génération de ton quiz…
8. Impossible de générer le quiz. Réessaie.
9. Recommencer
10. Retour à la fiche
11. Fiche

## `src/components/matieres/OrthographeSimulator.jsx`

1. Excellent ! Tu maîtrises cette règle
2. Continue de t'entraîner !
3. ✅ Bravo !
4. Voir mon score 🏆
5. Suivant
6. 📖 Règles & Simulations
7. 🎤 Dictée IA
8. Exemple :
9. Recommencer
10. Règle suivante
11. 🎯 Simulation progressive
12. Règle
13. Réponds pour continuer →

## `src/components/matieres/PhiloChildCard.jsx`

1. 1.5px solid ${color}35

## `src/components/matieres/PhiloDetailDrawer.jsx`

1. 3px solid ${item.branch.color}
2. Réécouter
3. Explorer la carte

## `src/components/matieres/PhiloNotionMindMap.jsx`

1. Étymologie, Définitions & Distinctions
2. Problématique Centrale
3. Terminale [FR]
4. Impossible de générer la carte mentale. Réessaie.
5. > <ArrowLeft className=
6. /> <span className=
7. >Notions</span> </button> <div className=
8. /> <div className=
9. > <span className=
10. /> : <Expand className=
11. > <p className=
12. > <div className=
13. 📖 Étymologie
14. 💡 Définition
15. ❓ Problématique
16. Problématique
17. 📌 Thèse ${auteur.these}
18. flex flex-col ${alignClass} gap-3
19. 2px solid ${branch.color}
20. 1.5px solid ${branch.color}35
21. 2px solid ${branch.color}40
22. 1px solid ${branch.color}40
23. 1.5px solid ${branch.color}30
24. Préparation de la carte mentale…
25. Retour
26. Notions
27. Branches
28. 🔗 Pourquoi ?
29. Détails →
30. Notion
31. Aucun concept.
32. Aucune notion liée.

## `src/components/matieres/SchoolBinder.jsx`

1. Aucune matière disponible pour ce niveau.

## `src/components/matieres/ScienceSchemas.jsx`

1. >Cœur</text> <text x=
2. >Artères →</text> <text x=
3. >← Artères</text> <text x=
4. >Veines →</text> <text x=
5. >↑ sang oxygéné</text> <text x=
6. >Poumon gauche</text> <text x=
7. >Poumon droit</text> <text x=
8. >e⁻</text> <text x=
9. >Structure de l'atome</text> <text x=
10. >→ I</text> <text x=
11. >Noyau</text> <text x=
12. >Mitochondrie</text> <text x=
13. >Schéma scientifique</text> <text x=
14. Cœur
15. Artères →
16. ← Artères
17. ↑ sang oxygéné
18. ↓ sang dés-oxygéné
19. Trachée
20. Poumon gauche
21. Poumon droit
22. Structure de l'atome
23. protons (rouge) + neutrons (bleu) | électrons (jaune) sur orbites
24. Noyau
25. Mitochondrie
26. Membrane plasmique
27. Manteau (magma en mouvement)
28. Dorsale (montée de magma)
29. Double hélice d'ADN
30. Schéma scientifique
31. Consulte ton manuel pour le schéma de référence
32. 📊 Schéma scientifique

## `src/components/matieres/SequenceMindMap.jsx`

1. Définition conceptuelle
2. Contexte littéraire & historique
3. Boîte à outils stylistiques
4. Banque de vocabulaire
5. Passerelle vers les œuvres
6. Une erreur est survenue. Réessaie !
7. 💡 Méthode d'analyse
8. Réduire
9. Tout déplier
10. Activer le son
11. Couper le son
12. Verbes
13. Ajouter ma notion
14. époque et le mouvement littéraire", tools: "pratique, analytique et technique — montre COMMENT l
15. autres branches. - Adapte vocabulaire, exemples et angle d
16. Étape ${i + 1} : ${s}
17. flex flex-col ${alignClass} gap-3
18. 2px solid ${branch.color}
19. 1px solid ${branch.color}33
20. 1px solid ${branch.color}22
21. 1px solid ${branch.color}44
22. 1.5px solid ${branch.color}30
23. Séquences
24. Branches
25. Séquence
26. Aucune œuvre associée.
27. Cliquer pour approfondir →
28. Clique une branche pour la déployer — une feuille pour l'écouter 🔊
29. Georgie approfondit ce point…
30. Réécouter
31. 🔄 Régénérer
32. 🔊 Audio + texte synchronisés · Glisse-moi ↗

## `src/components/matieres/SubQuestionInput.jsx`

1. Se déclarer bloqué
2. > <p className=
3. > <span className=
4. Écris ta réponse ou ton raisonnement ici…
5. 1px solid ${accentColor}30
6. Réponse: ${sub.answer}
7. Valider ma réponse
8. Se déclarer bloqué / Voir la solution
9. ✓ Réponse enregistrée !
10. Voir la correction animée
11. Ta réponse:
12. Réponse attendue:

## `src/components/matieres/SyntaxeExplorer.jsx`

1. Excellent ! Tu maîtrises ces notions
2. Continue de t'entraîner !
3. Voir mon score 🏆
4. Suivant
5. Les natures = classes grammaticales des mots (ce qu'ils SONT).
6. Les fonctions = rôles des mots dans la phrase (ce qu'ils FONT).
7. ils SONT)." : "Les fonctions = rôles des mots dans la phrase (ce qu
8. 1px solid ${color}22
9. Exemples :
10. Recommencer
11. 🎯 Quiz progressif
12. Réponds pour continuer →
13. ← Retour aux fiches

## `src/pages/LexiquePage.jsx`

1. Étude </h2> <p className="text-xs text-slate-500 font-body mb-5"> Clique sur un mot pour voir sa définition et l
2. 1px solid ${cat.color}22
3. 1px solid ${section.color}33
4. Voir l'œuvre associée dans la bibliothèque →
5. Vocabulaire littéraire par objet d'étude et connecteurs logiques avancés pour enrichir tes rédactions ✨
6. Vocabulaire par Objet d'Étude
7. Clique sur un mot pour voir sa définition et l'œuvre associée 📚
8. Synonyme-Booster des Connecteurs
9. Diversifie ton style — clique sur une catégorie pour découvrir des connecteurs avancés et leurs exemples ✨

## `src/pages/MethodoPage.jsx`

1. Méthodologie
2. est plus un répertoire autonome : elle s
3. une matière précise (state.subject). // Aucun sujet fourni → redirection vers Matières (le hub global n
4. 2px solid ${color}
5. Toutes les matières

## `src/pages/PhiloNotionPage.jsx`

1. Terminale [FR]
