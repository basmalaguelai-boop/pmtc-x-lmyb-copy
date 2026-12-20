# 09 — Outils — calculatrice, géométrie, formules, Python

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/calculatrice/CalcMenuView.jsx`

1. 'JetBrains Mono', monospace
2. JetBrains Mono

## `src/components/calculatrice/MatrixView.jsx`

1. > <div className=
2. > <span className=
3. /> </span> <p className=
4. > <ChevronLeft className=
5. /> Quitter </button> </div> <div className=
6. Matrices — TI-83 Premium CE
7. Quitter
8. ✏️ Éditer
9. 🔢 Opérations
10. Matrice :
11. Lignes :
12. Colonnes :
13. Modifie les valeurs directement. Dimensions 1×1 à 10×10.
14. Matrice singulière — pas d'inverse
15. ERR

## `src/components/calculatrice/ModeMenuView.jsx`

1. 'JetBrains Mono', monospace

## `src/components/calculatrice/NotionModal.jsx`

1. Simulateur TI
2. embed. // Sinon renvoie l
3. Tutoriel pas-à-pas · multi-modèles
4. Étapes à suivre

## `src/components/calculatrice/PrgmEditView.jsx`

1. Inter
2. ↑↓ lignes · ENTRER = nouvelle ligne · 2nd+mode = QUIT

## `src/components/calculatrice/PrgmMenuView.jsx`

1. EXEC
2. EDIT
3. NEW
4. Inter
5. Nom du programme:
6. Tapez le nom (A-Z, 0-9) puis ENTRER
7. Aucun programme.
8. Aller dans NEW pour en créer un.

## `src/components/calculatrice/PrgmRunView.jsx`

1. PRGM
2. exécution — output du programme, ou attente d
3. Inter
4. Exécution…
5. — PAUSE — ENTRER pour continuer

## `src/components/calculatrice/PythonView.jsx`

1. HELLO
2. Bonjour !
3. Python sur TI-83 !
4. DESSIN
5. COURBE
6. STATS
7. Moyenne:
8. Min:
9. Max:
10. Histogramme gaussien
11. [TI-Python] Preamble failed
12. ✓ Exécution terminée (pas de sortie)
13. Prêt à charger
14. Chargement de l'interpréteur…
15. Interpréteur prêt
16. Erreur de chargement
17. /> : <Play className=
18. > <Terminal className=
19. > <ImageIcon className=
20. /> Écran 320×240 </p> <div className=
21. > <p className=
22. Hello!
23. Python — TI-83 Premium CE
24. Quitter
25. Scripts
26. Nouveau
27. Supprimer
28. Nom :
29. Effacer
30. Console
31. Écran 320×240
32. Modules TI :

## `src/components/calculatrice/SeqTableView.jsx`

1. RADIAN
2. ERR
3. Inter
4. 1fr repeat(${seqs.length}, 1fr)

## `src/components/calculatrice/SequenceEditorView.jsx`

1. Inter
2. TYPE:
3. ↑↓ naviguer · ←→ curseur/type · entrer valider

## `src/components/calculatrice/StatEditView.jsx`

1. Inter

## `src/components/calculatrice/StatMenuView.jsx`

1. 1:1-Var Stats
2. 2:2-Var Stats
3. EDIT
4. CALC
5. Inter
6. ← → changer de colonne

## `src/components/calculatrice/StatResultView.jsx`

1. Inter

## `src/components/calculatrice/TI83Simulator.jsx`

1. FORMAT
2. A-lock
3. ALPHA
4. xMidYMid meet
5. ERR
6. Xmin
7. Xmax
8. Ymin
9. Ymax
10. TABLE
11. Disp "TABLE DE 7"
12. End
13. SOMME
14. FACTOR
15. Disp "ENTIER N:"
16. Input N
17. AUCUNE FONCTION
18. ERR: AUCUN ZÉRO
19. Zero
20. ERR: AUCUNE INTERSECTION
21. Intersection
22. ERR: AUCUN MINIMUM
23. Minimum
24. ERR: AUCUN MAXIMUM
25. Maximum
26. NON DISPONIBLE
27. L1 TRIÉE ↑
28. L1 TRIÉE ↓
29. L1 EFFACÉE
30. RESET
31. LISTES VIDES
32. DONNÉES INSUFF.
33. ); else setScreenMode(
34. DRAW
35. NEW
36. EDIT
37. CALC
38. Inter
39. exécution d
40. 1px solid ${st.border}
41. 1px solid ${LCD_DARK}
42. 1fr repeat(${active.length}, 1fr)
43. FENÊTRE
44. TI-83 Premium CE Python
45. Texas Instruments
46. ↑↓ pour changer de ligne · entrer pour valider
47. IDE Python ci-dessous ↓
48. Éditeur ci-dessous ↓
49. 🐍 Python App — IDE ci-dessous
50. 📊 Matrices — Éditeur ci-dessous
51. TEXAS INSTRUMENTS
52. Simulateur TI-83 Premium CE Édition Python —
53. éditeur ·
54. fenêtre ·
55. statistiques. Clavier physique supporté.

## `src/components/formulas/BookCover.jsx`

1. FORMULES
2. 'Playfair Display', serif
3. Cinzel
4. Playfair Display

## `src/components/formulas/BookSummary.jsx`

1. 1.5px solid ${cat.color}

## `src/components/formulas/CategorySpread.jsx`

1. Voir en liste
2. Fermer la liste
3. Voir les formules en liste
4. 'Playfair Display', serif
5. Retour au sommaire
6. Playfair Display
7. Chargement 3D…

## `src/components/formulas/FormulaCalculator.jsx`

1. Longueur
2. > <p className=
3. > <Calculator className=
4. /> Calculateur interactif </p> <div className=
5. > <label className=
6. > <Input type=
7. Valeur de ${sym}
8. Calculateur non disponible pour cette formule.
9. Calculateur interactif
10. Calculer
11. 📋 Raisonnement :

## `src/components/formulas/FormulaCard.jsx`

1. Mathématiques
2. 6ème [FR]
3. 5ème [FR]
4. 4ème [FR]
5. 3ème [FR]
6. 1ère
7. Réduire
8. Fiche complète
9. Calculer
10. Mode d'emploi
11. Légende & Unités

## `src/components/formulas/FormulaDetailModal.jsx`

1. Mathématiques
2. 6ème [FR]
3. 5ème [FR]
4. 4ème [FR]
5. 3ème [FR]
6. 1ère
7. Terminale [FR]
8. Fermer
9. Masquer le calculateur
10. Calculer avec unités SI
11. une formule : regroupe TOUTE l
12. Quand utiliser cette formule
13. Légende & Unités
14. Le savais-tu ?

## `src/components/formulas/FormulaExample.jsx`

1. Énoncé concret d'examen avec de vraies valeurs numériques
2. 4 à 6 étapes de résolution rédigées, chacune montrant un calcul
3. Phrase de réponse finale avec unité
4. Mathématiques
5. mathématiques
6. Réponse vide
7. Impossible de générer l'exemple. Réessaie.
8. application pour une formule du répertoire. // Génère à la demande (via InvokeLLM, modèle rapide) un énoncé d
9. unité. Sois précis et pédagogique. - "finalAnswer" : une phrase de réponse complète et formulée (avec l
10. 3px solid ${accent}
11. 1.5px solid ${accent}44
12. Voir un exemple d'application
13. Rédaction d'un exemple concret…
14. Réessayer
15. Énoncé
16. Résolution pas à pas
17. Réponse finale
18. Générer un autre exemple

## `src/components/formulas/LivingBook.jsx`

1. Page précédente
2. Page suivante
3. ArrowLeft
4. ArrowRight
5. Clique pour ouvrir le livre

## `src/components/formulas/SommairePage.jsx`

1. SPC
2. Maths
3. 'Playfair Display', serif
4. Mathématiques
5. Physique-Chimie
6. Playfair Display

## `src/components/formulas/three/Category3DStage.jsx`

1. objet 3D flotte au-dessus de la page gauche, tourne lentément, // se laisse tourner au glisser (reprise auto après 3 s), et amène le point cliqué // face caméra avant d

## `src/components/formulas/three/FormulaPoints.jsx`

1. objet. Étiquette HTML face caméra, estompée // quand le point passe derrière l
2. 1.5px solid ${color}

## `src/components/formulas/three/StageFallback.jsx`

1. Voir en liste

## `src/components/formulas3d/ShapeObject.jsx`

1. objet 3D d
2. électron en orbite (pour l

## `src/components/python/CodeEditor.jsx`

1. None
2. >${esc(comment)}</span>`; else if (str) out += `<span style=
3. >${esc(str)}</span>`; else if (num) out += `<span style=
4. >${esc(word)}</span>`; else if (BUILTINS.includes(word)) out += `<span style=
5. Tab

## `src/components/python/CorrectionCompare.jsx`

1. > <div className=
2. > <X className=
3. /> <span className=
4. >Mon Code</span> </div> <div className=
5. > <Check className=
6. > <Info className=
7. /> <p className=
8. > <span className=
9. flex items-start gap-2 px-3 py-0.5 font-code text-xs leading-relaxed ${ status === "del" ? "bg-rose-500/15" : status === "ins" ? "bg-emerald-500/15" : "" }
10. Mon Code
11. Pourquoi c'est la bonne réponse :

## `src/components/python/ExercisePanel.jsx`

1. Retour au cours
2. Consigne de l'exercice

## `src/components/python/LessonPanel.jsx`

1. Le cours
2. Mini-Quiz de validation
3. Quiz validé — tu peux passer à l'exercice !
4. Suivant : Passer à l'exercice
5. Réussis le mini-quiz pour déverrouiller l'exercice.

## `src/components/python/PythonTerminal.jsx`

1. Terminal Python
2. Exécuter
3. $ Clique sur ▶️ Exécuter pour lancer ton code.

## `src/lib/calculatorNotions.js`

1. Calculatrice
2. Texas Instruments
3. Simulateur TI
4. Équations
5. Résoudre une équation du premier ou second degré directement à la machine, sans erreur de calcul.
6. Ouvre le menu des équations.
7. Saisis les coefficients a, b et c.
8. La machine affiche les solutions exactes.
9. EXE
10. Passe en mode numérique pour une valeur approchée.
11. NumWorks
12. Casio
13. Statistiques

## `src/lib/formulaBookCategories.js`

1. Formules
2. Calcul & Arithmétique
3. Mathématiques
4. Algèbre
5. Suites
6. Géométrie
7. Théorèmes
8. Trigonométrie
9. Probabilités
10. Mécanique & Mouvement
11. SPC
12. Énergie & Thermodynamique
13. Électricité
14. Chimie
15. Atomes & Nucléaire
16. Loi d'Ohm
17. Énergie cinétique
18. Énergie potentielle de pesanteur
19. Poids d'un objet

## `src/lib/geometryExercises.js`

1. Symétrie Axiale
2. 6ème [FR]
3. Construire le symétrique d'une figure par rapport à un axe
4. Effectue la symétrie axiale du triangle ABC par rapport à la droite (d). Construis le triangle A'B'C'.
5. Chaque point et son symétrique sont à égale distance de l'axe, sur la perpendiculaire à l'axe.
6. .", hint: "Chaque point et son symétrique sont à égale distance de l
7. outil Équerre 📐 dans la barre d
8. équerre pour aligner son côté le plus long sur la droite (d).", "Utilise le cercle de rotation (en bout) pour ajuster l
9. équerre le long de (d) jusqu
10. autre côté touche le point A.", "Sélectionne le Crayon ✏️ et trace la perpendiculaire passant par A.", "Prolonge la droite de l
11. équerre a un angle droit (90°). Pose le grand côté sur (d), l
12. équerre avec le cercle vert en bout si elle n
13. il atteigne la droite (d).", "Clique sur « Tracer le long de l
14. est A
15. abord la distance du point à l
16. elle relie A
17. .", "Clique sur « Tracer le long de l
18. ].", "Répète pour [B
19. ].", ], hint: "💡 La règle trace des segments droits. Place-la entre deux points et clique sur « Tracer ». Vérifie que AB = A
20. axe de symétrie est vertical : les distances horizontales à l
21. et B
22. à la droite (d).", "Clique sur « Tracer » pour marquer la distance.", "Place la pointe sur (d) et trace l
23. autre côté pour trouver A
24. doit être à 150px de l
25. pour former [A
26. ].", subSteps: [ "Sélectionne la Règle 📏.", "Place la règle pour relier A
27. ].", ], hint: "💡 Le segment [A
28. (550,400). Le segment [A
29. un point M par rapport à O est le point M
30. outil » pour dessiner la droite (AO).", "Prolonge la droite de l
31. autre côté de O, à la même distance : OA = OA
32. à O.", "Clique sur « Tracer » pour marquer la distance AO.", "Place la pointe sur O, trace l
33. autre côté → intersection avec (AO) = A
34. ]. Donc OA = OA
35. et C
36. image du triangle ABC par la translation qui transforme M en M
37. donne la direction et la longueur du déplacement.", hint: "La translation déplace tous les points de la même distance, dans la même direction et le même sens que le vecteur MM
38. a pour composantes (100, -100) : décale de 100px vers la droite et 100px vers le haut.", subSteps: [ "Observe M(100, 450) et M
39. se calcule par (xM
40. à (300+100, 400-100) = (400, 300).", "Place B
41. à (350+100, 320-100) = (450, 220).", ], hint: "💡 Ajoute le vecteur (100, -100) aux coordonnées de chaque point : x
42. ] doit être parallèle à [AB] et de même longueur.", ], hint: "💡 La translation conserve les longueurs et les angles. Le triangle image est identique à l
43. image du triangle ABC par la rotation de centre O et d
44. une montre).", hint: "Pour une rotation de 90° : x
45. à A.", "Note cette distance : OA = √(100² + 80²) ≈ 128.", "Répète pour OB et OC.", ], hint: "💡 Dans une rotation, la distance au centre est CONSERVÉE. OA = OA
46. angle 90° sur le rapporteur.", "Sélectionne le Point 📍 et place A
47. (580, 230).", ], hint: "💡 Sens direct = sens inverse des aiguilles. La formule pour 90° autour de O(xO, yO) : x
48. hypoténuse et le côté adjacent à l
49. hypoténuse est le côté opposé à l
50. angle droit", instruction: "L
51. équerre).", subSteps: [ "Observe la figure : [AB] est horizontal, [AC] est vertical.", "L
52. Équerre 📐.", "Place l
53. angle droit.", "L
54. hypoténuse est TOUJOURS le côté opposé à l
55. angle droit est en A → l
56. hypoténuse ✓", "Calcule BC = √(AB² + AC²) = √(300² + 200²) = √130000 ≈ 360.6.", ], hint: "💡 L
57. hypoténuse).", subSteps: [ "L
58. angle. À l
59. hypoténuse, donc [BA] = [AB] est l
60. angle B̂ ≈ 33.7°.", subSteps: [ "Formule : cos(B̂) = côté adjacent / hypoténuse.", "cos(B̂) = AB / BC = 300 / 360.6 ≈ 0.832.", "Pour trouver l

## `src/lib/pythonCurriculum.js`

1. Les Variables
2. Qu'est-ce qu'une variable ?
3. Une variable est une boîte qui stocke une valeur. Tu lui donnes un nom, puis tu lui assignes une valeur avec le signe =.
4. Léa
5. Afficher avec print()
6. La fonction print() affiche du texte ou la valeur d'une variable. Les textes s'écrivent entre guillemets " ".
7. Bonjour
8. Quel symbole permet d'assigner une valeur à une variable ?
9. Entre crochets [ ]
10. Avec un #
11. Crée une variable `age` qui vaut 14.
12. Affiche exactement : J'ai 14 ans (en utilisant print et la variable).
13. Utilise une virgule dans print : print("J'ai", age, "ans").
14. Les virgules ajoutent automatiquement un espace.
15. Déclare la variable sans guillemets : age = 14
16. Dans print, utilise le nom age (sans guillemets).
17. Assemble avec des virgules : print("J'ai", age, "ans")
18. J'ai
19. On stocke 14 dans age (sans guillemets), puis print assemble le texte et la variable avec des virgules → J'ai 14 ans.
20. Pas de guillemets autour d'une variable ! Écris juste : age = 14
21. Crée `prix = 5` et `quantite = 3`.
22. Calcule `total = prix * quantite`, puis affiche total.
23. Le calcul se fait avec les noms des variables : total = prix * quantite.
24. Affiche avec print(total).
25. Crée prix = 5 et quantite = 3.
26. Calcule total = prix * quantite.
27. Affiche print(total).
28. prix * quantite = 5 * 3 = 15, stocké dans total puis affiché.
29. Utilise les noms des variables (sans guillemets) pour le calcul : total = prix * quantite
30. Crée `nom = "Léa"` et `pointure = 39`.
31. Affiche exactement : Léa chausse du 39
32. Léa chausse du 39
33. Assemble avec des virgules : print(nom, "chausse du", pointure).
34. Les virgules ajoutent les espaces automatiquement.
35. Crée nom = "Léa" (texte entre guillemets) et pointure = 39 (nombre).
36. Assemble avec print(nom, "chausse du", pointure).
37. print assemble le texte "Léa", "chausse du" et la valeur 39 → Léa chausse du 39.
38. Assemble texte et variables avec des virgules : print(nom, "chausse du", pointure)
39. Les Conditions
40. Une condition exécute du code seulement si un test est vrai. On termine la ligne du if par deux-points : et on indente (4 espaces) le bloc.
41. Reçu
42. Refusé
43. elif (= else if) ajoute des cas intermédiaires entre if et else.
44. Très bien
45. Que doit-on mettre à la fin de la ligne if ?
46. Un point-virgule ;
47. Deux-points :
48. Une virgule ,
49. Rien
50. Comment indente-t-on le bloc d'un if ?
51. Avec 4 espaces (ou une tabulation)
52. Sans indentation
53. Avec un tiret
54. La variable `note` vaut déjà 12.
55. Affiche "Reçu" si note >= 10, sinon "Refusé".
56. note = 12 # Écris ta condition if / else
57. Utilise : if note >= 10: ... else: ...
58. N'oublie pas l'indentation (4 espaces) devant print.
59. Écris if note >= 10: avec les deux-points.
60. Indente et écris print("Reçu").
61. Ajoute else: puis print("Refusé").
62. 12 >= 10 est vrai, donc le bloc du if affiche « Reçu ».
63. N'oublie pas les deux-points ':' à la fin du if et l'indentation (4 espaces) du print.
64. La variable `note` vaut déjà 8.
65. note = 8 # Écris ta condition if / else
66. Avec note=8, la condition note >= 10 est fausse.
67. C'est donc le bloc else qui s'exécute.
68. Écris if note >= 10: puis print("Reçu").
69. Avec note=8, c'est le else qui s'affiche.
70. 8 >= 10 est faux, donc le bloc else affiche « Refusé ».
71. Avec note=8, la condition est fausse : c'est le bloc else qui doit afficher Refusé.
72. `temperature` vaut déjà 35.
73. temperature = 35 # Écris if / elif / else
74. Chaud
75. Commence par if temperature >= 30:.
76. Ajoute elif temperature >= 15: pour le cas intermédiaire.
77. if temperature >= 30: → print("Chaud").
78. elif temperature >= 15: → print("Doux").
79. Doux
80. Froid
81. 35 >= 30 est vrai, donc on affiche « Chaud » (le elif et le else ne sont pas testés).
82. Ajoute elif temperature >= 15: entre le if et le else pour les cas intermédiaires.
83. Les Boucles
84. La boucle for
85. for répète une action un nombre de fois. range(1, 6) génère 1,2,3,4,5.
86. while répète tant qu'une condition est vraie. Attention aux boucles infinies !
87. Que produit range(1, 6) ?
88. Quel mot-clé crée une boucle qui se répète tant qu'une condition est vraie ?
89. Affiche les nombres de 1 à 5, chacun sur sa ligne.
90. Utilise for i in range(1, 6):.
91. Indente et écris print(i).
92. range(1, 6) donne 1 à 5 ; print(i) affiche chaque valeur sur sa ligne.
93. Utilise range(1, 6) (qui donne 1,2,3,4,5) et indente print(i) sous le for.
94. Affiche les doubles de 1 à 4 : 2, 4, 6, 8 (un par ligne).
95. Dans la boucle, calcule i * 2.
96. Utilise for i in range(1, 5):.
97. Indente et écris print(i * 2).
98. Pour i = 1,2,3,4 on affiche i*2 → 2,4,6,8.
99. Dans la boucle, calcule et affiche i * 2 : print(i * 2).
100. Avec une boucle while, affiche 0, 1, 2 (un par ligne).
101. Initialise n = 0.
102. Tant que n <= 2, affiche n puis n = n + 1.
103. n vaut 0,1,2 puis 3 (sortie) ; on affiche 0,1,2.
104. Pense à incrémenter n = n + 1 dans la boucle pour éviter une boucle infinie.
105. Les Fonctions
106. Définir une fonction
107. Appeler une fonction
108. On appelle la fonction avec son nom suivi des arguments entre parenthèses.
109. Salut
110. Quel mot-clé définit une fonction ?
111. Quel mot-clé renvoie un résultat depuis une fonction ?
112. Écris une fonction `carre(x)` qui renvoie x * x.
113. Affiche carre(4).
114. def carre(x): # renvoie x * x # Affiche carre(4)
115. En dehors : print(carre(4)).
116. En dehors, écris print(carre(4)).
117. carre(4) renvoie 4*4 = 16, affiché par print.
118. Écris une fonction `double(x)` qui renvoie x * 2.
119. Affiche double(7).
120. def double(x): # renvoie x * 2 # Affiche double(7)
121. En dehors, écris print(double(7)).
122. Écris une fonction `saluer(nom)` qui renvoie "Bonjour " + nom.
123. Affiche saluer("Léa"), doit donner : Bonjour Léa
124. def saluer(nom): # renvoie "Bonjour " + nom # Affiche saluer("Léa")
125. Bonjour Léa
126. print(saluer("Léa")).
127. En dehors, écris print(saluer("Léa")).
128. On assemble "Bonjour " et le paramètre nom="Léa" → Bonjour Léa.
129. Les Listes
130. Créer une liste
131. Une liste stocke plusieurs valeurs entre crochets. On accède à un élément par son index (à partir de 0).
132. Méthodes utiles
133. append() ajoute à la fin, sort() trie, len() donne la taille.
134. Quel est l'index du premier élément d'une liste ?
135. ], solution: `nombres = [3, 1, 2] nombres.sort() print(nombres) `, explanation:
136. ], solution: `valeurs = [10, 20, 30] print(valeurs[1]) `, explanation:
137. lettres = [] # Ajoute 3 fois 'a' puis affiche
138. lettres.append("a") ajoute un élément.
139. Répète 3 fois, puis print(lettres).
140. Ajoute lettres.append("a") trois fois.
141. Affiche print(lettres).
142. ) print(lettres) `, explanation:
143. a") autant de fois que nécessaire.
144. Les Chaînes
145. Longueur et index
146. len() donne le nombre de caractères. On accède à un caractère par son index.
147. Python
148. Méthodes de texte
149. upper() met en majuscules, lower() en minuscules, + colle deux chaînes.
150. Python") ?
151. print(len(mot)) `, explanation:
152. Utilise len(mot) pour compter les caractères, dans un print().
153. Mets "bonjour" en majuscules et affiche-le (BONJOUR).
154. BONJOUR
155. La méthode upper() met en majuscules.
156. Applique upper() : mot.upper().
157. Affiche print(mot.upper()).
158. upper() convertit chaque lettre en majuscule → BONJOUR.
159. La méthode upper() met le texte en majuscules : mot.upper().
160. Affiche la première lettre de "Python" (P).
161. print(mot[0]) `, explanation:
162. age = 14 nom = "Léa" print(age)
163. une variable. Les textes s
164. ai 14 ans (en utilisant print et la variable)."], starter: "# Crée la variable age # Affiche le message ", expected: "J
165. ai 14 ans.", inlineHint: "Pas de guillemets autour d
166. note = 12 if note >= 10: print("Reçu") else: print("Refusé")
167. if note >= 16: print("Très bien") elif note >= 10: print("Reçu") else: print("Refusé")
168. à la fin du if et l
169. une condition est vraie. Attention aux boucles infinies !", code:
170. index du premier élément d
171. à la liste vide → [
172. mot = "Python" # Affiche la longueur de mot
173. mot = "bonjour" # Affiche mot en majuscules
174. mot = "Python" # Affiche la première lettre
175. index 0.", "print(mot[0])."], guide: ["Accède au 1er caractère avec mot[0].", "Affiche print(mot[0])."], solution: `mot = "Python" print(mot[0]) `, explanation: "L
176. .", inlineHint: "Le 1er caractère est à l
177. nom = "Léa"
178. nom = "Léa" pointure = 39 print(nom, "chausse du", pointure)
179. note = 8 if note >= 10: print("Reçu") else: print("Refusé")
180. temperature = 35 if temperature >= 30: print("Chaud") elif temperature >= 15: print("Doux") else: print("Froid")

## `src/lib/pythonErrors.js`

1. Erreur
2. + detail).toLowerCase(); let hint =
3. Il manque un guillemet " ou une apostrophe pour fermer un texte.
4. Il manque peut-être les deux-points « : » à la fin de ta ligne (def, if, for, while...).
5. Vérifie la syntaxe de ta ligne : opérateurs, guillemets, parenthèses.
6. L'indentation est incorrecte : chaque bloc (if, for, def...) doit être décalé du même nombre d'espaces (4 conseillés).
7. NameError
8. Tu utilises une variable ou une fonction qui n'existe pas (vérifie l'orthographe et les majuscules).
9. TypeError
10. Tu mélanges des types incompatibles (ex: texte + nombre). Convertis avec int() ou str().
11. ValueError
12. La valeur n'est pas valide pour l'opération (ex: int('abc') impossible).
13. IndexError
14. Tu accèdes à un index trop grand pour ta liste (les index commencent à 0).
15. KeyError
16. Cette clé n'existe pas dans le dictionnaire.
17. ZeroDivisionError
18. Division par zéro impossible.
19. AttributeError
20. Tu appelles une méthode ou un attribut qui n'existe pas sur cet objet.
21. ModuleNotFoundError
22. Ce module n'est pas disponible dans l'environnement.
23. Relis ton code : il y a une erreur de logique ou de syntaxe.
24. |"|string/.test(probe)) hint = "Il manque un guillemet " ou une apostrophe pour fermer un texte."; else if (/colon|expected
25. indentation est incorrecte : chaque bloc (if, for, def...) doit être décalé du même nombre d
26. existe pas (vérifie l

## `src/lib/ti84Basic.js`

1. ABCDEFGHIJKLMNOPQRSTUVWXYZθ
2. ERR
3. WHILE
4. REPEAT
5. CLRHOME
6. CLR HOME
7. STOP
8. DISP
9. INPUT
10. PAUSE
11. ERR: END MANQUANT
12. THEN
13. ELSE
14. END

## `src/lib/ti84Math.js`

1. Ans
2. ); // Protéger les appels u(), v(), w() avant l'insertion de multiplications implicites s = s.replace(/\bu\(/g,
3. ); // Multiplications implicites avec n: 2n → 2*n, )n → )*n, n( → n*( s = s.replace(/(\d|\))n/g,
4. ); // Multiplication implicite avant _u/_v/_w: 2_u( → 2*_u( s = s.replace(/(\d|\))_([uvw])\(/g,
5. ); // Normalisation restante s = s .replace(/³√\(/g,
6. ABCDEFGHIJKLMNOPQRSTUVWXYZ
7. expressions + compilateur de graphiques // Utilisé par TI83Simulator (home/y=) et l

