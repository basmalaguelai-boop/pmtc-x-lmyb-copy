# 12 — Profil, boutique, cerveau, modération

> Textes affichés en **système scolaire français**, chaînes exactes telles qu’elles apparaissent dans le code, classées par fichier puis par ordre d’apparition (titres, sous-titres, libellés, boutons, aides, états vides, erreurs, fenêtres). `[FR]` = propre au système français (6ème→Terminale, Brevet, Bac, Pronote, programme de français) ; sans marque = commun aux deux systèmes.

## `src/components/boutique/BoutiqueEditModal.jsx`

1. Réinitialiser tous les noms/catégories/images d'origine ? Les corrections seront perdues.
2. Données réinitialisées
3. Rechercher un produit…
4. > <Save className=
5. > <p className=
6. > Les corrections sont sauvegardées dans le navigateur (localStorage). Le bouton
7. "${item.name}" sauvegardé ✓
8. 🛠️ Mode Édition — Fix Noms & Images
9. Modifie le nom, la catégorie et l'image de chaque produit
10. Tout réinitialiser
11. Toutes catégories
12. Nom
13. Catégorie
14. Image URL
15. Sauver
16. Aucun produit ne correspond.
17. Les corrections sont sauvegardées dans le navigateur (localStorage). Le bouton "Sauver" enregistre chaque produit individuellement.

## `src/components/brain/BrainAvatar.jsx`

1. Cerveau

## `src/components/brain/BrainMascot.jsx`

1. Mascotte Cerveau

## `src/components/brain/DraggableFurniture.jsx`

1. Rétrécir
2. Agrandir
3. absolute z-40 select-none ${selected ? "ring-2 ring-violet-500 ring-offset-2 rounded-full" : ""}

## `src/components/brain/PurchaseSuccessOverlay.jsx`

1. Voir dans ma chambre
2. Achat réussi ! 🎉
3. Continuer
4. Voir dans ma chambre →

## `src/components/brain/rooms/DraggablePanel.jsx`

1. Glisser pour déplacer
2. Cliquer pour modifier le texte
3. relative overflow-hidden transition-all ${variant === "doodle" ? "rounded-[1.6rem] hover:-translate-y-1 hover:rotate-0" : "rounded-2xl hover:-translate-y-0.5"}
4. 3px solid ${border}
5. 2px solid ${border}
6. flex items-center justify-center gap-1 ${variant === "doodle" ? "py-1.5" : "py-1"} cursor-grab active:cursor-grabbing select-none
7. Modifier

## `src/components/brain/rooms/Style1Room.jsx`

1. > <Header>AGENDA DU JOUR</Header> <div className=
2. > <span className=
3. /> </span> </div> <ul className=
4. > <Header color=
5. >CITATION DU JOUR</Header> <EditableText storageKey=
6. /> <p className=
7. > — <EditableText storageKey=
8. > <Header size=
9. >LIVRES À LIRE</Header> <ul className=
10. Quicksand
11. AGENDA DU JOUR
12. CITATION DU JOUR
13. LIVRES À LIRE

## `src/components/brain/rooms/Style2Room.jsx`

1. > <Header size=
2. >AGENDA DU JOUR</Header> <div className=
3. > <span className=
4. /> </span> </div> <ul className=
5. >CITATION DU JOUR</Header> <EditableText storageKey=
6. /> <p className=
7. >LIVRES À LIRE</Header> <ul className=
8. Quicksand
9. AGENDA DU JOUR
10. CITATION DU JOUR
11. LIVRES À LIRE

## `src/components/brain/rooms/Style3Room.jsx`

1. >CITATION DU JOUR</Header> <EditableText storageKey=
2. /> <p className=
3. > — <EditableText storageKey=
4. > <span className=
5. /> </span> </div> <ul className=
6. >LIVRES À LIRE</Header> <ul className=
7. Quicksand
8. CITATION DU JOUR
9. AGENDA DU JOUR
10. LIVRES À LIRE

## `src/components/brain/rooms/Style4Room.jsx`

