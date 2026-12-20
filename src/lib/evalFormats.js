// Base de données des formats d'épreuves réelles (système français et système
// américain). Elle décide de la STRUCTURE du sujet AVANT que l'IA n'écrive :
// nombre d'exercices, format de chacun, barème et durée.
//
// Pourquoi : sans elle, le générateur retombait sur des QCM par défaut, même
// pour un sujet sommative de mathématiques de terminale. Ici, la structure
// vient de l'épreuve réelle (brevet, bac, contrôles courants, AP / high school),
// pas du hasard du modèle.
//
// Sources des structures : épreuves du DNB (français 3 h / maths 2 h),
// bac de spécialité (maths 4 h, 4 exercices de 4 à 8 points ; physique-chimie
// 3 h 30, 3 exercices ; SVT 3 h 30, exercice de synthèse + raisonnement sur
// documents ; HG composition + étude critique ; SES épreuve composée EC1-EC2-EC3
// ou dissertation ; philo dissertation ou explication de texte), et pour les
// États-Unis les formats AP / high school (multiple choice, SAQ, DBQ, LEQ, FRQ).

const F = (label, chip, kind, points, hint) => ({ label, chip, kind, points, hint });

const FR = {
  maths: {
    college: {
      label: "Contrôle de mathématiques (collège)",
      duree: 60,
      formats: [
        F("Automatismes : calculs courts sans calculatrice", "Réponse courte", "courte", 4, "calcul mental, une seule étape"),
        F("Exercice de calcul et de numération", "Calcul", "calcul", 6, "fractions, relatifs ou puissances, deux étapes"),
        F("Exercice de géométrie avec figure", "Schéma / croquis", "calcul", 5, "figure à main levée puis calcul de longueur, d'aire ou d'angle"),
        F("Problème de la vie courante", "Rédaction", "redaction", 5, "modélisation, calculs, phrase de conclusion avec unité"),
      ],
      consignes: ["Calculatrice non autorisée pour les automatismes", "Toutes les réponses doivent être justifiées", "Les unités sont obligatoires dans les problèmes"],
      interdits: "Aucun QCM : un contrôle de mathématiques demande des calculs rédigés.",
    },
    troisieme: {
      label: "Épreuve de mathématiques du brevet (3e)",
      duree: 120,
      formats: [
        F("Partie automatismes", "Réponse courte", "courte", 4, "questions courtes enchaînées, sans calculatrice"),
        F("Exercice de calcul (nombres et calculs)", "Calcul", "calcul", 4, "deux étapes, résultat exact demandé"),
        F("Exercice de fonctions ou de proportionnalité", "Calcul", "calcul", 4, "lecture de graphique ou de tableau puis calcul"),
        F("Exercice de géométrie", "Schéma / croquis", "calcul", 4, "figure, théorème justifié, calcul de longueur ou d'angle"),
        F("Problème de synthèse", "Rédaction", "redaction", 4, "plusieurs notions enchaînées, conclusion rédigée"),
      ],
      consignes: ["Durée 2 h, barème sur 20 points", "Les exercices sont indépendants", "Calculatrice autorisée sauf pour les automatismes"],
      interdits: "Aucun QCM : l'épreuve du brevet ne comporte que des exercices rédigés.",
    },
    lycee: {
      label: "Devoir surveillé de mathématiques (lycée)",
      duree: 90,
      formats: [
        F("Exercice de calcul et d'algèbre", "Calcul", "calcul", 5, "développement, factorisation ou équation, deux étapes"),
        F("Exercice d'étude de fonction", "Calcul", "calcul", 6, "dérivée, tableau de variations, lecture graphique"),
        F("Exercice de géométrie ou de vecteurs", "Schéma / croquis", "calcul", 5, "figure, coordonnées, calcul de distance ou d'angle"),
        F("Problème de synthèse", "Rédaction", "redaction", 4, "mise en équation puis conclusion rédigée"),
      ],
      consignes: ["Les résultats doivent être justifiés", "Calculatrice autorisée", "Le soin de la rédaction compte"],
      interdits: "Pas de QCM : les exercices doivent être rédigés.",
    },
    terminale: {
      label: "Épreuve de spécialité mathématiques (terminale)",
      duree: 240,
      formats: [
        F("Exercice 1 — suites et raisonnement", "Calcul", "calcul", 5, "suite définie par récurrence, démonstration par récurrence"),
        F("Exercice 2 — étude complète de fonction", "Calcul", "calcul", 6, "limites, dérivée, variations, courbe, convexité"),
        F("Exercice 3 — géométrie dans l'espace ou probabilités", "Calcul", "calcul", 5, "vecteurs, plans, ou probabilités conditionnelles"),
        F("Exercice 4 — problème de synthèse", "Rédaction", "redaction", 4, "modélisation, plusieurs questions enchaînées, conclusion"),
      ],
      consignes: ["Durée 4 h, barème sur 20 points", "Quatre exercices indépendants", "Calculatrice autorisée", "Toute affirmation doit être justifiée"],
      interdits: "Aucun QCM, aucun exercice à trous : l'épreuve de spécialité est entièrement rédigée.",
    },
  },

  physique: {
    college: {
      label: "Contrôle de physique-chimie (collège)",
      duree: 55,
      formats: [
        F("Questions de connaissances", "Réponse courte", "courte", 4, "définitions et unités, réponses courtes"),
        F("Exercice de calcul avec formule", "Calcul", "calcul", 6, "formule, substitution, résultat avec unité"),
        F("Schéma d'expérience à compléter et légender", "Schéma / croquis", "courte", 5, "schéma légendé, sens du courant ou du mouvement"),
        F("Analyse d'un document ou d'un résultat d'expérience", "Étude de document", "redaction", 5, "lire un tableau ou un graphique puis conclure"),
      ],
      consignes: ["Les unités sont obligatoires", "Les schémas sont faits au crayon et légendés", "Calculatrice autorisée"],
      interdits: "Le QCM ne peut pas remplacer un exercice de calcul : au maximum des questions de connaissances courtes.",
    },
    troisieme: {
      label: "Épreuve de sciences du brevet (physique-chimie)",
      duree: 60,
      formats: [
        F("Questions de connaissances", "Réponse courte", "courte", 4, "définitions, grandeurs et unités"),
        F("Exercice de calcul", "Calcul", "calcul", 6, "formule, calcul, unité, chiffres significatifs"),
        F("Schéma ou expérience à expliquer", "Schéma / croquis", "courte", 4, "schéma légendé et protocole court"),
        F("Document scientifique à analyser", "Étude de document", "redaction", 6, "tableau ou graphique, interprétation et conclusion"),
      ],
      consignes: ["Durée 1 h", "Les calculs sont présentés en trois temps : formule, calcul, résultat avec unité"],
      interdits: "Pas de QCM : les questions de connaissances sont rédigées.",
    },
    lycee: {
      label: "Devoir surveillé de physique-chimie (lycée)",
      duree: 120,
      formats: [
        F("Exercice d'application du cours", "Calcul", "calcul", 6, "formule du cours, calcul guidé"),
        F("Exercice avec document ou expérience", "Étude de document", "redaction", 6, "exploiter des mesures, conclure"),
        F("Problème de synthèse", "Rédaction", "redaction", 5, "plusieurs grandeurs enchaînées, esprit critique"),
        F("Question de cours rédigée", "Réponse courte", "courte", 3, "démonstration ou loi énoncée avec précision"),
      ],
      consignes: ["Les unités et les chiffres significatifs sont exigés", "Toute formule utilisée est écrite avant le calcul"],
      interdits: "Pas de QCM : on attend des calculs et des raisonnements rédigés.",
    },
    terminale: {
      label: "Épreuve de spécialité physique-chimie (terminale)",
      duree: 210,
      formats: [
        F("Exercice 1 — exercice long guidé", "Calcul", "calcul", 8, "plusieurs parties enchaînées sur un même phénomène"),
        F("Exercice 2 — application et modélisation", "Calcul", "calcul", 6, "modèle, calcul, confrontation à une mesure"),
        F("Exercice 3 — document scientifique et esprit critique", "Étude de document", "redaction", 6, "analyser des données, discuter la validité du modèle"),
      ],
      consignes: ["Durée 3 h 30, barème sur 20 points", "Trois exercices indépendants", "Calculatrice autorisée"],
      interdits: "Aucun QCM : l'épreuve de spécialité est entièrement rédigée.",
    },
  },

  svt: {
    college: {
      label: "Contrôle de SVT (collège)",
      duree: 55,
      formats: [
        F("Restitution des connaissances", "Réponse courte", "courte", 5, "définitions et schéma fonctionnel"),
        F("Exploitation de documents", "Étude de document", "redaction", 7, "décrire, mettre en relation, conclure"),
        F("Schéma légendé à réaliser", "Schéma / croquis", "courte", 4, "titre, légendes, soin"),
        F("Question de raisonnement", "Rédaction", "redaction", 4, "argumenter à partir des documents et du cours"),
      ],
      consignes: ["Les schémas doivent être titrés et légendés", "Chaque réponse s'appuie sur les documents fournis"],
      interdits: "Pas de QCM : les connaissances sont restituées sous forme rédigée ou schématisée.",
    },
    troisieme: {
      label: "Épreuve de sciences du brevet (SVT)",
      duree: 60,
      formats: [
        F("Restitution des connaissances", "Réponse courte", "courte", 5, "notions du programme, réponse rédigée courte"),
        F("Exploitation de documents", "Étude de document", "redaction", 7, "documents variés, mise en relation, conclusion"),
        F("Schéma fonctionnel", "Schéma / croquis", "courte", 4, "schéma titré et légendé"),
        F("Raisonnement scientifique", "Rédaction", "redaction", 4, "argumentation appuyée sur les documents"),
      ],
      consignes: ["Durée 1 h", "Les documents doivent être cités dans la réponse"],
      interdits: "Pas de QCM.",
    },
    lycee: {
      label: "Devoir surveillé de SVT (lycée)",
      duree: 90,
      formats: [
        F("Question de synthèse", "Rédaction", "redaction", 8, "texte argumenté répondant à une problématique"),
        F("Exploitation de documents", "Étude de document", "redaction", 8, "protocole, résultats, interprétation"),
        F("Schéma bilan", "Schéma / croquis", "courte", 4, "schéma structuré et légendé"),
      ],
      consignes: ["Une introduction et une conclusion sont attendues dans la synthèse", "Les documents sont numérotés et cités"],
      interdits: "Pas de QCM pour la synthèse : elle est rédigée.",
    },
    terminale: {
      label: "Épreuve de spécialité SVT (terminale)",
      duree: 210,
      formats: [
        F("Exercice 1 — synthèse de connaissances", "Rédaction", "redaction", 7, "texte argumenté structuré, mobilisation du cours"),
        F("Exercice 2 — raisonnement sur documents", "Étude de document", "redaction", 9, "démarche explicite, documents exploités, conclusion"),
        F("Exercice complémentaire — schéma ou lecture de résultats", "Schéma / croquis", "courte", 4, "schéma fonctionnel titré et légendé"),
      ],
      consignes: ["Durée 3 h 30, barème sur 20 points", "L'exercice 1 est rédigé, sans document", "L'exercice 2 s'appuie obligatoirement sur les documents"],
      interdits: "Aucun QCM : l'épreuve de spécialité SVT est entièrement rédigée.",
    },
  },

  francais: {
    college: {
      label: "Contrôle de français (collège)",
      duree: 60,
      formats: [
        F("Questions de compréhension sur un texte", "Analyse de texte", "redaction", 7, "réponses rédigées, citations du texte"),
        F("Questions de langue (grammaire, conjugaison, lexique)", "Réponse courte", "courte", 5, "justifier la réponse par une analyse"),
        F("Rédaction courte", "Rédaction", "redaction", 8, "sujet d'imagination ou de réflexion, une page"),
      ],
      consignes: ["Les réponses sont rédigées, jamais en style télégraphique", "Chaque justification cite le texte entre guillemets"],
      interdits: "Aucun QCM : on évalue la rédaction et l'analyse, pas la reconnaissance de cases.",
    },
    troisieme: {
      label: "Épreuve de français du brevet (3e)",
      duree: 180,
      formats: [
        F("Compréhension et interprétation du texte", "Analyse de texte", "redaction", 7, "réponses rédigées appuyées sur des citations"),
        F("Grammaire et compétences linguistiques", "Réponse courte", "courte", 5, "identifier et justifier une fonction ou une transformation"),
        F("Réécriture ou dictée", "Réponse courte", "courte", 3, "transformer un passage en respectant les consignes"),
        F("Rédaction : sujet d'imagination ou de réflexion", "Rédaction", "redaction", 5, "au moins une page, deux sujets au choix"),
      ],
      consignes: ["Durée 3 h, barème sur 20 points", "La rédaction est notée sur l'orthographe et la syntaxe", "Les citations sont entre guillemets"],
      interdits: "Aucun QCM : l'épreuve du brevet est entièrement rédigée.",
    },
    lycee: {
      label: "Devoir de français (lycée)",
      duree: 120,
      formats: [
        F("Question sur corpus", "Analyse de texte", "redaction", 5, "comparer deux ou trois textes du corpus"),
        F("Commentaire de texte", "Analyse de texte", "redaction", 10, "analyse linéaire organisée en axes"),
        F("Dissertation littéraire", "Rédaction", "redaction", 5, "introduction, deux ou trois parties, conclusion"),
      ],
      consignes: ["Le commentaire suit un plan organisé en axes", "Les citations sont exactes et entre guillemets"],
      interdits: "Aucun QCM : l'évaluation porte sur l'écrit argumenté.",
    },
    terminale: {
      label: "Épreuve écrite de français (terminale)",
      duree: 240,
      formats: [
        F("Commentaire de texte", "Analyse de texte", "redaction", 10, "analyse littéraire organisée, citations précises"),
        F("Dissertation sur œuvre et parcours", "Rédaction", "redaction", 10, "problématique, plan dialectique, exemples du corpus"),
      ],
      consignes: ["Durée 4 h, barème sur 20 points", "Le candidat traite un seul des deux sujets", "Les références aux œuvres doivent être précises"],
      interdits: "Aucun QCM, aucune question de cours fermée.",
    },
  },

  histoire: {
    college: {
      label: "Contrôle d'histoire-géographie (collège)",
      duree: 60,
      formats: [
        F("Questions de connaissances", "Réponse courte", "courte", 5, "dates, acteurs, notions, réponses rédigées"),
        F("Analyse de documents", "Étude de document", "redaction", 7, "identifier, prélever, mettre en relation"),
        F("Développement construit", "Rédaction", "redaction", 8, "paragraphe argumenté avec exemple précis"),
      ],
      consignes: ["Les réponses sont rédigées", "Chaque argument s'appuie sur un exemple daté et localisé"],
      interdits: "Aucun QCM : les connaissances sont rédigées.",
    },
    troisieme: {
      label: "Épreuve d'histoire-géographie-EMC du brevet (3e)",
      duree: 120,
      formats: [
        F("Analyse et compréhension de documents", "Étude de document", "redaction", 6, "questions guidées sur un ou deux documents"),
        F("Développement construit", "Rédaction", "redaction", 7, "paragraphe argumenté d'une vingtaine de lignes"),
        F("Croquis ou schéma d'organisation", "Schéma / croquis", "courte", 4, "croquis titré, légendé, figurés corrects"),
        F("Question d'EMC", "Réponse courte", "courte", 3, "réponse rédigée sur une notion du programme d'EMC"),
      ],
      consignes: ["Durée 2 h", "Les documents doivent être cités", "Le croquis comporte un titre et une légende organisée"],
      interdits: "Aucun QCM : l'épreuve est rédigée et graphique.",
    },
    lycee: {
      label: "Devoir d'histoire-géographie (lycée)",
      duree: 120,
      formats: [
        F("Composition", "Rédaction", "redaction", 10, "introduction, plan en deux ou trois parties, conclusion"),
        F("Étude critique de documents", "Étude de document", "redaction", 6, "analyser la source, la portée et les limites"),
        F("Croquis ou schéma", "Schéma / croquis", "courte", 4, "croquis complet avec légende organisée"),
      ],
      consignes: ["La composition comporte une problématique et un plan apparent", "Les documents sont critiqués, pas seulement résumés"],
      interdits: "Aucun QCM.",
    },
    terminale: {
      label: "Épreuve d'histoire-géographie (terminale)",
      duree: 240,
      formats: [
        F("Composition", "Rédaction", "redaction", 10, "sujet à traiter en 2 h, plan structuré"),
        F("Étude critique de document(s)", "Étude de document", "redaction", 6, "nature, auteur, contexte, portée et limites"),
        F("Croquis ou schéma d'organisation spatiale", "Schéma / croquis", "courte", 4, "réalisation graphique notée sur la rigueur"),
      ],
      consignes: ["Durée 4 h, barème sur 20 points", "Le candidat choisit entre composition et étude critique", "Le croquis est obligatoire dans la seconde partie"],
      interdits: "Aucun QCM.",
    },
  },

  philo: {
    lycee: {
      label: "Devoir de philosophie (lycée)",
      duree: 120,
      formats: [
        F("Dissertation", "Rédaction", "redaction", 12, "problématique, thèse, antithèse, dépassement"),
        F("Explication de texte", "Analyse de texte", "redaction", 8, "dégager la thèse, expliquer le raisonnement, discuter"),
      ],
      consignes: ["Une problématique explicite est exigée", "Les références philosophiques doivent être précises"],
      interdits: "Aucun QCM, aucune question de cours fermée.",
    },
    terminale: {
      label: "Épreuve de philosophie (terminale)",
      duree: 240,
      formats: [
        F("Dissertation philosophique", "Rédaction", "redaction", 12, "sujet-problème, plan progressif, références"),
        F("Explication de texte", "Analyse de texte", "redaction", 8, "analyse concept par concept, puis discussion"),
      ],
      consignes: ["Durée 4 h, barème sur 20 points", "Le candidat traite un seul sujet", "Aucune réponse sans argument"],
      interdits: "Aucun QCM : on évalue uniquement le raisonnement rédigé.",
    },
  },

  ses: {
    lycee: {
      label: "Devoir de SES (lycée)",
      duree: 120,
      formats: [
        F("EC1 — question de cours", "Réponse courte", "courte", 4, "mobilisation des notions et mécanismes"),
        F("EC2 — étude d'un document", "Étude de document", "redaction", 6, "lire les données, expliquer, interpréter"),
        F("EC3 — raisonnement argumenté sur dossier", "Rédaction", "redaction", 10, "raisonnement structuré à partir de trois documents"),
      ],
      consignes: ["Les mécanismes économiques et sociaux sont expliqués, pas seulement nommés", "Les données chiffrées sont citées avec leur source"],
      interdits: "Aucun QCM : l'épreuve composée est rédigée.",
    },
    terminale: {
      label: "Épreuve de spécialité SES (terminale)",
      duree: 240,
      formats: [
        F("EC1 — question de cours", "Réponse courte", "courte", 4, "deux questions de cours, mécanismes attendus"),
        F("EC2 — étude de document", "Étude de document", "redaction", 6, "identifier, expliquer et interpréter les données"),
        F("EC3 — raisonnement sur dossier documentaire", "Rédaction", "redaction", 10, "plan structuré, trois documents mobilisés"),
      ],
      consignes: ["Durée 4 h, barème sur 20 points", "L'épreuve composée est le format par défaut", "La dissertation reste une alternative au choix"],
      interdits: "Aucun QCM : l'épreuve est entièrement rédigée.",
    },
  },

  langues: {
    college: {
      label: "Contrôle de langue vivante (collège)",
      duree: 55,
      formats: [
        F("Compréhension de l'écrit", "Analyse de texte", "redaction", 7, "réponses en langue cible, citations du texte"),
        F("Exercices de langue (grammaire, conjugaison, lexique)", "Réponse courte", "courte", 5, "transformer, compléter, justifier"),
        F("Expression écrite", "Rédaction", "redaction", 8, "quelques lignes guidées par des consignes précises"),
      ],
      consignes: ["Les réponses sont rédigées en langue cible", "L'orthographe et la correction grammaticale comptent"],
      interdits: "Pas de QCM : on évalue la production écrite.",
    },
    lycee: {
      label: "Devoir de langue vivante (lycée)",
      duree: 90,
      formats: [
        F("Compréhension de l'écrit", "Analyse de texte", "redaction", 8, "questions rédigées en langue cible"),
        F("Expression écrite", "Rédaction", "redaction", 8, "argumenter sur le thème du document"),
        F("Traduction (thème ou version)", "Réponse courte", "courte", 4, "traduire un court passage en respectant le sens"),
      ],
      consignes: ["Tout est rédigé en langue cible sauf la traduction", "Le nombre de mots demandé est respecté"],
      interdits: "Aucun QCM : l'évaluation porte sur la production.",
    },
  },

  nsi: {
    lycee: {
      label: "Devoir de NSI / technologie (lycée)",
      duree: 90,
      formats: [
        F("Questions de cours", "Réponse courte", "courte", 4, "définitions et propriétés des structures de données"),
        F("Écrire ou compléter un programme", "Calcul", "calcul", 8, "code Python à écrire ou à terminer"),
        F("Analyser un algorithme", "Analyse de texte", "redaction", 4, "décrire ce que fait le code, complexité"),
        F("QCM de connaissances", "QCM", "qcm", 4, "quatre propositions, une seule juste"),
      ],
      consignes: ["Le code doit être écrit en Python", "Les réponses de cours sont rédigées"],
      interdits: "Le QCM ne peut porter que sur des connaissances, jamais sur la programmation.",
    },
    terminale: {
      label: "Épreuve de spécialité NSI (terminale)",
      duree: 210,
      formats: [
        F("QCM de connaissances", "QCM", "qcm", 4, "quatre propositions, une seule juste"),
        F("Exercice de programmation", "Calcul", "calcul", 6, "écrire une fonction complète en Python"),
        F("Exercice d'analyse d'algorithme", "Analyse de texte", "redaction", 5, "décrire, corriger ou optimiser un algorithme"),
        F("Exercice sur les bases de données ou les réseaux", "Rédaction", "redaction", 5, "requête SQL ou raisonnement sur un protocole"),
      ],
      consignes: ["Durée 3 h 30, barème sur 20 points", "Le code Python est attendu, pas du pseudo-code"],
      interdits: "Le QCM reste limité aux connaissances et ne remplace jamais un exercice de programmation.",
    },
  },

  general: {
    college: {
      label: "Contrôle (collège)",
      duree: 55,
      formats: [
        F("Questions de connaissances", "Réponse courte", "courte", 5, "réponses courtes et précises"),
        F("Exercice d'application", "Calcul", "calcul", 7, "application directe de la méthode du cours"),
        F("Question de raisonnement", "Rédaction", "redaction", 8, "argumenter en s'appuyant sur le cours"),
      ],
      consignes: ["Les réponses sont justifiées"],
      interdits: "Pas de QCM par défaut.",
    },
    troisieme: {
      label: "Épreuve de type brevet",
      duree: 90,
      formats: [
        F("Questions de connaissances", "Réponse courte", "courte", 5, "réponses rédigées"),
        F("Exercice d'application", "Calcul", "calcul", 7, "application de la méthode du cours"),
        F("Exercice de raisonnement", "Rédaction", "redaction", 8, "argumentation structurée"),
      ],
      consignes: ["Les réponses sont rédigées et justifiées"],
      interdits: "Pas de QCM.",
    },
    lycee: {
      label: "Devoir surveillé (lycée)",
      duree: 90,
      formats: [
        F("Question de cours", "Réponse courte", "courte", 5, "notions et mécanismes attendus"),
        F("Exercice d'application", "Calcul", "calcul", 7, "application guidée"),
        F("Problème de synthèse", "Rédaction", "redaction", 8, "plusieurs notions enchaînées"),
      ],
      consignes: ["Toute réponse est justifiée"],
      interdits: "Pas de QCM.",
    },
    terminale: {
      label: "Épreuve de type bac",
      duree: 240,
      formats: [
        F("Exercice 1 — connaissances", "Réponse courte", "courte", 5, "mobilisation précise du cours"),
        F("Exercice 2 — application et raisonnement", "Calcul", "calcul", 7, "démarche structurée"),
        F("Exercice 3 — synthèse rédigée", "Rédaction", "redaction", 8, "argumentation complète"),
      ],
      consignes: ["Durée 4 h, barème sur 20 points"],
      interdits: "Pas de QCM.",
    },
  },
};

