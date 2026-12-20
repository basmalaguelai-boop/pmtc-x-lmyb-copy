// ── Source UNIQUE de méthodologie — unifiée & taguée par niveau ──
// Remplace methodoData.js, frenchMethodoData.js et historyGeoMethodoData.js.
// Chaque méthode porte un champ `levels` : tableau des niveaux où elle s'affiche.
// Les hubs filtrent ensuite par niveau via getMethodsForLevel / getPolesForLevel.

const COLLEGE = ["6ème", "5ème", "4ème", "3ème"];
const LYCEE = ["2nde", "1ère", "Terminale"];
const ALL = [...COLLEGE, ...LYCEE];

export const METHODO_LEVELS = { COLLEGE, LYCEE, ALL };

export const METHODO_UNIFIED = {
  francais: {
    id: "francais",
    name: "Français",
    emoji: "📖",
    color: "#EC4899",
    description: "Dissertation, commentaire, rédaction",
    poles: [
      {
        id: "ecrit",
        label: "Pôle Écrit",
        emoji: "✍️",
        color: "#EC4899",
        methods: [
          {
            id: "dictee",
            title: "Méthode de la Dictée",
            icon: "🎤",
            levels: ALL,
            steps: [
              { title: "Première écoute", description: "Écouter le texte entier sans écrire. Se concentrer sur le sens global, le ton et les liaisons. Repérer les mots difficiles." },
              { title: "Écriture phrase par phrase", description: "Pendant la lecture segmentée, écrire chaque phrase au fur et à mesure. Ne pas bloquer sur un mot : laisser un espace et continuer." },
              { title: "Marquer la ponctuation", description: "Noter la ponctuation pendant la lecture (points, virgules, guillemets). La ponctuation est notée à l'oral par le dictateur." },
              { title: "Relecture guidée", description: "Pendant la relecture finale, suivre le texte sur sa copie. Corriger les mots oubliés ou mal entendus." },
              { title: "Relecture personnelle", description: "Relire seul après la dictée. Vérifier les accords (sujet-verbe, participes passés), les homophones (a/à, et/est), les majuscules." },
              { title: "Vérification ciblée", description: "Relire spécifiquement les zones à risque : participes passés avec avoir/être, pluriels des noms en -al/-ail, accord de l'adjectif." },
            ],
            example: "Pendant la relecture, l'élève repère « ils sont arrivé » et corrige en « ils sont arrivés » car le sujet « ils » est masculin pluriel et le verbe est conjugué avec l'auxiliaire être (accord avec le sujet).",
          },
          {
            id: "imagination",
            title: "Rédaction d'Imagination",
            icon: "🎨",
            levels: ALL,
            steps: [
              { title: "Analyser la consigne", description: "Identifier le type d'écrit (récit, dialogue, description, lettre). Repérer les contraintes : longueur (lignes/mots), temps verbal, point de vue (1er/3e personne)." },
              { title: "Trouver l'idée", description: "Noter 2-3 idées au brouillon. Choisir la plus originale et la plus cohérente avec le sujet. Éviter les clichés." },
              { title: "Plan narratif", description: "Organiser : situation initiale → élément perturbateur → péripéties → dénouement. Chaque étape doit être claire et logique." },
              { title: "Rédiger avec style", description: "Soigner l'expression : vocabulaire précis, phrases variées, connecteurs temporels (puis, soudain, enfin). Créer des effets (suspense, émotion)." },
              { title: "Relecture", description: "Relire pour l'orthographe, la cohérence (temps, personnages, lieux), et la longueur. Compter les lignes/mots. Vérifier la ponctuation." },
            ],
            example: "Sujet : « Imaginez la suite du voyage d'Ulysse. » L'élève rédige au présent, à la 3e personne, en respectant le schéma narratif : Ulysse aperçoit une île inconnue (situation initiale), une tempête éclate (élément perturbateur), il lutte contre les flots (péripéties), il aborde enfin l'île (dénouement).",
          },
          {
            id: "reflexion",
            title: "Sujet de Réflexion / Dissertation",
            icon: "💭",
            levels: LYCEE,
            steps: [
              { title: "Analyser le sujet", description: "Définir tous les termes du sujet. Identifier la question posée et le type de réflexion attendu. Repérer les présupposés." },
              { title: "Problématiser", description: "Transformer le sujet en une question qui pose problème. Montrer qu'il y a un débat, une tension. Éviter les questions à réponse oui/non." },
              { title: "Trouver des arguments", description: "Noter 4-6 arguments au brouillon, pour et contre. Classer par pertinence. Chaque argument doit pouvoir être illustré par un exemple." },
              { title: "Construire le plan", description: "Plan dialectique (thèse/antithèse/synthèse) ou thématique. Chaque partie = 2 paragraphes minimum. Annoncer le plan en introduction." },
              { title: "Rédiger en AEI", description: "Chaque paragraphe : Affirmation → Explication → Illustration. Utiliser des connecteurs logiques. Citer des exemples précis (œuvres, faits)." },
              { title: "Conclusion", description: "Bilan répondant à la problématique. Synthétiser les arguments sans les répéter. Ouverture vers une autre question ou œuvre." },
            ],
            example: "Sujet : « Le roman peut-il transformer le lecteur ? » Problématique : « Dans quelle mesure la lecture d'un roman modifie-t-elle notre vision du monde ? » Plan : I. Le roman comme miroir (identification) / II. Le roman comme fenêtre (découverte de l'autre) / III. Les limites de la transformation (fiction vs réalité).",
          },
          {
            id: "introduction",
            title: "L'Introduction parfaite",
            icon: "✨",
            levels: LYCEE,
            steps: [
              { title: "Amorce / Accroche", description: "Partir d'un fait général, une citation, une réflexion ou un paradoxe lié au sujet. L'accroche doit être pertinente et éveiller l'intérêt sans être hors-sujet." },
              { title: "Présentation de l'œuvre", description: "Présenter l'auteur, l'œuvre et son contexte. Lier l'œuvre au sujet de la dissertation. Cette étape ancre le devoir dans l'objet d'étude du programme." },
              { title: "Problématique", description: "Formuler une question qui pose un véritable problème, exprimée sous forme interrogative. Elle doit ouvrir un débat, sans avoir une réponse évidente (oui/non)." },
              { title: "Annonce du plan", description: "Annoncer clairement les axes du développement (2 ou 3 parties). Utiliser des connecteurs logiques : « Dans un premier temps…, dans un second temps…, enfin… »" },
            ],
            example: "Sujet : « Le roman peut-il transformer le lecteur ? »\nAmorce : « Depuis Don Quichotte, la littérature nous met en garde contre le pouvoir des livres sur l'esprit. »\nPrésentation : « Toutefois, c'est précisément cette puissance transformative que Cervantès, puis Stendhal dans Le Rouge et le Noir, explorent. »\nProblématique : « Dans quelle mesure la lecture d'un roman modifie-t-elle notre vision du monde ? »\nAnnonce : « Dans un premier temps, nous verrons que le roman est un miroir où le lecteur s'identifie. Dans un second temps, nous montrerons qu'il est une fenêtre sur l'autre. Enfin, nous nuancerons ce pouvoir transformateur. »",
          },
          {
            id: "conclusion",
            title: "La Conclusion efficace",
            icon: "🏁",
            levels: LYCEE,
            steps: [
              { title: "Bilan des axes", description: "Reprendre les conclusions de chaque partie en les synthétisant. Répondre clairement à la problématique. Ne pas introduire de nouveaux arguments." },
              { title: "Synthèse", description: "Fusionner les réponses partielles en une réponse globale. Montrer que les parties s'articulent et mènent à une réponse nuancée et cohérente." },
              { title: "Ouverture", description: "Poser une nouvelle question liée au sujet, vers une autre œuvre, un autre genre, ou une autre époque. L'ouverture élargit la réflexion sans la détourner." },
            ],
            example: "Sujet : « Le roman peut-il transformer le lecteur ? »\nBilan : « Ainsi, le roman transforme le lecteur par l'identification (miroir) et par la découverte de l'autre (fenêtre), même si la fiction reste un simulacre. »\nOuverture : « Cette puissance transformative est-elle propre au roman, ou le théâtre et la poésie produisent-ils le même effet sur le spectateur et le lecteur ? »",
          },
          {
            id: "argument",
            title: "Construire un argument",
            icon: "🔗",
            levels: LYCEE,
            steps: [
              { title: "Idée", description: "Énoncer une idée claire et directe en début de paragraphe. L'idée doit répondre à la problématique et être argumentable. Ex : « Le roman permet au lecteur de s'identifier aux personnages. »" },
              { title: "Citation textuelle", description: "Illustrer l'idée avec une citation précise de l'œuvre, entre guillemets. La citation doit être pertinente et bien choisie. Ex : Stendhal écrit que Julien Sorel « sentait le bonheur de vivre ». »" },
              { title: "Analyse stylistique", description: "Analyser la citation : quel procédé stylistique est utilisé ? Quel effet produit-il ? En quoi cette citation prouve-t-elle l'idée ? Toujours expliquer le lien entre citation et argument." },
            ],
            example: "Idée : « Le roman permet au lecteur de s'identifier aux personnages. »\nCitation : « Stendhal écrit que Julien Sorel 'sentait le bonheur de vivre' en découvrant le monde. »\nAnalyse : « Le verbe 'sentait' traduit l'expérience intérieure de Julien : le lecteur partage son émotion. Le narrateur adopte le point de vue interne, ce qui crée une proximité avec le personnage et favorise l'identification. »",
          },
          {
            id: "redaction-dnb",
            title: "Rédaction DNB (Brevet)",
            icon: "📝",
            levels: COLLEGE,
            steps: [
              { title: "Analyser le sujet", description: "Identifier le type d'écrit (récit, dialogue, description, réflexion). Repérer les contraintes : longueur (lignes/mots), temps verbal, point de vue (1er/3e personne)." },
              { title: "Respecter la consigne", description: "Répondre précisément à ce qui est demandé. Ne pas faire hors-sujet. Respecter le nombre de lignes/mots demandé." },
              { title: "Soigner l'expression", description: "Phrases variées, vocabulaire précis, connecteurs logiques. Éviter les répétitions. Soigner la ponctuation et l'orthographe." },
              { title: "Structurer le récit", description: "Pour un récit : situation initiale → élément perturbateur → péripéties → dénouement. Pour une réflexion : introduction → arguments → conclusion." },
              { title: "Relecture", description: "Vérifier l'orthographe, la grammaire, la cohérence (temps, personnages, lieux). Compter les lignes/mots. Vérifier la ponctuation." },
            ],
            example: "Sujet DNB : « Racontez un voyage qui a changé votre vie. » L'élève rédige au passé composé, à la 1re personne, en respectant le schéma narratif : départ banal (situation initiale), imprévu (élément perturbateur), aventures (péripéties), retour transformé (dénouement).",
          },
          {
            id: "reecriture",
            title: "Réécriture",
            icon: "🔄",
            levels: COLLEGE,
            steps: [
              { title: "Lire le texte source", description: "Lire attentivement le texte original. Identifier le temps, le point de vue, le registre, le niveau de langue." },
              { title: "Analyser la consigne", description: "Identifier la transformation demandée : changement de temps, de point de vue, de niveau de langue, de registre. Souligner les mots qui changent." },
              { title: "Repérer les accords", description: "Noter tous les accords à modifier : sujet-verbe, adjectifs, participes passés, pronoms. Faire une liste mentale des changements." },
              { title: "Réécrire sans déformer", description: "Ne pas changer le sens ni le vocabulaire de l'auteur. Seul le système grammatical change. Garder la ponctuation et la structure des phrases." },
              { title: "Relecture ciblée", description: "Relire en vérifiant uniquement les transformations demandées. Vérifier que tous les accords ont été mis à jour." },
            ],
            example: "Consigne : « Réécrivez ce passage au présent de l'indicatif. » Texte : « Le chat dormait paisiblement. » → « Le chat dort paisiblement. » L'élève vérifie que le verbe et les accords éventuels ont bien été modifiés.",
          },
          {
            id: "dictee-dnb",
            title: "Dictée DNB (Brevet)",
            icon: "🎧",
            levels: COLLEGE,
            steps: [
              { title: "Préparer l'écoute", description: "Le texte est dicté en 3 fois : 1re lecture (sens global), lecture lente (écriture), relecture (correction). Se concentrer dès la 1re lecture." },
              { title: "Écrire au rythme", description: "Suivre le rythme du dictateur. Ne pas bloquer sur un mot : laisser un espace et continuer. Écrire tous les mots, même les plus difficiles." },
              { title: "Marquer la ponctuation", description: "Noter la ponctuation pendant la lecture. Les guillemets, tirets, points d'exclamation sont annoncés à l'oral." },
              { title: "Relecture systématique", description: "Pendant la relecture, suivre le texte sur sa copie. Corriger les mots oubliés, les fautes d'inattention." },
              { title: "Vérification des pièges", description: "Relire spécifiquement : accords sujet-verbe, participes passés (être/avoir), homophones (a/à, et/est, son/sont), pluriels des noms." },
            ],
            example: "Pendant la dictée du DNB, l'élève repère « les oiseaux chanté » et corrige en « les oiseaux chantent » car le sujet « les oiseaux » est pluriel et le verbe s'accorde avec le sujet.",
          },
        ],
      },
      {
        id: "oral",
        label: "Pôle Oral",
        emoji: "🗣️",
        color: "#8B5CF6",
        methods: [
          {
            id: "oral",
            title: "Préparation à l'Oral (Bac)",
            icon: "📋",
            levels: LYCEE,
            steps: [
              { title: "Connaître l'épreuve", description: "Identifier le format : durée, temps de préparation, nature de l'exposé. Le bac de français dure 15 min après 30 min de préparation." },
              { title: "Préparer un plan", description: "Structurer l'exposé en 2-3 parties claires. Noter les points clés sur une fiche (pas de texte rédigé à lire mot à mot)." },
              { title: "Maîtriser le texte/œuvre", description: "Connaître l'œuvre par cœur : citations clés, contextes, personnages. Préparer 3-5 citations mobilisables à l'oral." },
              { title: "S'entraîner à voix haute", description: "Répéter l'exposé complet à voix haute, chronomètre en main. Se faire écouter par un proche. Corriger le rythme et les tics de langage." },
              { title: "Anticiper les questions", description: "Préparer 5-10 questions possibles du jury et leurs réponses. Réfléchir aux prolongements et ouvertures." },
              { title: "Gérer le temps", description: "Respecter le temps imparti. Prévoir des repères temporels (ex : intro = 2 min, partie 1 = 4 min, etc.). Ne jamais dépasser." },
            ],
            example: "À l'oral du bac de français, l'élève présente son texte en 3 étapes : 1. Lecture expressive (1 min) 2. Présentation et problématique (2 min) 3. Étude linéaire guidée par un plan (7 min). Puis 5 min d'entretien avec le jury sur l'œuvre.",
          },
          {
            id: "stress",
            title: "Gestion du stress et éloquence",
            icon: "🧘",
            levels: ALL,
            steps: [
              { title: "Respiration", description: "Avant et pendant l'oral, respirer profondément (cohérence cardiaque : 5 sec inspire, 5 sec expire). La respiration calme le rythme cardiaque et la voix." },
              { title: "Posture", description: "Se tenir droit, pieds bien ancrés au sol, épaules détendues. Une bonne posture libère le diaphragme et améliore la projection vocale." },
              { title: "Articulation", description: "Articuler chaque mot, ralentir le débit. Le stress accélère la parole : forcer un rythme lent et posé. Marquer des pauses entre les phrases." },
              { title: "Contact visuel", description: "Regarder le jury dans les yeux, pas la feuille. Balayer l'ensemble des examinateurs. Le contact visuel crée la confiance." },
              { title: "Accepter l'erreur", description: "Si on perd le fil, respirer, marquer une pause et reprendre. Ne pas s'excuser excessivement. L'erreur fait partie de l'exercice." },
              { title: "Ancrage positif", description: "Se rappeler ses réussites, sa préparation. Se dire « je suis prêt ». Le stress est normal : c'est l'énergie qui permet de performer." },
            ],
            example: "Avant d'entrer dans la salle, l'élève fait 3 cycles de cohérence cardiaque (5 sec inspiration, 5 sec expiration). Pendant l'exposé, elle pose ses pieds fermement au sol, ralentit son débit et regarde chaque membre du jury tour à tour. Quand elle perd son fil, elle respire, dit « si vous le permettez, je précise… » et reprend avec assurance.",
          },
          {
            id: "oral-dnb",
            title: "Oral du Brevet (DNB)",
            icon: "🎓",
            levels: COLLEGE,
            steps: [
              { title: "Préparer l'exposé", description: "L'oral du DNB dure 15 min : 5 min d'exposé + 10 min d'entretien. Préparer un plan clair sur une fiche (pas de texte rédigé à lire mot à mot)." },
              { title: "Présenter le projet/parcours", description: "Présenter un projet interdisciplinaire (EPI) ou un parcours (Avenir, Santé, Citoyen). Décrire l'objectif, le déroulement, ce qu'on a appris." },
              { title: "Structurer l'exposé", description: "1. Introduction (sujet, contexte) 2. Développement (étapes, apprentissages) 3. Conclusion (bilan, ouverture). Utiliser des connecteurs logiques." },
              { title: "Maîtriser le sujet", description: "Connaître son projet en détail : objectifs, démarche, difficultés rencontrées, apports. Préparer des exemples concrets." },
              { title: "Anticiper l'entretien", description: "Le jury pose des questions sur l'exposé ET sur les autres disciplines. Préparer des questions possibles et des réponses." },
              { title: "Gérer le temps", description: "Respecter les 5 min d'exposé. Chronométrer. Ne pas dépasser. Laisser du temps pour l'entretien (10 min)." },
            ],
            example: "À l'oral du DNB, l'élève présente son EPI sur le développement durable : 1. « Notre projet visait à recycler les déchets du collège » 2. « Nous avons organisé une collecte et créé un compost » 3. « J'ai appris l'importance du tri et du travail en équipe ». Puis 10 min de questions du jury.",
          },
        ],
      },
    ],
  },

  "hist-geo": {
    id: "hist-geo",
    name: "Histoire-Géographie",
    emoji: "🌍",
    color: "#F59E0B",
    description: "Développement construit, réponse problématisée",
    methods: [
      {
        id: "analyse-doc",
        title: "Analyse de document(s)",
        icon: "📄",
        levels: ALL,
        steps: [
          { title: "Présenter le document", description: "Identifier la nature (texte, image, carte, graphique), l'auteur, la date, la source. Présenter en 1-2 phrases : « Ce document est un texte de… datant de… »" },
          { title: "Décrire le contenu", description: "Décrire objectivement ce que montre le document. Pour un texte : idées principales. Pour une carte : espaces et flux. Pour un graphique : tendances et chiffres clés." },
          { title: "Contextualiser", description: "Situer le document dans son contexte historique ou géographique. Lier au cours : à quelle période, quel événement, quel espace ce document se réfère-t-il ?" },
          { title: "Extraire des informations", description: "Prélever les informations pertinentes qui répondent à la question posée. Citer le document entre guillemets. Ne pas paraphraser mais analyser." },
          { title: "Critiquer la source", description: "Évaluer la fiabilité : qui est l'auteur ? Quel est son point de vue ? Le document est-il objectif ou subjectif ? Identifier les éventuels partis pris." },
          { title: "Conclure", description: "Tirer une conclusion : que nous apprend ce document ? Répondre à la question posée en utilisant les informations du document ET ses connaissances de cours." },
        ],
        example: "Sujet : « Quel bilan de la Première Guerre mondiale ce document dresse-t-il ? »\nPrésentation : « Ce texte est un extrait du Traité de Versailles, signé le 28 juin 1919. »\nDescription : « Le document énumère les territoires perdus par l'Allemagne et les réparations exigées. »\nContextualisation : « Ce traité met fin à la Première Guerre mondiale et punit l'Allemagne jugée responsable du conflit. »\nCritique : « Rédigé par les vainqueurs, il présente un point de vue sévère envers l'Allemagne. »",
      },
      {
        id: "question-problematisee",
        title: "Réponse à une question problématisée",
        icon: "❓",
        levels: ALL,
        steps: [
          { title: "Analyser le sujet", description: "Définir chaque terme clé du sujet. Identifier le contexte (époque, espace). Délimiter le champ : de quand à quand ? Quel territoire ?" },
          { title: "Problématiser", description: "Transformer le sujet en une question qui pose problème. Montrer qu'il y a un véritable enjeu : « Dans quelle mesure… ? » ou « Comment… ? » Éviter les questions à réponse évidente." },
          { title: "Construire le plan", description: "Plan en 2 ou 3 parties. Plan dialectique (thèse/antithèse/synthèse) ou plan thématique. Chaque partie répond à un aspect du problème. Annoncer le plan en introduction." },
          { title: "Rédiger l'introduction", description: "Amorce (contexte) → définition des termes → problématique → annonce du plan. L'introduction ne doit pas dépasser 1/4 de la réponse totale." },
          { title: "Développer en paragraphes", description: "Chaque paragraphe = une idée + des arguments + des exemples précis (dates, lieux, acteurs, chiffres). Utiliser des connecteurs logiques entre paragraphes et entre parties." },
          { title: "Conclure", description: "Bilan : répondre clairement à la problématique en synthétisant les arguments. Ouverture : poser une nouvelle question liée au sujet (autre période, autre espace)." },
        ],
        example: "Sujet : « La décolonisation (1945-1962) »\nProblématique : « Dans quelle mesure la décolonisation a-t-elle transformé l'ordre mondial après 1945 ? »\nPlan : I. Un processus marqué par des conflits (Indochine, Algérie) / II. L'émergence du Tiers-Monde et de nouveaux États / III. Un ordre mondial réorganisé (Guerre froide, non-alignés).",
      },
      {
        id: "argumentation",
        title: "Boîte à outils de l'argumentation",
        icon: "🧰",
        levels: ALL,
        steps: [
          { title: "Formuler une idée claire", description: "Commencer chaque paragraphe par une affirmation directe : « L'industrialisation a transformé les sociétés européennes au XIXe siècle. » L'idée doit répondre à la problématique." },
          { title: "Expliquer l'idée", description: "Développer le raisonnement : pourquoi cette idée est-elle vraie ? Quel mécanisme historique ou géographique l'explique ? Démontrer étape par étape." },
          { title: "Illustrer avec un exemple précis", description: "Lier l'argument à un exemple du cours : une date, un lieu, un acteur, un événement, un chiffre. Jamais d'argument sans preuve concrète et datée." },
          { title: "Utiliser des connecteurs logiques", description: "Addition : de plus, ensuite, par ailleurs. Opposition : cependant, néanmoins, en revanche. Cause : car, parce que, en effet. Conséquence : donc, ainsi, par conséquent." },
          { title: "Citer et analyser", description: "Citer le document ou le cours entre guillemets, puis analyser : expliquer l'intérêt de la citation. Ne jamais laisser une citation sans analyse. Toujours montrer ce qu'elle prouve." },
          { title: "Transition entre parties", description: "À la fin de chaque partie, faire une transition vers la suivante : « Ainsi, [bilan de la partie I]. Toutefois, [ouverture vers la partie II]. » La transition assure la cohérence du devoir." },
        ],
        example: "Argument type : « L'industrialisation a bouleversé la répartition de la population. [Idée] En effet, les usines attirent les ruraux vers les villes. [Explication] En France, la population de Lyon passe de 170 000 à 400 000 habitants entre 1850 et 1900. [Exemple chiffré] Ainsi, l'exode rural nourrit la croissance urbaine. [Conclusion partielle] »",
      },
    ],
  },

  ses: {
    id: "ses",
    name: "Sciences Éco. et Sociales",
    emoji: "📊",
    color: "#14B8A6",
    description: "Structure AEI, dissertation",
    methods: [
      {
        id: "aei",
        title: "La Structure AEI",
        icon: "📐",
        levels: LYCEE,
        steps: [
          { title: "A — Affirmation", description: "Énoncer une idée claire et directe. L'affirmation répond à la question posée. Elle doit être brève, précise et argumentable." },
          { title: "E — Explication", description: "Expliquer le mécanisme : pourquoi cette affirmation est-elle vraie ? Démontrer le raisonnement économique ou sociologique étape par étape." },
          { title: "I — Illustration", description: "Donner un exemple concret : un chiffre, un cas réel, une étude sociologique, un fait économique documenté. L'illustration prouve l'affirmation." },
        ],
      },
      {
        id: "dissertation-ses",
        title: "La Dissertation SES",
        icon: "✍️",
        levels: LYCEE,
        steps: [
          { title: "Analyse du sujet", description: "Définir tous les termes économiques/sociologiques. Identifier les notions du programme mobilisées. Délimiter le champ du sujet." },
          { title: "Problématique et plan", description: "Formuler une problématique qui montre un débat ou une tension. Construire un plan en 2 ou 3 parties, chaque partie avec plusieurs paragraphes en AEI." },
          { title: "Développement en AEI", description: "Chaque paragraphe suit rigoureusement : Affirmation → Explication → Illustration. Alterner exemples économiques et sociologiques. Citer des auteurs (Marx, Smith, Bourdieu…)." },
          { title: "Conclusion", description: "Bilan répondant à la problématique. Éviter la simple répétition. Ouverture vers un autre thème du programme." },
        ],
      },
    ],
  },

  maths: {
    id: "maths",
    name: "Mathématiques",
    emoji: "📐",
    color: "#3B82F6",
    description: "Résolution d'exercices, démonstration",
    methods: [
      {
        id: "resolution",
        title: "Résolution d'Exercice",
        icon: "🧮",
        levels: ALL,
        steps: [
          { title: "Lecture et compréhension", description: "Lire l'énoncé en entier. Identifier les données (ce qu'on connaît), l'objectif (ce qu'on cherche), et le contexte (chapitre, théorème mobilisable)." },
          { title: "Choix de la méthode", description: "Déterminer la méthode adaptée : théorème de Pythagore, Thalès, trigonométrie, calcul littéral, équation. Justifier le choix : « J'utilise… parce que… »" },
          { title: "Calcul et raisonnement", description: "Rédiger chaque étape du calcul. Ne pas sauter d'étapes. Poser les calculs proprement. Vérifier les unités et les signes à chaque ligne." },
          { title: "Vérification", description: "Vérifier le résultat : est-il cohérent ? (ordre de grandeur, signe, unité). Remplacer dans l'énoncé si possible. Une erreur détectée vaut mieux qu'une réponse fausse." },
          { title: "Conclusion", description: "Rédiger une phrase de conclusion répondant à la question. Inclure l'unité. Ex : « Donc AB = 5 cm. » Ne pas laisser un résultat brut sans phrase." },
        ],
      },
      {
        id: "demonstration",
        title: "La Démonstration",
        icon: "🔗",
        levels: ALL,
        steps: [
          { title: "Hypothèses", description: "Noter explicitement ce qu'on sait : « On sait que… » (données de l'énoncé, propriétés déjà démontrées)." },
          { title: "Propriété", description: "Citer la propriété ou le théorème utilisé : « Or, d'après le théorème de… » ou « La propriété de… dit que… »" },
          { title: "Conclusion", description: "Déduire le résultat : « Donc… » La conclusion doit répondre exactement à ce qu'il fallait démontrer." },
        ],
      },
    ],
  },

  svt: {
    id: "svt",
    name: "SVT",
    emoji: "🌿",
    color: "#10B981",
    description: "Démarche scientifique, exploitation de données",
    methods: [
      {
        id: "demarche",
        title: "La Démarche Scientifique",
        icon: "🔬",
        levels: ALL,
        steps: [
          { title: "Observation", description: "Observer le phénomène, le document ou l'expérience. Décrire ce qu'on voit de manière objective et précise, sans interpréter." },
          { title: "Hypothèse", description: "Formuler une hypothèse explicative : « Je suppose que… » L'hypothèse doit être testable et liée à l'observation." },
          { title: "Expérience", description: "Proposer ou analyser une expérience qui teste l'hypothèse. Identifier les variables, les témoins, les conditions. Décrire le protocole." },
          { title: "Résultats", description: "Noter les résultats de l'expérience. Comparer avec les attentes. Les résultats confirment-ils ou infirment-ils l'hypothèse ?" },
          { title: "Conclusion", description: "Conclure : l'hypothèse est validée ou invalidée. Expliquer le mécanisme biologique ou géologique. Lier au concept du cours." },
        ],
      },
    ],
  },

  spc: {
    id: "spc",
    name: "Physique-Chimie",
    emoji: "⚗️",
    color: "#8B5CF6",
    description: "Résolution, analyse de données",
    methods: [
      {
        id: "resolution-pc",
        title: "Résolution Physique-Chimie",
        icon: "🧪",
        levels: ALL,
        steps: [
          { title: "Ce qu'on sait", description: "Noter les données de l'énoncé avec leurs valeurs et unités. Convertir les unités si nécessaire (SI). Identifier les grandeurs connues." },
          { title: "Ce qu'on cherche", description: "Identifier la grandeur à calculer et son unité attendue. Noter la relation (formule) entre les grandeurs connues et la grandeur cherchée." },
          { title: "Application de la formule", description: "Écrire la formule littéralement. Isoler la grandeur cherchée si nécessaire. Substitute les valeurs numériques avec les unités." },
          { title: "Calcul et résultat", description: "Effectuer le calcul. Donner le résultat avec le bon nombre de chiffres significatifs. Toujours préciser l'unité du résultat." },
          { title: "Interprétation", description: "Vérifier la cohérence du résultat (ordre de grandeur, signe physique). Interpréter physiquement : que signifie ce résultat dans le contexte ?" },
        ],
      },
    ],
  },

  langues: {
    id: "langues",
    name: "Langues",
    emoji: "🌐",
    color: "#0EA5E9",
    description: "Expression écrite, analyse de documents",
    methods: [
      {
        id: "expression-ecrite",
        title: "L'Expression Écrite",
        icon: "✍️",
        levels: ALL,
        steps: [
          { title: "Analyse du sujet", description: "Lire le sujet en langue cible. Identifier le type d'écrit (lettre, article, récit, dialogue). Repérer les contraintes (longueur en mots, registre, temps)." },
          { title: "Plan et vocabulaire", description: "Noter les idées au brouillon. Lister le vocabulaire utile et les structures grammaticales nécessaires. Organiser en introduction, développement, conclusion." },
          { title: "Rédaction", description: "Rédiger en utilisant des structures variées (phrases complexes, connecteurs logiques en langue cible). Soigner la grammaire et l'orthographe. Varier le vocabulaire." },
          { title: "Relecture", description: "Relire pour la grammaire (temps, accords), le vocabulaire (éviter les répétitions), et la cohérence. Compter les mots pour respecter la consigne." },
        ],
      },
      {
        id: "analyse-doc",
        title: "Analyse de Document",
        icon: "📄",
        levels: ALL,
        steps: [
          { title: "Présentation du document", description: "Identifier la source, le type (texte, image, graphique), le thème. Présenter en 1-2 phrases en langue cible." },
          { title: "Description", description: "Décrire le contenu du document de manière objective. Pour un texte : idées principales. Pour un graphique : tendances, données chiffrées." },
          { title: "Analyse et commentaire", description: "Expliquer l'intérêt du document. Lier au cours. Donner son opinion personnelle en langue cible (« I think that… », « En mi opinión… »)." },
          { title: "Conclusion", description: "Bilan en langue cible. Répondre à la question posée. Vérifier la grammaire et le vocabulaire." },
        ],
      },
    ],
  },

  "langue-fr": {
    id: "langue-fr",
    name: "Étude de la Langue",
    emoji: "✏️",
    color: "#EC4899",
    description: "Orthographe, conjugaison, syntaxe, grammaire",
    poles: [
      {
        id: "orthographe",
        label: "Orthographe",
        emoji: "🔤",
        color: "#EC4899",
        methods: [
          {
            id: "homophones",
            title: "Les Homophones Grammaticaux",
            icon: "🔍",
            levels: ALL,
            steps: [
              { title: "Identifier la catégorie", description: "Déterminer si le mot est verbe, nom, adjectif, etc. La catégorie grammaticale dicte l'orthographe. Ex : « a » (verbe avoir) vs « à » (préposition)." },
              { title: "Remplacer pour tester", description: "Remplacer le mot pour vérifier : « a » → « avait » (verbe) ; « à » → pas de remplacement (préposition). Si « avait » fonctionne, écrire « a »." },
              { title: "Lister les pièges courants", description: "a/à, et/est, son/sont, ces/ses, c'est/s'est, quel/quelle, leur/leurs, sans/s'en. Connaître la règle de chaque paire." },
              { title: "Vérifier en relecture", description: "Relire spécifiquement les homophones. Pour chaque occurrence, se demander : quelle catégorie ? Quel test ? Ne pas se fier à l'oreille." },
            ],
            example: "Phrase : « Il a mangé à la cantine. » → « Il avait mangé à la cantine » (a = verbe avoir, à = préposition, pas de remplacement possible).",
          },
          {
            id: "accords-gn",
            title: "Les Accords dans le GN",
            icon: "🔗",
            levels: ALL,
            steps: [
              { title: "Identifier le noyau", description: "Trouver le nom noyau du groupe nominal. C'est avec lui que s'accordent le déterminant et l'adjectif. Ex : « les petits chats » → noyau = « chats »." },
              { title: "Accord déterminant + nom", description: "Le déterminant s'accorde en genre et en nombre avec le nom. Ex : « la maison » (féminin singulier), « les arbres » (masculin pluriel)." },
              { title: "Accord de l'adjectif", description: "L'adjectif s'accorde en genre et en nombre avec le nom qu'il qualifie. Ex : « une petite fille blonde » (féminin singulier)." },
              { title: "Cas particuliers", description: "Adjectifs de couleur (invariables si issus de noms : « des jupes orange »), adjectifs placés après plusieurs noms (accord au pluriel avec le dernier ou tous)." },
            ],
            example: "« Les feuilles mortes tombent » → « les » (déterminant pluriel) + « feuilles » (nom féminin pluriel) + « mortes » (adjectif féminin pluriel).",
          },
          {
            id: "participe-passe",
            title: "Le Participe Passé",
            icon: "✅",
            levels: LYCEE,
            steps: [
              { title: "Avec l'auxiliaire être", description: "Le participe passé s'accorde en genre et en nombre avec le sujet. Ex : « Elles sont parti es » (féminin pluriel)." },
              { title: "Avec l'auxiliaire avoir", description: "Le participe passé ne s'accorde pas avec le sujet. Il s'accorde avec le COD si celui-ci est placé DEVANT le verbe. Ex : « Les fleurs que j'ai cueillies » (COD « les fleurs » devant)." },
              { title: "Sans auxiliaire", description: "Le participe passé employé comme adjectif s'accorde avec le nom qu'il qualifie. Ex : « une porte ouverte »." },
              { title: "Vérifier le COD", description: "Avec « avoir », se demander : le COD est-il devant le verbe ? Si oui → accord. Si non → pas d'accord. Ex : « J'ai mangé des pommes » (COD derrière → pas d'accord)." },
            ],
            example: "« La lettre que j'ai écrite » → COD « la lettre » (féminin singulier) placé devant → accord → « écrite ». Mais « J'ai écrit une lettre » → COD derrière → pas d'accord → « écrit ».",
          },
        ],
      },
      {
        id: "conjugaison",
        label: "Conjugaison",
        emoji: "⏰",
        color: "#8B5CF6",
        methods: [
          {
            id: "temps-simples",
            title: "Les Temps Simples de l'Indicatif",
            icon: "🕐",
            levels: ALL,
            steps: [
              { title: "Identifier le groupe", description: "Déterminer le groupe du verbe (1er : -er, 2e : -ir, 3e : -ir/-re/-oir). Le groupe détermine la terminaison." },
              { title: "Trouver le radical", description: "Prendre l'infinitif et identifier le radical. Ex : « chanter » → radical « chant- ». Pour les 3e groupes, le radical peut varier." },
              { title: "Ajouter la terminaison", description: "Appliquer la terminaison du temps et de la personne. Présent 1er groupe : -e, -es, -e, -ons, -ez, -ent. Ex : « je chante, nous chantons »." },
              { title: "Vérifier les exceptions", description: "Les verbes irréguliers (être, avoir, aller, faire, dire, pouvoir, vouloir) ont des conjugaisons à mémoriser individuellement." },
            ],
            example: "Conjuguer « finir » (2e groupe) au présent : je finis, tu finis, il finit, nous finissons, vous finissez, ils finissent.",
          },
          {
            id: "temps-composes",
            title: "Les Temps Composés",
            icon: "📅",
            levels: ALL,
            steps: [
              { title: "Identifier l'auxiliaire", description: "Déterminer si le verbe se conjugue avec « avoir » ou « être ». La majorité des verbes utilisent « avoir ». Les verbes de mouvement et pronominaux utilisent « être »." },
              { title: "Conjuguer l'auxiliaire", description: "Conjuguer l'auxiliaire au temps simple correspondant. Ex : passé composé = présent de l'auxiliaire + participe passé." },
              { title: "Former le participe passé", description: "Connaître le participe passé du verbe. Ex : « manger » → « mangé », « venir » → « venu », « prendre » → « pris »." },
              { title: "Accorder si nécessaire", description: "Avec « être », accorder le participe passé avec le sujet. Avec « avoir », accorder avec le COD si devant. Ex : « Elles sont venues » (féminin pluriel)." },
            ],
            example: "Passé composé de « aller » : je suis allé(e), tu es allé(e), il est allé, nous sommes allé(e)s, vous êtes allé(e)(s), ils sont allés.",
          },
          {
            id: "subjonctif",
            title: "Le Subjonctif et le Conditionnel",
            icon: "🌀",
            levels: LYCEE,
            steps: [
              { title: "Reconnaître le subjonctif", description: "Le subjonctif exprime le doute, le souhait, la volonté, l'obligation. Il est introduit par « que ». Ex : « Il faut que tu viennes »." },
              { title: "Former le subjonctif présent", description: "Prendre le radical de la 3e personne du présent + terminaisons : -e, -es, -e, -ions, -iez, -ent. Ex : « que je finisse, que nous finissions »." },
              { title: "Reconnaître le conditionnel", description: "Le conditionnel exprime l'hypothèse, le souhait, la politesse. Il se forme avec l'infinitif + terminaisons de l'imparfait (-ais, -ais, -ait, -ions, -iez, -aient)." },
              { title: "Distinguer les deux", description: "Subjonctif : après « que » + doute/volonté. Conditionnel : hypothèse (« si » + imparfait → conditionnel présent). Ex : « Si je venais, je te verrais »." },
            ],
            example: "« Il faut que je finisse ce devoir » (subjonctif présent, 1er groupe). « Si j'avais le temps, je lirais ce livre » (conditionnel présent : imparfait + conditionnel).",
          },
        ],
      },
      {
        id: "syntaxe",
        label: "Syntaxe",
        emoji: "🧩",
        color: "#14B8A6",
        methods: [
          {
            id: "natures-fonctions",
            title: "Natures et Fonctions",
            icon: "🏷️",
            levels: ALL,
            steps: [
              { title: "Distinguer nature et fonction", description: "La nature = ce que le mot EST (nom, verbe, adjectif, pronom, préposition). La fonction = ce que le mot FAIT dans la phrase (sujet, COD, attribut, complément)." },
              { title: "Identifier la nature", description: "Demander : « Quelle catégorie de mot ? » Un même mot peut changer de nature. Ex : « je » (pronom), « rapide » (adjectif), « vite » (adverbe)." },
              { title: "Identifier la fonction", description: "Demander : « Quel rôle dans la phrase ? » Sujet (qui fait l'action), COD (qui/quoi après le verbe), attribut (après être), complément circonstanciel (quand/où/comment)." },
              { title: "Tester par manipulation", description: "Supprimer, déplacer, remplacer le mot pour vérifier sa fonction. Le sujet se supprime difficilement, le CC se déplace librement." },
            ],
            example: "« Le chat dort sur le tapis. » → « Le chat » (nature : GN ; fonction : sujet) ; « dort » (nature : verbe ; fonction : noyau du prédicat) ; « sur le tapis » (nature : GNP ; fonction : CC de lieu).",
          },
          {
            id: "propositions",
            title: "Les Propositions Subordonnées",
            icon: "🌳",
            levels: LYCEE,
            steps: [
              { title: "Identifier la proposition", description: "Une proposition est un groupe de mots organisé autour d'un verbe. Compter les verbes conjugués = compter les propositions." },
              { title: "Reconnaître la subordination", description: "Une proposition subordonnée dépend d'une proposition principale. Elle est introduite par un subordonnant (qui, que, parce que, quand, si...)." },
              { title: "Classer par type", description: "Subordonnée relative (introduite par un pronom relatif, complète un nom), subordonnée complétive (complète un verbe), subordonnée circonstancielle (temps, cause, but, condition)." },
              { title: "Analyser la fonction", description: "La subordonnée a une fonction dans la principale : sujet, COD, COI, complément du nom, CC. Ex : « Je crois qu'il viendra » → « qu'il viendra » = COD de « crois »." },
            ],
            example: "« L'élève qui réussit travaille beaucoup. » → Proposition principale : « L'élève travaille beaucoup » ; subordonnée relative : « qui réussit » (introduite par « qui », complète « l'élève »).",
          },
        ],
      },
      {
        id: "grammaire",
        label: "Grammaire",
        emoji: "📐",
        color: "#F59E0B",
        methods: [
          {
            id: "classes-mots",
            title: "Les Classes de Mots",
            icon: "📦",
            levels: ALL,
            steps: [
              { title: "Les classes variables", description: "Nom, déterminant, adjectif, pronom, verbe. Ces mots changent de forme (genre, nombre, temps, personne)." },
              { title: "Les classes invariables", description: "Adverbe, préposition, conjonction, interjection. Ces mots ne changent jamais de forme." },
              { title: "Tester la classe", description: "Pour identifier la classe, utiliser des critères morphologiques (variations) et syntaxiques (fonction). Ex : « vite » → invariable, modifie le verbe → adverbe." },
              { title: "Distinguer adverbe et adjectif", description: "L'adjectif s'accorde avec un nom (variable). L'adverbe est invariable. Ex : « un homme rapide » (adjectif accordé) vs « il court rapidement » (adverbe invariable)." },
            ],
            example: "« Elle parle vite et fort. » → « vite » (adverbe, invariable) ; « fort » (adverbe ici, invariable — modifie « parle »). Mais « une voix forte » → « forte » (adjectif, accordé avec « voix »).",
          },
          {
            id: "discours",
            title: "Le Discours Direct et Indirect",
            icon: "💬",
            levels: LYCEE,
            steps: [
              { title: "Reconnaître le discours direct", description: "Les paroles sont rapportées telles quelles, entre guillemets, introduites par un verbe de parole et deux points. Ex : Il dit : « Je viens. »" },
              { title: "Reconnaître le discours indirect", description: "Les paroles sont rapportées dans une subordonnée, introduites par « que ». Les pronoms et temps changent. Ex : Il dit qu'il venait." },
              { title: "Transformer les pronoms", description: "Passer du direct à l'indirect : 1re personne → 3e personne, temps présents → temps passés. « Je viens » → « qu'il venait »." },
              { title: "Transformer les temps", description: "Présent → imparfait, passé composé → plus-que-parfait, futur → conditionnel. Ex : « Je viendrai » → « qu'il viendrait »." },
            ],
            example: "Direct : Paul dit : « Je suis venu hier. » → Indirect : Paul dit qu'il était venu la veille. (Pronoms + temps + indicateurs temporels changent.)",
          },
        ],
      },
    ],
  },

  philo: {
    id: "philo",
    name: "Philosophie",
    emoji: "🧠",
    color: "#D946EF",
    description: "Dissertation philosophique",
    methods: [
      {
        id: "dissertation-philo",
        title: "La Dissertation Philosophique",
        icon: "💭",
        levels: LYCEE,
        steps: [
          { title: "Analyse des termes du sujet", description: "Définir chaque mot du sujet de manière rigoureuse. Repérer les ambiguïtés, les présupposés et les enjeux philosophiques." },
          { title: "Problématisation", description: "Montrer que le sujet pose un problème : pourquoi la question n'a-t-elle pas de réponse évidente ? Formuler la tension philosophique." },
          { title: "Plan dialectique", description: "Construire un plan en 2 ou 3 parties (thèse / antithèse / synthèse, ou plan analytique). Chaque partie doit être un moment de la réflexion." },
          { title: "Développement", description: "Chaque paragraphe : argument → exemple concret → analyse. Mobiliser des références philosophiques (Platon, Kant, Descartes…). Ne jamais citer sans expliquer." },
          { title: "Conclusion", description: "Bilan : répondre à la problématique de manière nuancée. Éviter le dogmatisme. Ouverture sur une nouvelle question philosophique." },
        ],
      },
    ],
  },
};

