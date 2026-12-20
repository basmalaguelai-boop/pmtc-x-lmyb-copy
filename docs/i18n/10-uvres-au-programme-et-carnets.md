# 10 — Œuvres au programme et carnets

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/oeuvres/ActiveRecallGrading.jsx`

1. À retravailler
2. Insuffisant
3. Passable
4. Correct
5. Très bien
6. Excellent !
7. > <p className=
8. > <div className=
9. > <span className=
10. > <RefreshCw className=
11. ▲ Masquer la réponse modèle
12. ▼ Voir la réponse entièrement rédigée
13. 1px solid ${style.accent}22
14. 1px solid ${style.accent}33
15. 2px solid ${style.accent}44
16. Aucune question disponible pour cette œuvre.
17. Active Recall ✍️
18. Nouvelle
19. Valider ma réponse
20. Réessayer
21. Mots-clés attendus :
22. 📋 Correction analytique :
23. 🏆 Réponse modèle :

## `src/components/oeuvres/AdvancedTimeline.jsx`

1. Précédent
2. Suivant

## `src/components/oeuvres/BDSummary.jsx`

1. L'œuvre en bande dessinée
2. Jean Valjean
3. French man, mid-40s, strong rugged build, short dark messy hair, wearing 19th century French peasant clothes
4. Il était une fois…
5. Les jours passèrent…
6. BD generation failed
7. La génération de la BD a échoué. Réessaie dans un moment.
8. Plein écran
9. Regénérer
10. Générer la BD
11. Quitter le plein écran
12. œuvre, style "L
13. œuvre en bande dessinée" (cf. éditions scolaires Hatier/Nathan).${timelineContext} INTERDICTION : ne sabre pas le récit en 2 pages ! Découpe l
14. œuvre. Ajoute toutes les étapes intermédiaires cruciales, les détails narratifs importants, les rebondissements, pour que l
15. intrigue. Chaque planche contient exactement 6 cases (grille 2 colonnes × 3 lignes). ÉTAPE 1 — COHÉRENCE DES PERSONNAGES (OBLIGATOIRE) : Définis d
16. œuvre, donne un descripteur visuel FIXE et précis (sexe, âge approximatif, corpulence, cheveux, vêtements d
17. relative w-full ${aspectClass} overflow-hidden
18. CHARACTERS (keep EXACT appearance consistent across ALL panels — same face, same sex, same hair, same clothes): ${charBlock}
19. 🎨 L'œuvre en bande dessinée
20. Génération de la planche BD… (scénario + illustrations)
21. 24 à 36 cases à illustrer — cela peut prendre plusieurs minutes ⏳
22. Précédent
23. Suivant
24. 🎨 Illustrations générées par IA — format "L'œuvre en bande dessinée" (style franco-belge éducatif)
25. Réessayer
26. Résumé en bande dessinée
27. 🎨 Générer la BD

## `src/components/oeuvres/BookFocusTimer.jsx`

1. Compagnon de révision
2. /> </svg> <div className=
3. /> Pause</> : <><Play className=
4. 2px solid ${accent}33
5. Pause
6. 🎉 Session terminée !

## `src/components/oeuvres/BookPdfReader.jsx`

1. Jaune
2. Vert
3. Rose
4. Bleu
5. Dézoomer
6. Zoomer
7. Aller à la page
8. Plein écran
9. > <X className=
10. Enter
11. Escape
12. 1px solid ${accent}22
13. 2px solid ${colorObj.color}
14. 1px solid ${accent}33
15. PDF non disponible
16. Tes annotations sont déjà prêtes
17. Dès que le PDF sera disponible, tu pourras surligner le texte, ajouter des notes personnelles, et reprendre ta lecture exactement où tu l'as laissée — tout est sauvegardé sur ton compte.
18. Sélectionne un texte → 📌 Carnet
19. Fermer
20. Ouvrir le PDF
21. Le fichier ne se charge qu'au clic
22. Note
23. Carnet
24. Annuler
25. Sélectionne un texte dans le PDF pour l'envoyer vers ton Carnet de Lecture 📌
26. 📌 Ajouter au Carnet

## `src/components/oeuvres/carnet/CanvasBlock.jsx`

1. 2px dashed ${theme.accent}88
2. Bloc de contenu — glisse pour déplacer${selected ? ", poignée bas-droite pour redimensionner" : ""}

## `src/components/oeuvres/carnet/CarnetPage.jsx`

1. Noter sur 5 étoiles
2. > <div className=
3. > <p className=
4. Titre de l'œuvre
5. Auteur
6. 1px dashed ${theme.borderColor}66
7. Événement ${i + 1}…
8. 1px solid ${theme.borderColor}88
9. 1.5px solid ${theme.borderColor}66
10. 4px solid ${theme.accent}
11. 1px dashed ${theme.borderColor}44
12. 3px solid ${theme.accent}
13. 1px solid ${theme.borderColor}55
14. 1px dashed ${theme.borderColor}
15. → Flèches
16. 📋 Résumé global
17. Ouvre le tiroir Médias pour ajouter stickers & images

## `src/components/oeuvres/carnet/CarnetSkeleton.jsx`

1. Chargement du carnet de lecture
2. 1px solid ${theme.borderColor}55
3. 1px solid ${theme.borderColor}33

## `src/components/oeuvres/carnet/CarnetStyleCustomizer.jsx`

1. Blanc
2. Crème
3. Rose poudre
4. Lavande
5. Ambre doux
6. Ciel pastel
7. Kraft
8. Ardoise
9. Nuit
10. Encre
11. Bordeaux
12. Violet
13. Marron
14. Ivoire
15. Gris clair
16. Couleur de fond personnalisée
17. Couleur de texte personnalisée
18. Police du contenu
19. Police des titres
20. esthétique // du Carnet Dynamique : couleur de fond, couleur & taille du texte, police. // Les 23 thèmes visuels par défaut restent intacts ; l
21. Couleur de fond
22. Couleur libre
23. Couleur du texte
24. Taille du texte
25. Réinitialiser le thème d'origine

## `src/components/oeuvres/carnet/CarnetThemes.js`

1. Romantique, dispersé
2. Dancing Script
3. Playfair Display
4. Tragédie / Dramatique
5. Sombre, structuré
6. Caveat
7. Satire / Comédie
8. 📅 Date de parution
9. 🏛️ Siècle / Mouvement
10. 📚 Édition / Prix
11. ✍️ Élève
12. 🎬 Moment ou scène préféré(e)
13. 💗 Émotions ressenties
14. ✍️ Critique & Avis personnel
15. 🏛️ Siècle
16. 📚 Édition
17. 🎬 Moment préféré
18. 💗 Émotions

## `src/components/oeuvres/carnet/DraggableSticker.jsx`

1. Citation draggable
2. Image draggable
3. Icône draggable
4. Sticker draggable
5. Élément déplaçable — glisse pour repositionner
6. Couleur du cadre
7. Pivoter
8. Pivoter l'élément
9. Redimensionner
10. Redimensionner l'élément
11. Supprimer
12. Supprimer l'élément
13. 2px solid ${sticker.citation?.color || themeAccent}
14. 4px solid ${sticker.citation?.color || themeAccent}
15. 1px dashed ${(sticker.citation?.color || themeAccent) + "44"}
16. 1px solid ${themeAccent}22
17. Choisir la couleur ${c} pour le cadre de la citation
18. Mon analyse

## `src/components/oeuvres/carnet/frameShapes.js`

1. Aucun

## `src/components/oeuvres/carnet/iconLibrary.js`

1. Book
2. BookOpen
3. Bookmark
4. Star
5. Heart
6. Quote
7. Feather
8. PenTool
9. Pencil
10. Brush
11. Palette
12. Camera
13. Image
14. Music
15. Sun
16. Moon
17. Cloud
18. Leaf
19. Crown
20. Sword
21. Shield
22. Ghost
23. Flame
24. Sparkles
25. Zap
26. Clock
27. Calendar
28. MapPin
29. Compass
30. Globe
31. Mountain
32. Waves
33. Wind
34. Snowflake
35. Droplet
36. Lightbulb
37. Eye
38. Brain
39. Smile
40. Award
41. Trophy
42. Medal
43. Target
44. Flag
45. Gift
46. Bell
47. Mail
48. MessageSquare
49. Scissors
50. Paperclip
51. Pin
52. Tag
53. Scroll
54. FileText
55. Newspaper
56. Library
57. GraduationCap
58. School
59. Ruler
60. Highlighter
61. Stamp
62. Search
63. User
64. Users
65. Home
66. Building
67. Circle
68. Square
69. Triangle
70. Plus

## `src/components/oeuvres/carnet/InlineText.jsx`

1. carnet-inline outline-none rounded px-1 transition cursor-text ${multiline ? "whitespace-pre-wrap break-words" : "whitespace-nowrap overflow-hidden"} ${className}

## `src/components/oeuvres/carnet/MediaDrawer.jsx`

1. 🎯 Icônes
2. Rechercher une icône (livre, étoile, couronne…)
3. Enter
4. Rechercher une image (forêt, château, mer…)
5. >Aucune image trouvée. Essaie un autre mot-clé.</p> ) ) : ( <p className=
6. > <span className=
7. /> : <Upload className=
8. >Importer une image</span> <span className=
9. Aucune icône trouvée
10. Forme:
11. Recherche d'images…
12. Aucune image trouvée. Essaie un autre mot-clé.
13. Tape ta recherche puis clique sur OK
14. Importer une image

## `src/components/oeuvres/carnet/TimelineView.jsx`

1. > <div className=
2. 3px solid ${theme.pageBg}
3. 1px solid ${theme.borderColor}66
4. 3px solid ${theme.accent}
5. Événement ${i + 1}…
6. 4px solid ${theme.accent}

## `src/components/oeuvres/CarnetLectureStudio.jsx`

1. Mini-Canva
2. ), eventsView:
3. Mon Carnet
4. Impossible de charger tes carnets. Vérifie ta connexion.
5. Impossible de charger le carnet.
6. ⚠️ Sauvegarde impossible
7. Vérifie ta connexion internet.
8. ⚡ Mode hors-ligne
9. Tes modifications sont enregistrées localement et seront synchronisées au retour du réseau.
10. ✅ Modifications synchronisées
11. Supprimer cet élément ?
12. Es-tu sûr de vouloir supprimer cet élément de la page ? Cette action est irréversible.
13. Supprimer
14. Upload error
15. ⚠️ Upload impossible
16. 🗑️ Carnet supprimé
17. Le carnet a été définitivement supprimé.
18. ⚠️ Suppression impossible
19. Choisir un carnet existant
20. Créer un nouveau carnet de lecture
21. Supprimer le carnet actuel
22. Outils du carnet de lecture
23. Changer le thème visuel du carnet
24. Personnaliser l'esthétique du carnet
25. Ouvrir le tiroir média pour ajouter stickers, icônes et images
26. Sauvegarder le carnet manuellement
27. Exporter le carnet en HTML
28. Importer une image personnelle
29. Navigation entre les pages du carnet
30. Page précédente
31. Page suivante
32. >${block.label}</p><p style=
33. >📋 Résumé global</p><div style=
34. >${i + 1}</div> <div style=
35. >${escapeHtml(c.nom)}</p> <p style=
36. >${escapeHtml(c.role)}</p> <p style=
37. >Axe ${idx + 1}</span> <div style=
38. >Thème / Axe</p><p style=
39. >${escapeHtml(a.axe)}</p></div> <div><p style=
40. >Idée principale</p><p style=
41. >${escapeHtml(a.idee)}</p></div> <div><p style=
42. >Exemple du texte</p><p style=
43. >❝</span> <p style=
44. >${escapeHtml(c.citation)}</p> <div style=
45. >Page / Ligne</p><p style=
46. >${escapeHtml(c.page)}</p></div> <div style=
47. >Explication / Analyse</p><p style=
48. >Mon analyse</p><p style=
49. >${escapeHtml(c.analysis)}</p></div>` :
50. position:absolute;left:${block.x}px;top:${block.y}px;width:${block.w}px;min-height:${block.h}px;${rot ? `transform:rotate(${rot}deg);` :
51. >Page ${pageIdx + 1} — ${label}</div> <div style=
52. Œuvre
53. Carnet — ${book?.title || "Œuvre"}
54. Es-tu sûr de vouloir supprimer « ${carnet?.name || "ce carnet"} » ? Toutes ses pages et citations seront définitivement perdues. Cette action est irréversible.
55. 1px solid ${activeTheme.borderColor}55
56. Appliquer le thème ${t.label}
57. Aller à la page ${i + 1} — ${PAGE_LABELS[i]}
58. <p style="font-size:16px;text-align:center;opacity:0.7;${ts}margin:0;">${escapeHtml(data.auteur)}</p>
59. <div style="text-align:center;font-size:18px;">${"★".repeat(data[block.key] || 0)}${"☆".repeat(5 - (data[block.key] || 0))}</div>
60. <div style="position:absolute;left:${s.x}px;top:${s.y}px;${transform}z-index:30;">${getIconSVG(s.iconName, s.size, s.color || theme.accent)}</div>
61. <div style="position:absolute;left:${s.x}px;top:${s.y}px;font-size:${s.size}px;${transform}z-index:30;">${s.emoji}</div>
62. Médias
63. Chargement des carnets...
64. 📓 Carnet :
65. Nouveau
66. Personnaliser
67. Hors-ligne
68. Sauvegarde en cours...
69. Enregistré
70. ⚠️ Erreur de sauvegarde
71. Exporter
72. Glisse les blocs pour les déplacer · clique sur le texte pour éditer · coin bas-droite pour redimensionner
73. Précédent
74. Suivant
75. 📋 Résumé global
76. Thème / Axe
77. Idée principale
78. Exemple du texte
79. Mon analyse

## `src/components/oeuvres/CharacterGrid.jsx`

1. Personnages principaux
2. > <div className=
3. > <span className=
4. 1px solid ${accent}22
5. 3px solid ${accent}
6. Génération des fiches personnages…
7. Personnages indisponibles.
8. Régénérer

## `src/components/oeuvres/CitationModal.jsx`

1. Citation save error
2. Impossible d'enregistrer la citation. Vérifie ta connexion internet.
3. Œuvre
4. > <p className=
5. > <div> <label className=
6. Carnet — ${book?.title || "Œuvre"}
7. 2px solid ${accent}55
8. 1px solid ${accent}33
9. 2px solid ${accent}
10. 📌 Ajouter au Carnet de Lecture
11. La citation est capturée automatiquement
12. Citation ajoutée au carnet !
13. Citation capturée
14. Ajouter à un carnet existant
15. Choisis un carnet et une page
16. Carnet
17. Page de destination
18. Créer un nouveau carnet
19. Démarre un nouveau carnet avec cette citation
20. Nom du nouveau carnet
21. Annuler

## `src/components/oeuvres/DiscuterAvecProf.jsx`

1. Cite-moi une scène clé et explique son registre.
2. Quelle citation utiliser pour illustrer le tragique ?
3. Donne-moi un plan de commentaire sur l'acte III.
4. Analyse stylistique du monologue final.
5. Élève
6. Professeur
7. (début de la conversation)
8. explication structurée en arborescence ➜/➔ (format anti-pavé de la règle 6), avec **gras** pour les concepts majeurs et citations situées intégrées
9. où l'utiliser dans un devoir
10. conseil méthodologique court : comment intégrer cette citation/scène dans un plan de dissertation ou commentaire
11. analyse stylistique courte : procédés + registre + effet
12. Enter
13. Pose ta question au prof (citation, scène, plan, style)…
14. élève est en ${book.level} (préparation Bac de Français). Œuvre : « ${book.title} » de ${book.author} (${book.year}). Genre : ${book.genre}. Thèmes : ${(book.keyThemes || []).join(", ")}. ═══════ TEXTE INTÉGRAL DE L [FR]
15. inventer une citation, une scène ou un détail absent du texte. Si l
16. expression adapté à un élève de ${book.level}, rigoureux mais accessible. Pas de mention d
17. ai pas trouvé d
18. est pas encore disponible. Le module « Discuter avec un prof » a besoin du PDF de l
19. 1px dashed ${accent}33
20. 1px solid ${accent}33
21. 1px solid ${accent}22
22. max-w-[90%] rounded-2xl px-4 py-3 text-sm font-body ${m.role === "user" ? "" : "w-full"}
23. 3px solid ${accent}
24. Prof de Lettres ✦
25. Réponses ancrées dans le texte — citations exactes, méthode pour tes devoirs, analyse stylistique.
26. Quelques pistes pour démarrer ✨
27. Méthode :
28. Style :

## `src/components/oeuvres/EssayTopicsSection.jsx`

1. Dissertation
2. Explication
3. Commentaire
4. Invention
5. Je ne peux pas répondre pour le moment.
6. Désolé, je n'ai pas pu répondre. Réessaie.
7. Enter
8. Ta question sur le plan…
9. Plan Détaillé
10. Mode Tableau
11. Tout Rédiger
12. > <div className=
13. > <span className=
14. /> Supprimer </button> </div> ) : ( <> <div className=
15. Analyse stylistique…
16. Citation précise…
17. Version standard
18. Simplifier
19. Masquer la discussion
20. Discuter de ce plan
21. œuvre, problématique, annonce du plan. 2. DÉVELOPPEMENT : rédige intégralement chaque partie avec des transitions fluides entre les parties. Cite précisément l
22. existe pas de plan unique ou parfait. D
23. 1px solid ${accent}22
24. 3px solid ${accent}
25. 1px solid ${accent}15
26. 3px solid ${axisColor.bg}
27. 2px solid ${axisColor.bg}
28. Discuter du plan
29. Pose une question sur ce plan, ex : « Puis-je utiliser un plan dialectique ? »
30. Supprimer
31. Ajouter un argument
32. Axe
33. Argument
34. Explication stylistique
35. Exemple précis & Citation
36. Ajouter
37. Rédaction du modèle en cours…
38. Réessayer
39. Régénérer la rédaction
40. Plein écran
41. Fermer
42. Préparation des sujets possibles…
43. Aucun sujet de dissertation pour ce niveau (collège). Les sujets de Bac sont disponibles pour les œuvres de 2nde et 1ère. [FR]
44. En Français, il n'existe pas de plan unique ou parfait. D'autres types de plans sont tout à fait valables ! Ces corrections sont des propositions, pas des modèles obligatoires. [FR]
45. Sujets possibles au Bac [FR]

## `src/components/oeuvres/Flashcards.jsx`

1. Question
2. 👆 Clique pour retourner
3. Réponse
4. Recommencer

## `src/components/oeuvres/FrenchBookshelf.jsx`

1. 6ème [FR]
2. 5ème [FR]
3. 4ème [FR]
4. 3ème [FR]
5. 1ère
6. Terminale [FR]
7. > <div className=
8. /> <span className=
9. Rechercher par titre ou auteur… (ex: miserables, ronsar, odise)
10. > <X className=
11. > <BookOpen className=
12. BAC [FR]
13. Étagère à venir
14. Tous
15. 📚 Bibliothèque des Œuvres au Programme · 6e → Terminale [FR]

## `src/components/oeuvres/RevisionQuestions.jsx`

1. Intrigue
2. Personnages
3. Style
4. Contexte historique
5. Thèmes
6. Commence par les questions sur l'intrigue et les personnages.
7. Concentre-toi sur le style, le contexte historique/littéraire et les thèmes.
8. Réponse vide
9. Impossible de générer les questions pour le moment. Réessaie.
10. auto-évaluation dynamique pour une œuvre au programme. // Génère 10 questions clés via InvokeLLM en 2 lots de 5 (rendu progressif : les 5 // premières questions s
11. les questions n°${offset + 1} à ${offset + PER_BATCH}
12. Variation n°${seed + 1} : propose des questions différentes.
13. 1px solid ${accent}1A
14. 3px solid ${accent}
15. Points clés à retenir
16. Réponse développée
17. Questions de révision
18. Auto-évalue-toi : essaie de répondre à voix haute avant d'afficher la correction.
19. Préparation de tes 10 questions…
20. Réessayer
21. Chargement des questions suivantes…

## `src/components/oeuvres/ThemesAnalysis.jsx`

1. 1px solid ${accent}22
2. 4px solid ${accent}
3. Analyse thématique en cours…
4. Analyse thématique indisponible.
5. Régénérer
6. Analyse approfondie des grands thèmes de l'œuvre

## `src/lib/carnetStorage.js`

1. ), eventsView:
2. Mon Carnet
3. Migration error
4. Nouveau Carnet
5. Create carnet error
6. accède // qu

