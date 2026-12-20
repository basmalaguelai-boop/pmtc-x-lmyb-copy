# PMTC — Spécifications consolidées de la version finale

**Statut :** document de référence, approuvé comme plan de travail.
**Portée :** définit les décisions produit validées, les comportements attendus, l'architecture cible, les anomalies à reproduire, les corrections autorisées après confirmation, les risques de migration, les critères de validation et l'ordre d'implémentation.
**Règle d'application :** aucune correction technique, migration ou suppression de parcours n'est exécutée avant que l'anomalie correspondante soit reproduite et que son chantier soit validé. Ce document autorise le travail d'inventaire, d'audit et de test ; il n'autorise pas une refonte à l'aveugle.

---

## 1. Décisions produit validées

### D1 — Maîtrise durable
Une compétence est considérée comme maîtrisée après **deux réussites autonomes espacées**, sur des tâches différentes autant que possible.

- L'aide **n'est jamais pénalisante** : elle ne retire pas de progrès acquis et ne fait pas régresser un état.
- Une réponse aidée **ne compte pas** comme preuve autonome, mais elle conserve son statut propre (« réussie avec aide ») et alimente la progression.
- Une erreur ne détruit pas une réussite autonome antérieure ; elle décale la prochaine échéance de vérification.
- Les cas suivants doivent être spécifiés et testés : intervalle exact entre les deux réussites, réponse répétée sur une tâche identique, compétence non évaluable automatiquement (réponse ouverte), réponse ambiguë.

**Valeurs proposées, à confirmer avant implémentation :**
| Paramètre | Valeur proposée |
|---|---|
| Intervalle minimal entre les deux réussites autonomes | 1 révision planifiée (échéance suivante du carnet de révision) |
| Tâche identique réutilisée | Ne compte pas comme seconde preuve |
| Réponse ambiguë | Statut « à préciser », aucune preuve enregistrée |
| Réponse ouverte (français, philosophie) | Grille de critères, plusieurs réponses recevables |
| Réponse partielle | Progrès enregistré, pas de preuve autonome |

### D2 — Validation des contenus générés : contrôle selon le risque
La validation dépend de **la destination** du contenu et de **son niveau de risque**, pas d'une règle uniforme.

| Catégorie | Destination | Contrôle proposé |
|---|---|---|
| A — Faible risque | Contenu généré pendant une séance, usage individuel, non partagé | Usage immédiat, aucune validation préalable, marqué comme généré |
| B — Risque moyen | Contenu partagé (classe, groupe) ou réutilisé hors de la séance | Signalement possible, contrôle humain avant partage |
| C — Risque élevé | Publication en bibliothèque, contenu présenté comme officiel ou validé | Validation humaine obligatoire avant publication |

Règles transverses :
- Un contenu de catégorie C n'est **jamais** affiché comme « officiel », « validé » ou « conforme au programme » sans validation enregistrée.
- Le statut de contrôle est visible pour l'élève et pour l'administrateur.
- Les catégories exactes et leurs critères doivent être arrêtés avant toute implémentation.

### D3 — Séparation France / États-Unis
La séparation couvre **toute l'expérience pédagogique** : niveaux, matières, évaluations, exercices, contenus, référentiels et progressions. Un profil français ne doit jamais recevoir un niveau, une matière, une évaluation, un exercice ou une progression du système américain, et réciproquement.

### D4 — Confidentialité et sécurité avant production
Confidentialité, sécurité des données des élèves, conservation, suppression et accès administrateurs sont des **prérequis de mise en production**.

- **Pays et cadre juridique : à confirmer.** Jusque-là, on documente des exigences techniques ; aucune conformité juridique n'est affirmée.
- Aucune donnée personnelle ou contenu de conversation privée dans les événements analytiques.
- Les accès administrateurs sont vérifiés côté serveur et tracés.

### D5 — Priorité à la fiabilité
Fiabilité, cohérence pédagogique, sauvegarde et reprise des séances passent **avant** toute nouvelle fonctionnalité, tout redesign et toute animation.