// ── Helpers de filtrage par niveau ──

// Renvoie l'objet matière (sans filtrage).
export function getMethodoSubject(subjectId) {
  return METHODO_UNIFIED[subjectId] || null;
}

// Renvoie les méthodes d'une matière filtrées par niveau (aplaties, sans pôles).
export function getMethodsForLevel(subjectId, level) {
  const subject = METHODO_UNIFIED[subjectId];
  if (!subject) return [];
  const all = subject.poles
    ? subject.poles.flatMap((p) => p.methods)
    : subject.methods || [];
  if (!level) return all;
  return all.filter((m) => !m.levels || m.levels.includes(level));
}

// Renvoie les pôles d'une matière avec leurs méthodes filtrées par niveau (français).
export function getPolesForLevel(subjectId, level) {
  const subject = METHODO_UNIFIED[subjectId];
  if (!subject?.poles) return [];
  if (!level) return subject.poles;
  return subject.poles
    .map((p) => ({ ...p, methods: p.methods.filter((m) => !m.levels || m.levels.includes(level)) }))
    .filter((p) => p.methods.length > 0);
}

// Liste aplatie des matières (pour MethodoPage) — chacune avec `methods` filtrées par niveau.
export function getMethodoSubjectsFlat(level) {
  return Object.values(METHODO_UNIFIED).map((s) => ({
    id: s.id,
    name: s.name,
    emoji: s.emoji,
    color: s.color,
    description: s.description,
    methods: getMethodsForLevel(s.id, level),
  })).filter((s) => s.methods.length > 0);
}