const US = {
  maths: {
    middle: {
      label: "Math test (middle school)",
      duree: 45,
      formats: [
        F("Multiple choice questions", "QCM", "qcm", 4, "4 choix, une seule réponse juste"),
        F("Short answer computation", "Calcul", "calcul", 6, "calcul posé, réponse exacte"),
        F("Word problem with extended response", "Rédaction", "redaction", 6, "modéliser, calculer, expliquer la démarche"),
        F("Graph or figure task", "Schéma / croquis", "courte", 4, "lire ou tracer une figure, justifier"),
      ],
      consignes: ["Show your work", "Units are required in word problems"],
      interdits: "Multiple choice cannot replace the extended response: at least one full word problem.",
    },
    high: {
      label: "Math test (high school)",
      duree: 60,
      formats: [
        F("Multiple choice questions", "QCM", "qcm", 4, "4 choix, une seule réponse juste"),
        F("Short answer", "Réponse courte", "courte", 4, "résultat exact, sans justification longue"),
        F("Extended constructed response", "Rédaction", "redaction", 8, "démarche complète et justifiée"),
        F("Modeling problem", "Calcul", "calcul", 4, "mise en équation et interprétation"),
      ],
      consignes: ["Show all reasoning for constructed responses", "Calculators allowed"],
      interdits: "No answer-only exercises for the extended response.",
    },
    ap: {
      label: "AP-style math test",
      duree: 90,
      formats: [
        F("Section I — multiple choice", "QCM", "qcm", 5, "4 à 5 choix, une seule juste"),
        F("Section II — free response 1", "Rédaction", "redaction", 8, "justification complète, notation mathématique"),
        F("Section II — free response 2", "Calcul", "calcul", 7, "résolution complète avec interprétation"),
      ],
      consignes: ["Section I sans calculatrice, Section II avec calculatrice", "Justify every free response"],
      interdits: "Free response cannot be a multiple choice question.",
    },
  },

  sciences: {
    middle: {
      label: "Science test (middle school)",
      duree: 45,
      formats: [
        F("Multiple choice questions", "QCM", "qcm", 4, "4 choix, une seule juste"),
        F("Short answer on concepts", "Réponse courte", "courte", 5, "définitions et explications courtes"),
        F("Data analysis (table or graph)", "Étude de document", "redaction", 6, "lire les données, conclure"),
        F("Diagram to label or draw", "Schéma / croquis", "courte", 5, "schéma titré et légendé"),
      ],
      consignes: ["Use evidence from the data", "Label every diagram"],
      interdits: "Multiple choice cannot replace the data analysis.",
    },
    high: {
      label: "Science test (high school)",
      duree: 60,
      formats: [
        F("Multiple choice questions", "QCM", "qcm", 4, "4 choix, une seule juste"),
        F("Short answer calculations", "Calcul", "calcul", 6, "formule, calcul, unité"),
        F("Data analysis and conclusion", "Étude de document", "redaction", 6, "graphique ou tableau, interprétation"),
        F("Experimental design question", "Rédaction", "redaction", 4, "protocole, variables, prédiction"),
      ],
      consignes: ["Show calculations with units", "Cite the data you use"],
      interdits: "The extended response must be written, not selected.",
    },
    ap: {
      label: "AP-style science test",
      duree: 90,
      formats: [
        F("Section I — multiple choice", "QCM", "qcm", 5, "4 à 5 choix, une seule juste"),
        F("Section II — short free response", "Calcul", "calcul", 5, "calculs et justification courte"),
        F("Section II — long free response", "Rédaction", "redaction", 10, "raisonnement complet, données exploitées"),
      ],
      consignes: ["Justify each free response with evidence", "Units required"],
      interdits: "Free response questions are never multiple choice.",
    },
  },

  ela: {
    middle: {
      label: "English Language Arts test (middle school)",
      duree: 45,
      formats: [
        F("Reading comprehension (multiple choice)", "QCM", "qcm", 4, "4 choix, une seule juste"),
        F("Short response with textual evidence", "Analyse de texte", "redaction", 6, "citer le texte et expliquer"),
        F("Extended writing", "Rédaction", "redaction", 10, "paragraphe ou essai court structuré"),
      ],
      consignes: ["Cite evidence from the text", "Write in complete sentences"],
      interdits: "The extended writing cannot be replaced by multiple choice.",
    },
    high: {
      label: "English Language Arts test (high school)",
      duree: 60,
      formats: [
        F("Reading comprehension (multiple choice)", "QCM", "qcm", 4, "4 choix, une seule juste"),
        F("Rhetorical or literary analysis paragraph", "Analyse de texte", "redaction", 8, "thèse, preuves textuelles, commentaire"),
        F("Essay", "Rédaction", "redaction", 8, "introduction, paragraphes argumentés, conclusion"),
      ],
      consignes: ["Every claim needs textual evidence", "Formal academic register"],
      interdits: "No grammar-only drills in place of analysis.",
    },
    ap: {
      label: "AP-style English test",
      duree: 90,
      formats: [
        F("Section I — multiple choice on passages", "QCM", "qcm", 5, "5 choix, une seule juste"),
        F("Section II — rhetorical analysis essay", "Analyse de texte", "redaction", 8, "analyser les choix de l'auteur"),
        F("Section II — argument essay", "Rédaction", "redaction", 7, "défendre une thèse avec exemples"),
      ],
      consignes: ["45 % multiple choice, 55 % free response (structure AP)", "Timed essays"],
      interdits: "Free response essays are never multiple choice.",
    },
  },

  history: {
    middle: {
      label: "Social studies test (middle school)",
      duree: 45,
      formats: [
        F("Multiple choice questions", "QCM", "qcm", 4, "4 choix, une seule juste"),
        F("Short answer", "Réponse courte", "courte", 5, "réponse rédigée courte avec un exemple"),
        F("Document-based question", "Étude de document", "redaction", 6, "analyser une source et l'utiliser comme preuve"),
        F("Constructed response paragraph", "Rédaction", "redaction", 5, "paragraphe argumenté"),
      ],
      consignes: ["Use specific dates and examples", "Cite the document"],
      interdits: "Multiple choice cannot replace the document-based question.",
    },
    high: {
      label: "Social studies test (high school)",
      duree: 60,
      formats: [
        F("Multiple choice questions", "QCM", "qcm", 4, "4 choix, une seule juste"),
        F("Short-answer question (SAQ)", "Étude de document", "redaction", 6, "trois réponses courtes appuyées sur des preuves"),
        F("Long essay (LEQ)", "Rédaction", "redaction", 10, "thèse, argumentation, exemples historiques"),
      ],
      consignes: ["State a thesis", "Use specific historical evidence"],
      interdits: "The long essay is never multiple choice.",
    },
    ap: {
      label: "AP-style history test",
      duree: 90,
      formats: [
        F("Section I — multiple choice / short answer", "QCM", "qcm", 5, "4 à 5 choix, une seule juste"),
        F("Document-based question (DBQ)", "Étude de document", "redaction", 8, "thèse, analyse des documents, contextualisation"),
        F("Long essay question (LEQ)", "Rédaction", "redaction", 7, "argumentation historique complète"),
      ],
      consignes: ["DBQ : utilise au moins quatre documents comme preuves", "Thèse explicite exigée"],
      interdits: "DBQ et LEQ ne sont jamais des QCM.",
    },
  },

  langues: {
    middle: {
      label: "World language test (middle school)",
      duree: 45,
      formats: [
        F("Reading comprehension", "Analyse de texte", "redaction", 6, "réponses dans la langue cible"),
        F("Grammar and vocabulary exercises", "Réponse courte", "courte", 6, "conjugaison, accords, lexique"),
        F("Short writing task", "Rédaction", "redaction", 8, "quelques phrases guidées"),
      ],
      consignes: ["Answer in the target language", "Check agreement and tense"],
      interdits: "Pas de QCM pour la production écrite.",
    },
    high: {
      label: "World language test (high school)",
      duree: 60,
      formats: [
        F("Reading and listening comprehension", "Analyse de texte", "redaction", 6, "questions rédigées en langue cible"),
        F("Grammar exercises", "Réponse courte", "courte", 5, "transformation et justification"),
        F("Essay in the target language", "Rédaction", "redaction", 9, "argumenter avec un vocabulaire précis"),
      ],
      consignes: ["Target language only", "Word count respected"],
      interdits: "Pas de QCM pour l'essai.",
    },
    ap: {
      label: "AP-style language test",
      duree: 90,
      formats: [
        F("Section I — multiple choice (reading / listening)", "QCM", "qcm", 5, "4 choix, une seule juste"),
        F("Section II — interpersonal and presentational writing", "Rédaction", "redaction", 10, "message et essai argumenté"),
        F("Section II — cultural comparison", "Analyse de texte", "redaction", 5, "comparer deux cultures avec exemples"),
      ],
      consignes: ["Target language throughout", "Formal register in the essay"],
      interdits: "Les productions écrites ne sont jamais des QCM.",
    },
  },
};

