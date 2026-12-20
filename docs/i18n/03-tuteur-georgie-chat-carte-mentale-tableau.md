# 03 — Tuteur Georgie — chat, carte mentale, tableau

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/tutor/AddBranchModal.jsx`

1. Enter
2. Ex: Théorème de Thalès
3. Contexte du cours de l'élève : ${courseText.slice(0, 2000)}
4. Ajouter une branche
5. Saisie personnalisée
6. Écris le titre, l'IA génère le contenu
7. Suggestion IA
8. L'IA propose 3 sous-notions en 1 clic
9. Titre de la branche
10. Retour
11. Créer ✨
12. Georgie réfléchit…
13. Clique sur une suggestion pour l'ajouter :

## `src/components/tutor/blocks/CalcSteps.jsx`

1. Résolution pas à pas

## `src/components/tutor/blocks/debugBlocks.js`

1. Test — discriminant de 2x² − 3x + 1
2. Test — signes de x² − 1
3. Test — variations de x² − 2x − 3
4. Test — arbre de probabilités à 2 niveaux
5. IA. // - une fonction du second degré (discriminant, signes, variations) // - un arbre de probabilités à 2 niveaux // - une réaction type 2H2 + O2 → 2H2O // - un bloc volontairement invalide (vérifie l

## `src/components/tutor/blocks/DeltaSolver.jsx`

1. Équation
2. Discriminant
3. Cas Δ > 0
4. Racines
5. Cas Δ = 0
6. Racine
7. Cas Δ < 0
8. Résolution du second degré

## `src/components/tutor/blocks/FlowDiagram.jsx`

1. Cycle
2. Arbre
3. Frise chronologique
4. Enchaînement

## `src/components/tutor/blocks/GenericGraph.jsx`

1. /> <XAxis dataKey=
2. IA, // aucun calcul n

## `src/components/tutor/blocks/GenericTable.jsx`

1. Tableau

## `src/components/tutor/blocks/ProbabilityTree.jsx`

1. Départ
2. Arbre de probabilités

## `src/components/tutor/blocks/ReactionProgressTable.jsx`

1. Tableau d'avancement
2. Avancement maximal x_max = ${xmax} — réactif${limitingIndices.length > 1 ? "s" : ""} limitant${limitingIndices.length > 1 ? "s" : ""} : ${limitingIndices.map((i) => species[i]).join(", ")}
3. /^\d+$/.test(p) ?
4. État
5. Avancement

## `src/components/tutor/blocks/registry.js`

1. Discriminant Δ
2. — tableau de signes de a x² + b x + c :
3. — tableau de variations de a x² + b x + c :
4. — arbre pondéré :
5. Tableau d'avancement
6. Tableau
7. série
8. — toute résolution pas à pas (équation, conversion, n = m/M, dilution, dérivée…) :
9. Cycle / chaîne / frise
10. Évaporation
11. dans l'ordre de lecture ;
12. avancement", doc: `"reaction_progress" — tableau d

## `src/components/tutor/blocks/SignTable.jsx`

1. Tableau de signes
2. ), border: BORDER, borderRadius: 12, overflow:
3. Signe

## `src/components/tutor/blocks/VariationTable.jsx`

1. Tableau de variations
2. de ${polyLatex(a, b, c)} — ${extremum.kind} en x = ${vertex.x}

## `src/components/tutor/BoardCanvasView.jsx`

1. Dézoomer
2. Zoomer
3. Recentrer la vue
4. Plein écran
5. Schéma
6. Défaut
7. Lignes
8. Quadrillage
9. Blanc
10. Georgie
11. PNG
12. PDF

## `src/components/tutor/BoardCard.jsx`

1. Exemple
2. Red
3. > <table className=
4. > <thead> <tr className=
5. surligné pastel (sans astérisques) + reste en RichMathText (Markdown + KaTeX). // Le
6. > <span className=
7. >•</span> <div className=
8. >✍️</span> <p className=
9. /> <span className=
10. est PAS à l
11. un vrai tableau HTML à partir d
12. une puce : UNE puce = UNE seule ligne « terme : explication » ── // • puce vide → ignorée ; // • numérotation de l
13. affichent immédiatement, SAUF si l
14. Georgie n'a pas encore rempli le tableau…
15. Georgie écrit…
16. 📐 Voir dans le répertoire ↗

## `src/components/tutor/BoardToolbar.jsx`

1. Sélection
2. Surligneur (ligne droite)
3. Sticky note

## `src/components/tutor/BrainMascot.jsx`

1. Georgie — mascotte interactive
2. 2px solid ${moodOverlay.color}

## `src/components/tutor/CourseUploader.jsx`

1. > <div className=
2. >Importe ton cours</h2> <p className=
3. > Ton tuteur IA va lire ton cours et t'expliquer chaque concept avec des mots simples. </p> </div> <Tabs defaultValue=
4. > <TabsList className=
5. > <TabsTrigger value=
6. > <FileText className=
7. /> PDF / Image </TabsTrigger> <TabsTrigger value=
8. > <Sparkles className=
9. /> Copier-coller </TabsTrigger> </TabsList> <TabsContent value=
10. Colle ici ton cours, tes notes, un résumé Wikipedia... Ton tuteur s'occupe du reste !
11. Importe ton cours
12. Ton tuteur IA va lire ton cours et t'expliquer chaque concept avec des mots simples.
13. Copier-coller
14. Glisse ton fichier ici ou
15. Démarrer la session avec ce texte

## `src/components/tutor/DiagramPanel.jsx`

1. Impossible de générer le diagramme.
2. Régénérer
3. /> </motion.div> <p className=
4. >Génération du diagramme éducatif…</p> <p className=
5. > <p className=
6. Student level: ${level}.
7. Diagramme éducatif : ${concept}
8. Illustrated real-world example diagram showing "${concept}": step-by-step visual walkthrough with numbered steps, icons, annotations. ${style}.${subjectHint}${levelHint}${frenchDirective}
9. Educational infographic showing real-world applications of "${concept}": multiple use cases with icons, illustrations, brief labels. Professional design. ${style}.${subjectHint}${levelHint}${frenchDirective}
10. Richly illustrated educational mind map for "${concept}": central concept with branches showing subtopics, definitions, examples, visual icons. ${style}.${subjectHint}${levelHint}${frenchDirective}
11. Comprehensive educational overview infographic for "${concept}": key sections, timeline or structure if relevant, key facts, icons, colorful sections. ${style}.${subjectHint}${levelHint}${frenchDirective}
12. Educational diagram exploring the question "${concept}": show possible answers, explanations, visual comparisons. ${style}.${subjectHint}${levelHint}${frenchDirective}
13. Visually rich educational infographic about "${concept}" with illustrations, labels, color-coded sections, icons, professional educational design for students. ${subjectHint}${levelHint}${frenchDirective}
14. Génération du diagramme éducatif…
15. Illustration professionnelle en cours ✨
16. Réessayer

## `src/components/tutor/DrawingOverlay.jsx`

1. Stylo
2. Surligneur
3. Gomme
4. Texte
5. Formes
6. Enter
7. Escape
8. Tape ton texte…
9. Effacer

## `src/components/tutor/FeedbackPopup.jsx`

1. Information incorrecte
2. Explication confuse
3. Bug technique
4. Autre
5. > <p className=
6. >Signaler ce message</p> <div className=
7. Précise (optionnel)…
8. Envoi…
9. Envoyer
10. Signaler ce message

## `src/components/tutor/FeynmanMode.jsx`

