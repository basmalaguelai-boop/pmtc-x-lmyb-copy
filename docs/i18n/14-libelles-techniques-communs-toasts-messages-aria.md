# 14 — Libellés techniques communs (toasts, messages, aria)

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/moderation/SocialLinksConfig.jsx`

1. Lien Instagram
2. Lien TikTok
3. Liens sociaux enregistrés ✅
4. Erreur lors de l'enregistrement :
5. réessaie
6. icône n
7. Réseaux sociaux — Footer
8. Renseigne les liens affichés dans le footer. L'icône n'apparaît que si le champ est rempli.

## `src/components/music/MusicPlayer.jsx`

1. Focus
2. Maths
3. Français [FR]
4. Sciences
5. Histoire-Géo
6. Langues
7. Enter
8. Rechercher une musique…
9. Colle un lien YouTube…
10. ><SkipBack className=
11. /> : <Play className=
12. ><SkipForward className=
13. > <span className=
14. Search YouTube for videos matching: "${q}". Return the top 6 results. For each, provide the exact YouTube video ID (the 11-character ID from the URL), the title, and the channel name. Only include real, existing videos.
15. Ma Playlist ${subj.name}
16. Ambiance musicale
17. Résultats
18. Ajouter
19. Annuler
20. Ajouter par lien YouTube

## `src/components/ui/accordion.jsx`

1. AccordionItem

## `src/components/ui/alert-dialog.jsx`

1. AlertDialogHeader
2. AlertDialogFooter

## `src/components/ui/alert.jsx`

1. Alert
2. AlertTitle
3. AlertDescription

## `src/components/ui/breadcrumb.jsx`

1. Breadcrumb
2. BreadcrumbList
3. BreadcrumbItem
4. /> <span className=
5. More

## `src/components/ui/calendar.jsx`

1. Calendar

## `src/components/ui/card.jsx`

1. Card
2. CardHeader
3. CardTitle
4. CardDescription
5. CardContent
6. CardFooter

## `src/components/ui/carousel.jsx`

1. useCarousel must be used within a <Carousel />
2. ArrowLeft
3. ArrowRight
4. /> <span className=
5. Previous slide
6. Next slide

## `src/components/ui/chart.jsx`

1. Chart
2. ChartTooltip
3. ChartLegend

## `src/components/ui/command.jsx`

1. > <Search className=

## `src/components/ui/ConfirmDialog.jsx`

1. Confirmer l'action
2. Es-tu sûr de vouloir effectuer cette action ?
3. Confirmer
4. Annuler
5. Fermer la confirmation

## `src/components/ui/context-menu.jsx`

1. ContextMenuShortcut

## `src/components/ui/CrayonDoodleBackground.jsx`

1. /> <feDisplacementMap in=
2. )`, opacity: dark ? 0.12 : 0.06, mixBlendMode:
3. > <feTurbulence type=
4. ><feTurbulence type=
5. relative overflow-hidden ${className}

## `src/components/ui/dialog.jsx`

1. > <X className=
2. /> <span className=
3. DialogHeader
4. DialogFooter
5. Close

## `src/components/ui/drawer.jsx`

1. Drawer
2. DrawerContent
3. DrawerHeader
4. DrawerFooter

## `src/components/ui/dropdown-menu.jsx`

1. > <DropdownMenuPrimitive.ItemIndicator> <Check className=
2. > <DropdownMenuPrimitive.ItemIndicator> <Circle className=
3. DropdownMenuShortcut

## `src/components/ui/EmptyState.jsx`

1. flex flex-col items-center justify-center text-center ${compact ? "py-6 px-4" : "py-12 px-6"}

## `src/components/ui/form.jsx`

1. useFormField should be used within <FormField>
2. FormItem
3. FormLabel
4. FormControl
5. FormDescription
6. FormMessage

## `src/components/ui/input-otp.jsx`

1. InputOTP
2. InputOTPGroup
3. InputOTPSlot
4. InputOTPSeparator