### D6 — Anomalies techniques : aucune correction sans reproduction
Les points 14 à 30 ne sont pas validés comme défauts. Chacun doit être examiné sur la version actuelle et classé : `reproduit`, `confirmé par inspection`, `infirmé`, `inconnu`. Une correction n'est autorisée qu'après classement en `reproduit` ou `confirmé`.

---

## 2. Comportements attendus exacts

### 2.1 Séance de tutorat
1. Ouvrir une séance neuve, poursuivre une séance existante et reprendre après fermeture du navigateur conduisent au **même état pédagogique** : messages, nœuds de la carte, arêtes, blocs visuels, question en attente, étape en cours.
2. Changer de vue (carte ↔ tableau) **ne modifie aucun état** : la même notion, le même exercice et la même question restent identiques dans les deux vues.
3. Une réponse affichée dans le chat et le bloc correspondant sur le tableau/carte **proviennent du même état**. Aucune vue ne peut afficher une notion absente de l'autre.
4. Une erreur réseau est visible par l'élève, la saisie n'est pas perdue et l'action est rejouable sans créer de doublon.
5. Une interruption en cours de génération ne laisse jamais une carte à moitié construite : soit l'état précédent est restauré, soit la réponse est appliquée en totalité.

### 2.2 Évaluation d'une réponse
1. Le système distingue : **autonome**, **avec aide**, **partielle**, **erronée**, **ambiguë**.
2. Une réponse ambiguë déclenche une demande de précision ; aucun verdict juste/faux n'est enregistré.
3. Le niveau d'aide **réellement reçu** est connu du serveur au moment de l'enregistrement. Une valeur manquante ne peut pas être interprétée comme « aucune aide ».
4. Une réussite avec aide est enregistrée comme telle et n'est jamais convertie en preuve autonome.
5. Les réponses ouvertes sont évaluées sur grille de critères, avec plusieurs formulations recevables.

### 2.3 Progression et acquis
1. Deux réussites autonomes espacées valent maîtrise durable.
2. L'aide et les erreurs n'effacent pas les progrès antérieurs.
3. Une récompense (badge, pièce, score) n'est **jamais** présentée comme une preuve de maîtrise : ce sont deux notions distinctes, affichées distinctement.
4. L'élève peut consulter ce qui a été observé, ce qui est supposé et ce qui est acquis, et corriger une supposition.

### 2.4 Contenus et bibliothèque
1. Chaque contenu porte une destination (individuel, partagé, publié) et un statut de contrôle.
2. Un contenu de catégorie C non validé n'apparaît pas dans la bibliothèque publique.
3. Les sources affichées correspondent à des sources **réellement mobilisées** dans la réponse, pas à des résultats de recherche non utilisés.
4. Un contenu non vérifié n'est jamais étiqueté « officiel », « programme » ou « validé ».

### 2.5 Documents et supports
1. Ce qui a été réellement extrait est visible ; les passages manquants, tronqués ou illisibles sont signalés.
2. Aucune promesse de « lecture intégrale » n'est affichée si l'extraction est partielle.
3. Un document en échec d'extraction le dit clairement et reste réessayable.

### 2.6 Planning
1. Un créneau confirmé et une séance terminée ne sont jamais déplacés silencieusement.
2. Les dates d'examen et les vacances proviennent de la saisie de l'élève ; aucune date n'est inventée.
3. Une réorganisation ne peut pas créer de chevauchement non signalé.