1. Enseigne à ta Mascotte
2. Incroyable ! Tu as tout compris !
3. Presque ! Tu as oublié de me parler de X... Peux-tu préciser ?
4. Hmm, je n'ai pas très bien compris. Viens, je t'explique à nouveau !
5. Score Feynman — 1er essai réussi
6. Erreur d'évaluation
7. La reconnaissance vocale n'est pas supportée par ton navigateur. Utilise Chrome.
8. Écris ton explication ici, ou utilise le micro pour parler…
9. Stop
10. Parler
11. Complétude
12. Justesse
13. Clarté
14. un élève de collège/lycée. L
15. élève a-t-il oublié un élément clé de la notion? 2. justesse: L
16. explication est-elle simple et compréhensible pour un enfant de 10 ans? Calcule un "score" global (moyenne des 3 critères, arrondi à l
17. ai pas très bien compris. Viens, je t
18. flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition hover:scale-[1.02] ${ listening ? "bg-red-500 text-white animate-pulse" : "bg-slate-100 text-slate-600" }
19. Toutes tes bulles sont au top ! 🎉
20. Aucune notion fragile à réviser pour le moment. Reviens plus tard !
21. Fermer
22. Mode Feynman
23. Enseigne à ta mascotte
24. Notion à expliquer
25. Je suis prêt !
26. Explique
27. Évalue mon explication
28. J'écoute ton explication…
29. Score Feynman
30. Éléments à approfondir :
31. Bravo ! Tu as expliqué ça comme un chef ! 🧠✨
32. Bulle réveillée → Force 100% 💪
33. +50 pièces bonus (1er essai) !
34. Prochaine notion
35. Réessayer
36. Passer

## `src/components/tutor/FloatingFormatBar.jsx`

1. Quicksand
2. Fredoka
3. JetBrains Mono
4. Caveat
5. Manuscrit
6. Police

## `src/components/tutor/FlowMindMap.jsx`

1. Ajouter une branche
2. Explorer ce nœud
3. Supprimer
4. Glisse pour déplacer · Double-clic pour éditer
5. Enter
6. Escape
7. (type: ${node.type}).${courseContext} REFORMULE avec des mots PLUS SIMPLES, des analogies du quotidien. DONNE LA VRAIE DÉFINITION, FORMULE ou EXPLICATION de
8. . Réponds UNIQUEMENT en JSON :` : `Tu es Georgie. L'élève clique sur
9. (type: ${node.type}) dans la carte mentale.${courseContext} Génère LA VRAIE FICHE PÉDAGOGIQUE de
10. INPUT
11. TEXTAREA
12. Delete
13. Backspace
14. Flèches courbes
15. Flèches d'angle
16. Zoomer
17. Dézoomer
18. Recentrer / Tout voir
19. Ouvrir la visualisation interactive
20. Georgie
21. oral). // Si absente (ancienne session ou réponse incomplète), on n
22. s ACTUAL position. // Offset = (child layout − parent layout), applied to parent
23. ouverture et à chaque nouvelle branche, recentre la vue // pour que tous les nœuds révélés soient entièrement visibles avec une marge. // Coupé dès que l
24. au clic sur « Tout voir ». // Suspendu pendant la parole (un nœud est surligné) — l
25. élève n
26. approfondissement) en // douceur. Ne change pas le zoom. Coupé dès que l
27. CONTEXTE DU COURS DE L'ÉLÈVE (utilise CES données en priorité) : ${courseText.slice(0, 4000)}
28. ⋯ voir plus
29. EXEMPLE
30. POINTS CLÉS
31. Explorer avec Georgie 🐪
32. Georgie explore ce concept…
33. Formule
34. 📐 Voir dans le répertoire ↗
35. Exemple concret
36. 🔄 Régénérer si tu n'as pas compris
37. Carte
38. ✋ Glisse le nœud — les flèches suivent en temps réel
39. Visualisation interactive
40. 📊 Visualisation interactive

## `src/components/tutor/KawaiiRobot.jsx`

1. 💭 Je cogite…
2. 🔊 Je parle…
3. 🎉 Super !
4. 🧠 À toi !

## `src/components/tutor/MindMap.jsx`

1. > <feGaussianBlur stdDeviation=
2. /> <feMerge><feMergeNode in=
3. /><feMergeNode in=
4. La carte se dessine en direct ✨
5. Pose une question ou importe un cours !

## `src/components/tutor/ModeSelectionModal.jsx`

1. Mode Carte Mentale
2. Visualise et relie les idées entre elles. Idéal pour synthèses, révisions et Histoire-Géo.
3. Mode Tableau
4. Cours, formules et schémas écrits au fil de la voix avec surlignage et tableaux.
5. 📝 Titre du cours
6. Choisir ce mode
7. Choisis ton mode de travail ✨
8. Sélectionne l'espace qui te convient le mieux — tu pourras le changer en cours de session.

## `src/components/tutor/NodeSchemaPopover.jsx`

1. Ouvrir le schéma
2. Replier le schéma
3. 🔀 Schéma

## `src/components/tutor/PauseResumeModal.jsx`

1. Session mise en pause
2. Reprendre la session
3. Code de Reprise — garde-le pour reprendre plus tard
4. Reprends exactement où tu t'es arrêté
5. Copié !
6. Copier le code
7. 📌 Dernière notion validée: ...&#10;🗂️ Branche/Tableau en cours: ...&#10;▶ Prochaine étape prévue: ...
8. édition quand le code change ou à l
9. Georgie prépare ton code de reprise…
10. J'ai noté, je pars
11. 💡 Tu pourras reprendre en collant ce code à ton retour.
12. Colle ton Code de Reprise (ou utilise celui enregistré) pour reprendre exactement où la session s'est arrêtée.
13. Annuler
14. Reprendre ici

## `src/components/tutor/PDFSummaryModal.jsx`