## `src/components/ui/LevelSubjectPicker.jsx`

1. > <SelectValue placeholder=
2. Choisir un chapitre
3. Niveau
4. Matière
5. Chapitre

## `src/components/ui/menubar.jsx`

1. MenubarShortcut

## `src/components/ui/pagination.jsx`

1. Pagination
2. PaginationContent
3. /> <span className=
4. >More pages</span> </span> ) PaginationEllipsis.displayName =
5. Previous
6. Next
7. More pages

## `src/components/ui/resizable.jsx`

1. > <GripVertical className=

## `src/components/ui/sheet.jsx`

1. > <X className=
2. /> <span className=
3. SheetHeader
4. SheetFooter
5. Close

## `src/components/ui/sidebar.jsx`

1. SidebarProvider
2. SidebarTrigger
3. Toggle Sidebar
4. SidebarMenuButton
5. SidebarMenuSkeleton
6. SidebarMenuSub
7. SidebarMenuSubItem

## `src/components/ui/table.jsx`

1. Table
2. TableHeader
3. TableBody
4. TableFooter
5. TableRow
6. TableHead
7. TableCell
8. TableCaption

## `src/components/ui/toast.jsx`

1. ToastProvider
2. ToastViewport
3. Toast

## `src/hooks/useBookContent.js`

1. L'argument ou l'idée développée dans cette sous-partie (A ou B)
2. Analyse stylistique OBLIGATOIRE: procédé littéraire, figure de style, effet produit sur le lecteur
3. Citation PRÉCISE et exacte de l'œuvre — strophe, vers, ou réplique complète. JAMAIS un simple titre.
4. Antiquité
5. Contexte
6. écrit l'œuvre
7. L'intrigue
8. Intrigue
9. Les personnages
10. évoluent
11. Impossible de charger le contenu. Réessaie.
12. IA. Si le texte source est fourni, n
13. œuvre (entre guillemets), tirée du texte source ci-dessous — strophe, vers, ou réplique complète. JAMAIS un simple titre. OBLIGATOIRE pour chaque sous-partie. * analysis : l
14. « ${book.title} » est une œuvre majeure inscrite au programme de ${book.level}.
15. Résumé de référence : ${book.summary}
16. 5. essayTopics : tableau vide (niveau collège, pas de sujets de Bac). [FR]
17. ═══════ TEXTE INTÉGRAL DE L'ŒUVRE (extrait du PDF — SOURCE UNIQUE ET OBLIGATOIRE) ═══════ Toutes les citations, scènes et événements DOIVENT être tirés de ce texte. Aucune citation inventée. ${bookTextChunk}
18. Résumé : ${book.summary}

## `src/hooks/useBrainState.js`

1. Connexion quotidienne
2. (new Date(today) - new Date(s.date)) / 86400000
3. (new Date(today) - new Date(d)) / 86400000

## `src/hooks/useMemoryBubbles.js`

1. Maths
2. Pythagore
3. SVT
4. Photosynthèse
5. Français [FR]
6. Subjonctif
7. Physique
8. Loi d'Ohm
9. Histoire
10. Révolution
11. Fractions
12. Anglais
13. Present perfect

## `src/hooks/usePyodide.js`

1. Pyodide unreachable

## `src/hooks/useStudentProfile.js`