## `src/lib/decoSheets.js`

1. Cocon Pastel
2. Brise d'Été
3. Chambre Pop
4. Refuge Terre

## `src/lib/genreThemes.js`

1. Cinzel
2. EB Garamond
3. EB Garamond (Classique)
4. Cormorant Garamond
5. Cormorant Garamond (Élégant)
6. Cormorant
7. Cormorant (Poétique)
8. Courier Prime
9. Courier Prime (Machine à écrire)
10. Bodoni Moda
11. Bodoni Moda (Didot)
12. Merriweather
13. Oswald
14. Oswald (Condensé)
15. Crimson Pro
16. Crimson Pro (Sériosité)
17. Inter
18. PT Serif
19. PT Serif (Sobre)
20. Libre Baskerville
21. Libre Baskerville (Officiel)
22. épopée
23. Épopée
24. Bleu Méditerranée & Or
25. Méditerranée antique — contours dorés, fond bleu profond
26. Compass
27. Waves
28. Ship
29. Anchor
30. Mythologie
31. une œuvre, le thème s

## `src/lib/oeuvresData.js`

1. 6ème [FR]
2. Monstres, Récits Fondateurs & Contes
3. 5ème [FR]
4. Voyage, Aventure & Comédie
5. 4ème [FR]
6. Individu, Société & Nouvelles
7. 3ème [FR]
8. Se raconter, Dénoncer & Regard Contemporain
9. Roman, Théâtre & Poésie
10. 1ère
11. Épreuves Anticipées de Français (Bac) [FR]
12. Terminale [FR]
13. Philosophie — Œuvres au programme du Bac [FR]
14. Bac [FR]
15. Brevet [FR]
16. L'Odyssée
17. Homère
18. épopée
19. Épopée antique qui raconte le long voyage de retour d'Ulysse vers Ithaque après la guerre de Troie. Le héros affronte monstres, tempêtes et tentations avant de retrouver son royaume et sa femme Pénélope.
20. Le voyage initiatique
21. La ruse et l'intelligence
22. Les monstres
23. La fidélité
24. Les Métamorphoses
25. Ovide
26. Recueil de mythes où des êtres sont transformés par les dieux : Daphné en laurier, Narcisse en fleur, Arachné en araignée. Chaque métamorphose illustre une leçon sur la condition humaine.
27. La transformation
28. Les dieux et les hommes
29. L'amour et la punition
30. La mythologie
31. Fables (Livres I à VI)
32. Jean de La Fontaine
33. Recueil de fables en vers où les animaux incarnent les travers humains. Le Corbeau et le Renard, la Cigale et la Fourmi, le Loup et l'Agneau : chaque récit porte une morale sur la société.
34. La morale
35. L'apologue
36. Le mensonge et la ruse
37. La critique sociale
38. Rifi sur le mont Olympe
39. Hélène Montardre
40. Roman d'apprentissage où un jeune héros découvre l'Olympe et rencontre les dieux de la mythologie grecque. Une aventure qui mêle quête d'identité et merveilleux antique.
41. Le merveilleux
42. L'identité
43. L'aventure
44. Michel Piquemal
45. Recueil de contes fondateurs qui racontent la création du monde dans différentes cultures. Chaque récit propose une vision de l'origine de l'univers et de l'humanité.
46. Les récits fondateurs
47. La création
48. Les croyances
49. Vendredi ou la Vie sauvage
50. Michel Tournier
51. Réécriture de Robinson Crusoé. Après un naufrage, Robinson vit seul sur une île déserte. Il apprivoise la nature, rencontre Vendredi et transforme son exil en quête de sens.
52. La solitude
53. La civilisation et la nature
54. L'amitié
55. L'initiation
56. L'Île au trésor
57. Robert Louis Stevenson
58. Jim Hawkins découvre une carte au trésor et embarque sur l'Hispaniola. À bord, le cuisinier Long John Silver prépare une mutinerie. S'ensuivent trahisons, combats et chasse au trésor.
59. La trahison
60. Le courage
61. La cupidité
62. Le Roman de Renart
63. Anonyme
64. roman médiéval
65. Recueil médiéval où Renart le goupil trompe et humiliate les autres animaux. Ysengrin le loup est sa victime préférée. Satire sociale où la ruse triomphe de la force brute.
66. La ruse
67. La satire sociale
68. Le mal et la ruse
69. Le Moyen Âge
70. L'Avare
71. Molière
72. comédie
73. Harpagon, vieillard avare, aime son coffre plus que ses enfants. Il veut marier sa fille à un riche vieillard et son fils à une veuve, tout en épousant lui-même la jeune Mariane. Les intrigues se multiplient.
74. L'avarice
75. Le père tyran
76. L'amour contrarié
77. La comédie de mœurs
78. Yvain ou le Chevalier au Lion
79. Chrétien de Troyes
80. Le chevalier Yvain défait le gardien d'une fontaine et épouse Laudine. Mais il oublie sa promise pour courir au tournoi. Chassé, il devient fou, puis se rachète par des exploits, accompagné d'un lion.
81. L'amour courtois
82. La folie
83. La rédemption
84. La chevalerie
85. Les Fourberies de Scapin
86. Scapin, valet rusé, aide les fils de ses maîtres à épouser leurs amoureuses malgré l'opposition des pères. Par ruses et mensonges, il extorque de l'argent et démasque les hypocrites.
87. La ruse du valet
88. Le conflit des générations
89. Le comique
90. L'ingénuité
91. Reborn
92. Roman d'apprentissage qui suit les transformations d'un adolescent face aux défis de la vie. Entre amitiés et épreuves, il découvre qui il veut devenir.
93. L'adolescence
94. Le Cid
95. Pierre Corneille
96. tragi-comédie
97. Rodrigue tue le père de Chimène qu'il aime, pour venger l'honneur de son propre père. Déchirée entre amour et devoir, Chimène réclame justice au roi. Rodrigue sauve le royaume et obtient pardon.
98. Le devoir et l'amour
99. L'honneur
100. Le héros cornélien
101. Le conflit moral
102. Les Misérables
103. Victor Hugo
104. Jean Valjean, forçat racheté, cherche la rédemption sous l'identité de M. Madeleine. Poursuivi par l'inspecteur Javert, il protège Cosette, la fille d'une mère brisée. Réquisitoire contre la misère.
105. La justice
106. La misère sociale
107. L'amour maternel
108. Le Sagouin
109. François Mauriac
110. Dans une famille bourgeoise, un enfant laid et disgracié, surnommé le Sagouin, est méprisé par sa mère qui ne voit en lui qu'un être médiocre. Un portrait cruel de l'enfance blessée.
111. L'enfance malheureuse
112. La médiocrité bourgeoise
113. Le rejet
114. La famille
115. Le Veston ensorcelé
116. Dino Buzzati
117. Recueil de nouvelles inquiétantes où le quotidien bascule dans l'étrange. Un veston qui vit, des visions angoissantes : Buzzati explore les peurs et les mystères de l'âme humaine.
118. L'étrangeté
119. L'angoisse
120. Le fantastique
121. La nouvelle
122. Au Bonheur des Dames
123. Émile Zola
124. roman réaliste
125. Octave Mouret, propriétaire d'un grand magasin, séduit les femmes clientes et fait fortune. Denise, modeste employée, résiste à son charme. Le roman dépeint la naissance du commerce moderne.
126. Le commerce moderne
127. La séduction
128. La condition ouvrière
129. La ville
130. Antigone
131. Jean Anouilh
132. tragédie
133. ]), objetEtude:
134. ]), // ═════════════════════════════ 1ÈRE ═════════════════════════════ w(
135. ]), coverImage:
136. ), pdfStatus:
137. œuvre // Page 1=L
138. Île au trésor, 8=Roman de Renart, 9=L
139. Accuse, 22=Thérèse Raquin, 23=Ronsard, 24=Andromaque, 25=Eldorado, // 26=Manon Lescaut, 27=La Peau de chagrin, 28=Droits de la femme, 29=Cahier de Douai, // 30=Lettres d
140. Odyssée", "Homère", -800, "6ème", "épopée", "9782070643050", "Épopée antique qui raconte le long voyage de retour d [FR]
141. Agneau : chaque récit porte une morale sur la société.", ["La morale", "L
142. apprentissage où un jeune héros découvre l
143. identité et merveilleux antique.", ["La mythologie", "Le merveilleux", "L
144. amitié", "L
145. Île au trésor", "Robert Louis Stevenson", 1883, "5ème", "roman d [FR]
146. Hispaniola. À bord, le cuisinier Long John Silver prépare une mutinerie. S
147. avarice", "Le père tyran", "L
148. une fontaine et épouse Laudine. Mais il oublie sa promise pour courir au tournoi. Chassé, il devient fou, puis se rachète par des exploits, accompagné d
149. opposition des pères. Par ruses et mensonges, il extorque de l
150. ingénuité"]), w("reborn", "Reborn", "K. M. Peyton", 1969, "5ème", "roman", null, "Roman d [FR]
151. un adolescent face aux défis de la vie. Entre amitiés et épreuves, il découvre qui il veut devenir.", ["L
152. identité", "La transformation", "L
153. identité de M. Madeleine. Poursuivi par l
154. une mère brisée. Réquisitoire contre la misère.", ["La justice", "La rédemption", "La misère sociale", "L
155. un être médiocre. Un portrait cruel de l
156. étrange. Un veston qui vit, des visions angoissantes : Buzzati explore les peurs et les mystères de l
157. étrangeté", "L
158. Occupation. À Thèbes, Antigone veut enterrer son frère Polynice malgré l
159. État", "Le destin tragique", "L
160. obéir au roi Créon. Créon a interdit d
161. Antigone", emoji: "💔", description: "Jeune homme amoureux d
162. Antigone ?", back: "« Moi, je n
163. identité, l
164. elle aime.", ["La famille", "Le regard", "Les secrets", "L
165. accuse ! et autres textes engagés", "Émile Zola", 1898, "3ème", "texte engagé", null, "Recueil de textes où Zola dénonce l [FR]
166. accuse » est un réquisitoire cinglant qui engage l
167. engagement", "La justice", "L
168. éprend de Laurent. Ils tuent Camille et s
169. amour, la nature et la mort y sont magnifiquement entrelacés.", ["Le Carpe diem", "La beauté éphémère", "L
170. Hector, est l
171. un amour fatal : Pyrrhus l
172. embûches. Un roman bouleversant sur l
173. une terre promise.", ["L
174. égalité des sexes. Olympe de Gouges y affirme que les femmes naissent libres et égales en droits. Un texte engagé qui lui coûtera la vie sous la Terreur.", ["L
175. adolescence"]), w("peruvienne", "Lettres d
176. altérité", "La critique sociale", "Le regard étranger", "Les Lumières"]), w("badine", "On ne badine pas avec l
177. orgueil et se blessent mutuellement. Rosette, paysanne innocente, paiera le prix de leur jeu. Un drame de l
178. aune de la « brèche entre le passé et le futur ».", ["La culture", "Le travail", "La technique", "La vérité", "La politique", "La liberté", "L