1. Impossible de générer le résumé. Réessaie !
2. >${cfg.emoji} ${c.concept}</div> <div style=
3. >📍 ${d.topic}</div> <div style=
4. >🖼️ ${concept}</span> </div> <img src=
5. Récapitulatif de Session
6. >Lycée Français International Georges Pompidou • Dubaï</p> </div> <div class= [FR]
7. >📋 Vue d'ensemble</div> <p class=
8. >${s.overview}</p> </div>` :
9. >🗺️ Concepts de la carte mentale</div> ${mindmapHTML} </div>` :
10. >💡 Concepts clés</div> ${conceptsHTML} </div>` :
11. >💬 Résumé de la discussion</div> ${summaryHTML} </div>` :
12. >🖼️ Diagrammes éducatifs IA</div> ${diagramsHTML} </div>` :
13. >✅ Points clés à retenir</div> <ul>${takeawaysHTML}</ul> </div>` :
14. >🎯 Points d'action</div> <ul>${actionsHTML}</ul> </div>` :
15. >🌟 Conclusion</div> <div class=
16. >${s.conclusion}</div> </div>` :
17. Session Georgie
18. Segoe UI
19. <span style="background:${cfg.bg};border:2px solid ${cfg.border};color:${cfg.text};padding:4px 10px;border-radius:20px;font-size:11px;font-weight:600;">${cfg.emoji} ${n.data?.label}</span>
20. <div class="section"> <div class="section-title">📋 Vue d'ensemble</div> <p class="overview">${s.overview}</p> </div>
21. <div class="section"> <div class="section-title">🗺️ Concepts de la carte mentale</div> ${mindmapHTML} </div>
22. <div class="section"> <div class="section-title">💡 Concepts clés</div> ${conceptsHTML} </div>
23. <div class="section"> <div class="section-title">💬 Résumé de la discussion</div> ${summaryHTML} </div>
24. <div class="section"> <div class="section-title">🖼️ Diagrammes éducatifs IA</div> ${diagramsHTML} </div>
25. <div class="section"> <div class="section-title">✅ Points clés à retenir</div> <ul>${takeawaysHTML}</ul> </div>
26. <div class="section"> <div class="section-title">🎯 Points d'action</div> <ul>${actionsHTML}</ul> </div>
27. <div class="section"> <div class="section-title">🌟 Conclusion</div> <div class="conclusion">${s.conclusion}</div> </div>
28. 🐪 Georgie — Tuteur IA
29. Lycée Français International Georges Pompidou • Dubaï [FR]
30. 📋 Vue d'ensemble
31. 🗺️ Concepts de la carte mentale
32. 💡 Concepts clés
33. 💬 Résumé de la discussion
34. 🖼️ Diagrammes éducatifs IA
35. ✅ Points clés à retenir
36. 🎯 Points d'action
37. Généré par Georgie — Prête-moi ton Cerveau • Lycée Français International Georges Pompidou, Dubaï [FR]
38. Récapitulatif PDF
39. Georgie génère ton récapitulatif…
40. Analyse de la conversation en cours ✨
41. Réessayer
42. Carte mentale
43. Concepts clés
44. Diagrammes éducatifs IA
45. Génération des diagrammes visuels en cours…
46. Résumé de la discussion
47. Points clés
48. Généré par Georgie ✨

## `src/components/tutor/PhotoUpload.jsx`

1. Importer une photo de ton devoir

## `src/components/tutor/PlanningSuggestions.jsx`

1. Planning allégé — 10 min de rappels mémoire ?
2. Profite-en pour avancer une œuvre au programme
3. Contrôle de ${task.subject} ${hoursUntil <= 24 ? "demain" : "sous 48h"} — je prépare le Tuteur ?
4. Devoir de ${task.subject} pour demain — ouvrir la boîte à outils ?
5. 1px solid ${s.color}30
6. Suggestions Planning

## `src/components/tutor/QuickActionButtons.jsx`

1. Explique-moi différemment
2. Peux-tu expliquer cette notion autrement, avec une analogie différente et plus visuelle ?
3. J'ai pas compris
4. Je n'ai pas bien compris cette partie. Peux-tu expliquer plus simplement avec un exemple du quotidien ?
5. Donne un exemple
6. Peux-tu me donner un exemple concret et chiffré pour illustrer cette notion ?
7. Résolution pas à pas
8. Peux-tu me montrer la résolution étape par étape, avec chaque étape expliquée ?
9. Fais un schéma
10. ai pas compris", icon: Repeat, prompt: "Je n

## `src/components/tutor/QuizTimer.jsx`

1. > <span className=
2. > <X className=

## `src/components/tutor/RobotAvatar.jsx`

1. ⚙️ Je réfléchis…
2. 🔊 Je parle…
3. 😊 À toi !

## `src/components/tutor/SelectionMinibar.jsx`

1. Expliquer ce que j'ai sélectionné
2. Faire un schéma de ce que j'ai sélectionné

## `src/components/tutor/SessionChat.jsx`

1. j'ai pas compris X
2. L'élève est en Seconde (15-16 ans). Vocabulaire lycéen, peut manipuler des concepts abstraits. Commence à relier les matières entre elles. Ton dynamique et stimulant.
3. 1ère
4. L'élève est en Première (16-17 ans). Niveau bac approchant. Vocabulary technique précis, raisonnements complexes, liens interdisciplinaires. Prépare aux épreuves anticipées. Ton rigoureux mais humain. [FR]
5. Terminale [FR]
6. Prête-moi-ton-cerveau
7. C'est parti
8. Je suis tout ouïe
9. Vas-y, je te laisse m'expliquer
10. Incroyable ! Tu as tout compris !
11. Presque ! Tu as oublié de me parler de [notion manquante]... Peux-tu préciser ?
12. Hmm, je n'ai pas très bien compris. Viens, je t'explique à nouveau !
13. Quiz chrono ! ⏱️ Tu as 30 secondes par question. Prêt ? Voici la première...
14. cette matière
15. de cette matière
16. la matière demandée
17. comme disait Descartes...
18. dans le roman de Zola...
19. à l'époque de Edison...
20. ce qui nous donne une équation...
21. la matière verrouillée
22. Physique
23. Culture générale
24. . Ce chapitre est un CONTEXTE — il ne devient le sujet de ta réponse QUE si l'élève le demande explicitement. Le nœud
25. central de la carte mentale porte le SUJET EXACT de la question de l'élève, PAS le titre du chapitre.` :
26. Bien sûr !
27. Absolument !
28. Certainement !
29. Explique-moi la photosynthèse
30. C'est quoi X ?
31. Comment fonctionne Y ?
32. Parle-moi de Z
33. 1. Le chloroplaste 2. La phase claire 3. La phase sombre
34. Voici ce qu'on va voir : 1. le chloroplaste, 2. la phase claire, et 3. la phase sombre. On commence par...
35. 1. Le chloroplaste
36. 2. La phase claire
37. 3. La phase sombre
38. 1. Forme algébrique — Exemple: 3+7i, où a=3, b=7, Re(3+7i)=3, Im(3+7i)=7
39. ...1. la forme algébrique. Par exemple, 3+7i est un nombre complexe en forme algébrique, où a=3 et b=7, donc Re(3+7i)=3 et Im(3+7i)=7. On passe à...
40. Dans le but de viser l'objectif 17/20
41. Pour viser 17
42. N'oublie pas ton objectif
43. Continue comme ça pour atteindre...
44. Garde le cap !
45. Pour bien comprendre, on p
46. Voici ce qu'on va voir : le chloroplaste, la phase claire et la phase sombre.
47. Bonjour
48. On va vérifier si tu as compris
49. Je vais te poser 3 questions
50. Voyons maintenant...
51. Aujourd'hui nous allons voir...
52. Dérivée vs Intégrale
53. Cellule animale vs végétale
54. Régime totalitaire vs démocratique
55. Fais-moi un tableau
56. Compare sous forme de tableau
57. Voir le tableau comparatif
58. Si R = 10 Ω et I = 2 A, alors U = 10 × 2 = 20 V
59. flux électronique
60. schéma de réaction
61. Réducteur : Zn → Zn²⁺ + 2e⁻
62. Membrane
63. Description courte de cette partie
64. Pile
65. Source de tension
66. Ampoule
67. Récepteur
68. Fonction exponentielle
69. La fonction exponentielle croît de plus en plus vite
70. La mitochondrie
71. Membrane externe
72. Enveloppe lisse
73. Membrane interne
74. Forme les crêtes
75. Matrice
76. Contient l'ADN mitochondrial
77. L'usine à énergie de la cellule
78. Circuit simple
79. Récepteur qui s'éclaire
80. Circuit en série avec interrupteur
81. Changement de sujet
82. Version ÉCRITE COURTE = parole de Georgie (discussion, explications, questions). JAMAIS de tableau Markdown ici.
83. = la phrase ou les phrases à dire à voix haute pour ce segment. -
84. Photosynthèse
85. Schéma : [notion]
86. Explique-moi différemment
87. J'ai pas compris
88. Donne un exemple
89. Résolution pas à pas
90. Fais un schéma
91. Autre angle: ...
92. Plus simple: ...
93. Étapes de résolution
94. Soutien scolaire
95. Matières
96. Définit
97. Conduit à
98. Contredit
99. Exemplifie
100. ); // ── Règles complémentaires du prompt (hors bloc principal, pour rester lisibles) ── // 1) Première réponse d'un nouveau sujet : plan court + explication immédiate de la 1re partie. // 2) Champ dédié [FR]
101. + buildSciBlockRules() :
102. Reconnaissance non supportée
103. Micro bloqué — autorise-le
104. Écoute interrompue
105. Je t'écoute… clique pour stopper
106. TimeoutError
107. (barre dockée) ou
108. Réessayer
109. On révise ! 📚
110. Je t'écoute… 👂
111. Escape
112. (id: ${targetId}) de la carte mentale pour l'APPROFONDIR.${courseContext} NŒUDS EXISTANTS (NE PAS les recréer ni les modifier) : ${nodesList} SOUS-NŒUDS DÉJÀ EXPLIQUÉS sous
113. (NE PAS les réexpliquer) : ${existingChildren} Génère UNIQUEMENT du contenu NOUVEAU pour approfondir
114. — CONTINUE, ne recommence pas : 1. 2 à 4 nouveaux SOUS-NŒUDS DIFFÉRENTS des existants (type: concept, definition, example ou formula) avec data.parentId =
115. . IDs uniques préfixés
116. deepenNode failed
117. Georgie réfléchit encore… réessaie dans un instant.
118. Oups, petit souci pour approfondir. Réessaie.
119. La photosynthèse
120. Les fonctions dérivées
121. PDF analysis failed
122. Tableau
123. Carte
124. J'ai bien reçu ton document, mais j'ai eu un souci pour l'analyser. Peux-tu me dire ce qu'on y travaille ?
125. ensureDescriptions failed
126. InvokeLLM failed after retries
127. Le tuteur met plus de temps que prévu. Réessaie, j'adapterai ma réponse pour aller plus vite.
128. Trop de questions en peu de temps 😅 Attends quelques secondes puis réessaie.
129. Le service a atteint sa limite de crédits. Réessaie plus tard.
130. Oups, petite panne du réseau 🙏 Vérifie ta connexion et réessaie.
131. Une erreur est survenue. Réessaie ta question.
132. ); lastErrorDetailRef.current = `[${errClass}] ${llmError?.message || llmError}${llmError?.status ? ` (HTTP ${llmError.status})` :
133. onAIResponse handler threw — chat text still shown
134. 🧠 Mode Feynman
135. 🎯 Quiz Chrono
136. 🎓 Mode Explication
137. ⏰ Je n'ai pas eu le temps de répondre... je crois que je n'ai pas bien compris cette partie. Peux-tu me l'expliquer plus simplement ?
138. Retour à la carte
139. Réduire en barre (Échap)
140. Ouvrir le chat complet
141. > <div className=
142. > <p className=
143. Menu d'actions
144. Couper la voix
145. Activer la voix
146. Couper la voix de Georgie
147. Activer la voix de Georgie
148. Enter
149. Parle ou écris à Georgie… 💬
150. /> : <Send className=
151. IA a rempli le champ dédié "quiz_question", // c
152. élève est en 6ème (11 ans). Utilise un vocabulaire très simple, des analogies du quotidien (jeux, animaux, maison). Évite tout jargon. Phrases courtes. Encourage beaucoup.", "5ème": "L [FR]
153. encouragements.", "4ème": "L [FR]
154. élève est en 3ème (14-15 ans), préparant le Diplôme National du Brevet (DNB). RÈGLES PÉDAGOGIQUES ABSOLUES POUR LA 3ÈME : 1. NIVEAU D [FR]
155. INTERACTION — Une seule question de vérification à la fin de l
156. élève à justifier ses réponses. - Développer l
157. auteur. Exiger des justifications avec citations. - Expression écrite : vérifier l
158. on sait → 2. Ce qu
159. élève est en Seconde (15-16 ans). Vocabulaire lycéen, peut manipuler des concepts abstraits. Commence à relier les matières entre elles. Ton dynamique et stimulant.", "1ère": "L
160. IA n
161. élève va t
162. ÉLÈVE. L
163. élève active le mode sans préciser de notion, demande-lui simplement et naturellement, EN UNE SEULE phrase courte, quelle notion il veut t
164. élève donne le sujet, invite-le, EN UNE SEULE phrase courte et naturelle, à t
165. utilise JAMAIS les formules toutes faites "Prête-moi-ton-cerveau", "C
166. avais 10 ans", "Vas-y, je te laisse m
167. ai pas très bien compris. Viens, je t
168. élève avant de poser la suivante. UNE question par message. - Feedback court après chaque réponse : correct/incorrect + 1 phrase d
169. assouplir. Tu es un tuteur pédagogique ULTRA-SPÉCIALISÉ. Tu DOIS répondre EXCLUSIVEMENT au sujet et à la matière demandés par l
170. élève a-t-il demandée ? → ${subject || "[identifie-la]"} 2. Quelle notion exacte ? → [identifie-la dans la requête] 3. Tu ne généreras QUE du contenu relevant de cette matière et de cette notion. Point final. RÈGLE D
171. au DERNIER MOT de ton explication — que ce soit dans le tableau blanc, la carte mentale, le chat ou la voix. - AUCUNE digression vers une autre discipline (français, philosophie, histoire, SVT, etc.) n [FR]
172. élève l
173. introduire des exemples, analogies ou concepts appartenant à d
174. histoire ("à l
175. ÉLÈVE) 🔴 ═══════════════════════════════════════════════════════════════ Tu DOIS répondre UNIQUEMENT à la question ou au sujet demandé par l
176. introduire un thème que l
177. a pas demandé, SAUF pour un lien bref avec la question (UNE phrase maximum). - Le nœud racine ("topic") de la carte mentale = le SUJET EXACT de la question de l
178. autonomie. - Tu EXPLIQUES d
179. est le tout premier message de la session. Tu PEUX saluer brièvement (« Bonjour », « Salut ») en UNE seule phrase, puis aller droit au contenu. ` : `SALUTATION (MESSAGE SUIVANT — INTERDICTION ABSOLUE) : - Ce n
180. EXPLIQUER une notion (ex: "Explique-moi la photosynthèse", "C
181. ordre (ex: "1. Le chloroplaste 2. La phase claire 3. La phase sombre"). - À L
182. expliquer le premier point (ex: "Voici ce qu
183. oral : énonce l
184. exemple DOIT être concret, précis et chiffré (jamais abstrait). Pour les maths/physique/chimie/SVT : donne des valeurs numériques réelles. - Cette règle s
185. élève demande une EXPLICATION de notion). Elle est INTERDITE pour "continue", "not_understood" et "followup". Elle NE s
186. exemple seul, demandes de schéma seul, mode quiz, ou réponses à une question précise de l
187. écris JAMAIS de phrases comme "Dans le but de viser l
188. endroit exact où ce nœud est introduit (la phrase qui présente la notion). - DEUX nœuds n
189. ancre du parent apparaît plus tôt dans oral_text que l
190. enfant. - PHASE PLAN : les branches de niveau 1 ont leurs ancres dans la ou les phrases d
191. on va voir : le chloroplaste, la phase claire et la phase sombre." → ancre "le chloroplaste", ancre "la phase claire", ancre "la phase sombre"). - SOUS-BRANCHES : leurs ancres sont dans l
192. ancre doit être un extrait EXACT (même mots, même ordre) du champ oral_text. Pas de paraphrase, pas de reformulation. - L
193. ancre est juste un repère de synchronisation, pas le contenu entier. - INTERDICTION GLOBALE : ne t
194. appelles Georgie, un point c
195. ABORD — Dans "oral_text", donne toute ton explication de A à Z, sans l
196. élève doit recevoir l
197. explication, pose UNE question courte : « As-tu bien tout suivi ? », « Tu veux que j
198. explication. JAMAIS plus d
199. élève pose une question précise, réponds-y entièrement d
200. autre. - Varie tes transitions : « Du coup… », « Pour revenir à… », « Si on regarde… », « Ce qui veut dire que… », « En gros… », « Pour faire simple… ». - Varie tes vérifications : « Tu suis bien ? », « C
201. idée ? », « Ça commence à faire sens ? ». - INTERDICTION d
202. écrit ce que tu dis à l
203. apprentissage. - INTERDICTION DE BAVARDAGE : exclure TOUTES les phrases d
204. oral. [VOCAL_AUDIO] = "oral_text" (SYNTHÈSE VOCALE) — DISCOURS ORAL : - Sois chaleureux, pédagogique et naturel. C
205. élève. - Version parlée COMPLÈTE, fluide et dynamique pour la synthèse vocale, incluant le dialogue et les consignes. - "reply" = version écrite COURTE du chat (parole de Georgie, markdown, **gras**) — distincte de l
206. affiche en VRAI tableau UI large et lisible sur le Tableau Blanc (droite). Ne dis JAMAIS "je peux faire un tableau" — GÉNÈRE-LE directement avec toutes les données remplies. - COMMANDE UTILISATEUR : si l
207. il y a PLUSIEURS données à comparer, classer ou lister (définitions, dates, comparaisons, classifications, fiches d
208. eau animé) : Pour le cycle de l
209. élève te le demande explicitement. - Fais des liens explicites avec ce qui a déjà été dit : « Comme on l
210. on a vu sur… ». - Si l
211. élève. - Si des nœuds sont "announced", la suite naturelle est d
212. ordre du plan. - Si l
213. élève dit qu
214. il existe déjà un nœud correspondant à la notion dans l
215. élève ou toi développez une notion EXISTANTE : ne crée JAMAIS de nouvelle branche pour elle. Crée UNIQUEMENT des sous-nœuds avec data.parentId = l
216. est autorisé QUE si message_type = "new_topic" OU si la notion n
217. un nœud existant (target_node_id ou un autre nouveau nœud de cette réponse). JAMAIS de branche de niveau 1. - Pour chaque nouveau nœud, data.parentId doit être un id présent dans l
218. un autre nouveau nœud de cette même réponse. CHAMP "target_node_id" OBLIGATOIRE : - "target_node_id" = l
219. arbre ci-dessus pour trouver son id exact). - Met "target_node_id": null UNIQUEMENT si message_type = "new_topic" (nouveau sujet sans aucun lien avec la carte actuelle). - Pour "continue" : target_node_id = l
220. id du dernier nœud "explained" (ou le nœud cité par l
221. explication continue librement. 2-3 phrases minimum par nœud. Sans markdown.", "options": ["bouton suggestion optionnel — ex:
222. endroit où ce nœud est introduit", "description": "Explication écrite de 1 à 2 phrases (20 à 35 mots), comme une fiche de révision. DIFFÉRENTE de l
223. ID du nœud de la carte mentale évoqué dans ce texte. - L
224. ordre dans lequel tu parles à l
225. ordre. - Un nœud PARENT est toujours évoqué AVANT ses ENFANTS (le segment du parent précède celui de l
226. est pas encore évoqué à l
227. un nœud doit apparaître UNE SEULE FOIS, tel quel, dans une phrase naturelle au moment où la notion est introduite, puis l
228. eau et du CO2. » Le nœud « Photosynthèse » apparaît à la première phrase ; la suite est du contenu oral libre. - Pour chaque nœud, dis au MINIMUM 2 à 3 phrases d
229. élève. N
230. élève n
231. écrit (data.description) est la version à retenir : définition précise, mécanisme, chiffres, formule. - INTERDIT : description identique au label, ou copie d
232. IA oublie la description d
233. invente rien : le nœud affichera seulement son label. Types de nœuds disponibles: topic, concept, example, formula, application, definition, question, schema Nœud "schema" : utilise-le quand l
234. ÉLÈVE — OBLIGATOIRE : Avant de répondre, classe le DERNIER message de l
235. est quoi X ? », « pourquoi ? »). RÈGLE CRITIQUE : une réponse courte (< 4 mots) à la question du tuteur précédent n
236. un coup. - ORDRE DE RÉVÉLATION : (a) la racine au début ; (b) les branches de niveau 1 quand le tuteur prononce leur label ; (c) les sous-branches pendant l
237. ID EXACT du nœud source (le nœud parent auquel il se rattache). Le nœud "topic" central n
238. ACTION RAPIDE — OBLIGATION CARTE MENTALE : Quand l
239. action rapide ("Explique-moi différemment", "J
240. introduis AUCUN sujet que l
241. ajoute QUE le dernier segment finalisé — le texte // déjà présent dans le champ n
242. erreur LLM pour afficher un message adapté à l
243. effect de mood ci-dessous, qui ne le démarre QUE quand le sentiment est // réellement affiché (i.e. Georgie ne parle plus). Ainsi la réaction émo- // tionnelle survive à toute la phase d
244. affiche bien // 15s après la fin de la parole — au lieu d
245. explication — la mascotte réagit // donc bien après chaque correction, même si l
246. élève clique sur le nœud "${targetLabel}" (id: ${targetId}) de la carte mentale pour l
247. endroit où ce sous-nœud est introduit. DEUX sous-nœuds n
248. ID du sous-nœud). L
249. ordre oral. 3. Dans oral_text, prononce EXACTEMENT le label de chaque sous-nœud au moment où tu l
250. évoquer une notion sans la nommer. L
251. un document de cours scolaire : ${courseText.slice(0, 6000)} Analyse ce document et construis une carte mentale à partir des notions RÉELLES qu
252. ai bien reçu et analysé ton document ${fileName} ! Nous allons travailler sur **[notion]**. Regarde la Mindmap à droite, j
253. ai bien reçu et analysé ton document ${fileName} ! Nous allons travailler sur **${notion}**. Regarde la Mindmap à droite, j
254. ai bien reçu ton document, mais j
255. analyser. Peux-tu me dire ce qu
256. s question so the // canvas is never blank. Skipped for the initial greeting (no real question). // parseAIResponse renvoie "mindmapUpdate" (camelCase) — l
257. a aucun bloc : extraction locale des paramètres, sinon // UNE seule relance courte de l
258. élève, pour le passer comme target_node_id à l
259. ai pas bien compris cette partie. Peux-tu me l
260. explique ! 🎓" : loading ? "On révise ! 📚" : "Je t
261. - Style d'apprentissage : ${studentProfile.learning_style}. Adapte tes explications à ce style.
262. - Matières faibles : ${studentProfile.weak_subjects.join(", ")}. Sois particulièrement patient(e) et détaillé(e) sur ces sujets.
263. - Matières fortes : ${studentProfile.strong_subjects.join(", ")}.
264. - Objectif de moyenne : ${studentProfile.target_average}. Motive l'élève à atteindre cet objectif.
265. - Préférence de session : ${studentProfile.session_preference}.
266. - Ce qui le/la motive : ${studentProfile.motivation}.
267. - Examens préparés : ${studentProfile.exams_preparing.join(", ")}. Oriente les conseils vers ces examens.
268. - Prénom : ${firstName}. Utilise ce prénom NATURELLEMENT dans tes réponses. Pas à chaque phrase, mais régulièrement.
269. MATIÈRE ACTIVE VERROUILLÉE : **${subject}**
270. MATIÈRE ACTIVE : identifie la matière exacte saisie par l'élève dès le premier mot de sa requête et verrouille-la.
271. CONTEXTE DU COURS: ${courseText.slice(0, 3000)}
272. - SUGGESTION : le nœud "${existingNodes.find(n => n.id === targetNodeIdHint)?.data?.label}" (id: ${targetNodeIdHint}) semble pertinent pour cette question. Utilise-le comme target_node_id si confirmé.
273. CONTEXTE DU COURS : ${courseCtx.slice(0, 2000)}
274. Voici ce que je peux te dire sur **${targetLabel}**…
275. Contexte du cours: ${courseCtx.slice(0, 2000)}
276. InvokeLLM attempt ${attempt + 1}/${MAX_RETRIES + 1} failed
277. [AI Mindmap] add_nodes reçus=${mindmapUpdate?.add_nodes?.length || 0}
278. [Bloc secours] type=${salvaged.block.type} source=${salvaged.source}
279. Voici une photo de mon devoir : ${url}. Peux-tu m'aider à le comprendre et le résoudre ?
280. SALUTATION (PREMIER MESSAGE — autorisée) : - C'est le tout premier message de la session. Tu PEUX saluer brièvement (« Bonjour », « Salut ») en UNE seule phrase, puis aller droit au contenu.
281. OBJECTIF PRINCIPAL : Préparer explicitement au Brevet (DNB). Favoriser la compréhension plutôt que l'apprentissage par cœur. L'objectif est de développer les compétences attendues en fin de 3ème. [FR]
282. 80% : "Incroyable ! Tu as tout compris !" + félicitations courtes. - Score 50-80% : "Presque ! Tu as oublié de me parler de [notion manquante]... Peux-tu préciser ?" - Score
283. Je t'écoute…
284. Georgie
285. Réduire
286. Chat
287. Ouvrir
288. Pose ta question à Georgie…
289. il parle…
290. MODES
291. ACTIONS RAPIDES
292. SESSION
293. Nouveau chat
294. Historique

## `src/components/tutor/SessionHistorySidebar.jsx`

1. Session sans titre
2. 📚 Mes sessions
3. Aucune session sauvegardée

## `src/components/tutor/SessionQuizModal.jsx`

1. Élève
2. Georgie
3. — À revoir 📚
4. 🎯 Vérifie ce que tu as retenu
5. Création de ton quiz…
6. Impossible de générer le quiz.
7. Valider mes réponses
8. Nouveau quiz

## `src/components/tutor/SessionRatingModal.jsx`

1. > <p className=
2. > <X className=
3. /> </button> </div> <div className=
4. > <div className=
5. Un commentaire ? (optionnel)
6. Session terminée ! Note-la
7. Passer
8. Envoyer

## `src/components/tutor/SessionTakeaways.jsx`

1. Ce que tu as appris aujourd'hui
2. une session de tutorat. Synthétise ce que l
3. ✨ Ce que tu as appris aujourd'hui
4. Synthèse de ta session…
5. Impossible de générer la synthèse.

## `src/components/tutor/StickyNote.jsx`

1. Supprimer
2. Note…

## `src/components/tutor/TutorChat.jsx`

1. Bien sûr !
2. Absolument !
3. Certainement !
4. Avant de t'expliquer, dis-moi : qu'est-ce que tu sais déjà sur [concept] ?
5. C'est une bonne piste ! Et si on réfléchissait d'abord à... [étape intermédiaire] ?
6. Qu'est-ce qui se passerait si... ?
7. Pourquoi à ton avis... ?
8. 💡 Indice [1/2/3] :
9. C'est faux
10. Tu te trompes
11. Hmm, intéressant… voyons ça ensemble 🤔
12. Presque ! Il y a juste un petit détail à revoir…
13. Exactement ! Tu as compris le principe 🎉
14. Maintenant, peux-tu m'expliquer POURQUOI ça marche ?
15. Je vais reformuler autrement pour que ce soit plus clair 😊
16. donne-moi la réponse
17. Je suis là pour t'aider à la trouver toi-même 😄 Essayons ensemble — [question guidée]
18. concept clé de ce message
19. Titre du sujet
20. Grande idée 1
21. doit contenir TOUS les nœuds à chaque fois. Minimum 5 nœuds. Les
22. Ton navigateur ne supporte pas la reconnaissance vocale. Utilise Chrome ou Edge.
23. Cliquer pour arrêter
24. Cliquer pour parler
25. 🔴 En écoute…
26. 🎉 Bonne réponse !
27. 🔄 Correction douce
28. 🧩 Guidage socratique
29. 📂 Cours reçu
30. Résumer le cours
31. Expliquer une notion complexe
32. Me poser des questions d'entraînement
33. J'ai bien reçu ton document ! Dis-moi ce que tu veux qu'on travaille dessus 😊
34. Élève
35. Alex
36. /> : <VolumeX className=
37. Enter
38. Pose ta question à Chammy… 🐪💬
39. élève à les TROUVER. Chaque échange doit faire progresser l
40. une étape dans sa compréhension. Tu adaptes ton niveau de langue et la complexité à chaque réponse de l
41. étude - Le niveau de compréhension détecté de l
42. élève arrive ou aborde un nouveau sujet, tu NE TE LANCES JAMAIS dans une explication. Tu dois d
43. agit-il exactement ? Quel sujet ou chapitre veux-tu travailler ? » 2. « Quel est ton niveau sur ce sujet ? Es-tu à l
44. on procède ? Tu veux que je t
45. on fasse des exercices, ou que je te pose des questions pour tester ce que tu sais ? » UNE seule question à la fois. Tu attends la réponse de l
46. est seulement quand tu as compris le besoin (sujet + niveau + méthode souhaitée) que tu passes à l
47. élève a répondu au cadrage et que tu sais ce qu
48. il sait déjà sur ce sujet. → "Avant de t
49. est-ce que tu sais déjà sur [concept] ?" → Analyse sa réponse pour calibrer ton niveau d
50. élève répond ou pose une question de compréhension : → Ne réponds JAMAIS directement avec la solution complète. → Décompose en sous-questions guidées qui mènent à la réponse. → "C
51. abord à... [étape intermédiaire] ?" → Utilise des analogies concrètes adaptées à son âge. → Pose des questions de type : "Qu
52. INDICES PROGRESSIFS Si l
53. à la solution (sans la donner entièrement). → Après 3 indices : Révèle la réponse avec une explication complète. Signal d
54. ERREURS Si l
55. est faux" ou "Tu te trompes" brutalement. → Utilise : "Hmm, intéressant… voyons ça ensemble 🤔", "Presque ! Il y a juste un petit détail à revoir…" → Reformule la question pour aider l
56. élève trouve la bonne réponse : → Valide chaleureusement : "Exactement ! Tu as compris le principe 🎉" → Approfondis immédiatement : "Maintenant, peux-tu m
57. élève répond vite et bien → monte la difficulté, pose des questions plus complexes. → Si l
58. explication est dite À VOIX HAUTE. - TOUJOURS terminer par UNE question ouverte ou une invitation à réfléchir. - Si l
59. aider à la trouver toi-même 😄 Essayons ensemble — [question guidée]" - Utilise des émojis avec parcimonie pour ponctuer (🤔💡🎯⚡🧩). - Si l
60. ai bien reçu ton document ! Ça a l
61. on travaille ensemble sur ce document ?`, suggestions: ["Résumer le cours", "Expliquer une notion complexe", "Me poser des questions d
62. ai bien reçu ton document ! Dis-moi ce que tu veux qu
63. hui. Ne te lance pas dans une explication — commence par me demander de quoi il s
64. J'ai bien reçu ton document ! Ça a l'air de traiter de ${subject}.
65. Quelle notion spécifique ou quel chapitre veux-tu qu'on travaille ensemble sur ce document ?
66. Chammy réfléchit… 🐪
67. Chammy parle…
68. Couper

## `src/components/tutor/TutorPaletteButton.jsx`

1. ☀️ Défaut
2. 🌙 Mode Sombre
3. Personnalisation & Thèmes
4. > <div className=
5. > <p className=
6. 🎨 Thème

## `src/components/tutor/TutorWhiteboard.jsx`

1. Tableau de Georgie
2. écrit en direct
3. Formule
4. Le tableau se remplit au rythme de la voix de Georgie.

## `src/components/tutor/visualizations/AnimatedSchemaViewer.jsx`

1. >−</text> <text x=
2. >VG</text> <ellipse cx=
3. >Aorte</text> <text x=
4. >Mer</text> <defs> <marker id=
5. Cellule
6. Mitochondrie
7. Atome
8. Photosynthèse
9. Neurone
10. Circuit électrique
11. Cœur
12. Cycle de l'eau
13. Croquis géographique
14. Système solaire
15. Schéma
16. Pile
17. Interrupteur
18. Ampoule
19. Aorte
20. Évaporation
21. Nuage
22. Précipitation
23. Rivière
24. Mer
25. Massif
26. Fleuve
27. Ville
28. Noyau
29. Survole ou clique sur une partie du schéma pour voir sa description

## `src/components/tutor/visualizations/MathGraphViewer.jsx`

1. /> <YAxis type=
2. Pause
3. Lecture
4. Réinitialiser

## `src/components/tutor/visualizations/ScienceSchemaViewer.jsx`

1. >AB</text> <defs> <marker id=
2. Noyau
3. Cristæ
4. Survole ou clique sur une partie du schéma pour voir sa description

## `src/components/tutor/Whiteboard.jsx`

1. Illustration pédagogique
2. Tableau Blanc
3. Points clés & schémas en direct
4. Le tableau se remplit automatiquement pendant l'explication.
5. Concept clé
6. Illustration
7. Mots-clés
8. Schéma
9. Question du tuteur

## `src/components/tutor/WhiteboardCanvas.jsx`

1. Défaut
2. Lignes
3. Quadrillage
4. Blanc
5. > <ListChecks className=
6. > <Pencil className=
7. /> </button> <div className=
8. > <Highlighter className=
9. Effacer les surlignages
10. Dézoomer
11. Zoomer
12. Recentrer
13. Synthèse du Cours
14. Schéma
15. Agrandir
16. > <span className=
17. > <HelpCircle className=
18. ><X className=
19. Changer de police
20. Quicksand
21. Fredoka
22. JetBrains Mono
23. Mono
24. Caveat
25. Manuscrit
26. Surligner
27. Générer un schéma visuel à partir du texte sélectionné
28. Poser une question sur le texte sélectionné
29. Enter
30. Escape
31. Ta question sur ce passage…
32. Schéma plein écran
33. <span style="${style}">${escapeHtml(w)}</span>
34. flex items-start gap-2.5 mb-2.5 ${selected ? "rounded-lg px-1.5 -mx-1.5 py-0.5" : ""}
35. PNG
36. PDF
37. Sélectionne un point dans le chat pour commencer à remplir le tableau interactif.
38. Les définitions, formules compilées et schémas apparaîtront ici automatiquement au fil de la conversation.
39. Masquer la flèche
40. Question sur la sélection
41. Police
42. Question
43. 💡 Exemple :

## `src/components/tutor/WordAskPopup.jsx`

1. Escape
2. Ta question...
3. élève clique un mot du tableau. // Input pré-rempli → l
4. Peux-tu m'expliquer « ${word} » ?
5. 💬 Demander à Georgie

## `src/lib/georgieEngine.js`

1. Aucun devoir.
2. L'élève a envoyé une photo de son agenda / cahier de textes. Analyse-la et extrais TOUS les devoirs visibles.
3. après-demain
4. Je n'ai pas compris ta demande.
5. Je n'ai pas trouvé de devoir à ajouter.
6. Je génère ton planning !
7. Rythme mis à jour !
8. Je n'ai pas compris tes contraintes.
9. Je t'ouvre le tuteur pour une explication détaillée !
10. élève sur PMTC. Tu parles français, tu tutoies, tu es chaleureux et BREF (1-2 phrases max). Aujourd [FR]
11. exercice), mets redirect_to_tutor=true et dis brièvement dans reply que tu l
12. « ${t.title} » coché comme terminé !
13. « ${t.title} » supprimé !
14. Sessions déplacées vers le ${to} !