const FAMILY_RULES = [
  [/math/i, "maths"],
  [/physique|chimie|physical science|\bpc\b/i, "physique"],
  [/svt|biolog|science de la vie|life science|earth science/i, "svt"],
  [/fran[çc]ais|lettres|litt[ée]rature|literature|english|ela/i, "francais"],
  [/histoire|g[ée]ographie|history|social studies|emc|civics/i, "histoire"],
  [/philo/i, "philo"],
  [/\bses\b|[ée]conomie|econom|social science/i, "ses"],
  [/anglais|espagnol|allemand|italien|arabe|chinois|langue|language|spanish|german|french/i, "langues"],
  [/nsi|informatique|computer|techno|ing[ée]nieur/i, "nsi"],
];

const US_FAMILY = {
  maths: "maths",
  physique: "sciences",
  svt: "sciences",
  nsi: "sciences",
  francais: "ela",
  histoire: "history",
  philo: "history",
  ses: "history",
  langues: "langues",
  general: "sciences",
};

export function detectFamily(subject = "") {
  const s = String(subject || "");
  const hit = FAMILY_RULES.find(([re]) => re.test(s));
  return hit ? hit[1] : "general";
}

export function levelBand(level = "", schoolSystem = "french") {
  const l = String(level || "").toLowerCase();
  if (schoolSystem === "american") {
    if (/\bap\b|advanced placement|honors/.test(l)) return "ap";
    if (/9|10|11|12|high/.test(l)) return "high";
    return "middle";
  }
  if (/terminale|\bterm\b/.test(l)) return "terminale";
  if (/3(ème|eme|e)\b|troisi/.test(l)) return "troisieme";
  if (/2nde|seconde|1(ère|ere|re)\b|premi/.test(l)) return "lycee";
  if (/6|5|4|ème|eme/.test(l)) return "college";
  return "lycee";
}

