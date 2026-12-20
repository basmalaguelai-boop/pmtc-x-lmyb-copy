# 07 — Planning, devoirs et mode focus

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/focus/ActivityCard.jsx`

1. Activité
2. Série
3. Semaine
4. Moins
5. Plus

## `src/components/focus/Calculator.jsx`

1. > <span className=
2. > <p className=
3. > <Btn label=
4. /> <Btn label=
5. flex items-center justify-center rounded-xl text-sm font-bold transition active:scale-90 select-none py-2.5 ${colSpan === 2 ? "col-span-2" : ""}
6. Calculator

## `src/components/focus/FloatingTimer.jsx`

1. > <span className=
2. /> : <Play className=
3. > <X className=

## `src/components/focus/FocusMode.jsx`

1. Réduire (le timer continue en arrière-plan)
2. > <FocusMascot state=
3. > <RotateCcw className=
4. /> Pause</> : <><Play className=
5. > <p className=
6. >🎯 Objectif</p> <p className=
7. Focus
8. Appliquer
9. Flip Clock
10. Pause
11. Start

## `src/components/focus/FocusMusicPlayer.jsx`

1. Lofi
2. Pluie
3. Océan
4. Forêt
5. Feu
6. Bruit Blanc
7. océan
8. forêt
9. cheminée
10. Feu de camp
11. Lofi Ambient
12. Enter
13. Rechercher une musique, artiste, genre…
14. ><X className=
15. /> : <Search className=
16. Choisis une ambiance ou recherche une musique
17. flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${active ? "text-white border-transparent shadow-md" : "bg-background text-foreground border-border hover:border-foreground/20"}
18. Musique d'étude
19. Ambiances
20. Recherche
21. Sons générés (instantané)
22. Recherche en cours…
23. Tape pour rechercher sur YouTube 🔍
24. ▶️ Utilise les contrôles YouTube pour la lecture

## `src/components/focus/FocusTasksCard.jsx`

1. Focus
2. Enter
3. Add a task...
4. Tasks
5. No tasks yet

## `src/components/focus/SessionSummary.jsx`

1. 1px solid ${mc.color}40
2. Session terminée !
3. Coins Boutique
4. Humeur du cerveau
5. Nouvelle session

## `src/components/planner/AddTaskForm.jsx`

1. Matières principales
2. Langues vivantes 2
3. Spécialités
4. Remplis le titre, la matière et la date limite
5. Devoir ajouté !
6. Ex: Exercices p.45 — Pythagore
7. Matière
8. Détails supplémentaires...
9. Titre du devoir *
10. Matière *
11. Date limite *
12. Priorité
13. Durée (min)
14. Notes

## `src/components/planner/BlockedSlotsModal.jsx`

1. Créneaux Bloqués & Loisirs
2. Clique sur deux cases pour créer un créneau bloqué

## `src/components/planner/CalendarView.jsx`

1. Mathématiques
2. SPC
3. Histoire
4. Français [FR]
5. Anglais
6. Mon Emploi du Temps
7. Planning optimisé par l'IA ✨
8. ⚡ Générer mon temps fort
9. 💡 Conseil IA :

## `src/components/planner/ConflictWarningModal.jsx`

1. C'est pas grave, je continue
2. OK, je décale à un autre créneau
3. Petit rappel 🧠
4. J'ai vérifié ce créneau pour toi :
5. C'est pas grave, je continue 😊
6. Tu gardes le contrôle — choisis ce qui t'arrange !

## `src/components/planner/ConstraintsForm.jsx`

1. Mardi
2. Mercredi
3. Jeudi
4. Vendredi
5. Samedi
6. Dimanche
7. >Mode de transport…</option> <option value=
8. >Bus</option> <option value=
9. >Voiture</option> <option value=
10. >Autre</option> </select> <div> <Input type=
11. /> <p className=
12. >Départ matin</p> </div> </div> <div> <p className=
13. >Heure de retour chez toi le soir (chaque jour) :</p> <div className=
14. /> Loisirs / activités fixes </Label> <div className=
15. > <Plus className=
16. /> </button> </div> <div className=
17. > <X className=
18. >🚫 Créneaux bloqués</Label> <div className=
19. /> <span className=
20. >→</span> <input type=
21. > + Ajouter </button> </div> <div className=
22. Mes contraintes personnelles
23. Coucher
24. Max travail/jour (heures)
25. Transport et trajets
26. Mode de transport…
27. Bus
28. Voiture
29. Autre
30. Départ matin
31. Heure de retour chez toi le soir (chaque jour) :
32. Loisirs / activités fixes
33. 🚫 Créneaux bloqués

## `src/components/planner/ExportPlanButton.jsx`

1. Mathématiques
2. Physique-Chimie
3. SVT
4. Histoire-Géographie
5. Français [FR]
6. Anglais
7. SES
8. Philosophie
9. Fiche disponible
10. >${day.day_name}</div> <div style=
11. Segoe UI
12. Planning de révision
13. Mon Planning de Révision
14. 💡 Conseil IA :

## `src/components/planner/GeorgieCopilot.jsx`

1. Qu'est-ce que j'ai à faire ce soir ?
2. Contrôle de maths vendredi
3. Je suis fatigué, décale mes révisions à demain
4. J'ai fini mon devoir d'anglais
5. Génère mon planning
6. Salut ! Je suis Georgie 🧠 Dis-moi ce que tu as à faire, ou demande-moi de décaler tes révisions. Tu peux écrire ou parler 🎤
7. Dictée non supportée sur ce navigateur.
8. Voix activée
9. Voix coupée
10. Photo de ton agenda
11. Enter
12. Écris ou parle à Georgie…
13. Dicter
14. Envoyer
15. Georgie Copilot
16. Parle ou écris — je m'occupe du reste 🧠
17. 📷 Photo analysée

## `src/components/planner/GoogleCalendarSync.jsx`

1. Génère d'abord un planning.
2. Synchronisation échouée.
3. Connecte ton agenda Google d'abord.
4. Agenda Google connecté ✅ — je synchronise ton planning…
5. Connexion non détectée — réessaie.
6. Connexion à Google Calendar impossible.
7. Agenda Google déconnecté.
8. Déconnexion impossible.
9. Vérification de la connexion…
10. Agenda connecté — synchronisation en cours…
11. Ton agenda est connecté — clique sur Synchroniser pour envoyer ton planning.
12. Connecte ton compte Google pour recevoir des notifications de rappel sur ton téléphone.
13. Sync…
14. Synchroniser
15. Déconnecter Google Calendar
16. Déconnecter
17. Vérification…
18. Connecter mon agenda

## `src/components/planner/PhotoTimetableImporter.jsx`

1. Lundi
2. Mardi
3. Mercredi
4. Jeudi
5. Vendredi
6. /> <span className=
7. >→</span> <input type=
8. > <Plus className=
9. Mathématiques
10. Upload en cours…
11. Scan visuel en cours… 📷
12. > <Check className=
13. /> Confirmer et Enregistrer </button> <p className=
14. Libre
15. Créneau
16. L'IA lit ton emploi du temps
17. Photo, capture d'écran ou PDF
18. Pronote · École Directe · Google Calendar · Calendrier papier [FR]
19. Scan terminé !
20. Vérifie les horaires ci-dessous, ajuste une case si besoin, puis confirme.
21. Semaine A
22. Semaine B
23. Pause méridienne
24. Confirmer et Enregistrer
25. Une fois validé, ce rythme reste stocké sur ton compte 🧠

## `src/components/planner/PlannerControlDeck.jsx`

1. Mascot Arcade HQ & Control Hub
2. Je construis ton planning optimal… 🧠
3. Ajoute ton premier devoir et je m'occupe du reste !
4. > <div className=
5. > <CalendarDays className=
6. /> </div> Planning IA </h1> <p className=
7. > <Plus className=
8. > <span className=
9. /> <div className=
10. > <p className=
11. > <Mic className=
12. /> <span className=
13. >Parler à Georgie</span> </button> <p className=
14. Planning IA
15. Ajouter un devoir
16. Parler à Georgie
17. (Dicte tes commandes : « contrôle maths vendredi », « décale mes révisions », « génère mon planning »…)
18. IA Generator
19. Importer mon EDT
20. Aujourd'hui
21. Rien pour aujourd'hui — profite-en 🌙
22. Mon Rythme
23. Créneaux Bloqués
24. Nouveau devoir
25. ou importe depuis Pronote [FR]
26. 📷 Importer mon emploi du temps

## `src/components/planner/PlannerTable.jsx`

1. Ton planning personnalisé

## `src/components/planner/PronoteImporter.jsx`

1. Aucun devoir détecté. Essaie de copier le contenu depuis l'onglet Travail à faire de Pronote. [FR]
2. > <div className=
3. > <ClipboardPaste className=
4. /> </div> <div className=
5. > <p className=
6. >Importer depuis Pronote</p> <p className= [FR]
7. /> : <ChevronDown className=
8. > 💡 <strong>Comment faire :</strong> Dans Pronote, ouvre [FR]
9. Colle ici le texte copié depuis Pronote... [FR]
10. élève a copié-collé du texte depuis Pronote (l [FR]
11. Importer depuis Pronote [FR]
12. Colle ton agenda Pronote → l'IA extrait les devoirs automatiquement [FR]
13. Comment faire :
14. Dans Pronote, ouvre "Travail à faire", sélectionne tout (Ctrl+A) et colle ici (Ctrl+V). [FR]
15. Analyse en cours…
16. Analyser avec l'IA
17. Import en cours…

## `src/components/planner/QuickAddTask.jsx`

1. Texte
2. Photo
3. Voix
4. SES
5. spécialités
6. → le prochain jour de ce nom (à partir d'aujourd'hui) *
7. sans autre précision → ce vendredi *
8. → le lundi de la semaine suivante * Si aucune date n'est détectable → ${defaultDate} - priority :
9. si mention de contrôle/devoir sur table/examen/bac/brevet/évaluation, [FR]
10. si devoir maison/exercice/leçon à apprendre,
11. Je n'ai pas détecté de devoir. Essaie d'être plus précis 🙂
12. Oups, l'analyse a échoué. Réessaie.
13. Analyse la photo de mon agenda ci-dessus.
14. Aucun devoir détecté sur la photo. Essaie une photo plus nette.
15. Upload ou analyse impossible. Réessaie.
16. La dictée vocale n'est pas supportée sur ce navigateur.
17. Ex : « contrôle de maths vendredi, lire chapitre 4 SVT pour lundi, exercices p.72 anglais demain »
18. Upload en cours…
19. L'IA lit ta photo…
20. Je t'écoute… parle !
21. Appuie et dicte tes devoirs
22. /> L'IA lit tout ça…</> : <><Sparkles className=
23. > Recommencer </button> </div> <div className=
24. Modifier
25. Supprimer
26. image et extrais TOUS les devoirs visibles.` : `L
27. hui" / "ce soir" → ${today} * "demain" → +1 jour * "après-demain" → +2 jours * "lundi/mardi/.../dimanche" → le prochain jour de ce nom (à partir d
28. hui) * "vendredi" sans autre précision → ce vendredi * "la semaine prochaine" → +7 jours * "lundi prochain" → le lundi de la semaine suivante * Si aucune date n
29. ai pas détecté de devoir. Essaie d
30. IA lit tout ça…</> : <><Sparkles className="w-4 h-4" /> Classer avec l
31. IA extrait tous les devoirs d
32. L'élève a photographié son cahier de textes / agenda. Analyse l'image et extrais TOUS les devoirs visibles.
33. L'élève a écrit (ou dicté) en langage naturel tout ce qu'il a à faire. Extrais chaque devoir distinct.
34. L'IA lit tout ça…
35. Classer avec l'IA
36. Photo analysée — refais-en une
37. Prends en photo ton agenda
38. L'IA extrait tous les devoirs d'un coup
39. Dis tout d'un coup : « contrôle maths vendredi, lire SVT lundi »
40. Recommencer
41. Ajout…

## `src/components/planner/QuickAnalysis.jsx`

1. À définir
2. Exemple : Lundi 7 avril — Maths : contrôle sur les fonctions Mardi 8 avril — Français : rendre la fiche de lecture Mercredi — Physique : exercices p.52 [FR]
3. > <span className=
4. > <p className=
5. > <Badge variant=
6. est une évaluation/contrôle/interrogation, "moyenne" si c
7. Analyse rapide de la semaine
8. Colle ici ton texte depuis Pronote ou ton agenda. L'IA identifiera les matières et les priorités automatiquement. [FR]

## `src/components/planner/RythmeDrawer.jsx`

1. Mon Rythme & Contraintes
2. Ajuste tes horaires et préférences pour un planning optimal

## `src/components/planner/SessionMoveControl.jsx`

1. > <p className=
2. > <CalendarDays className=
3. /> Déplacer cette session </p> <div className=
4. > <ChevronLeft className=
5. /> Veille </button> <input type=
6. > Lendemain <ChevronRight className=
7. Déplacer cette session
8. Veille
9. Lendemain

## `src/components/planner/SmartCalendarView.jsx`

1. Samedi
2. Dimanche
3. > <GripVertical className=
4. /> <div className=
5. > <Lightbulb className=
6. /> <span className=
7. > <BookOpen className=
8. /> : <Layers className=
9. Enter
10. Méthode : relis ton cours, puis teste-toi. Va dans l'Espace Jeux pour t'entraîner ou génère des flashcards ci-dessous.
11. févr.
12. août
13. déc.
14. Lundi
15. Mardi
16. Mercredi
17. Jeudi
18. Vendredi
19. Lun
20. Mar
21. Mer
22. Jeu
23. Ven
24. Sam
25. Dim
26. > <span className=
27. Clique pour définir le type de semaine actuelle
28. >🧠</motion.span> <p className=
29. /> <p className=
30. ><span className=
31. > <p className=
32. Haute
33. Basse
34. Moyenne
35. hui : révise "${session.task}" — relis ton cours et fais un exercice d
36. Espace Jeux pour t
37. C'est le moment idéal ! Ton cerveau est frais, on en profite pour caler une vraie session sur "${session.task}" et faire quelques quiz. Vas-y à fond !
38. Ce soir, on se concentre sur l'essentiel. On a une session courte pour boucler "${session.task}" et réviser. Reste bien concentré pour pouvoir vite te détendre !
39. Aujourd'hui : révise "${session.task}" — relis ton cours et fais un exercice d'application.
40. École — ${start} à ${end}
41. flex min-w-[600px] ${fullscreen ? "h-full" : ""}
42. Échéance · ${dl.priority === "haute" ? "Haute" : dl.priority === "basse" ? "Basse" : "Moyenne"}
43. 1px solid ${c.border}
44. Crée 10 flashcards de révision pour : "${session.task}" en ${session.subject}. Mélange définitions, formules (si applicable), questions conceptuelles. Réponds UNIQUEMENT en JSON.
45. Fiche
46. Pourquoi ce créneau ?
47. ) : ( /* Vue mois — vision globale du calendrier avec badges DEADLINE */

## `src/components/planner/SubjectColorPicker.jsx`

1. Mathématiques
2. Français [FR]
3. Histoire-Géographie
4. SVT
5. Physique-Chimie
6. Anglais
7. Technologie
8. SES
9. Philosophie
10. Couleurs des matières
11. Réinitialiser les couleurs

## `src/components/planner/TaskList.jsx`

1. Haute
2. Moyenne
3. Basse
4. Tous
5. Urgents
6. À venir
7. Terminés
8. Aucun devoir terminé pour le moment.
9. Aucun devoir dans cette catégorie.
10. Marquer ${task.title} comme non terminé
11. Marquer ${task.title} comme terminé
12. 📋 Mes devoirs
13. + Ajouter mon premier devoir
14. Réduire

## `src/components/planner/TimetableImporter.jsx`

1. Lundi
2. Mardi
3. Mercredi
4. Jeudi
5. Vendredi
6. Format PDF requis.
7. Upload failed
8. Extraction failed
9. No timetable data found in PDF
10. Emploi du temps analysé ! Semaines A/B détectées 📅
11. Timetable analysis failed
12. Impossible d'analyser le PDF. Vérifie qu'il s'agit bien d'un emploi du temps.
13. > <div className=
14. > <FileText className=
15. /> </div> <div className=
16. > <p className=
17. > Importer mon emploi du temps (PDF) </p> <p className=
18. /> : <ChevronDown className=
19. > <label className=
20. /> <p className=
21. >Clique pour uploader ton PDF</p> <p className=
22. > <Bus className=
23. Semaine A
24. Semaine B
25. analyser le PDF. Vérifie qu
26. Importer mon emploi du temps (PDF)
27. Upload ton PDF → l'IA détecte Semaine A/B, les cours fixes et la pause méridienne
28. Clique pour uploader ton PDF
29. Format PDF uniquement · L'IA extrait les horaires
30. Étape 1 :
31. Étape 2 :
32. Renseigne tes trajets dans "Contraintes". L'IA croise tout pour générer ton planning.
33. ✅ Emploi du temps analysé
34. Supprimer

## `src/components/planner/UrgencyBadge.jsx`

1. Haute
2. Moyenne
3. Basse
4. Urgent
5. Dépassé
6. Priorité : ${text || c.label}

## `src/components/planner/VoiceGeorgie.jsx`

1. Parler à Georgie
2. Micro bloqué — autorise-le dans les réglages.
3. D'accord !
4. Oups, petit bug. Réessaie ?
5. Fermer
6. Voix activée
7. Voix coupée
8. Parler
9. Je t'écoute…
10. Parle naturellement, dis ta commande
11. Je réfléchis…
12. Je te réponds…
13. Georgie
14. Tu as dit
15. Dis par exemple : « contrôle de maths vendredi », « décale mes révisions à demain », « j'ai fini mon devoir d'anglais »…

## `src/components/planner/VoiceWaveform.jsx`

1. Appuie sur le micro pour dicter 🎤

## `src/components/planner/WeeklyAvailability.jsx`

1. Lun
2. Mar
3. Mer
4. Jeu
5. Ven
6. Sam
7. Dim
8. Cours
9. Sport
10. Repos
11. Autre
12. Occupé
13. Enter
14. Label (ex: Foot, Cours piano…)
15. Mes indisponibilités
16. Clique sur deux cases pour créer un créneau bloqué

## `src/lib/focusThemes.js`

1. Cyberpunk Grid
2. Néon et grille futuriste
3. Rainy Forest
4. Pluie et forêt apaisante
5. Coffee Shop

## `src/lib/plannerGameLink.js`

1. 6ème [FR]
2. 5ème [FR]
3. 4ème [FR]
4. 3ème [FR]
5. 1ère
6. Terminale [FR]
7. Ter
8. Mathématiques (spécialité)

## `src/lib/plannerScheduler.js`

1. Production/Rédaction
2. Révision finale
3. échéance (T_fin) jusqu
4. un intervalle fixe de jours de repos. // Répétition espacée : augmentation progressive de l
5. long terme — 4 phases (Recherche → Production → Relecture → Révision) étalées sur ${daysRemaining}j
6. moyen terme — sessions espacées avec répétition espacée sur ${daysRemaining}j
7. court terme — répartition sur ${daysRemaining}j restants

## `src/lib/plannerSubjects.js`

1. Anglais / Langue vivante
2. Anglais
3. Français [FR]
4. Mathématiques
5. Histoire-Géographie
6. EMC
7. EPS
8. Arts plastiques
9. Éducation musicale
10. Espagnol
11. Allemand
12. Arabe
13. Latin
14. Grec
15. 6ème [FR]
16. Sciences et technologie
17. Langue et culture de l'Antiquité
18. 5ème [FR]
19. Physique-Chimie
20. SVT
21. Technologie
22. 4ème [FR]
23. 3ème [FR]
24. Découverte professionnelle
25. SES
26. SNT
27. Enseignement scientifique
28. Arts
29. 1ère
30. Philosophie
31. Mathématiques (spécialité)
32. Physique-Chimie (spécialité)
33. SVT (spécialité)
34. SES (spécialité)
35. NSI (spécialité)
36. HGGSP (spécialité)
37. LLCER (spécialité)
38. HLP (spécialité)
39. SI (spécialité)
40. Terminale [FR]
41. Maths expertes
42. Maths complémentaires

## `src/lib/planningEngine.js`

1. À faire aujourd'hui
2. À venir
3. En retard
4. hui" (échéance aujourd
5. ⚠️ En retard : « ${task.title} » (${task.subject}) — depuis ${Math.abs(days)} jour(s). Rattrape-le vite !
6. 🔥 À faire aujourd'hui : « ${task.title} » (${task.subject}). ${mins} min prévues.
7. 🔔 Contrôle de ${task.subject} dans ${days} jour(s) : ${mins} min de révision recommandées aujourd'hui !
8. 📅 « ${task.title} » (${task.subject}) à venir dans ${days} jours. Anticipe !

## `src/pages/Planner.jsx`

1. Dimanche
2. Lundi
3. Mardi
4. Mercredi
5. Jeudi
6. Vendredi
7. Samedi
8. Failed to persist planner config
9. Mar
10. un créneau bloqué
11. école
12. je décale
13. OK, je remets comme c'était — à toi de choisir un autre créneau 🔄
14. Créneau déplacé ✨
15. Aucune session à décaler — tout est à jour 🎉
16. Devoir supprimé
17. Ajoute des devoirs d'abord !
18. à déterminer
19. MODE TEMPS FORT : génère seulement les sessions urgentes (haute priorité ou deadline ≤ 3 jours).
20. Apprendre la liste des 20 verbes de vocabulaire et relire la frise chronologique
21. Fais la simulation de 10 questions sur la boîte à outils OU va dans l'Espace Jeux pour tester tes dates
22. Plan generation failed
23. Erreur lors de la génération du planning.
24. L'IA n'a pas pu générer un planning valide. Réessaie.
25. Planning étalé dynamiquement sur toute la période, week-end inclus, dans le respect de ta capacité quotidienne.
26. est tard pour travailler (ton coucher : ${sleepTime}). Tu risques d
27. à aujourd
28. étude ne doit être placée dans ces créneaux. C
29. hui est le ${todayStr}. L
30. échéance (T_fin) jusqu
31. un intervalle fixe de jours de repos, avec répétition espacée (augmentation progressive de l
32. exécutution concentrée sur la première ou la dernière semaine. Lissage de charge (Plafonnement H_max) : - H_max = ${constraints?.maxStudyPerDay || 2}h/jour. Si l
33. étalement : - PLACE EXACTEMENT une session de chaque devoir sur CHACUNE des dates listées pour ce devoir. N
34. élève doit faire concrètement ce jour-là, ex: "Apprendre la liste des 20 verbes de vocabulaire et relire la frise chronologique") et "method" (comment s
35. Espace Jeux pour tester tes dates"). 6. L
36. évaluations complexes, mémorisation, fiches de méthode) sur les créneaux à haute disponibilité : Vendredi après-midi/soir, Samedi (toute la journée) et Dimanche. 9. Le week-end est le PIVOT de l
37. est là qu
38. IA n
39. étalement calculé) ── // On remplace le placement libre du LLM par les dates calculées par l
40. étalement, qui garantit : (1) utilisation du week-end (Lun→Dim), (2) étalement // sur toute la période [aujourd
41. est le jour J pour « ${t} » — dernière session avant l
42. Cette session est à ${session.time}, c'est tard pour travailler (ton coucher : ${sleepTime}). Tu risques d'être fatigué(e) !
43. N'oublie pas que ce jour-là tu as « ${b.label || b.type || "un créneau bloqué"} » (${b.from}–${b.to}) sur ${dayName}.
44. Tu as un cours de ${s.subject || "école"} (${s.start}–${s.end}) sur ${dayName} à ce créneau.
45. - « ${d.title} » [${d.category.toUpperCase()}] (deadline J-${d.daysRemaining}, ${d.sessions} session(s), stratégie: ${d.strategy}
46. ) → dates: ${d.dates.join(", ") || "à déterminer"}
47. PAUSE MÉRIDIENNE : ${timetable.lunchBreak.start}-${timetable.lunchBreak.end} (INDISPONIBILITÉ TOTALE)
48. C'est le jour J pour « ${t} » — dernière session avant l'échéance !
49. Programmé aujourd'hui car « ${t} » est demain. On anticipe !
50. Avance sur « ${t} » — ton échéance est dans ${d.daysRemaining} jours, on s'y met tôt.
51. Préparation anticipée de « ${t} » (échéance dans ${d.daysRemaining} jours) — phase : ${d.phases[dateIdx]}.
52. Planning généré ! 🎉 ${sessionCount} sessions réparties sur ${daysCount} jour(s). Chaque session explique pourquoi elle est placée à ce créneau — clique pour voir le détail.
53. disponibles dans la Bibliothèque — l'IA les associera automatiquement à tes sessions.

## `src/pages/TodayFocus.jsx`

1. Ce soir, qu'est-ce que je dois faire ?
2. En retard
3. Urgent
4. Bientôt
5. Plus tard
6. Impossible de cocher ce devoir.
7. Dimanche
8. Lundi
9. Mardi
10. Mercredi
11. Jeudi
12. Vendredi
13. Samedi
14. > <Clock className=
15. > <motion.div className=
16. est-ce que je dois faire ?" // Affiche la checklist quotidienne (devoirs du jour + en retard) avec cases à cocher. // Utilise le moteur planningEngine.getDailyChecklist déjà construit. // Pensé pour 17h après l
17. Planning
18. Ce soir
19. Rien pour ce soir — profite-en pour souffler 🌙
20. Tout est fait pour ce soir !
21. Tu peux souffler tranquillement 🌙
22. Ajouter un devoir
23. Rien à faire ce soir
24. Aucun devoir pour aujourd'hui ni en retard. Profite !