## `src/lib/ti84Matrix.js`

1. ERR

## `src/lib/ti84Menus.js`

1. MATH

## `src/lib/ti84Mode.js`

1. MATHPRINT
2. CLASSIC
3. NORMAL
4. SCI
5. ENG
6. FLOAT

## `src/lib/ti84Stats.js`

1. ERR
2. 1-Var Stats
3. 2-Var Stats

## `src/lib/tiPythonShim.js`

1. c.strokeStyle = col c.fillStyle = col def axes(self): c = self._ctx() if c: c.strokeStyle =

## `src/pages/Calculatrice.jsx`

1. OFF
2. absolute inset-0 rounded-2xl bg-gradient-to-br ${n.accent} opacity-10 group-hover:opacity-25 transition-opacity pointer-events-none
3. Mode Exam:
4. Deg
5. PRÊTE-MOI TON CERVEAU · CALC

## `src/pages/Formulas.jsx`

1. Formules
2. Un livre vivant en 3D — ouvre-le, feuillette, et clique une formule.
3. ← → au clavier, flèches latérales ou swipe pour feuilleter · ruban signet pour revenir au sommaire

## `src/pages/MathExercisePage.jsx`

1. 1ère
2. Terminale [FR]
3. Fiche de cours
4. 6ème [FR]
5. 5ème [FR]
6. 4ème [FR]
7. 3ème [FR]
8. Brevet [FR]
9. Bac [FR]
10. (Spécialité)
11. /> <p className=
12. >Génération du micro-cours…</p> </div> ) : !course ? ( <div className=
13. > <p className=
14. > <div className=
15. /> : <Download className=
16. >📖 Résumé</h3> <p className=
17. >🔑 Définitions essentielles</h3> <div className=
18. > <span className=
19. avancés
20. >Réessayer</button> </div> ) : ( <div className=
21. Mathématiques
22. /> <div className=
23. > <label className=
24. > <Upload className=
25. /> Photo de ma copie <input type=
26. > <Trophy className=
27. /> <span className=
28. > <RefreshCw className=
29. flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${phase === "course" ? "text-white shadow-md" : "bg-white text-slate-600 border border-slate-200"}
30. flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${phase === "exercises" ? "text-white shadow-md" : "bg-white text-slate-600 border border-slate-200"}
31. Aucun chapitre sélectionné.
32. ← Retour aux matières
33. Matières
34. Micro-Cours
35. Exercices
36. Génération du micro-cours…
37. Impossible de générer le cours.
38. Réessayer
39. 📖 Résumé
40. 🔑 Définitions essentielles
41. 🧮 Formules clés
42. ✏️ Exemple résolu
43. Résultat :
44. 💡 Méthode & Astuces
45. J'ai révisé — Passer aux exercices
46. Impossible de générer les exercices.
47. Valider cette question
48. Correct ! Bonne réponse 👏
49. Pas tout à fait… Voici la correction :
50. Ta zone de rédaction — raisonne ici
51. Photo de ma copie
52. ✓ Photo téléversée
53. Régénérer

## `src/pages/OutilsPage.jsx`

1. Œuvres au Programme
2. Bibliothèque d'œuvres analysées
3. Lexique Littéraire
4. Booster de vocabulaire
5. Répertoire Méthodo
6. Méthodes par matière
7. >Mes Outils</h1> <p className=
8. >Tes outils de révision au même endroit ✨</p> </motion.div> <div className=
9. Accueil
10. Mes Outils
11. Tes outils de révision au même endroit ✨

## `src/pages/PythonPage.jsx`

1. Erreur Python : ${lastErrorRaw}
2. Pyodide…
3. ⚠️ Impossible de charger Pyodide (vérifie ta connexion). Réessaie en exécutant.