const ORDER_FR = ["terminale", "lycee", "troisieme", "college"];
const ORDER_US = ["ap", "high", "middle"];

function nearest(entry, band, order) {
  if (!entry) return null;
  if (entry[band]) return entry[band];
  const i = order.indexOf(band);
  for (let d = 1; d < order.length; d += 1) {
    const before = order[i - d];
    const after = order[i + d];
    if (before && entry[before]) return entry[before];
    if (after && entry[after]) return entry[after];
  }
  return null;
}

export const EXIGENCE = {
  facile: "une seule étape, application directe du cours",
  moyen: "deux étapes, avec une justification attendue",
  difficile: "plusieurs étapes, cas limite ou esprit critique, justification rédigée",
};

// Forme de l'exercice, indépendante de son thème : elle seule est imposée
// quand le sujet porte sur un chapitre précis.
const FORM = {
  qcm: "QCM",
  calcul: "exercice de calcul et de raisonnement",
  courte: "question courte à réponse rédigée",
  redaction: "exercice rédigé (problème ou rédaction)",
};

// Ce que produit chaque type d'exercice proposé à l'élève. Cocher un type
// ajoute réellement un exercice de ce type au sujet, même quand l'épreuve de
// référence de la matière n'en comporte pas (schéma, étude de document, QCM).
const TYPE_SPEC = {
  QCM: { label: "QCM", kind: "qcm", points: 4, hint: "4 propositions, une seule juste" },
  "Réponse courte": { label: "Questions à réponse courte", kind: "courte", points: 4, hint: "réponses rédigées en une ou deux phrases" },
  Calcul: { label: "Exercice de calcul et de raisonnement", kind: "calcul", points: 6, hint: "calculs posés et justifiés" },
  Rédaction: { label: "Exercice rédigé", kind: "redaction", points: 8, hint: "rédaction argumentée ou problème" },
  "Étude de document": {
    label: "Étude de document(s)",
    kind: "courte",
    points: 6,
    hint: "un ou deux documents reproduits dans l'énoncé, puis 2 à 3 questions",
  },
  "Analyse de texte": {
    label: "Analyse de texte",
    kind: "courte",
    points: 6,
    hint: "un texte court reproduit dans l'énoncé, puis des questions d'analyse",
  },
  "Schéma / croquis": {
    label: "Schéma / croquis à compléter et légender",
    kind: "courte",
    points: 5,
    hint: "schéma à compléter, titré et légendé sur la copie",
  },
};