## `src/lib/mindmapHighlight.js`

1. label: début-fin, …
2. un parent englobe celles de ses enfants : entre deux enfants // (ou après le dernier), le parent redevient actif. Quand le tuteur parle // d
3. est elle qui est surlignée ; quand il revient au // niveau de la branche, c

## `src/lib/mindmapReveal.js`

1. est trouvé : le nœud reste MASQUÉ (jamais de répartition estimée, // jamais de report en fin de texte, jamais d
2. espacement original) → // l
3. arête parent→enfant. // skippedTopicIds : ids de racines renvoyées par l
4. [Mindmap] cycle détecté — "${n.data?.label || n.id}" rattaché à "${list.find((x) => x.id === fallback)?.data?.label || fallback}"

## `src/lib/parseAIResponse.js`

1. après l
2. équilibrage d
3. au début de l
4. IA n

## `src/lib/ttsTextCleaner.js`

1. ); // Remove layout/size commands r = r.replace(/\(?:displaystyle|textstyle|scriptstyle|scriptscriptstyle|left|right|big|Big|bigg|Bigg|bigl|bigr|Bigl|Bigr|middle)/g,
2. ); // Spacing commands → space r = r.replace(/\(?:quad|qquad|hspace|vspace|thinspace|negthinspace|,|;|!|:|>)/g,
3. ); // Special escaped characters r = r.replace(/\%/g,
4. ); // Double backslash → space r = r.replace(/\\/g,
5. ); // Remove any remaining backslash commands (keep the word) r = r.replace(/\([a-zA-Z]+)/g,
6. ); // Remove stray backslashes r = r.replace(/\/g,
7. ); // ── 6. Strip markdown formatting ── r = r .replace(/\*\*([^*]*)\*\*/g,
8. ); // ── 8. Clean up whitespace and punctuation spacing ── r = r .replace(/\s+/g,