1. >CITATION DU JOUR</Header> <EditableText storageKey=
2. /> <p className=
3. > — <EditableText storageKey=
4. > <span className=
5. /> </span> </div> <ul className=
6. >LIVRES À LIRE</Header> <ul className=
7. Quicksand
8. CITATION DU JOUR
9. AGENDA DU JOUR
10. LIVRES À LIRE

## `src/components/chat/ChatFlashcard.jsx`

1. Recto
2. Retourner

## `src/components/coins/CoinsModal.jsx`

1. Consultation de fiche / carte mentale
2. Quiz parfait (100%)
3. Quiz participé
4. Chrono Focus terminé
5. Connexion quotidienne
6. Export PDF
7. Mes Coins
8. Comment en gagner ?
9. Mon Historique
10. Aucun gain pour le moment.
11. Commence à étudier pour gagner des Coins !

## `src/components/coins/ContributorForm.jsx`

1. Contributeur
2. Rôle / Description
3. Photo téléversée ✓
4. Téléverser une photo
5. Aperçu
6. Icône
7. Photo
8. Ajouter
9. Annuler

## `src/components/coins/MerciModal.jsx`

1. Toi
2. Fondatrice
3. À l'origine de PMTC. Conçoit l'expérience pédagogique et la direction créative de la plateforme.
4. Mayssa'a
5. Co-fondatrice
6. Structure les parcours d'apprentissage et veille à la qualité académique des fiches et exercices.
7. Dana
8. Soigne l'identité visuelle de PMTC et anime la communauté d'élèves au quotidien.
9. Fermer
10. origine de PMTC. Conçoit l
11. a", role: "Co-fondatrice", desc: "Structure les parcours d
12. identité visuelle de PMTC et anime la communauté d
13. REMERCIEMENTS
14. À toutes celles et ceux qui ont donné vie à PMTC et qui accompagnent les élèves au quotidien.
15. « Le savoir est un trésor, mais la pratique en est la clé. »

## `src/components/settings/TeamSection.jsx`

1. À Propos de l'Équipe
2. Toi

## `src/components/UniversalAssistant.jsx`