function distribute(formats, total) {
  const raw = formats.map((f) => Math.max(1, f.points || 4));
  const sum = raw.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  return formats.map((f, i) => {
    const isLast = i === formats.length - 1;
    const pts = isLast ? Math.max(1, total - acc) : Math.max(1, Math.round((raw[i] / sum) * total));
    acc += pts;
    return { ...f, numero: i + 1, points: pts };
  });
}

// Cahier des charges du sujet : structure imposée, barème, durée, consignes,
// et ce qui est interdit dans cette matière à ce niveau.
export function evalBlueprint({
  subject = "",
  level = "",
  evalType = "formative",
  difficulty = "moyen",
  exerciseTypes = [],
  schoolSystem = "french",
}) {
  const us = schoolSystem === "american";
  const family = detectFamily(subject);
  const band = levelBand(level, schoolSystem);
  const tree = us ? US : FR;
  const key = us ? US_FAMILY[family] || "sciences" : family;
  const order = us ? ORDER_US : ORDER_FR;
  // Le niveau de l'élève passe avant la matière : un élève de 6e ne reçoit
  // jamais un format de terminale (4 h, dissertation) sous prétexte que sa
  // matière n'a pas d'épreuve collège dans la base.
  const base =
    tree[key]?.[band] ||
    nearest(tree.general, band, order) ||
    nearest(tree[key], band, order) ||
    tree.general?.lycee ||
    tree[key]?.[order[0]];

  const wanted = Array.from(new Set((Array.isArray(exerciseTypes) ? exerciseTypes : []).filter(Boolean)));
  const baseChips = Array.from(new Set(base.formats.map((f) => f.chip)));
  const formative = evalType !== "sommative";

  // Les exercices de l'épreuve réelle dont le type reste coché, PLUS un
  // exercice pour chaque type choisi qui n'existe pas dans cette épreuve
  // (schéma, étude de document, QCM…). Ce qui est coché est donc réellement
  // dans le sujet, et ce qui est décoché disparaît.
  const added = wanted
    .filter((t) => !baseChips.includes(t) && TYPE_SPEC[t])
    .map((t) => ({ ...F(TYPE_SPEC[t].label, t, TYPE_SPEC[t].kind, TYPE_SPEC[t].points, TYPE_SPEC[t].hint), custom: true }));

  let chosen;
  if (!wanted.length) {
    chosen = formative ? base.formats.slice(0, Math.min(3, base.formats.length)) : base.formats;
  } else {
    const kept = base.formats.filter((f) => wanted.includes(f.chip));
    if (formative) {
      const keepAdded = added.slice(0, 3);
      chosen = [...kept.slice(0, Math.max(1, 3 - keepAdded.length)), ...keepAdded];
    } else {
      chosen = [...kept, ...added];
    }
    if (!chosen.length) chosen = base.formats.slice(0, formative ? 3 : base.formats.length);
  }

  // Un devoir exigeant ajoute une question de synthèse quand l'épreuve réelle
  // n'en comporte pas déjà une — sauf si l'élève a choisi lui-même ses types.
  const hasSynth = chosen.some((f) => /synth|probl|essay|essai|dissertation|composition|synthèse/i.test(f.label));
  const canAddSynth = ["college", "troisieme", "middle"].includes(band);
  if (!wanted.length && !formative && difficulty === "difficile" && !hasSynth && canAddSynth) {
    chosen = [...chosen, F("Question de synthèse", "Rédaction", "redaction", 4, "mobiliser plusieurs notions du chapitre")];
  }

  const total = 20;
  const plan = distribute(chosen, total);
  // La durée de l'épreuve de référence (4 h pour la spécialité maths) vaut
  // pour l'examen complet. Un devoir sur un chapitre suit le nombre
  // d'exercices : environ 22 min par exercice, plafonné à 2 h.
  const round5 = (n) => Math.round(n / 5) * 5;
  const duree = formative
    ? Math.max(20, Math.min(45, round5(plan.length * 10)))
    : Math.max(45, Math.min(120, round5(plan.length * 22)));

  const planWithLevel = plan.map((p) => ({
    ...p,
    format: p.label,
    forme: p.custom ? p.label : FORM[p.kind] || p.label,
    attente: `${p.hint || "exercice du programme"} — ${EXIGENCE[difficulty] || EXIGENCE.moyen}`,
  }));

  return {
    family: key,
    band,
    label: base.label,
    duree_minutes: duree,
    bareme: total,
    consignes: base.consignes || [],
    // Un type ajouté par l'élève prime sur les interdits de l'épreuve de
    // référence (un QCM demandé reste un QCM).
    interdits: added.length ? "" : base.interdits || "",
    plan: planWithLevel,
    chips: baseChips,
  };
}

// Types d'exercices proposés dans l'interface : ceux de l'épreuve réelle.
export function defaultExerciseTypes(subject = "", opts = {}) {
  const bp = evalBlueprint({ subject, ...opts });
  return bp.chips.length ? bp.chips : ["Réponse courte", "Calcul", "Rédaction"];
}