1. t trigger duplicate fetches let _cache = null; let _promise = null; /** * Hook to fetch the current user

## `src/hooks/useUrgentNotifications.js`

1. Notification
2. Matière
3. ⏰ PMTC — Rappel devoirs
4. Notification check failed

## `src/lib/audioService.js`

1. TTS timeout
2. [audioService] ElevenLabs TTS failed, falling back to speechSynthesis:
3. No TTS available
4. speechSynthesis error
5. speechSynthesis failed

## `src/lib/binderTextures.js`

1. ><feTurbulence type=
2. /><feColorMatrix values=

## `src/lib/chapterFiles.js`

1. Histoire-Géographie|3ème|Aménagement des territoires [FR]
2. Physique-Chimie|3ème|L'énergie [FR]

## `src/lib/exportToPdf.js`

1. PNG

## `src/lib/ficheWidgets.js`

1. Fiche de Philosophie
2. Fiche de Français [FR]
3. Fiche d'Histoire-Géo
4. Fiche de Mathématiques
5. Fiche de SVT
6. Fiche de Langues
7. Fiche Python
8. Fiche de Technologie

## `src/lib/i18nHelpers.js`

1. français [FR]
2. English
3. Deutsch
4. IMPORTANT: Réponds et explique uniquement en ${name}. Toutes tes explications, exemples et messages doivent être en ${name}.

## `src/lib/lab3dModels.js`

1. Hydrogène
2. échange
3. santé
4. écosystème
5. biodiversité
6. génétique
7. génome
8. hérédit
9. gène
10. eau", formula: "H₂O", description: "2 atomes d
11. hydrogène en tétraèdre. C
12. énergie, les fils conduisent le courant, et l
13. unité de base du vivant ! La membrane enveloppe la cellule, le noyau contient l
14. angle de la pente avec le curseur et observe comment la gravité le fait descendre. Plus c

## `src/lib/legalContent.js`

1. Politique de Confidentialité
2. Politique de Sécurité
3. Mentions Légales & CGU/CGV
4. apprentissage, messages échangés avec le tuteur IA, et résultats de quiz. Finalité : personnaliser l
5. expérience d
6. utilisateur ou du responsable légal. Vos droits : accès, rectification, suppression et opposition. Contactez l
7. accès : seuls les administrateurs autorisés peuvent accéder aux données sensibles. Chaque utilisateur n
8. à ses propres données (sécurité par ligne — RLS). Authentification : comptes protégés par vérification d
9. enseignement dispensé en classe. Conditions Générales de Vente (CGV) : Les services premium (le cas échéant) sont facturés selon les tarifs en vigueur. Aucun remboursement n
10. un usage scolaire. Responsabilité : PMTC ne saurait être tenu responsable des erreurs ponctuelles de l

## `src/lib/offlineQueue.js`

1. Resync failed for carnet

## `src/lib/pdfTextExtractor.js`

1. pdf.js non chargé
2. ) + fullText.slice(start, end).trim() + (end < fullText.length ?
3. un PDF d

## `src/lib/remarkSimpleMath.js`

1. API de * remark-parse 9 (`this.Parser`, `proto.inlineTokenizers`, `proto.blockMethods`). * react-markdown 9 tourne sur unified 11 / micromark, où cette API n
2. applique donc JAMAIS et les formules restaient en texte brut * (« $f(x) = ax^2 + bx + c$ » affiché tel quel). * * Ce plugin s

## `src/lib/sheetGeneration.js`

1. Voir
2. Identifie les lieux clés mentionnés dans ton manuel
3. Reporte-les sur une carte mentale pour les mémoriser
4. Construis une frise chronologique avec les dates importantes du chapitre
5. Repère les périodes de transition et les tournants
6. Identifie les personnages historiques centraux du chapitre
7. Note leur rôle et leur impact sur les événements
8. Causalité
9. Rapport de cause à effet entre deux événements. En histoire, on distingue les causes lointaines des causes immédiates.
10. Causes et contexte
11. Les causes profondes — motivations économiques, sociales, politiques
12. Le contexte immédiat — l'événement déclencheur
13. Conséquences et impact
14. Les conséquences immédiates sur la population et le territoire
15. L'héritage à long terme et la portée historique
16. Confondre les dates — vérifie toujours la chronologie sur une frise
17. Oublier de contextualiser — chaque événement a un contexte précis
18. Négliger les conséquences à long terme
19. Contexte
20. Événement déclencheur
21. Le point de départ
22. Conséquences
23. Ce qui change après
24. Apprends par cœur les énoncés des théorèmes et propriétés du chapitre
25. Comprends les hypothèses nécessaires avant d'appliquer un théorème
26. Vérifie toujours les conditions d'application
27. Formule clé du chapitre
28. À extraire du cours
29. Lis attentivement l'énoncé et identifie les données
30. Choisis la formule ou le théorème approprié
31. Applique la méthode en justifiant chaque étape
32. Vérifie le résultat et conclus
33. Notion
34. Description
35. Oublier les unités dans le résultat final
36. Ne pas vérifier les hypothèses avant d'appliquer un théorème
37. Sauter des étapes dans la rédaction
38. Confondre les notations
39. Identifie les mécanismes principaux expliqués dans le chapitre
40. Comprends les relations de cause à effet entre les phénomènes
41. Mémorise le vocabulaire scientifique spécifique
42. Hypothèse
43. Supposition vérifiable proposée pour expliquer un phénomène. Elle doit être testée par l'expérience.
44. Définis les termes scientifiques de la question
45. Décris le mécanisme étape par étape
46. Utilise un schéma pour illustrer
47. Conclus en rappelant l'impact du phénomène
48. Identifie les relations mathématiques du chapitre si applicables
49. Situation initiale
50. État de départ
51. Mécanisme
52. Résultat
53. État final
54. Utiliser un vocabulaire imprécis ou vague
55. Confondre corrélation et causalité
56. Oublier de schématiser — un schéma vaut mille mots en SVT
57. Figures de style
58. Procédés stylistiques qui enrichissent le texte (métaphore, comparaison, antithèse, etc.).
59. L'analyse des textes permet de comprendre les intentions de l'auteur
60. La maîtrise du vocabulaire technique est indispensable pour argumenter
61. Introduction : présente le sujet et la problématique
62. Développement : 2-3 arguments avec des exemples précis
63. Transition entre chaque partie
64. Conclusion : synthétise et ouvre
65. Œuvres au programme
66. Divers
67. Consulte les œuvres étudiées en classe qui illustrent le chapitre
68. Définition
69. Exemples
70. Textes et œuvres
71. Méthode
72. Analyse et rédaction
73. Paraphraser le texte au lieu de l'analyser
74. Oublier de citer le texte pour appuyer tes arguments
75. Ne pas structurer la réponse
76. Utiliser un vocabulaire imprécis ou familier
77. Toutes ces fiches sont déjà sauvegardées ! ✅
78. appliquer un théorème", "Vérifie toujours les conditions d
79. Identifier et situer les repères essentiels liés à « ${ch} » (${subj}, ${card.level})
80. Raconter et expliquer les événements majeurs du chapitre
81. Analyser les causes, les conséquences et les enjeux
82. Événement fondateur lié à « ${ch} » — sa date, lieu et contexte
83. Évolution et développement — comment la situation évolue
84. Conséquences et héritage — ce qui change après
85. Notion centrale de ce chapitre en ${subj}. Recherche la définition précise dans ton manuel et reformule-la avec tes propres mots.
86. Quelles sont les causes, les conséquences et les enjeux de « ${ch} » en ${subj} (${card.level}) ?
87. Situation avant « ${ch} »
88. Maîtriser les définitions et propriétés du chapitre « ${ch} »
89. Savoir appliquer les théorèmes et formules
90. Résoudre des problèmes en suivant une démarche structurée
91. Applique la formule avec des valeurs numériques simples pour vérifier ta compréhension
92. Question type sur « ${ch} »
93. Concept central du chapitre en ${subj}
94. Réfléchis à comment tu pourrais automatiser la résolution avec un programme.
95. Comprendre les mécanismes et processus liés à « ${ch} »
96. Savoir expliquer un phénomène scientifique avec un vocabulaire précis
97. Analyser des documents scientifiques et formuler des hypothèses
98. Phénomène ou concept central du chapitre en ${subj}. Consulte ton manuel pour la définition scientifique complète.
99. Explique le mécanisme de « ${ch} »
100. Processus de « ${ch} »
101. Maîtriser les notions littéraires liées à « ${ch} »
102. Savoir analyser un texte en mobilisant le vocabulaire du chapitre
103. Rédiger un développement structuré et argumenté
104. Notion littéraire centrale de ce chapitre en ${subj}. Reformule la définition avec tes propres mots et trouve des exemples dans les textes étudiés.
105. Le chapitre « ${ch} » aborde des enjeux essentiels en ${subj}
106. Notion clé de ${ch}
107. Fiche prête ! 👏 — ${card.chapter}

## `src/lib/sheetTemplate.js`

1. Histoire
2. Géographie
3. Histoire-Géographie
4. EMC
5. Mathématiques
6. Maths
7. SVT
8. Physique-Chimie
9. Sciences
10. Enseignement Scientifique
11. Français [FR]
12. Grand Oral
13. Technologie
14. Techno
15. Espagnol
16. Allemand
17. Arabe
18. Anglais
19. Langues
20. Philosophie
21. Philo
22. Python
23. nom de la séquence
24. compétence 1
25. compétence 2
26. compétence 3
27. date ou période 1
28. date ou période 2
29. acteur/personnage clé 1
30. acteur clé 2
31. événement 1
32. événement 2
33. événement 3
34. terme clé
35. définition claire en 1-2 phrases
36. axe de réflexion 1
37. argument A (→ exemple concret)
38. argument B (→ exemple concret)
39. Date ou époque
40. Événement ou étape clé
41. erreur fréquente 1
42. erreur fréquente 2
43. compétence 1 (rédigée en phrase complète)
44. théorème ou propriété 1 — énoncé complet avec hypothèses
45. théorème 2 — énoncé complet
46. Application numérique COMPLÈTE en LaTeX entre $...$ avec toutes les étapes et le résultat final
47. énoncé complet d'une question type d'examen
48. étape 1 détaillée avec calcul numérique réel
49. étape 2 avec application des valeurs
50. étape 3 avec résultat final et unité
51. étape de vérification/conclusion
52. Choisis : 'tableau' (comparaisons/numération), 'flowchart' (procédé/cycle/étapes), ou 'mindmap' (causes→effets)
53. lien avec algorithme/scratch/technologie si applicable ou 'Non applicable'
54. erreur fréquente 1 — comment l'éviter
55. erreur fréquente 2 — comment l'éviter
56. compétence 1 rédigée en phrase complète
57. propriété ou mécanisme clé 1 — explication complète en 1-2 phrases
58. propriété 2 — explication complète
59. terme scientifique précis
60. définition scientifique complète et rigoureuse en 2-3 phrases
61. étape 1: définition des termes scientifiques
62. étape 2: description complète du mécanisme
63. étape 3: exemple concret du programme
64. étape 4: conclusion / impact
65. Choisis : 'flowchart' (cycle/procédé), 'mindmap' (causes→effets), ou 'tableau' (comparaisons)
66. Description du besoin auquel l'objet répond et sa fonction d'usage
67. acquérir: ...
68. définition simple
69. Évolution des matériaux & de l'énergie: ...
70. Analyse du Cycle de Vie (ACV): ...
71. Description des programmes Scratch possibles ou non pour cet objet
72. nom de la séquence (ex: The American Dream, Art et pouvoir)
73. mot clé
74. idée principale
75. lien avec la thématique
76. nom de la règle
77. piège 1
78. piège 2
79. étape 1
80. étape 2
81. concept clé
82. définition claire
83. snippet Python illustratif
84. code Python
85. erreur fréquente
86. pourquoi ça arrive
87. énoncé de l'exercice
88. nom de la séquence (ex: La Culture / Le Sujet / Morale et Politique)
89. notion(s) du programme (ex: Le Bonheur, Le Devoir)
90. >${label}</td> <td style=
91. >Terme / Notion</th> <th style=
92. >${mathHtml(c.terme)}</td> <td style=
93. >📐 ${mathHtml(f.nom)}</div> <div style=
94. >${mathHtml(f.expression)}</div> <div style=
95. >💡 Application numérique</div> <div style=
96. >Centaines</th> <th style=
97. >Dizaines</th> <th style=
98. >Unités</th> <th style=
99. >Dixièmes</th> <th style=
100. >Centièmes</th> <th style=
101. >Millièmes</th> </tr> <tr style=
102. >C</td> <td style=
103. >D</td> <td style=
104. >U</td> <td style=
105. >→ Partie entière : 345</td> <td style=
106. >→ Partie décimale : 678</td> </tr> </tbody> </table> <p style=
107. background:${SCHEMA_COLORS[i % SCHEMA_COLORS.length].bg}; border:2px solid ${SCHEMA_COLORS[i % SCHEMA_COLORS.length].border}; border-radius:12px; padding:10px 24px; text-align:center; max-width:340px;
108. >↓</div>' :
109. >${mathHtml(etape.description)}</div>` :
110. >→</div>' :
111. >${mathHtml(central)}</div> <div style=
112. >↕</div> <div style=
113. >${mathHtml(b.description)}</div>` :
114. >N°</th><th style=
115. >${i + 1}</td><td style=
116. >Titre</th><th style=
117. >Auteur</th><th style=
118. >${mathHtml(o.titre)}</td><td style=
119. >${mathHtml(o.auteur)}</td><td style=
120. >Élément clé</th><th style=
121. >Description</th></tr></thead><tbody><tr><td style=
122. >Chapitre</td><td style=
123. >${mathHtml(card.chapter)}</td></tr><tr style=
124. >Matière</td><td style=
125. >Terme technique</th><th style=
126. >Déf simple</th><th style=
127. >${mathHtml(v.terme)}</td><td style=
128. >${mathHtml(v.definition)}</td><td style=
129. >Mot</th><th style=
130. >Traduction</th><th style=
131. >${mathHtml(l.mot)}</td><td style=
132. >${mathHtml(l.traduction)}</td><td style=
133. >${mathHtml(d.type)}</strong> — ${mathHtml(d.auteur_source)}<div style=
134. ><strong>Idée principale:</strong> ${mathHtml(d.idee_principale)}</div><div style=
135. >${mathHtml(data.grammaire.regle)}</div> <div style=
136. ><strong>Structure:</strong> <code style=
137. >${mathHtml(data.grammaire.structure)}</code></div> <div style=
138. ><strong>Exemple:</strong> <em>${mathHtml(data.grammaire.exemple)}</em></div> <div style=
139. ><strong>Exceptions / Pièges:</strong> ${(data.grammaire.pieges || []).map((p) => `⚠️ ${mathHtml(p)}`).join(
140. >↳ D'un côté:</strong> ${mathHtml(r.these_a)}</div><div style=
141. >↳ MAIS d'un autre côté:</strong> ${mathHtml(r.these_b)}</div></div>`).join(
142. >${mathHtml(d.notion)}</strong><div style=
143. ><strong>Sens commun:</strong> ${mathHtml(d.sens_commun)}</div><div style=
144. ><strong>Sens philosophique:</strong> ${mathHtml(d.sens_philosophique)}</div></div>`).join(
145. >★ ${mathHtml(ex.nom)}</strong><div style=
146. ><strong>Partie 1:</strong> ${mathHtml(ex.partie1)}</div><div style=
147. >★ ${mathHtml(a.nom)}</strong> — <em style=
148. >${mathHtml(a.oeuvre)}</em><div style=
149. ><strong>≻ Thèse:</strong> ${mathHtml(a.these)}</div><div style=
150. ><strong>≻ Argument:</strong> ${mathHtml(a.argument)}</div><div style=
151. >${mathHtml(c.terme)}</strong><div style=
152. >${mathHtml(c.definition)}</div><div style=
153. >${mathHtml(s.structure)}</strong><div style=
154. >${mathHtml(s.code)}</code></div><div style=
155. >⚠️ ${mathHtml(p.erreur)}</strong><div style=
156. ><strong>Cause:</strong> ${mathHtml(p.cause)}</div><div style=
157. >Exercice ${i + 1}</strong><div style=
158. >${mathHtml(ex.enonce)}</div><div style=
159. ><strong>💡 Indice:</strong> ${mathHtml(ex.indice)}</div><details style=
160. >Voir la solution</summary><div style=
161. >📍 Spatial</strong><br/>${list(data.reperes_spatiaux)}</div><div><strong style=
162. >📅 Temporel</strong><br/>${list(data.reperes_temporels)}</div><div><strong style=
163. ); // Row: Schéma Visuel — REAL HTML TABLE (not text description!) rows += tableRow(
164. ); // Row: Erreurs à éviter rows += tableRow(
165. > <title>Fiche — ${mathHtml(card.chapter)}</title> <link rel=
166. >Section</th> <th style=
167. >Contenu Détaillé & Rédigé</th> </tr> </thead> <tbody> ${rows} </tbody> </table> <div style=
168. astérisques (*) ou d
169. Non applicable
170. éviter", "erreur fréquente 2 — comment l
171. objet répond et sa fonction d
172. inconscient, Autrui, Le désir, La perception, Le langage, L
173. (étapes rédactionnelles), ou
174. Segoe UI
175. <div style="margin-bottom:4px;">• ${mathHtml(x)}</div>
176. <div style="margin-bottom:4px;"><strong>${i + 1}.</strong> ${mathHtml(x)}</div>
177. Étape ${i + 1}
178. <p style="font-size:13px; line-height:1.6;">${mathHtml(data.besoin_fonction)}</p>
179. <div style="font-size:11px; margin-top:3px;">• ${mathHtml(c)}</div>
180. <p style="font-size:13px; line-height:1.6;">${mathHtml(data.programmes_scratch)}</p>
181. <div style="padding-left:14px; font-size:11px;">→ ${mathHtml(e)}</div>
182. <p style="font-size:13px; line-height:1.6;">${mathHtml(data.enjeu)}</p>
183. <div style="padding-left:14px; margin-bottom:2px;">→ ${mathHtml(a)}</div>
184. Aucune donnée générée.
185. Définition
186. 💡 Application numérique
187. Centaines
188. Dizaines
189. Unités
190. Dixièmes
191. Centièmes
192. Millièmes
193. → Partie entière : 345
194. → Partie décimale : 678
195. Événement
196. Titre
197. Auteur
198. Pertinence
199. Élément clé
200. Description
201. Chapitre
202. Matière
203. Chaîne d'information
204. Chaîne d'énergie
205. Terme technique
206. Déf simple
207. Ex d'application
208. Mot
209. Traduction
210. Contexte
211. Idée principale:
212. Structure:
213. Exemple:
214. Exceptions / Pièges:
215. ↳ D'un côté:
216. ↳ MAIS d'un autre côté:
217. Sens commun:
218. Sens philosophique:
219. Partie 1:
220. Partie 2:
221. ≻ Thèse:
222. ≻ Argument:
223. ≻ Citation:
224. Cause:
225. ✓ Correction:
226. 💡 Indice:
227. Voir la solution
228. Prête-moi ton Cerveau · Fiche de Révision IA
229. Section
230. Contenu Détaillé & Rédigé
231. Fiche générée automatiquement par Prête-moi ton Cerveau

## `src/lib/tourSteps.js`

1. est ton compagnon intelligent ! Il t

## `src/lib/useAmbientAudio.js`

1. Bruit Blanc
2. Bruit Rose
3. Bruit Brun
4. Pluie
5. Océan
6. Forêt
7. Feu de camp
8. Lofi Ambient

## `src/pages/OAuthConsent.jsx`

1. Bearer
2. This authorization link is invalid or has expired.
3. Could not load this authorization request. Please try again.
4. would // shadow the valid cookie, so add the header only when a token exists. if (appParams.token) headers.Authorization =
5. Authorize access
6. An AI client
7. Access granted
8. Access denied
9. Reconnect required
10. No tools requested
11. It will be able to use these tools in ${appName}:
12. Loading…
13. Deny