## `src/pages/BookStudyDashboard.jsx`

1. 1ère
2. Généralités
3. Sommaire
4. Citations
5. Analyse
6. Frise chronologique
7. Personnages
8. Quiz & Tests de lecture
9. Révisions
10. Sujets Bac [FR]
11. BD / Adaptations visuelles
12. Carnet Dynamique
13. roman réaliste
14. /> Bibliothèque </Link> <div className=
15. /> : <Download className=
16. > <div className=
17. >📖</span> <span className=
18. > <span className=
19. Plus
20. Version standard
21. 🇫🇷 Français simplifié [FR]
22. Génération du résumé enrichi…
23. Préparation de la frise chronologique…
24. Sélection des citations emblématiques…
25. Création du quiz…
26. >${i + 1}</div> <div style=
27. >${ev.emoji} ${ev.label} <span style=
28. >[${ev.chapter}]</span></div> <div style=
29. >${ev.character} → ${ev.action}</div> <div style=
30. >${n.term}</div> <div style=
31. >« ${c.text} »</div> <div style=
32. >${t.title}</div> <div style=
33. >${i + 1}. ${p.title}</div> <div style=
34. >Parties de l'œuvre</div>${plotPartsHTML}</div>` :
35. >Notions clés</div>${notionsHTML}</div> <div class=
36. >Frise chronologique</div>${timelineHTML}</div> <div class=
37. >Personnages principaux</div>${charactersHTML}</div> <div class=
38. >Analyse des thèmes</div>${themesHTML}</div>` :
39. Georgia
40. Segoe UI
41. 2px solid ${style.accent}33
42. 1px solid ${style.accent}33
43. 1px solid ${style.accent}22
44. 3px solid ${style.accent}
45. 1px solid ${style.accent}44
46. <div class="section"><div class="section-title">Contexte</div><p class="summary">${merged.context}</p></div>
47. <div class="section"><div class="section-title">Parties de l'œuvre</div>${plotPartsHTML}</div>
48. <div class="section"><div class="section-title">Analyse des thèmes</div>${themesHTML}</div>
49. Contenu indisponible pour le moment.
50. Régénérer
51. Œuvre introuvable.
52. Retour à la bibliothèque
53. Bibliothèque
54. Actualiser
55. Le résumé enrichi n'a pas pu être généré — affichage du résumé de base. Clique sur « Actualiser » pour réessayer.
56. Contexte historique & littéraire
57. Grandes parties de l'œuvre
58. Notions clés :
59. Lire le résumé en BD
60. Une version illustrée en bande dessinée pour réviser visuellement l'œuvre
61. Généralité
62. Auteur
63. Année
64. Genre
65. Niveau
66. Objet d'étude
67. Thèmes clés
68. Clique sur chaque événement pour voir le détail
69. Analyse des thèmes
70. Quiz
71. 📓 Mon Carnet de Lecture
72. Œuvre au programme
73. Contexte
74. Parties de l'œuvre
75. Notions clés
76. Personnages principaux
77. Fiche complète générée par Prête-moi ton Cerveau — Œuvres au Programme