### 2.7 Administration et modération
1. Les permissions sont vérifiées côté serveur, pas seulement dans l'interface.
2. Toute opération sensible (suspension, décision sur un contenu, changement d'accès) est tracée avec auteur, date et motif.
3. Le PIN de modération ne constitue pas à lui seul une protection suffisante ; son comportement initial et son renouvellement sont vérifiés avant décision.

### 2.8 Analytique
1. Les événements sont techniques et agrégés : fonctionnalité, durée, succès/échec, matière, niveau.
2. Aucun contenu de message, aucun texte libre saisi par l'élève, aucune donnée personnelle sensible.

---

## 3. Architecture cible recommandée (à confirmer)

### 3.1 Principes
1. **Une autorité par type de donnée.** Chaque donnée a un seul propriétaire en écriture. Aucune donnée pédagogique n'est écrite par deux chemins concurrents.
2. **Le serveur valide les mutations importantes.** L'interface propose, le serveur décide et enregistre.
3. **La carte et le tableau sont deux rendus du même état**, jamais deux états.
4. **Séparation temporaire conservée** entre historique de conversation et état pédagogique tant que la fusion n'est pas prouvée sans risque.
5. **Idempotence explicite** : chaque mutation porte un identifiant de requête unique et rejouable sans effet de bord.
6. **Conflits explicites** : une écriture sur un état modifié entre-temps est détectée et arbitrée, jamais écrasée silencieusement.

### 3.2 Hypothèse d'architecture — à confirmer, pas décidée
L'hypothèse proposée par l'audit est la suivante :

| Donnée | Autorité proposée |
|---|---|
| Messages, historique de conversation | `TutorSession` |
| Carte mentale, blocs visuels, question en attente, étape, acquis de séance | `VisualTutorSession` |
| Compétences et progression durable | Entité de compétences, clé unifiée |

**Cette répartition n'est pas une décision.** Elle est confirmée ou remplacée après la cartographie des lecteurs, des écrivains, des parcours actifs et des données historiques (Phase 2).

### 3.3 Points de vigilance
- Le nombre d'entités ne doit pas augmenter sans nécessité : toute nouvelle entité exige une justification de cohérence.
- Toute compatibilité transitoire entre ancien et nouveau parcours doit avoir une date de retrait.
- Un parcours historique encore utilisé par des données existantes ne peut pas être supprimé sans migration prouvée.

---

## 4. Anomalies techniques à reproduire ou infirmer

Aucune n'est un défaut confirmé. Colonne « statut » à renseigner pendant l'audit.

| # | Anomalie à vérifier | Scénario de test | Statut |
|---|---|---|---|
| 14 | Divergence entre les deux systèmes de séance | Ouvrir une séance, répondre, recharger, comparer les deux sources | — |
| 15 | Écritures concurrentes écrasant un changement | Deux modifications simultanées sur la même séance | — |
| 16 | Classification erronée des réponses (apostrophes, réponses exactes) | Corpus de réponses courtes, exactes, avec apostrophes | — |
| 17 | Niveau d'aide réel non transmis au serveur | Répondre avec aide, vérifier la valeur enregistrée | — |
| 18 | Identifiants de compétence divergents | Créer une compétence via tuteur puis via correcteur, comparer | — |
| 19 | Réutilisation d'identifiants de requête entre outils | Rejouer une requête valide, observer un faux doublon | — |
| 20 | Sources affichées non réellement utilisées | Réponse avec sources, vérifier la mobilisation réelle | — |
| 21 | Blocs visuels affichant des paramètres au lieu de résultats | Comparer le résultat affiché au calcul attendu | — |
| 22 | Validateurs client/serveur incohérents | Soumettre un bloc accepté côté client et refusé côté serveur | — |
| 23 | Statuts et permissions appliqués seulement côté interface | Appeler l'API directement sans passer par l'UI | — |
| 24 | PIN administrateur initial ou par défaut | Vérifier l'état initial et le renouvellement | — |
| 25 | Données personnelles dans les événements analytiques | Inspecter les valeurs réellement envoyées | — |
| 26 | Exactitude, date et séparation des référentiels | Contrôler chaque référence présentée comme officielle | — |
| 27 | Résultats, progression et récompenses non reliés | Terminer un exercice, vérifier la trace de progression | — |
| 28 | Limites d'extraction documentaire non signalées | Tester document long, partiel, illisible, multiple | — |
| 29 | Invariants du planning non protégés | Déplacer, réorganiser, interrompre | — |
| 30 | Contrôles de test et pré-publication insuffisants | Inventorier scripts, tests et contrôles existants | — |

**Méthode de classement**
- `reproduit` : observé sur la version actuelle, avec scénario et preuve.
- `confirmé par inspection` : prouvé par le code, sans reproduction d'interface.
- `infirmé` : testé et non reproduit ; conserver la preuve.
- `inconnu` : non examinable en l'état ; à documenter comme tel.

---

## 5. Corrections autorisées après confirmation

Pour chaque anomalie classée `reproduit` ou `confirmé`, la séquence est obligatoire :

1. **Cause** identifiée et écrite.
2. **Correction minimale** : pas de refonte opportuniste du fichier concerné.
3. **Données affectées** : périmètre exact, y compris les états historiques.
4. **Critères d'acceptation** formulés en comportement observable.
5. **Tests** : test de non-régression du défaut + tests des comportements voisins.
6. **Migration et rollback** évalués si des données changent de forme.
7. **Validation des spécifications du chantier** avant écriture du code.

Une anomalie `infirmé` ou `inconnu` ne donne lieu à aucune modification de code.

---

## 6. Risques de migration et de perte de données

### 6.1 À inventorier avant toute migration
- Usages actifs et historiques des deux types de séance.
- Identifiants de compétence existants et doublons potentiels.
- États partiellement persistés (séance sans carte, carte sans message, question en attente orpheline).
- Statuts divergents sur un même contenu.
- Requêtes rejouées et effets de bord cumulés.
- Anciennes versions de moteur encore référencées par des données.
- Liens entre résultats d'exercices et progression.

### 6.2 Règles de sécurité des données
1. **Sauvegarde exportable** avant toute mutation.
2. **Mapping ancien → nouveau** documenté et relu.
3. **Migration idempotente** : rejouable sans créer de doublon.
4. **Détection de collision** : tout conflit non résolu bloque et se traite manuellement.
5. **Compatibilité transitoire** : l'ancien chemin reste lisible pendant la transition.
6. **Contrôles de comptage** avant/après : aucun enregistrement non expliqué.
7. **Rollback démontré** sur copie, pas seulement décrit.
8. **Aucune suppression ni écrasement d'historique** sans décision explicite et documentée.
9. **Répétition générale sur copie** avant la production.

### 6.3 Risques identifiés à surveiller
| Risque | Impact | Réduction |
|---|---|---|
| Séance restaurée sans sa carte | Perte pédagogique perçue par l'élève | Compatibilité transitoire + test de reprise |
| Compétence dupliquée entre deux moteurs | Progression faussée | Clé unifiée + détection de collision |
| Écriture concurrente écrasant un acquis | Perte de progression | Révision optimiste + arbitrage serveur |
| Contenu publié avant validation | Risque pédagogique et juridique | Statut de contrôle serveur obligatoire |
| Analytics contenant du texte élève | Atteinte à la vie privée | Filtrage à l'émission + test de non-fuite |

---

## 7. Critères de validation par chantier

### Chantier — Sécurité et confidentialité
- Un élève ne peut pas lire ni modifier les données d'un autre élève (test direct par API).
- Les accès administrateurs sont refusés côté serveur aux non-administrateurs.
- Toute opération sensible produit une trace (auteur, date, motif).
- Aucun événement analytique ne contient de contenu de message ni de texte libre élève.
- Les règles de conservation et de suppression sont écrites ; le pays de référence est documenté comme **à confirmer**.
- Aucune affirmation de conformité juridique n'est affichée.

### Chantier — Audit et preuve
- Chaque anomalie 14 à 30 possède un statut, un scénario et une preuve.
- Aucun constat statique n'est présenté comme incident de production.
- Chaque anomalie `reproduit` est couverte par un test qui échoue avant correction et passe après.

### Chantier — Architecture et migration
- L'autorité de chaque donnée est écrite et unique.
- La migration s'exécute sur copie avec compteurs cohérents.
- Le rollback est exécuté et documenté.
- Les données historiques restent consultables.

### Chantier — Séances et synchronisation
- Répondre, changer de vue, actualiser, interrompre puis reprendre conserve un état identique.
- Un conflit simulé est détecté et arbitré, sans écrasement silencieux.
- Une erreur réseau est visible et l'action est rejouable sans doublon.

### Chantier — Pédagogie
- Une réponse ambiguë ne reçoit aucun verdict et déclenche une demande de précision.
- Une réussite aidée n'est jamais comptée comme autonome.
- L'aide n'entraîne aucune régression d'état.
- Deux réussites autonomes espacées accordent la maîtrise ; une seule ne l'accorde pas.
- Une tâche identique réutilisée ne vaut pas seconde preuve.
- Le niveau d'aide enregistré correspond au niveau réellement reçu.

### Chantier — Contenus
- Les trois destinations (individuel, partagé, publié) suivent des contrôles distincts.
- Un contenu de catégorie C non validé est absent de la bibliothèque publique.
- Les sources affichées sont celles réellement mobilisées.
- Aucun contenu non vérifié n'est étiqueté officiel ou validé.

### Chantier — Séparation des cursus
- Un profil FR ne reçoit aucun niveau, matière, évaluation, exercice, contenu ni progression US.
- Un profil US ne reçoit rien du système FR.
- Les tests croisés couvrent les six dimensions ci-dessus.

### Chantier — Sortie
- Les contrôles automatisés disponibles passent.
- Les parcours critiques sont testés de bout en bout.
- Les anomalies bloquantes sont closes ou explicitement acceptées et documentées.
- Une revue humaine est réalisée et la décision de publication est écrite.

---

## 8. Ordre d'implémentation et dépendances

| Phase | Contenu | Dépend de | Bloque |
|---|---|---|---|
| **0 — Inventaire** | Parcours actifs, données personnelles, permissions, accès administrateurs, conservation/suppression, sauvegarde et méthode de récupération | — | Toutes les autres phases |
| **1 — Audit et preuve** | Matrice anomalie/statut/preuve, tests de caractérisation, tests des fonctions pures | Phase 0 | Toute correction |
| **2 — Cartographie et décision** | Lecteurs/écrivains du tutorat et des compétences, choix de l'autorité, contrats de données, plan de migration et de rollback | Phases 0, 1 | Phase 3 |
| **3 — Fiabilité de séance** | Sauvegarde, concurrence, idempotence, erreurs, reprise, synchronisation chat/carte/tableau | Phase 2 | Phase 4 |
| **4 — Pédagogie** | Évaluation unifiée, classification des réponses, échelle d'aide, maîtrise à deux réussites espacées, clé de compétence unifiée | Phase 3 | Phase 5 |
| **5 — Contenus, cursus et modules** | Contrôle par destination et risque, séparation FR/US complète, corrections bibliothèque, quiz, planning, outils, modération | Audit sécurité + contrats de données | Phase 6 |
| **6 — Validation finale** | Intégration, bout en bout, accessibilité, sécurité, non-régression, revue humaine, décision de publication | Phases 0 à 5 | — |

**Règles d'ordonnancement**
1. Aucune migration avant la Phase 0.
2. Aucune correction avant la Phase 1 (reproduction).
3. Aucune stabilisation de séance avant la décision d'architecture de la Phase 2.
4. Aucune règle pédagogique avant un état de séance fiable (Phase 3).
5. Les phases 1 et 2 peuvent avancer partiellement en parallèle ; les phases 3 à 5 sont strictement dépendantes.
6. Aucun calendrier n'est estimé avant l'établissement de la portée réelle en Phase 0.

---

## 9. Ce que ce document n'autorise pas

- Une refonte globale de l'application.
- La suppression d'un moteur ou d'un parcours historique.
- Une migration de données avant la Phase 2.
- La correction d'une anomalie non reproduite.
- L'ajout de fonctionnalités nouvelles, de redesign ou d'animations avant la Phase 3.
- Toute affirmation de conformité juridique tant que le pays de référence n'est pas confirmé.

---

## 10. Points restant à trancher par le porteur du projet

1. Intervalle exact entre les deux réussites autonomes.
2. Définition arrêtée des catégories de risque A / B / C et de leurs contrôles.
3. Pays et cadre juridique de référence pour la conservation et la suppression.
4. Durées de conservation des données de séance et des conversations.
5. Confirmation ou remplacement de la répartition d'autorité proposée en 3.2.