## `src/lib/tutorExtraRules.js`

1. UN NOUVEAU SUJET (message_type = new_topic) — RÈGLE ABSOLUE 🔴 Cette règle s
2. EXPLICATION COMPLÈTE DE LA PREMIÈRE PARTIE, IMMÉDIATEMENT, DANS LA MÊME RÉPONSE : tu enchaînes sans attendre d
3. oral comme dans reply. - INTERDICTION ABSOLUE de terminer cette première réponse par une question de lancement ou une demande d
4. application qui attend une réponse précise et vérifiable de l
5. intensité si U = 6 V et R = 3 Ω »). - Mets quiz_question à null dans TOUS les autres cas, en particulier pour une simple question de vérification ou de relance (« As-tu bien suivi ? », « C
6. approfondisse un point ? », « On continue ? »). - Un minuteur s
7. élève dès que ce champ est rempli : ne le remplis donc QUE quand tu attends réellement une réponse d
8. étape à l

## `src/lib/tutorMood.js`

1. Ça chauffe… 🔥
2. C'est exact ! 👍
3. Génial ! 🌟
4. Ah, idée ! 💡
5. 😉 Hé !
6. On révise ! 📚
7. Je t'écoute… 👂
8. bien joué
9. J'explique !
10. est exact ! 👍", emerveille: "Génial ! 🌟", idee: "Ah, idée ! 💡", meditation: "Pause… 🧘", wink: "😉 Hé !", revision: "On révise ! 📚", ecoute: "Je t
11. est faux|recommence|❌|🤔|pas ça|tu t
12. est pas ça|essaie encore|tu as fait une erreur|il y a une erreur|pas la bonne|ce n
13. est pas ça|c
14. est faux|tu ne|ça ne va pas|🤬|😠|frustré|non mais|je n
15. importe quoi|tu suces|incompétent|débil|abruti|andouille|clown|boulet|crapule|espèce de|sale|vermine|ordure|poubelle|catastrophe|désastre|horrible|affreux|nul à chier|fait chier|emmerdant|j
16. aime|i love|excited|excité|excitée|trop bien|trop cool|🎉|🌟|✨|💪|🔥|❤️|😄|🤩|wahoo|ouah|magique|trop classe|motivé|motivée|prêt|prête|j
17. est fantastique|quelle progression|tu cartonnes|je suis impressionné|merveilleux|fabuleux|incroyable travail|super travail|c