1. mathématiques
2. français [FR]
3. géographie
4. géo
5. méthode
6. dépenser
7. Aller à la Boutique
8. décor
9. Aller à la Chambre du Cerveau
10. définition
11. Aller aux Jeux et Quiz
12. Aller aux Outils
13. Aller au Planning
14. œuvre
15. littérature
16. Aller aux Œuvres
17. bibliothèque
18. Aller à la Bibliothèque
19. Aller au Tuteur IA
20. Aller aux Quiz
21. Aller aux Formules
22. méthodologie
23. rédaction
24. Aller à la Méthodo
25. matière
26. séquence
27. Aller aux Matières
28. Aller au Lexique
29. Aller à Python
30. Aller à la Calculatrice
31. Élève
32. Gorgey
33. Aller au Planning IA
34. Je veux bien t'y emmener — précise l'endroit (boutique, formules, jeux, planning, œuvres, tuteur…) et je t'ouvre la page avec un bouton.
35. Désolé, je n'ai pas pu répondre. Réessaie !
36. Gorgey — Agent d'Action IA
37. Fermer
38. Gorgey · Agent d'Action
39. Enter
40. Demande-moi quelque chose…
41. élève est sur la page d
42. Étude de la langue (Orthographe, Conjugaison, Syntaxe), l
43. élève est sur le Planning IA. Ce module génère des plannings de révision à partir de ses devoirs (StudyTask) et de ses disponibilités. L
44. Générer mon planning
45. ACTION de l
46. œuvres (3ème, 2nde, 1ère) avec fiches d [FR]
47. AGENT D
48. élève demande de modifier son planning (rajouter des heures, préparer un contrôle), crée des tâches d
49. aller au Planning IA. 2. CRÉATION DE CONTENU : Si l
50. élève est perdu, indique-lui exactement quel onglet ouvrir et propose un bouton de navigation. 4. CARTES MENTALES : Si l
51. ’]|des)|th[ée]or[èe]me\s+(de|du|d[
52. élève utilise l
53. est parti ! J
54. est fait ! J
55. élève te dit : "${text}". Aide-le à organiser son planning en tenant compte de l
56. est par ici ! Clique sur le bouton ci-dessous pour y aller directement 👇` : "Je veux bien t
57. endroit (boutique, formules, jeux, planning, œuvres, tuteur…) et je t
58. élève : "${text}". Réponds en tenant compte de l
59. Action</strong>. Je peux créer des flashcards, modifier ton planning, et te guider dans l
60. Je t'emmène dans Matières → ${intent.subject} → Méthodologie !
61. C'est parti ! J'ouvre ton Planning IA.
62. J'ouvre le Tuteur IA avec ta question sur « ${intent.chapter} » !
63. Explique-moi le chapitre ${intent.chapter}
64. Voici ${cards.length} flashcards ! Clique sur chaque carte pour la retourner 🔄
65. Révision ${subjectName} (${Math.round(intent.duration / 60)}h)
66. ✅ C'est fait ! J'ai ajouté "${taskTitle}" à tes devoirs pour aujourd'hui. Va sur ton Planning IA pour le voir dans ton calendrier et recalculer tes créneaux.
67. Pas de souci, c'est par ici ! Clique sur le bouton ci-dessous pour y aller directement 👇
68. Ouvrir la fiche : ${fName}
69. Salut ! Je suis Gorgey, ton
70. Agent d'Action
71. . Je peux créer des flashcards, modifier ton planning, et te guider dans l'app. Essaie !
72. Gorgey agit…

## `src/lib/brainShopData.js`

1. Cerveau Bleu
2. Cerveau Vert
3. Cerveau Rose
4. Cerveau Doré
5. Pyjama Rose
6. Pyjama Bleu
7. Pyjama Vert
8. Pyjama Beige
9. Blouse Labo
10. Cape Superhéros
11. Couronne Rose
12. Couronne Bleue
13. Couronne Beige
14. Couronne Verte
15. Casquette Hélice
16. Bonnet Rose
17. Bonnet Bleu
18. Bonnet Vert
19. Bonnet Marron
20. Lunettes Roses
21. Lunettes Bleues
22. Lunettes Vertes
23. Lunettes Beige
24. Lapin Lecteur
25. Vache Artiste
26. Chien Lecteur
27. Éléphant Malin
28. Panda Scientifique
29. Poussin Trousse
30. Dino Kawaii
31. Koala Laptop
32. Bureau Classique
33. Bureau Bleu
34. Pilea
35. Vase Fleurs
36. Tulipes
37. Hortensia
38. Lavande
39. Grande Plante
40. Sansevière
41. Petite Pousse
42. Cactus
43. Fenêtre Pluie
44. Fenêtre Printanière
45. Fenêtre Rideaux
46. Fenêtre Arrondie
47. Tableau Village
48. La Joconde
49. Tableau Montagne
50. La Perle
51. Tableau Campagne
52. La Nuit Étoilée
53. Diplôme
54. Sablier
55. Mug Chocolat
56. Mug Thé Vert
57. Coco Tropical
58. Casque Audio Rose
59. Casque Audio Bleu
60. Casque Audio Vert
61. Casque Audio Marron
62. Chapeaux
63. Lunettes
64. Compagnons
65. Mobilier
66. Tableaux & Déco
67. Accessoires
68. Casques Audio
69. Énergisé
70. Wow, tu es en feu ! Je suis super énergisé grâce à ton travail régulier ! ⚡
71. Heureux
72. Je suis en pleine forme ! Merci de revenir étudier ! 💪
73. Neutre
74. Prêt à bosser ensemble ? Lance une session Focus pour m'énergiser ! 🧠
75. Épuisé
76. Je me sens endormi... Reviens étudier pour me réveiller ! ☕
77. Triste
78. Je me sens un peu seul... Reviens étudier avec moi plus souvent ! 🥺
79. Zen
80. Tu as beaucoup travaillé... Prenons une pause détente, c'est important ! 🌸
81. Cocon Pastel
82. Brise d'Été
83. Chambre Pop
84. Refuge Terre
85. image Canva exacte uploadée par l

## `src/pages/Boutique.jsx`

1. > <ArrowLeft className=
2. /> <span className=
3. >🛍️ Boutique</h1> </div> <div className=
4. > <Wrench className=
5. /> Inventaire </button> <div className=
6. /> 100 </button> <div className=
7. > <aside className=
8. > <div className=
9. Équipé
10. Acheté
11. Équiper
12. Acheter
13. Coins insuffisants
14. flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-sm font-bold whitespace-nowrap border-2 transition shrink-0 ${active ? "text-white shadow-sm" : "bg-white/70 text-slate-600 border-transparent hover:bg-white"}
15. ml-auto text-[10px] font-body px-1.5 py-0.5 rounded-full ${active ? "bg-white/25" : "bg-slate-200 text-slate-500"}
16. Accueil
17. Fix Noms
18. 🛏️ Aller à la Chambre
19. Boutique
20. Inventaire
21. Inventaire vide
22. Achète des objets dans la boutique pour les voir ici.
23. Possédé
24. Placer dans ma chambre
25. Ouvrir ma chambre
26. Gagne des 🪙 en terminant des sessions Focus et des quiz.

## `src/pages/MascotPlayground.jsx`

1. Neutre
2. Content
3. Réfléchit
4. Inquiet
5. Endormi
6. Surpris
7. Victoire
8. radial-gradient(circle at center, ${MOOD_COLORS[activeMood]}, transparent 60%)
9. 🎭 Mascot Playground
10. Mode dev — validez visuellement toutes les expressions du cerveau companion.
11. Actions
12. 🎉 Déclencher Victoire
13. Taille
14. 💡 Chaque humeur affiche un GIF officiel fixe (fond transparent,
15. ). Aucun flottement ni animation parasite — l'image reste statique dans son conteneur.

## `src/pages/Moderation.jsx`

1. élève
2. Admin
3. Élève
4. Erreur lors du changement de rôle
5. Document approuvé ✅
6. Document supprimé ❌
7. Quiz approuvé ✅
8. Quiz supprimé ❌
9. Feedback résolu ✅
10. Feedback marqué vu 👁️
11. Mot de passe
12. Aucun document en attente de validation
13. Aucun quiz en attente de validation
14. Aucun feedback en attente
15. Aucun membre pour le moment
16. > <p className=
17. Invitation envoyée à ${inviteEmail.trim()} (${inviteRole === "admin" ? "admin" : "élève"})
18. Rôle mis à jour → ${newRole === "admin" ? "Admin" : "Élève"}
19. Espace Modération
20. Cet espace est réservé aux modérateurs.
21. Accéder
22. Modération
23. Valide ou supprime le contenu soumis par les élèves
24. Configuration
25. Résoudre
26. Espace réservé aux administrateurs — invitation et gestion des rôles.
27. Inviter un nouveau membre
28. Voir
29. Supprimer
30. Approuver

## `src/pages/MonCerveauRoom.jsx`

1. > <ArrowLeft className=
2. Aller à la boutique
3. Placé ✓
4. Placer
5. 2.5px solid ${mc.color}
6. 0 8px 18px rgba(0,0,0,0.12), 0 2px 6px ${mc.color}22
7. 12px solid ${mc.color}
8. flex flex-col items-center gap-1 px-3 py-2 rounded-xl border-2 transition shrink-0 ${placed ? "border-violet-500 bg-violet-50" : "border-border bg-muted hover:opacity-80"}
9. Boutique
10. Inventaire — clique pour placer / retirer dans la chambre

## `src/pages/Settings.jsx`

1. > <ArrowLeft className=
2. > <div className=
3. > <p className=
4. > <HelpCircle className=
5. > <Sparkles className=
6. 🌐 Périmètre de traduction
7. Choisis ce qui doit être traduit dans la langue sélectionnée.
8. Traduire uniquement l'interface
9. Seuls les menus et boutons changent de langue. Les fiches et explications du tuteur IA restent en français. [FR]
10. Traduire tout
11. Interface + fiches de la Bibliothèque + explications du tuteur IA, le tout dans la langue choisie.
