# 01 — Commun — navigation, connexion, profils, erreurs

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/accessibility/AccessibilityBar.jsx`

1. ☀️ Défaut
2. Jaune pastel chaleureux
3. 🌙 Mode Sombre
4. Épuré & calme
5. 'OpenDyslexic', 'Comic Sans MS', cursive
6. Personnalisation & Confort de lecture
7. OpenDyslexic
8. Comic Sans MS

## `src/components/DemoDashboard.jsx`

1. Tes PDF par matière et chapitre
2. Planning intelligent
3. Ton emploi du temps généré par IA
4. Tuteur IA Georgie
5. Un mentor qui t'explique tout
6. Quiz gamifiés
7. Révise en t'amusant
8. Apprendre Python
9. Un IDE interactif pour débuter
10. Mon Cerveau
11. Ton compagnon à faire grandir
12. Formules
13. Le répertoire maths & sciences
14. Œuvres au programme
15. Tes lectures analysées
16. Logo
17. Quitter le mode découverte
18. 🔒 Connecte-toi pour débloquer « ${name} »
19. flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border-2 transition ${ low ? "bg-rose-50 border-rose-200 text-rose-600 animate-pulse" : "bg-amber-50 border-amber-200 text-amber-700" }
20. Prête-moi ton cerveau
21. Bienvenue en Mode Découverte 👋
22. Tu explores l'application pendant 10 minutes. Pour sauvegarder ta progression et débloquer tous les modules, connecte-toi avec ton adresse
23. 🔒 À débloquer
24. Ton temps de découverte est terminé !
25. Pour continuer à utiliser toutes les fonctionnalités, connecte-toi avec ton adresse
26. Se connecter

## `src/components/DomainRejection.jsx`

1. Accès réservé au LFIGP
2. Cette application est exclusivement réservée aux élèves du Lycée Français International Georges Pompidou de Dubaï. [FR]
3. Seuls les comptes
4. sont autorisés à se connecter.
5. Changer de compte Google

## `src/components/EmailVerificationPending.jsx`

1. > <LogOut className=
2. Vérifie ton e-mail
3. Se déconnecter

## `src/components/LandingAuthPage.jsx`

1. Oups ! Seules les adresses en @mylfigp.org sont autorisées à accéder à cette application. Merci d'utiliser votre e-mail élève.
2. Connexion échouée. Vérifie tes identifiants.
3. Choisis un mot de passe de 6 caractères minimum.
4. Inscription échouée. Ce compte existe peut-être déjà.
5. Saisis le code reçu par e-mail.
6. Code invalide ou expiré.
7. Nouveau code envoyé. Vérifie ta boîte mail.
8. Impossible de renvoyer le code.
9. Prête-moi ton cerveau — LFIGP
10. > <UserPlus className=
11. > <Clock className=
12. /> Mode Découverte (10 min) </button> <div className=
13. > <ShieldAlert className=
14. /> <p className=
15. Se connecter
16. Créer mon compte
17. 6 caractères minimum
18. S'inscrire
19. > <p className=
20. /> : <MailCheck className=
21. > <ArrowLeft className=
22. /> Retour </button> <button type=
23. > <RefreshCw className=
24. utiliser votre e-mail élève."; // Le contexte d
25. Un e-mail de vérification a été envoyé sur ${email.trim()}. Saisis le code à 6 chiffres reçu pour débloquer ton accès.
26. Un e-mail de vérification a été envoyé sur ${email}. Saisis le code à 6 chiffres reçu pour débloquer ton accès.
27. Prête-moi ton cerveau
28. Connecte-toi pour accéder à tes cours, ton planning et tes outils.
29. Mode Découverte (10 min)
30. Retour
31. Adresse e-mail
32. Mot de passe
33. Renvoyer le code

## `src/components/layout/AppFooter.jsx`

1. PMTC

## `src/components/layout/AppLayout.jsx`

1. Afficher le menu
2. Logo
3. Focus

## `src/components/layout/LegalModal.jsx`

1. Fermer

## `src/components/layout/MerciButton.jsx`

1. Merci

## `src/components/layout/SheetGenerationIndicator.jsx`

1. Génération en cours…
2. Prête — clique pour ouvrir
3. > <ChevronUp className=
4. flex items-center gap-2 px-3 py-2 rounded-xl transition ${item.status === "done" ? "bg-emerald-50 hover:bg-emerald-100 cursor-pointer" : "bg-violet-50"}
5. Effacer la file

## `src/components/layout/Sidebar.jsx`

1. Prête-moi ton cerveau
2. Paramètres & Profil
3. > <ChevronsLeft className=

## `src/components/layout/SoundToggle.jsx`

1. Activer le son
2. Couper le son

## `src/components/onboarding/OnboardingExpress.jsx`

1. Niveau
2. Matières
3. Méthode
4. Révisions
5. Thème
6. Level
7. Subjects
8. Method
9. Study
10. Theme
11. Dans quel système scolaire es-tu ?
12. > <ChevronLeft className=
13. une minute ! ✨", letsGo: "C
14. accepte les", terms: "Conditions Générales d
15. aise avec mes méthodes", moyen: "Méthodes perfectibles", aide: "Besoin d
16. ll personalize your space. Less than a minute! ✨", letsGo: "Let
17. 🇫🇷 Système français [FR]
18. 🇺🇸 American system

## `src/components/onboarding/OnboardingModal.jsx`

1. 6ème [FR]
2. 5ème [FR]
3. 4ème [FR]
4. 3ème [FR]
5. 1ère
6. Terminale [FR]
7. Bienvenue sur
8. Je suis ton tuteur IA personnel. Réponds à
9. — je personnalise tout pour toi : cours, plans de révision, conseils. ✨
10. C'est parti !
11. Connecté avec Google :
12. Identité
13. Qui es-tu ?
14. Apprentissage
15. Comment tu apprends ?
16. Académique
17. Tes résultats & objectifs
18. Productivité
19. Ton rythme de travail
20. m your personal AI tutor. Answer ", welcomeBodyBold: "5 quick questions", welcomeBodyPost: " — I
21. affichage : français par défaut tant qu [FR]
22. Ton profil ${level} est prêt. Gorgey est maintenant 100% personnalisé pour toi ! ✨
23. Your ${level} profile is ready. Gorgey is now 100% personalized for you! ✨
24. flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${colors[color]}
25. Gorgey
26. 🇫🇷 Système français [FR]
27. 🇺🇸 American system

## `src/components/onboarding/StepLearningMethod.jsx`

1. Comment tu apprends le mieux ? 🧠
2. Choisis ta méthode préférée — j'adapterai mes explications.
3. Visuel
4. Images, schémas, couleurs
5. Schémas
6. Diagrammes, cartes mentales
7. Exercices pratiques
8. Explications simples
9. Texte clair, exemples concrets
10. How do you learn best? 🧠
11. Pick your preferred method — I'll adapt my explanations.
12. Visual
13. Diagrams
14. Diagrams, mind maps
15. Hands-on practice
16. Simple explanations
17. Clear text, concrete examples
18. flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition text-center ${ selected ? "border-primary bg-primary/10 shadow-md" : "border-border bg-card hover:border-primary/40" }

## `src/components/onboarding/StepLevel.jsx`

1. Ton niveau scolaire
2. Sélectionne ta classe actuelle
3. Your grade level
4. Select your current grade
5. relative flex flex-col items-center gap-1.5 p-4 rounded-2xl border-2 transition-all ${active ? "border-primary shadow-lg" : "border-border bg-background hover:border-primary/40"}

## `src/components/onboarding/StepRevisionAttitude.jsx`

1. Tes méthodes de révision 📚
2. Comment tu te sens avec ta façon de réviser actuelle ?
3. Oui, j'aime mes méthodes
4. Je suis à l'aise avec ma façon de réviser
5. Moyen, ça va mais…
6. J'aimerais améliorer certaines choses
7. J'ai besoin d'aide
8. Je ne sais pas trop comment m'organiser
9. Your study methods 📚
10. How do you feel about your current way of studying?
11. Yes, I like my methods
12. I'm comfortable with how I revise
13. Okay, but…
14. I'd like to improve some things
15. I need help
16. I'm not sure how to organize myself
17. aime mes méthodes", desc: "Je suis à l
18. aide", desc: "Je ne sais pas trop comment m

## `src/components/onboarding/StepSubjects.jsx`

1. Tes matières
2. 1 tap = À renforcer · 2 taps = Maîtrisée · 3 taps = effacer
3. Renforcer
4. Maîtrisée
5. À renforcer
6. Your subjects
7. 1 tap = To improve · 2 taps = Mastered · 3 taps = clear
8. Improve
9. Mastered
10. To improve
11. Tape une matière pour la marquer :
12. Tap a subject to mark it:

## `src/components/onboarding/StepTheme.jsx`

1. Ton thème visuel
2. Choisis l'ambiance — aperçu en direct sur tout l'écran !
3. Défaut
4. Jaune chaleureux
5. Nature
6. Vert frais
7. Pastel
8. Rose doux
9. Sombre
10. Sombre reposant
11. Your visual theme
12. Pick the vibe — live preview across the whole screen!
13. Default
14. Warm yellow
15. Fresh green
16. Soft pink
17. Dark
18. Restful dark
19. ambiance — aperçu en direct sur tout l
20. relative rounded-2xl border-2 overflow-hidden transition-all ${active ? "border-primary shadow-lg ring-2 ring-primary/30" : "border-border"}

## `src/components/tour/TourGuide.jsx`

1. Suivant
2. Ne plus afficher ce tutoriel
3. Précédent

## `src/components/UserNotRegisteredError.jsx`

1. >Access Restricted</h1> <p className=
2. > You are not registered to use this application. Please contact the app administrator to request access. </p> <div className=
3. > <p>If you believe this is an error, you can:</p> <ul className=
4. Access Restricted
5. You are not registered to use this application. Please contact the app administrator to request access.
6. If you believe this is an error, you can:
7. Verify you are logged in with the correct account
8. Contact the app administrator for access
9. Try logging out and back in again

## `src/lib/AuthContext.jsx`

1. X-App-Id
2. App state check failed:
3. Authentication required
4. User not registered for this app
5. Failed to load app
6. Unexpected error:
7. An unexpected error occurred
8. User auth check failed:
9. useAuth must be used within an AuthProvider

## `src/lib/CustomizationContext.jsx`

1. Violette
2. Rose
3. Émeraude
4. Ambre
5. Ciel

## `src/lib/FocusTimerContext.jsx`

1. Custom
2. Chrono Focus terminé

## `src/lib/PageNotFound.jsx`

1. > <svg className=
2. > <path strokeLinecap=
3. Page Not Found
4. The page
5. Admin Note
6. This could mean that the AI hasn't implemented this page yet. Ask it to implement it in the chat.
7. Go Home

## `src/lib/translations.js`

1. Accueil
2. Bibliothèque
3. Tuteur IA
4. Planning IA
5. Matières
6. Jeux et Quiz
7. Mon Cerveau
8. Mes Outils
9. Formules
10. Python
11. Calculatrice
12. Répertoire
13. Méthodologie
14. Œuvres
15. Mode Focus
16. Paramètres
17. Salut
18. Prêt à apprendre ?
19. Série
20. Niveau
21. Objectif semaine
22. Cette semaine
23. À faire aujourd'hui
24. Rien à faire aujourd'hui ! 🎉
25. Badges
26. Accès rapide
27. tâches
28. La Chambre de Mon Cerveau
29. Prends soin de ton cerveau
30. Oula ! Tes notions en
31. s'effacent, sauve-les vite ! 🧠
32. Mes notions
33. Ma progression
34. Gère ton profil, tes préférences et ton compte
35. Profil
36. Modifier mon profil
37. Langue
38. Choisis la langue de l'interface
39. Personnalise ton cerveau et sa chambre avec la boutique !
40. Ma Chambre
41. Boutique
42. Compte Google
43. Changer de compte
44. Pour changer de compte (fratrie sur le même appareil), déconnecte-toi puis reconnecte-toi avec l'autre compte Google.
45. Prends soin de ton cerveau — plus tu étudies, plus il est heureux !
46. Aller à la Boutique
47. Étudier avec Georgie
48. Termine des sessions Focus pour garder ton cerveau énergisé ! L'humeur change selon ton activité.
49. Choisis ton modèle de chambre
50. AGENDA DU JOUR
51. Pas de devoirs — profite bien ! 🎉
52. CITATION DU JOUR
53. « Quand tu en sais plus, tu fais mieux. »
54. - Maya Angelou
55. LIVRES À LIRE
56. Personnalisation
57. Confort de lecture
58. Police adaptée & espacement accru pour une lecture sans effort
59. Thème visuel
60. Rejoue le tutoriel interactif pour redécouvrir toutes les fonctionnalités de l'app.
61. Rejouer le tutoriel
62. Aperçu Onboarding
63. Teste le parcours d'onboarding express (3 étapes).
64. Lancer l'aperçu
65. À Propos de l'Équipe
66. Les fondatrices derrière PMTC
67. Fondatrice & Vision Produit
68. À l'origine de PMTC. Conçoit l'expérience pédagogique et la direction créative de la plateforme.
69. Co-fondatrice & Contenu Pédagogique
70. Structure les parcours d'apprentissage et veille à la qualité académique des fiches et exercices.
71. Co-fondatrice & Design / Communauté
72. Soigne l'identité visuelle de PMTC et anime la communauté d'élèves au quotidien.
73. Un chapitre à réviser ? 💬
74. Coucou ! Moi c'est Georgie 👋✨
75. Prêt(e) à cartonner aujourd'hui ? Dis-moi ce qu'on révise ensemble !
76. On s'y met ! 🚀
77. Analyse du cours en cours…
78. Parcours les fiches de révision par matière et niveau
79. Ajouter un document
80. Recherche intelligente… (ex: Thalès, équation, Révolution)
81. résultat(s) trouvé(s) par l'IA
82. — essaie d'autres mots-clés
83. Tous les niveaux
84. Matière
85. Toutes les matières
86. Réinitialiser
87. Sélection multiple
88. ✓ Sélection active
89. Aucun chapitre pour cette sélection.
90. Cliquer pour ouvrir la fiche
91. Cliquer pour consulter la fiche sauvegardée
92. Cliquer pour découvrir
93. 📋 Modèle
94. ✅ Sauvegardée
95. À créer
96. 🚀 Générer les fiches
97. Effacer
98. Vider la sélection ?
99. Vider la sélection
100. Garder
101. sélectionné(s)
102. Toutes tes disciplines au même endroit — clique sur une matière pour explorer ✨
103. Ton niveau
104. Filtre le programme selon ta classe
105. Littérature
106. Œuvres au programme, séquences par niveau
107. Étude de la langue
108. Grammaire, conjugaison, dictée IA
109. Méthodo
110. Dictée, rédaction, oral, dissertation
111. Bientôt
112. Section en préparation — structure prête à être remplie 📚
113. Français [FR]
114. Aucun chapitre pour ce niveau.
115. 🎮 Modes de jeu
116. Choisis un chapitre pour voir les modes de jeu
117. Grande Roue
118. Choisis ta discipline
119. Physique
120. Chimie
121. Langues Vivantes
122. Répertoire de Formules
123. Clique sur une formule → fiche + anecdote + calculateur ! ✨
124. Rechercher… ex : Pythagore, vitesse, pH…
125. 👇 Clique sur n'importe quelle ligne — calculateur disponible pour toutes les formules !
126. Aucune formule trouvée
127. Essaie un autre mot-clé ou modifie tes filtres.
128. Formule
129. Usage rapide
130. Fiche Info
131. 🧠 Quand l'utiliser ?
132. 💡 Le saviez-vous ?
133. Calculateur Interactif
134. Précis ✓
135. Calculer !
136. Valeurs utilisées :
137. Utilise ces valeurs dans la formule pour obtenir le résultat.
138. 🐍 Répertoire Python
139. Apprends en codant — style freeCodeCamp & EduPython
140. réussis
141. 3 essais sans succès ? J'analyse ton code et t'indique les lignes à corriger.
142. Insérer un indice dans le code
143. Analyse…
144. Toujours bloqué ? Compare ton code avec la correction.
145. 🔓 Voir la correction
146. ✅ Correct — exercice validé !
147. ⚠️ Sortie incorrecte — réessaie ou utilise l'aide.
148. ✏️ Correction affichée — lis l'explication.
149. Lance ton code avec ▶️ Exécuter.
150. Remplacer mon code
151. Niveau suivant
152. Exercice suivant
153. Tous les niveaux terminés 🏆
154. 💻 Éditeur
155. 🔧 Mode correction
156. Exercice
157. Répertoire Calculatrice
158. Apprends à maîtriser ta calculatrice pas-à-pas pour gagner du temps le jour J.
159. 📟 SYSTEM READY
160. SÉLECTIONNE UNE NOTION SUR LE PAVÉ NUMÉRIQUE POUR DÉMARRER UN TUTO VIDÉO
161. Pavé des notions
162. Son
163. Œuvres au Programme
164. Bibliothèque des œuvres inscrites au programme français · 6e → 1re · 31 œuvres [FR]
165. Mon Emploi du Temps
166. Planning optimisé par l'IA ✨
167. Vue Semaine
168. Vue Mois
169. ◀ Sem. précédente
170. ◀ Mois précédent
171. Mois suivant ▶
172. Temps forts seulement
173. Semaine A
174. Semaine B
175. Définir A/B
176. Décaler ↻
177. session(s) non terminée(s)
178. ces jours passés. Veux-tu que je les décale sur un créneau libre ?
179. Les sessions avec Fiche dispo sont cliquables → accès direct à la Bibliothèque
180. Astuce : Glisse-dépose (drag & drop) les créneaux pour modifier ton emploi du temps à tout moment !
181. École
182. Deadline
183. 💡 Conseil IA :
184. 🎯 Objectif du jour
185. 📋 Méthode d'entraînement
186. 🧰 Outils pour t'entraîner :
187. Flashcards
188. 💡 Méthodo
189. Fait
190. Lancer
191. ✓ Session terminée !
192. Bloc figé — ne sera plus jamais déplacé ou recalculé.
193. 📚 Fiche associée
194. Ouvrir la Fiche PDF ↗
195. Voir dans la Bibliothèque
196. J'ai terminé
197. Terminé ✓
198. Home
199. Library
200. AI Tutor
201. AI Planner
202. Subjects
203. Comics
204. My Brain
205. My Tools
206. Formulas
207. Calculator
208. Calc Guide
209. Methodology
210. Books
211. Focus Mode
212. Settings
213. Ready to learn?
214. Streak
215. Level
216. Weekly Goal
217. This Week
218. Today's Tasks
219. Nothing to do today! 🎉
220. Quick Access
221. My Brain's Room
222. Take care of your brain
223. Whoa! Your notions in
224. are fading, save them fast! 🧠
225. My notions
226. My progress
227. Manage your profile, preferences and account
228. Profile
229. Edit my profile
230. Language
231. Choose the interface language
232. Customize your brain and its room with the shop!
233. My Room
234. Shop
235. Google Account
236. Switch account
237. To switch accounts (siblings on the same device), log out and log back in with the other Google account.
238. Take care of your brain — the more you study, the happier it gets!
239. Go to Shop
240. Study with Georgie
241. Complete Focus sessions to keep your brain energized! Mood changes with your activity.
242. Choose your room model
243. TODAY'S AGENDA
244. No homework — enjoy! 🎉
245. QUOTE OF THE DAY
246. "When you know better, you do better."
247. BOOKS TO READ
248. Personalization
249. Reading Comfort
250. Adapted font & increased spacing for effortless reading
251. Visual theme
252. Replay the interactive tutorial to rediscover all the app's features.
253. Replay tutorial
254. Onboarding Preview
255. Test the express onboarding flow (3 steps).
256. Launch preview
257. About the Team
258. The founders behind PMTC
259. Founder & Product Vision
260. Originated PMTC. Designs the learning experience and creative direction of the platform.
261. Co-founder & Educational Content
262. Structures learning paths and ensures the academic quality of sheets and exercises.
263. Crafts PMTC's visual identity and runs the student community day to day.
264. A chapter to review? 💬
265. Hi! I'm Georgie 👋✨
266. Ready to rock today? Tell me what we're reviewing together!
267. Let's go! 🚀
268. Analyzing the lesson…
269. Browse revision sheets by subject and level
270. Add a document
271. Smart search… (e.g.: Thales, equation, Revolution)
272. result(s) found by AI
273. — try other keywords
274. All levels
275. Subject
276. All subjects
277. Reset
278. Multi-select
279. ✓ Selection active
280. No chapters for this selection.
281. Click to open the sheet
282. Click to view the saved sheet
283. Click to discover
284. To create
285. 🚀 Generate sheets
286. Clear
287. Clear selection?
288. Clear selection
289. Keep
290. All your disciplines in one place — click a subject to explore ✨
291. Your level
292. Filter the curriculum by your class
293. Literature
294. Set works, sequences by level
295. Language Study
296. Grammar, conjugation, AI dictation
297. Soon
298. Section in preparation — structure ready to be filled 📚
299. French
300. No chapters for this level.
301. 🎮 Game modes
302. Choose a chapter to see game modes
303. Ferris Wheel
304. Choose your discipline
305. Physics
306. Chemistry
307. Living Languages
308. Formula Directory
309. Click a formula → sheet + anecdote + calculator! ✨
310. Search… e.g.: Pythagoras, speed, pH…
311. 👇 Click any row — calculator available for all formulas!
312. No formula found
313. Try another keyword or change your filters.
314. Formula
315. Quick usage
316. Info Sheet
317. 🧠 When to use it?
318. 💡 Did you know?
319. Interactive Calculator
320. Calculate!
321. Values used:
322. Use these values in the formula to get the result.
323. 🐍 Python Directory
324. Learn by coding — freeCodeCamp & EduPython style
325. 3 failed attempts? I'll analyze your code and point out lines to fix.
326. Insert a hint in the code
327. Analyzing…
328. Still stuck? Compare your code with the solution.
329. 🔓 View solution
330. ✅ Correct — exercise validated!
331. ⚠️ Wrong output — try again or use help.
332. ✏️ Solution shown — read the explanation.
333. Run your code with ▶️ Execute.
334. Replace my code
335. Next level
336. Next exercise
337. All levels completed 🏆
338. 🔧 Correction mode
339. Exercise
340. Calculator Directory
341. Learn to master your calculator step-by-step to save time on exam day.
342. SELECT A NOTION ON THE KEYPAD TO START A VIDEO TUTORIAL
343. Notions keypad
344. Sound
345. Set Works
346. Library of works on the French curriculum · 6e → 1re · 31 works [FR]
347. My Schedule
348. AI-optimized schedule ✨
349. Week View
350. Month View
351. ◀ Prev week
352. Next week ▶
353. ◀ Prev month
354. Next month ▶
355. Key tasks only
356. Week A
357. Week B
358. Set A/B
359. these past days. Want me to shift them to a free slot?
360. Sessions with Sheet available are clickable → direct access to the Library
361. Tip: Drag & drop slots to change your schedule anytime!
362. School
363. 💡 AI tip:
364. 🎯 Today's objective
365. 📋 Training method
366. 🧰 Tools to practice:
367. Done
368. Launch
369. ✓ Session completed!
370. Locked block — will never be moved or recalculated.
371. 📚 Associated sheet
372. Open PDF Sheet ↗
373. View in Library
374. I'm done
375. المعلم الذكي
376. المخطط الذكي
377. ألعاب واختبارات
378. آلة حاسبة
379. دليل الآلة
380. وضع التركيز
381. مستعد للتعلم؟
382. هدف الأسبوع
383. هذا الأسبوع
384. مهام اليوم
385. لا مهام اليوم! 🎉
386. وصول سريع
387. غرفة دماغي
388. أوه! مفاهيمك في
389. تتلاشى، أنقذها بسرعة! 🧠
390. إدارة ملفك الشخصي وتفضيلاتك وحسابك
391. الملف الشخصي
392. تعديل ملفي الشخصي
393. اختر لغة الواجهة
394. الصورة الرمزية والغرفة
395. خصص دماغك وغرفته عبر المتجر!
396. حساب جوجل
397. تغيير الحساب
398. لتغيير الحساب (إخوة على نفس الجهاز)، سجل الخروج ثم سجل الدخول بحساب جوجل الآخر.
399. اعتنِ بدماغك — كلما درست أكثر، زاد سعادة!
400. اذهب إلى المتجر
401. ادرس مع جورجي
402. أكمل جلسات التركيز لإبقاء دماغك نشيطاً! المزاج يتغير حسب نشاطك.
403. اختر نموذج غرفتك
404. أجندة اليوم
405. لا واجبات — استمتع! 🎉
406. اقتباس اليوم
407. « عندما تعرف أكثر، تفعل أفضل. »
408. - مايا أنجيلو
409. كتب للقراءة
410. راحة القراءة
411. خط مناسب ومسافات أكبر لقراءة سهلة
412. السمة البصرية
413. المساعدة والشرح
414. أعد تشغيل الشرح التفاعلي لاكتشاف جميع ميزات التطبيق.
415. إعادة الشرح
416. معاينة التهيئة
417. جرّب مسار التهيئة السريع (3 خطوات).
418. إطلاق المعاينة
419. عن الفريق
420. المؤسسات خلف PMTC
421. المؤسسة ورؤية المنتج
422. أصل PMTC. تصمم تجربة التعلم والاتجاه الإبداعي للمنصة.
423. مؤسسة مشاركة والمحتوى التعليمي
424. تنظم مسارات التعلم وتضمن الجودة الأكاديمية للملفات والتمارين.
425. مؤسسة مشاركة والتصميم / المجتمع
426. تعنى بالهوية البصرية لـ PMTC وتدير مجتمع الطلاب يومياً.
427. فصل للمراجعة؟ 💬
428. مرحبا! أنا جورجي 👋✨
429. مستعد للتميز اليوم؟ أخبرني ماذا س نراجع معاً!
430. جارٍ تحليل الدرس…
431. تصفح بطاقات المراجعة حسب المادة والمستوى
432. إضافة مستند
433. بحث ذكي… (مثال: طاليس، معادلة، ثورة)
434. نتيجة(نتائج) وجدها الذكاء الاصطناعي
435. — جرب كلمات أخرى
436. كل المستويات
437. كل المواد
438. إعادة تعيين
439. تحديد متعدد
440. ✓ التحديد نشط
441. لا فصول لهذا التحديد.
442. انقر لفتح البطاقة
443. انقر لعرض البطاقة المحفوظة
444. انقر لاكتشاف
445. 🚀 إنشاء البطاقات
446. إفراغ التحديد؟
447. إفراغ التحديد
448. كل موادك في مكان واحد — انقر على مادة لاستكشافها ✨
449. صفّ المنهج حسب صفك
450. الأعمال المقررة، تسلسلات حسب المستوى
451. دراسة اللغة
452. قواعد، تصريف، إملاء بالذكاء الاصطناعي
453. قسم قيد الإعداد — البنية جاهزة للملء 📚
454. لا فصول لهذا المستوى.
455. 🎮 أوضاع اللعب
456. اختر فصلاً لرؤية أوضاع اللعب
457. العجلة الكبيرة
458. اختر تخصصك
459. اللغات الحية
460. دليل الصيغ
461. انقر على صيغة → بطاقة + قصة + حاسبة! ✨
462. بحث… مثال: فيثاغورس، سرعة، pH…
463. 👇 انقر أي صف — حاسبة متاحة لكل الصيغ!
464. لا صيغة موجودة
465. جرب كلمة أخرى أو غيّر الفلاتر.
466. المستوى والفصل
467. استخدام سريع
468. بطاقة معلومات
469. 🧠 متى تستخدمها؟
470. 💡 هل تعلم؟
471. حاسبة تفاعلية
472. احسب!
473. القيم المستخدمة:
474. استخدم هذه القيم في الصيغة للحصول على النتيجة.
475. 🐍 دليل بايثون
476. تعلم بالبرمجة — بأسلوب freeCodeCamp و EduPython
477. 3 محاولات فاشلة؟ سأحلل كودك وأشير للأسطر للتصحيح.
478. إدراج تلميح في الكود
479. جارٍ التحليل…
480. ما زلت عالقاً؟ قارن كودك بالحل.
481. 🔓 عرض الحل
482. ✅ صحيح — تمرين مُصادق عليه!
483. ⚠️ إخراج خاطئ — أعد المحاولة أو استخدم المساعدة.
484. ✏️ الحل معروض — اقرأ الشرح.
485. شغل كودك بـ ▶️ تنفيذ.
486. استبدال كودي
487. المستوى التالي
488. التمرين التالي
489. كل المستويات مكتملة 🏆
490. 🔧 وضع التصحيح
491. دليل الآلة الحاسبة
492. تعلم إتقان آلتك الحاسبة خطوة بخطوة لتوفير الوقت يوم الامتحان.
493. 📟 النظام جاهز
494. اختر مفهوماً على لوحة المفاتيح لبدء درس فيديو
495. لوحة المفاهيم
496. الأعمال المقررة
497. مكتبة الأعمال في المنهج الفرنسي · 6e → 1re · 31 عملاً [FR]
498. جدول محسّن بالذكاء الاصطناعي ✨
499. عرض الأسبوع
500. عرض الشهر
501. ◀ الأسبوع السابق
502. الأسبوع التالي ▶
503. ◀ الشهر السابق
504. الشهر التالي ▶
505. المهام الرئيسية فقط
506. الأسبوع A
507. الأسبوع B
508. تعيين A/B
509. جلسة(جلسات) غير مكتملة
510. هذه الأيام الماضية. هل تريد أن أؤجلها لوقت فارغ؟
511. الجلسات ذات البطاقة المتاحة قابلة للنقر → وصول مباشر للمكتبة
512. نصيحة: اسحب وأفلت الفترات لتعديل جدولك في أي وقت!
513. موعد نهائي
514. 💡 نصيحة الذكاء:
515. 🎯 هدف اليوم
516. 📋 طريقة التدريب
517. 🧰 أدوات للتمرين:
518. بطاقات مراجعة
519. 🎮 ألعاب واختبارات
520. ✓ جلسة مكتملة!
521. كتلة مقفلة — لن تُنقل أو تُعاد حسابها أبداً.
522. 📚 البطاقة المرتبطة
523. فتح بطاقة PDF ↗
524. عرض في المكتبة
525. Startseite
526. Bibliothek
527. KI-Tutor
528. KI-Planer
529. Fächer
530. Mein Gehirn
531. Meine Werkzeuge
532. Formeln
533. Taschenrechner
534. Rechner-Guide
535. Methodik
536. Bücher
537. Fokus-Modus
538. Einstellungen
539. Hallo
540. Bereit zum Lernen?
541. Serie
542. Tage
543. Wochenziel
544. Diese Woche
545. Heutige Aufgaben
546. Nichts zu tun heute! 🎉
547. Abzeichen
548. Schnellzugriff
549. Aufgaben
550. Mein Gehirn-Zimmer
551. Pass auf dein Gehirn auf
552. Huch! Deine Konzepte in
553. verblassen, rette sie schnell! 🧠
554. Meine Konzepte
555. Mein Fortschritt
556. Verwalte dein Profil, Einstellungen und Konto
557. Profil bearbeiten
558. Sprache
559. Wähle die Sprache der Oberfläche
560. Passe dein Gehirn und sein Zimmer im Shop an!
561. Mein Zimmer
562. Google-Konto
563. Konto wechseln
564. Um das Konto zu wechseln (Geschwister am selben Gerät), melde dich ab und mit dem anderen Google-Konto wieder an.
565. Pass auf dein Gehirn auf — je mehr du lernst, desto glücklicher wird es!
566. Zum Shop
567. Mit Georgie lernen
568. Schließe Fokus-Sitzungen ab, um dein Gehirn energiegeladen zu halten! Die Stimmung ändert sich mit deiner Aktivität.
569. Wähle dein Zimmermodell
570. HEUTIGE AGENDA
571. Keine Hausaufgaben — genieße! 🎉
572. ZITAT DES TAGES
573. "Wenn du mehr weißt, machst du es besser."
574. BÜCHER ZUM LESEN
575. Personalisierung
576. Lesekomfort
577. Angepasste Schriftart & größerer Abstand für müheloses Lesen
578. Visuelles Thema
579. Spiele das interaktive Tutorial erneut ab, um alle Funktionen der App zu entdecken.
580. Tutorial erneut abspielen
581. Onboarding-Vorschau
582. Teste den expressiven Onboarding-Ablauf (3 Schritte).
583. Vorschau starten
584. Über das Team
585. Die Gründerinnen hinter PMTC
586. Gründerin & Produktvision
587. Ursprung von PMTC. Gestaltet die Lernerfahrung und die kreative Richtung der Plattform.
588. Mitgründerin & Pädagogischer Inhalt
589. Strukturiert die Lernpfade und sichert die akademische Qualität der Unterlagen und Übungen.
590. Mitgründerin & Design / Community
591. Pflegt die visuelle Identität von PMTC und leitet die Schülgemeinschaft im Alltag.
592. Ein Kapitel zum Wiederholen? 💬
593. Hi! Ich bin Georgie 👋✨
594. Bereit, heute glänzend zu sein? Sag mir, was wir zusammen wiederholen!
595. Los geht's! 🚀
596. Lektion wird analysiert…
597. Durchstöbere Lernblätter nach Fach und Stufe
598. Dokument hinzufügen
599. Intelligente Suche… (z.B.: Thales, Gleichung, Revolution)
600. Ergebnis(se) von der KI gefunden
601. — probiere andere Stichworte
602. Stufe
603. Alle Stufen
604. Fach
605. Alle Fächer
606. Zurücksetzen
607. Mehrfachauswahl
608. ✓ Auswahl aktiv
609. Kapitel
610. Keine Kapitel für diese Auswahl.
611. Klicken zum Öffnen
612. Klicken zum Ansehen des gespeicherten Blatts
613. Klicken zum Entdecken
614. Zu erstellen
615. 🚀 Blätter erstellen
616. Löschen
617. Auswahl leeren?
618. Auswahl leeren
619. Behalten
620. ausgewählt
621. Alle Fächer an einem Ort — klicke ein Fach zum Erkunden ✨
622. Deine Stufe
623. Filtere den Lehrplan nach deiner Klasse
624. Literatur
625. Pflichtwerke, Sequenzen nach Stufe
626. Sprachstudium
627. Diktat, Aufsatz, Mündlich, Dissertation
628. Bald
629. Abschnitt in Vorbereitung — Struktur bereit zum Füllen 📚
630. Französisch
631. Keine Kapitel für diese Stufe.
632. Wähle ein Kapitel für Spielmodi
633. Riesenrad
634. Wähle dein Fach
635. Physik
636. Chemie
637. Lebende Sprachen
638. Formel-Verzeichnis
639. Klick eine Formel → Blatt + Anekdote + Rechner! ✨
640. Suchen… z.B.: Pythagoras, Geschwindigkeit, pH…
641. 👇 Klick eine beliebige Zeile — Rechner für alle Formeln verfügbar!
642. Keine Formel gefunden
643. Probiere ein anderes Stichwort oder ändere Filter.
644. Formel
645. Schnellnutzung
646. Info-Blatt
647. 🧠 Wann nutzen?
648. 💡 Wusstest du?
649. Interaktiver Rechner
650. Präzise ✓
651. Berechnen!
652. Verwendete Werte:
653. Nutze diese Werte in der Formel für das Ergebnis.
654. Lernen durch Coden — im Stil von freeCodeCamp & EduPython
655. 3 Fehlversuche? Ich analysiere deinen Code und zeige Zeilen zum Korrigieren.
656. Tipp in Code einfügen
657. Analysiere…
658. Noch fest? Vergleiche deinen Code mit der Lösung.
659. 🔓 Lösung ansehen
660. ✅ Richtig — Übung bestanden!
661. ⚠️ Falsche Ausgabe — versuche erneut oder nutze Hilfe.
662. ✏️ Lösung angezeigt — lies die Erklärung.
663. Führe deinen Code mit ▶️ Ausführen aus.
664. Meinen Code ersetzen
665. Nächste Stufe
666. Nächste Übung
667. Alle Stufen abgeschlossen 🏆
668. Übung
669. Taschenrechner-Verzeichnis
670. Lerne deinen Taschenrechner Schritt für Schritt zu beherrschen.
671. 📟 SYSTEM BEREIT
672. WÄHLE EINEN BEGRIFF AUF DEM ZAHLENBLOCK FÜR EIN VIDEO-TUTORIAL
673. Begriffe-Block
674. Ton
675. Pflichtwerke
676. Bibliothek der Werke im französischen Lehrplan · 6e → 1re · 31 Werke [FR]
677. Mein Stundenplan
678. KI-optimierter Plan ✨
679. Wochenansicht
680. Monatsansicht
681. Nächste Woche ▶
682. Nächster Monat ▶
683. Nur Schwerpunkte
684. Woche A
685. Woche B
686. A/B festlegen
687. nicht beendete Sitzung(en)
688. an vergangenen Tagen. Soll ich sie auf einen freien Slot verschieben?
689. Sitzungen mit Blatt verfügbar sind anklickbar → direkter Zugang zur Bibliothek
690. Tipp: Drag & Drop der Slots um deinen Plan jederzeit zu ändern!
691. Schule
692. Kurse
693. 💡 KI-Tipp:
694. 🎯 Ziel des Tages
695. 🧰 Werkzeuge zum Üben:
696. Lernkarten
697. Fertig
698. Starten
699. ✓ Sitzung abgeschlossen!
700. Gesperrter Block — wird nie verschoben oder neu berechnet.
701. 📚 Zugehöriges Blatt
702. PDF-Blatt öffnen ↗
703. In Bibliothek ansehen
704. Ich bin fertig
705. Inicio
706. Biblioteca
707. Tutor IA
708. Planificador IA
709. Materias
710. Juegos y Quiz
711. Cómics
712. Mi Cerebro
713. Mis Herramientas
714. Fórmulas
715. Calculadora
716. Guía Calc
717. Metodología
718. Libros
719. Modo Enfoque
720. Ajustes
721. Hola
722. ¿Listo para aprender?
723. Racha
724. Nivel
725. Objetivo semanal
726. Esta semana
727. Tareas de hoy
728. ¡Nada que hacer hoy! 🎉
729. Insignias
730. Acceso rápido
731. La Habitación de Mi Cerebro
732. Cuida tu cerebro
733. ¡Vaya! Tus nociones en
734. se desvanecen, ¡sálvalas rápido! 🧠
735. Mis nociones
736. Mi progreso
737. Gestiona tu perfil, preferencias y cuenta
738. Perfil
739. Editar mi perfil
740. Idioma
741. Elige el idioma de la interfaz
742. Avatar y Habitación
743. ¡Personaliza tu cerebro y su habitación en la tienda!
744. Mi Habitación
745. Tienda
746. Cuenta de Google
747. Cambiar cuenta
748. Para cambiar de cuenta (hermanos en el mismo dispositivo), cierra sesión e inicia con la otra cuenta de Google.
749. ¡Cuida tu cerebro — cuanto más estudias, más feliz es!
750. Ir a la Tienda
751. Estudiar con Georgie
752. ¡Completa sesiones de Enfoque para mantener tu cerebro con energía! El ánimo cambia con tu actividad.
753. Elige tu modelo de habitación
754. AGENDA DE HOY
755. Sin tarea — ¡disfruta! 🎉
756. CITA DEL DÍA
757. "Cuando sabes más, haces mejor."
758. LIBROS PARA LEER
759. Personalización
760. Comodidad de lectura
761. Fuente adaptada y espaciado aumentado para lectura sin esfuerzo
762. Tema visual
763. Ayuda y Tutorial
764. Reproduce el tutorial interactivo para redescubrir todas las funciones de la app.
765. Reproducir tutorial
766. Vista previa de Onboarding
767. Prueba el flujo de onboarding express (3 pasos).
768. Lanzar vista previa
769. Sobre el Equipo
770. Las fundadoras detrás de PMTC
771. Fundadora y Visión de Producto
772. Origen de PMTC. Diseña la experiencia de aprendizaje y la dirección creativa de la plataforma.
773. Cofundadora y Contenido Pedagógico
774. Estructura las rutas de aprendizaje y garantiza la calidad académica de las fichas y ejercicios.
775. Cofundadora y Diseño / Comunidad
776. Cuida la identidad visual de PMTC y anima la comunidad de estudiantes a diario.
777. ¿Un capítulo para repasar? 💬
778. ¡Hola! Soy Georgie 👋✨
779. ¿Listo para brillar hoy? ¡Dime qué repasamos juntos!
780. Analizando la lección…
781. Explora las fichas de repaso por materia y nivel
782. Añadir un documento
783. Búsqueda inteligente… (ej: Tales, ecuación, Revolución)
784. resultado(s) encontrado(s) por IA
785. — prueba otras palabras clave
786. Todos los niveles
787. Materia
788. Todas las materias
789. Restablecer
790. Selección múltiple
791. ✓ Selección activa
792. No hay capítulos para esta selección.
793. Clic para abrir la ficha
794. Clic para ver la ficha guardada
795. Clic para descubrir
796. Por crear
797. 🚀 Generar fichas
798. Borrar
799. ¿Vaciar la selección?
800. Vaciar selección
801. Conservar
802. Todas tus disciplinas en un lugar — clic en una materia para explorar ✨
803. Tu nivel
804. Filtra el programa según tu clase
805. Literatura
806. Obras del programa, secuencias por nivel
807. Estudio de la lengua
808. Gramática, conjugación, dictado IA
809. Pronto
810. Sección en preparación — estructura lista para rellenar 📚
811. Francés
812. No hay capítulos para este nivel.
813. 🎮 Modos de juego
814. Elige un capítulo para ver los modos de juego
815. Noria
816. Elige tu disciplina
817. Física
818. Química
819. Lenguas Vivas
820. Directorio de Fórmulas
821. Clic en una fórmula → ficha + anécdota + calculadora! ✨
822. Buscar… ej: Pitágoras, velocidad, pH…
823. 👇 Clic en cualquier fila — calculadora disponible para todas las fórmulas!
824. Ninguna fórmula encontrada
825. Prueba otra palabra clave o cambia los filtros.
826. Fórmula
827. Nivel y Capítulo
828. Uso rápido
829. Ficha Info
830. 🧠 ¿Cuándo usarla?
831. 💡 ¿Sabías que?
832. Calculadora Interactiva
833. ¡Calcular!
834. Valores usados:
835. Usa estos valores en la fórmula para obtener el resultado.
836. 🐍 Directorio Python
837. Aprende programando — estilo freeCodeCamp y EduPython
838. ¿3 intentos fallidos? Analizo tu código y te indico las líneas a corregir.
839. Insertar pista en el código
840. Analizando…
841. ¿Aún atascado? Compara tu código con la solución.
842. 🔓 Ver solución
843. ✅ Correcto — ¡ejercicio validado!
844. ⚠️ Salida incorrecta — reintenta o usa ayuda.
845. ✏️ Solución mostrada — lee la explicación.
846. Ejecuta tu código con ▶️ Ejecutar.
847. Reemplazar mi código
848. Nivel siguiente
849. Ejercicio siguiente
850. Todos los niveles completados 🏆
851. 🔧 Modo corrección
852. Ejercicio
853. Directorio Calculadora
854. Aprende a dominar tu calculadora paso a paso para ganar tiempo el día del examen.
855. 📟 SISTEMA LISTO
856. SELECCIONA UN CONCEPTO EN EL TECLADO PARA INICIAR UN TUTORIAL EN VIDEO
857. Teclado de conceptos
858. Sonido
859. Obras del Programa
860. Biblioteca de obras del programa francés · 6e → 1re · 31 obras [FR]
861. Mi Horario
862. Horario optimizado por IA ✨
863. Vista Semana
864. Vista Mes
865. ◀ Mes anterior
866. Mes siguiente ▶
867. Solo tareas clave
868. Semana A
869. Semana B
870. Definir A/B
871. sesión(es) sin terminar
872. estos días pasados. ¿Quieres que las desplace a un hueco libre?
873. Las sesiones con Ficha disponible se pueden clicar → acceso directo a la Biblioteca
874. Consejo: Arrastra y suelta las sesiones para cambiar tu horario cuando quieras!
875. Escuela
876. 💡 Consejo IA:
877. 🎯 Objetivo del día
878. 📋 Método de entrenamiento
879. 🧰 Herramientas para practicar:
880. 🎮 Juegos y Quiz
881. Hecho
882. Lanzar
883. ✓ ¡Sesión completada!
884. Bloqueo fijo — nunca se moverá ni recalculará.
885. 📚 Ficha asociada
886. Abrir Ficha PDF ↗
887. Ver en Biblioteca
888. He terminado
889. English
890. Deutsch
891. Español
892. hui", "home.noTasksToday": "Rien à faire aujourd
893. app.", "settings.helpButton": "Rejouer le tutoriel", "settings.onboardingTitle": "Aperçu Onboarding", "settings.onboardingDesc": "Teste le parcours d
894. aperçu", "team.title": "À Propos de l
895. origine de PMTC. Conçoit l
896. apprentissage et veille à la qualité académique des fiches et exercices.", "team.m3.role": "Co-fondatrice & Design / Communauté", "team.m3.bio": "Soigne l
897. élèves au quotidien.", "page.tutor.bubble": "Un chapitre à réviser ? 💬", "page.tutor.title": "Coucou ! Moi c
898. hui ? Dis-moi ce qu
899. IA", "page.library.noResults": "— essaie d
900. aide.", "page.python.corrected": "✏️ Correction affichée — lis l
901. entraînement", "planner.toolsLabel": "🧰 Outils pour t
902. s Tasks", "home.noTasksToday": "Nothing to do today! 🎉", "home.badges": "Badges", "home.quickAccess": "Quick Access", "home.tasks": "tasks", "home.brainRoom": "My Brain
903. s visual identity and runs the student community day to day.", "page.tutor.bubble": "A chapter to review? 💬", "page.tutor.title": "Hi! I
904. re reviewing together!", "page.tutor.cta": "Let
