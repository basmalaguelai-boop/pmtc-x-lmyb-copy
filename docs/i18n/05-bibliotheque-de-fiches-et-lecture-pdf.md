# 05 — Bibliothèque de fiches et lecture PDF

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/library/DocumentCard.jsx`

1. flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${lvl.label}
2. Ouvrir

## `src/components/library/fiche/CommonWidgets.jsx`

1. > <div className=
2. Terme
3. /> <div className=
4. > <table className=
5. Carte mentale
6. Arguments principaux
7. Axe…
8. Argument…
9. 2px solid ${accent}33
10. 1px solid ${accent}1A
11. Aucune définition générée.
12. Sens commun :
13. Sens philo. :
14. Aucune erreur répertoriée.
15. Aucune compétence.
16. Aucun argument.

## `src/components/library/fiche/FicheDecor.jsx`

1. inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-body ${className}
2. 1px solid ${color}30
3. 1.5px solid ${borderColor}30
4. relative rounded-sm p-3 shadow-md ${className}
5. flex items-center justify-center rounded-full shrink-0 ${sizes[size]} ${className}

## `src/components/library/fiche/FicheDynamique.jsx`

1. Sauvegarder
2. Fiche sauvegardée ! ✅
3. Gabarit sauvegardé ! ✅
4. flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === "view" ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}
5. flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === "edit" ? "text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}
6. 1px dashed ${accent}40
7. Fiche complétée
8. Gabarit vierge
9. ✏️ Mode gabarit — remplis chaque champ avec tes propres mots, puis sauvegarde.

## `src/components/library/fiche/HgWidgets.jsx`

1. > <div className=
2. ><Pictogram emoji=
3. /></div> <div className=
4. Repères spatio-temporels
5. Lieu
6. /> Temporel</div> <div className=
7. > <span className=
8. 1px solid ${accent}1A
9. Aucun événement.
10. Aucun acteur.
11. Spatial
12. Temporel
13. Aucun mot.

## `src/components/library/fiche/IntertwineWidget.jsx`

1. Philosophie
2. > <div className=
3. Notion liée…
4. 1.5px solid ${accent}40
5. 1px dashed ${accent}40
6. + Ajouter une notion liée
7. Clique sur une notion pour explorer sa fiche →

## `src/components/library/fiche/LitWidgets.jsx`

1. Problématique
2. > <div className=
3. > <Pictogram emoji=
4. /> <p className=
5. > <span className=
6. /> <div className=
7. Synonyme…
8. ><ArrowLeftRight className=
9. /> Antonymes / Opposés</div> <div className=
10. multiline /> </div> <div className=
11. 1px solid ${accent}26
12. 4px solid ${accent}
13. 1px solid ${accent}1A
14. Enjeu :
15. Antonymes / Opposés
16. Aucun auteur.
17. Thèse :
18. Aucun raisonnement.
19. Thèse A
20. MAIS… Thèse B
21. Aucune œuvre.

## `src/components/library/fiche/SciWidgets.jsx`

1. > <div className=
2. > <Pictogram emoji=
3. /> <div className=
4. Nom de la formule
5. Expression…
6. Exemple chiffré…
7. > <span className=
8. 1.5px solid ${accent}26
9. 4px solid ${accent}
10. 1px solid ${accent}1A
11. Aucun théorème.
12. Aucune formule.
13. 💡 Application numérique
14. Aucune question type.
15. Aucune propriété.

## `src/components/library/fiche/WidgetShell.jsx`

1. 1.5px solid ${accent}28

## `src/components/library/FlashcardsViewer.jsx`

1. > <X className=
2. > <motion.div className=
3. > <div className=
4. >Session terminée !</h3> <p className=
5. > <RotateCcw className=
6. /> Recommencer </button> </motion.div> ) : ( <> <p className=
7. Regénérer
8. Session terminée !
9. Recommencer
10. Clique pour révéler la réponse
11. ✅ Réponse
12. À revoir 🔄
13. Maîtrisé ✅

## `src/components/library/GeneratedSheetViewer.jsx`

1. Impossible de générer les flashcards
2. Erreur lors de la génération des flashcards
3. Fiche sauvegardée dans ta Bibliothèque ! ✅
4. > <div className=
5. > <FileText className=
6. /> <div> <p className=
7. /> : <BookOpen className=
8. > <Bot className=
9. > <Save className=
10. /> : <Download className=
11. > <X className=
12. /> <p className=
13. >Génération de la fiche en cours…</p> <p className=
14. 📋 Modèle
15. ✨ Fiche complète
16. Sauvegarder
17. Word
18. Génération de la fiche en cours…
19. Tu peux fermer cette fenêtre et continuer à naviguer !

## `src/components/library/ModeleFicheViewer.jsx`

1. Voir l'intro
2. Ouvrir le PDF
3. > <Eye className=
4. /> Télécharger </a> </div> <p className=
5. abord, télécharge seulement si tu veux l
6. 📋 Modèle
7. ✨ Fiche complète
8. Télécharger
9. Modèle de fiche officiel
10. Ce modèle a été conçu par ton professeur pour
11. Voir le modèle
12. Visualise d'abord, télécharge seulement si tu veux l'imprimer ou l'annoter hors-ligne.
13. ) : ( // Full PDF in-app iframe

## `src/components/library/NoSheetPanel.jsx`

1. >📋 Informations</th></tr> <tr><td class=
2. >Matière</td><td>${esc(card.subject)}</td></tr> <tr><td class=
3. >Niveau</td><td>${esc(card.level)}</td></tr> <tr><td class=
4. >Chapitre</td><td>${esc(card.chapter)}</td></tr> </table> <table> <tr><th colspan=
5. >📌 Compétences</th></tr> <tr><td colspan=
6. >📚 Définitions & Règles</th></tr> <tr><td colspan=
7. >📋 Méthode / Questions Types</th></tr> <tr><td colspan=
8. >🖼️ Schéma Visuel</th></tr> <tr><td colspan=
9. >⚠️ Erreurs à éviter</th></tr> <tr><td colspan=
10. Modèle ouvert dans un nouvel onglet 📄
11. Un PDF officiel existe pour ce chapitre. Tu peux le consulter directement, générer une fiche enrichie par IA, ou l'explorer avec le Tuteur.
12. Pas encore de fiche pour ce chapitre. Génère automatiquement une fiche complète par IA, télécharge un modèle vierge, ou construis-la avec le Tuteur.
13. Modèle de Fiche de Révision
14. Prête-moi ton Cerveau — À compléter
15. Matière
16. Niveau
17. Chapitre
18. 📌 Compétences
19. 📚 Définitions & Règles
20. 📋 Méthode / Questions Types
21. 🖼️ Schéma Visuel
22. ⚠️ Erreurs à éviter
23. Générer Automatiquement
24. En arrière-plan — tu peux naviguer librement
25. 📄 Télécharger le Modèle PDF d'origine
26. Fichier PDF officiel fourni
27. 📄 Télécharger le Modèle PDF
28. Fiche vierge à compléter
29. Débloquer avec le Tuteur IA
30. Construis la fiche pas à pas

## `src/components/library/PdfAnnotator.jsx`

1. 🍑 Pêche
2. >⚙️</span> : <BookOpen className=
3. > <ExternalLink className=
4. > <X className=
5. Mode lecture — le PDF défile normalement
6. Mode annotation — clique sur la fiche pour placer
7. > <feTurbulence type=
8. /> <feDisplacementMap in=
9. Enter
10. Escape
11. Tape ta note… (Entrée pour valider)
12. flex items-center gap-1 bg-gray-100 rounded-2xl p-1 ${readMode ? "opacity-40 pointer-events-none" : ""}
13. 4px solid ${activeStickyColor.border}
14. 4px solid ${ann.stickyColor.border}
15. flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${tool === t.id && !readMode ? "bg-white shadow-sm text-violet-700 border border-violet-200" : "text-gray-500 hover:text-gray-700"}
16. Plein écran
17. Cliquer sur la fiche pour placer

## `src/components/library/SheetAnnotator.jsx`

1. 🍑 Pêche
2. Enter
3. Escape
4. Tape ta note… (Entrée pour valider)
5. 4px solid ${activeStickyColor.border}
6. 4px solid ${ann.stickyColor.border}
7. flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${tool === t.id ? "bg-white shadow-sm text-violet-700 border border-violet-200" : "text-gray-500 hover:text-gray-700"}
8. Sélectionne du texte à surligner
9. Cliquer sur la fiche pour placer

## `src/components/library/SheetViewer.jsx`

1. Lecture audio démarrée 🔊
2. Impossible de générer l'audio
3. Résume en 3-4 phrases claires et concrètes le chapitre "${file.title}" (${file.card?.subject}, niveau ${file.card?.level}). Donne les points essentiels à retenir pour réviser.
4. Fiche de révision sur ${file.title}.
5. Plein écran
6. Afficher les outils
7. Annoter
8. Flashcards
9. Masquer

## `src/components/library/UploadDocumentForm.jsx`

1. Remplis tous les champs obligatoires
2. Document soumis ! Il sera visible après validation.
3. Ex: Fiche résumé — Pythagore
4. Courte description du document...
5. Clique pour sélectionner un fichier
6. Description
7. Fichier PDF

## `src/pages/Library.jsx`

1. Le document de cours est disponible mais concentre-toi sur les concepts clés du chapitre.
2. > <X className=
3. > <div className=
4. > <label className=
5. > <FileText className=
6. /> <p className=
7. Sélection vidée.
8. URL du fichier pour une carte: DB d
9. eleve cherche: "${searchQuery}" Retourne les numeros des chapitres correspondant semantiquement (synonymes, fautes d
10. flex items-center gap-2 px-4 py-1.5 rounded-full border font-bold text-sm ${lvl.label}
11. Génération de ${cards.length} fiche${cards.length > 1 ? "s" : ""} en arrière-plan… 🚀
12. Tu vas désélectionner les ${selectedCards.size} chapitre${selectedCards.size > 1 ? "s" : ""} actuellement cochés. Tu devras les re-sélectionner pour relancer une génération par lot.
