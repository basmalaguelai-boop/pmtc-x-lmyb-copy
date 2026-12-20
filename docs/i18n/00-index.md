# Inventaire des textes français de l’application

Extraction automatique de tout le code source : **628 fichiers** analysés, **13030 textes** relevés en 14 domaines.

## Fichiers

| # | Domaine | Fichier | Fichiers source | Textes |
|---|---|---|---|---|
| 01 | Commun — navigation, connexion, profils, erreurs | [01-commun-navigation-connexion-profils-erreurs.md](01-commun-navigation-connexion-profils-erreurs.md) | 26 | 1148 |
| 02 | Accueil et tableau de bord | [02-accueil-et-tableau-de-bord.md](02-accueil-et-tableau-de-bord.md) | 20 | 180 |
| 03 | Tuteur Georgie — chat, carte mentale, tableau | [03-tuteur-georgie-chat-carte-mentale-tableau.md](03-tuteur-georgie-chat-carte-mentale-tableau.md) | 59 | 1095 |
| 04 | Matières — français, maths, histoire-géo, philo, lexique, méthodo | [04-matieres-francais-maths-histoire-geo-philo-lexique-methodo.md](04-matieres-francais-maths-histoire-geo-philo-lexique-methodo.md) | 31 | 488 |
| 05 | Bibliothèque de fiches et lecture PDF | [05-bibliotheque-de-fiches-et-lecture-pdf.md](05-bibliotheque-de-fiches-et-lecture-pdf.md) | 18 | 218 |
| 06 | Quiz et évaluations | [06-quiz-et-evaluations.md](06-quiz-et-evaluations.md) | 3 | 20 |
| 07 | Planning, devoirs et mode focus | [07-planning-devoirs-et-mode-focus.md](07-planning-devoirs-et-mode-focus.md) | 38 | 592 |
| 08 | Jeux, parcours et bande dessinée | [08-jeux-parcours-et-bande-dessinee.md](08-jeux-parcours-et-bande-dessinee.md) | 37 | 653 |
| 09 | Outils — calculatrice, géométrie, formules, Python | [09-outils-calculatrice-geometrie-formules-python.md](09-outils-calculatrice-geometrie-formules-python.md) | 49 | 654 |
| 10 | Œuvres au programme et carnets | [10-uvres-au-programme-et-carnets.md](10-uvres-au-programme-et-carnets.md) | 30 | 782 |
| 11 | Laboratoires de sciences | [11-laboratoires-de-sciences.md](11-laboratoires-de-sciences.md) | 131 | 3886 |
| 12 | Profil, boutique, cerveau, modération | [12-profil-boutique-cerveau-moderation.md](12-profil-boutique-cerveau-moderation.md) | 22 | 365 |
| 13 | Données pédagogiques du système français | [13-donnees-pedagogiques-du-systeme-francais.md](13-donnees-pedagogiques-du-systeme-francais.md) | 24 | 2370 |
| 14 | Libellés techniques communs (toasts, messages, aria) | [14-libelles-techniques-communs-toasts-messages-aria.md](14-libelles-techniques-communs-toasts-messages-aria.md) | 50 | 579 |

## Comment lire cet inventaire

- Chaque fichier liste ses textes dans l’ordre d’apparition du code, y compris les textes de listes et de conditions.
- Domaine 13 : le **contenu** du programme français (chapitres, définitions, niveaux, examens) — du texte à traduire, pas de l’interface.
- `[FR]` : texte lié au système français, à traduire ou à remplacer par l’équivalent américain.

## Ce qui ne peut pas être listé statiquement

- Textes générés par l’IA (Georgie, résumés, corrections) : ils suivent la langue de la conversation.
- Libellés construits à l’exécution : nombres, dates, prénoms, titres saisis par l’utilisateur.
- Emails transactionnels (`base44/emails`) et notifications push.