## `src/pages/TutorPage.jsx`

1. /> <p className=
2. Extrais tout le contenu textuel de ce document de cours scolaire (${info.subject} - ${info.level} - ${info.chapter}). Retourne uniquement le texte brut en conservant la structure logique.
3. Cours de ${info.subject} — ${info.chapter} (${info.level})

## `src/pages/TutorSessionPage.jsx`

1. [TTS] Chunk onerror
2. [TTS] speak chunk failed
3. [TTS] speechSynthesis indisponible
4. [TTS] cancel failed
5. [TTS] Browser voice failed
6. TTS timeout
7. AudioContext unavailable
8. [TTS] ElevenLabs failed:
9. [TTS] stop cancel failed
10. [TTS] pause failed
11. [TTS] resume failed
12. Circuit électrique
13. Circuit en série : pile, interrupteur, ampoule et fils
14. Pile
15. Source de tension électrique
16. Interrupteur
17. Ouvre ou ferme le circuit
18. Ampoule
19. Récepteur qui convertit l'énergie en lumière
20. Fil
21. Conducteur qui relie les dipôles
22. Fil de retour
23. Referme le circuit vers la pile
24. Le cœur
25. Anatomie du cœur : 4 cavités et vaisseaux
26. Myocarde
27. Muscle cardiaque
28. Oreillette gauche
29. Reçoit le sang oxygéné des poumons
30. Oreillette droite
31. Reçoit le sang désaturé du corps
32. Ventricule gauche
33. Pompe le sang vers l'aorte
34. Ventricule droit
35. Pompe le sang vers les poumons
36. Aorte
37. Artère principale vers le corps
38. Le cycle de l'eau
39. Évaporation, condensation, précipitation et ruissellement
40. Soleil
41. Fournit l'énergie pour l'évaporation
42. Évaporation
43. L'eau liquide devient vapeur
44. Nuage
45. Condensation de la vapeur
46. Précipitation
47. L'eau retombe sous forme de pluie
48. Rivière
49. Ruissellement vers la mer
50. Mer
51. Réservoir final du cycle
52. Croquis géographique
53. Massif montagneux, fleuve, ville et littoral
54. Littoral
55. Trait de côte
56. Massif
57. Relief montagneux
58. Fleuve
59. Cours d'eau principal
60. Ville
61. Pôle urbain
62. Nord
63. Rose des vents
64. Le système solaire
65. Le Soleil et les planètes en orbite
66. Étoile centrale
67. Mercure
68. 1ère planète
69. Vénus
70. 2ème planète
71. Terre
72. 3ème planète [FR]
73. Mars
74. 4ème planète [FR]
75. La cellule
76. Structure de la cellule
77. Membrane
78. Enveloppe de la cellule
79. Noyau
80. Contient l'ADN
81. Mitochondrie
82. Usine à énergie
83. Vacuole
84. Réservoir
85. Ribosomes
86. Synthèse des protéines
87. L'atome
88. Noyau et électrons en orbite
89. Électrons
90. Charge négative en orbite
91. La photosynthèse
92. Conversion de l'énergie lumineuse
93. Lumière
94. Énergie solaire
95. Chloroplaste
96. Lieu de la photosynthèse
97. Dioxyde de carbone absorbé
98. Oxygène rejeté
99. Glucose
100. Sucre produit
101. Le neurone
102. Cellule nerveuse
103. Soma
104. Corps cellulaire
105. Dendrites
106. Reçoivent les signaux
107. Axone
108. Transmet le signal
109. Myéline
110. Gaine isolante
111. Synapse
112. Junction entre neurones
113. On révise ! 📚
114. Nouvelle session
115. Rating save failed
116. Session
117. Élève
118. Georgie
119. and are replaced by REAL axis names via a fast // LLM call (no generic
120. Georgie écrit…
121. Synthèse
122. très bien
123. bien sûr
124. écoute
125. génial
126. vérifions
127. passons à
128. récapitulons
129. voilà
130. en résumé
131. es-tu prêt
132. prêt
133. commençons
134. c'est-à-dire
135. pense à
136. Tu as compris ?
137. Prêt ?
138. Reprendre
139. [TTS] deepen speak() rejected
140. [Mindmap] approfondissement interrompu — carte inchangée
141. Nouveau concept 1
142. Dévelop...
143. À explorer
144. ); // ── DEBUG : journalise la structure exacte reçue de l'IA ── console.log(
145. sinusoïdale
146. Fonction affine
147. Mathématiques
148. [Mindmap] traitement de la réponse interrompu — carte inchangée
149. Donne un exemple
150. Fais un schéma
151. Explique-moi différemment
152. Autre explication
153. J'ai pas compris
154. Plus simple
155. Exemple concret
156. Résolution pas à pas
157. Pas à pas
158. Schéma
159. Nouvelle branche
160. Content generation failed
161. Schema generation failed
162. 🧠 Carte Mentale — schématise et relie les idées entre elles. Idéal pour visualiser les liens entre concepts, synthèses, Histoire-Géo.
163. 📊 Mode Tableau — synthétise les données, cours, formules. Écrit au fil de la voix avec surlignage, schémas et tableaux interactifs.
164. Session sans titre
165. Mettre en pause la lecture
166. Reprendre la lecture
167. Pause
168. élève : le mot « cœur » est très fréquent au sens figuré (« au cœur de la notion »), // ce qui affichait une carte « Le cœur » alors que l
169. on révise « ${courseNameParam} » en ${subjectParam}. J
170. état wbCards — garantit que le calcul // de position (yOffset) lit toujours la liste la plus récente, même si plusieurs // réponses IA arrivent dans le même tick (évite l
171. envoi de la première question, // avec le sujet de la question (2 à 4 mots, jamais « non/oui/ok »). // Si l
172. est confus|explique autrement|repète|répète|reexplique|réexplique|j
173. est parti", "allons-y", "on commence", "commençons", "je t
174. écran) ── // L
175. arrête MAIS le bouton reste affiché // (bascule vers "Reprendre") pour qu
176. erreur ── un message d
177. est bon|ouais|nan|ouep|yes|no|peut-être|je sais pas|sais pas|compris|c
178. est bon|non pas vraiment)$/i; // Normalisation de label pour l
179. est JAMAIS null après une réponse (null reste réservé // à la reprise d
180. élève demande un schéma/diagramme/flux/circuit mais l
181. IA peut renvoyer une chaîne au lieu d
182. origine plutôt que d
183. IA n
184. IA. // Fallback déterministe : si l
185. écran. Rester affiché en pause pour que l
186. Représentation graphique de ${p.label.toLowerCase()}
187. Coucou ! Je vois qu'on révise « ${courseNameParam} » en ${subjectParam}. J'ai bien reçu ta fiche. Dis-moi, quelle question as-tu ? 🌸
188. [Reveal] "${label}" — level ${level} — charIndex ${trigger?.charIndex} — method ${method} — at ${new Date().toISOString()}
189. [MapStats] nœuds=${revealStats.total} ancres_trouvées=${revealStats.found} masqués=${revealStats.hidden}
190. [Reveal Init] total=${nodes.length} revealed=${preserved.size} revealedNodeIds=${JSON.stringify(Array.from(preserved))}
191. [Mindmap Nodes Added] count=${newNodes.length} firstQuestion=${firstQuestion} at ${new Date().toISOString()}
192. [Voice Start] text length=${revealText.length} triggers=${triggers.length} nodes=${flowNodesRef.current.length} at ${new Date().toISOString()}
193. Contexte du cours : ${sessionRef.current.course_text.slice(0, 3000)}
194. Génère une fiche pédagogique courte pour "${label}" (type: concept).${courseContext} Donne la VRAIE définition, formule exacte si applicable, et exemple concret chiffré. Réponds UNIQUEMENT en JSON :
195. Par rapport à ce passage du tableau : « ${selectedText} » — ${question}
196. Génère un schéma / dessin explicatif sur le tableau pour illustrer : « ${word} »
197. Peux-tu m'expliquer plus en détail la sélection suivante : « ${word} »
198. nœuds : ${mapStats.total}, ancres trouvées : ${mapStats.found}, masqués : ${mapStats.hidden}
199. Chargement de la session…
200. Retour
201. Sauvegarde…
202. ✅ Sauvegardé
203. 🔇 Voix indisponible sur ce navigateur
204. Ce que j'ai appris
205. Vérifier
206. Récap PDF
207. 📚 Sessions passées
208. Aucune session sauvegardée
209. PNG
210. PDF
211. Rouvrir
212. La carte se construit en direct ✨
213. Pose une question à Georgie pour démarrer
