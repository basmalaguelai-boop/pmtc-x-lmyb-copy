// Référentiel de travail — Mathématiques (système français).
// Contenu pédagogique provisoire : structuré à partir des programmes, SANS
// prétendre à une conformité officielle vérifiée. Le statut en base reste
// « en_verification » jusqu'à validation par un administrateur.
export type SeedSkill = [slug: string, label: string, notion: string, difficulty: string, evaluation: string];

export type SeedChapter = {
  subject: string;
  grade: string;
  slug: string;
  title: string;
  track?: string;
  domain?: string;
  description: string;
  objectives: string[];
  notions: [string, string][];
  skills: SeedSkill[];
  prerequisites?: string[];
  methods?: string[];
  activities?: string[];
  /** Simulation scientifique réellement associée au chapitre (id de curriculumLabs). */
  lab?: string;
};

const BO_MATHS_TERM = {
  title: "Programme de spécialité de mathématiques de terminale générale",
  url: "https://www.education.gouv.fr/bo/19/Special8/MENE1921246A.htm",
};

export const MATHS_TERMINALE: SeedChapter[] = [
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "suites", title: "Suites numériques", domain: "Suites et raisonnement",
    description: "Nature, comportement et convergence d'une suite ; raisonnement par récurrence et modélisation.",
    objectives: ["Reconnaître une suite arithmétique ou géométrique", "Passer d'une relation de récurrence à une expression explicite", "Étudier variations, bornes et convergence", "Démontrer une propriété par récurrence"],
    notions: [["suites-arithmetiques", "Suites arithmétiques"], ["suites-geometriques", "Suites géométriques"], ["relation-recurrence", "Relation de récurrence"], ["expression-explicite", "Expression explicite"], ["variations", "Variations d'une suite"], ["bornes", "Suite majorée, minorée, bornée"], ["convergence", "Convergence et limite"], ["modelisation", "Modélisation par une suite"]],
    skills: [
      ["calculer-terme", "Calculer un terme à partir d'une relation de récurrence", "relation-recurrence", "facile", "Calcul exact d'un terme demandé"],
      ["identifier-nature", "Identifier la nature arithmétique ou géométrique d'une suite", "suites-arithmetiques", "moyen", "Nature justifiée par la raison et le premier terme"],
      ["determiner-expression", "Déterminer l'expression explicite d'une suite", "expression-explicite", "moyen", "Formule exacte vérifiée sur deux rangs"],
      ["demontrer-recurrence", "Démontrer une propriété par récurrence", "relation-recurrence", "difficile", "Rédaction complète : initialisation, hérédité, conclusion"],
      ["etudier-variations-suite", "Étudier les variations d'une suite", "variations", "moyen", "Comparaison u(n+1) − u(n) ou étude de fonction"],
      ["etudier-convergence", "Étudier la convergence d'une suite", "convergence", "difficile", "Limite justifiée par un théorème ou un encadrement"],
      ["modeliser-suite", "Modéliser une situation par une suite", "modelisation", "moyen", "Choix du modèle et interprétation des paramètres"],
    ],
    prerequisites: ["Généralités sur les suites (Première)", "Fonctions de référence"],
    methods: ["Récurrence en trois étapes", "Comparaison u(n+1) − u(n)", "Passage à la limite dans une inégalité"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "limites-de-fonctions", title: "Limites et continuité", domain: "Analyse",
    description: "Limites en l'infini et en un point, formes indéterminées, continuité et théorème des valeurs intermédiaires.",
    objectives: ["Calculer une limite et lever une indétermination", "Justifier la continuité d'une fonction", "Appliquer le théorème des valeurs intermédiaires"],
    notions: [["limite-finie", "Limite finie"], ["limite-infinie", "Limite infinie"], ["formes-indeterminees", "Formes indéterminées"], ["asymptotes", "Asymptotes"], ["continuite", "Continuité"], ["tvi", "Théorème des valeurs intermédiaires"]],
    skills: [
      ["calculer-limite", "Calculer une limite en utilisant les règles opératoires", "limite-finie", "moyen", "Limite exacte avec justification des règles employées"],
      ["lever-indetermination", "Lever une forme indéterminée par factorisation ou expression conjuguée", "formes-indeterminees", "difficile", "Transformation explicitée puis limite conclue"],
      ["justifier-continuite", "Justifier la continuité d'une fonction sur un intervalle", "continuite", "moyen", "Argument de continuité des fonctions usuelles et composées"],
      ["appliquer-tvi", "Appliquer le théorème des valeurs intermédiaires pour justifier une solution", "tvi", "difficile", "Encadrement de la solution et hypothèses vérifiées"],
      ["determiner-asymptote", "Déterminer une asymptote à partir d'une limite", "asymptotes", "facile", "Équation de l'asymptote justifiée par la limite"],
    ],
    prerequisites: ["Limites en Première", "Dérivation"],
    methods: ["Factorisation par le terme dominant", "Quantité conjuguée", "Balayage pour encadrer une solution"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "derivation", title: "Dérivation et convexité", domain: "Analyse",
    description: "Dérivée et sens de variation, convexité, point d'inflexion et optimisation.",
    objectives: ["Dériver une fonction composée", "Étudier les variations à partir du signe de la dérivée", "Déterminer la convexité et les points d'inflexion"],
    notions: [["nombre-derive", "Nombre dérivé et tangente"], ["derivee-usuelle", "Dérivées usuelles"], ["derivee-composee", "Dérivée d'une fonction composée"], ["signe-derivee", "Signe de la dérivée et variations"], ["convexite", "Convexité"], ["inflexion", "Point d'inflexion"]],
    skills: [
      ["calculer-derivee", "Calculer la dérivée d'une fonction, y compris composée", "derivee-composee", "moyen", "Expression de la dérivée exacte"],
      ["etudier-variations", "Déterminer les variations d'une fonction à partir du signe de sa dérivée", "signe-derivee", "moyen", "Tableau de variations complet et cohérent"],
      ["determiner-convexite", "Déterminer la convexité d'une fonction à partir de sa dérivée seconde", "convexite", "difficile", "Conclusion sur la convexité avec signe de f''"],
      ["determiner-inflexion", "Déterminer les points d'inflexion d'une courbe", "inflexion", "moyen", "Changement de convexité identifié et coordonnées fournies"],
      ["resoudre-optimisation", "Résoudre un problème d'optimisation", "signe-derivee", "difficile", "Extremum justifié et interprété dans le contexte"],
    ],
    prerequisites: ["Dérivation (Première)", "Fonctions polynômes"],
    methods: ["Tableau de signes de la dérivée", "Étude de f'' pour la convexité"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "exponentielle", title: "Fonction exponentielle", domain: "Analyse",
    description: "Définition, propriétés algébriques, dérivée, limites et croissances comparées de la fonction exponentielle.",
    objectives: ["Utiliser les propriétés algébriques de l'exponentielle", "Dériver une expression contenant l'exponentielle", "Comparer les croissances"],
    notions: [["definition-exp", "Définition de la fonction exponentielle"], ["proprietes-algebriques", "Propriétés algébriques"], ["derivee-exp", "Dérivée de l'exponentielle"], ["limites-exp", "Limites de l'exponentielle"], ["croissances-comparees", "Croissances comparées"]],
    skills: [
      ["utiliser-proprietes-exp", "Utiliser les propriétés algébriques de l'exponentielle pour simplifier", "proprietes-algebriques", "facile", "Simplification exacte"],
      ["deriver-exp", "Dériver une expression contenant une exponentielle", "derivee-exp", "moyen", "Dérivée exacte avec composition"],
      ["calculer-limites-exp", "Déterminer une limite avec exponentielle en l'infini", "limites-exp", "moyen", "Limite exacte et asymptote éventuelle"],
      ["comparer-croissances", "Comparer la croissance de l'exponentielle et des polynômes", "croissances-comparees", "difficile", "Comparaison justifiée par le résultat de croissances comparées"],
      ["resoudre-equation-exp", "Résoudre une équation ou une inéquation avec exponentielle", "proprietes-algebriques", "moyen", "Ensemble de solutions exact"],
    ],
    prerequisites: ["Dérivation", "Fonctions de référence"],
    methods: ["Changement de variable X = e^x", "Factorisation par le terme dominant"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "logarithme", title: "Logarithme népérien", domain: "Analyse",
    description: "Définition du logarithme népérien, propriétés, dérivée, limites et lien avec l'exponentielle.",
    objectives: ["Utiliser les propriétés du logarithme", "Dériver une expression avec ln", "Résoudre des équations avec ln"],
    notions: [["definition-ln", "Définition du logarithme népérien"], ["proprietes-ln", "Propriétés algébriques"], ["derivee-ln", "Dérivée de ln"], ["limites-ln", "Limites et croissances comparées"]],
    skills: [
      ["utiliser-proprietes-ln", "Utiliser les propriétés algébriques du logarithme", "proprietes-ln", "facile", "Expression réécrite exactement"],
      ["deriver-ln", "Dériver une expression contenant ln(u)", "derivee-ln", "moyen", "Dérivée exacte avec condition u > 0"],
      ["calculer-limites-ln", "Déterminer une limite avec logarithme", "limites-ln", "difficile", "Limite exacte justifiée"],
      ["resoudre-equation-ln", "Résoudre une équation ou une inéquation avec ln", "proprietes-ln", "moyen", "Ensemble de solutions avec domaine respecté"],
      ["etudier-fonction-ln", "Étudier une fonction contenant ln", "derivee-ln", "difficile", "Variations et limites cohérentes"],
    ],
    prerequisites: ["Fonction exponentielle", "Dérivation"],
    methods: ["Passage à l'exponentielle", "Domaine de définition avant résolution"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "trigonometrie", title: "Fonctions trigonométriques", domain: "Analyse",
    description: "Cercle trigonométrique, dérivées de cos et sin, parité, périodicité et équations trigonométriques.",
    objectives: ["Dériver et étudier les fonctions cos et sin", "Résoudre une équation trigonométrique", "Exploiter parité et périodicité"],
    notions: [["cercle-trigonometrique", "Cercle trigonométrique"], ["cosinus-sinus", "Cosinus et sinus"], ["derivees-trigo", "Dérivées de cos et sin"], ["periodicite-parite", "Parité et périodicité"], ["equations-trigo", "Équations trigonométriques"]],
    skills: [
      ["placer-angle", "Placer un angle et lire cosinus et sinus sur le cercle", "cercle-trigonometrique", "facile", "Valeurs exactes remises sans erreur de signe"],
      ["deriver-trigo", "Dériver une expression trigonométrique", "derivees-trigo", "moyen", "Dérivée exacte"],
      ["resoudre-equation-trigo", "Résoudre une équation trigonométrique sur un intervalle donné", "equations-trigo", "difficile", "Toutes les solutions de l'intervalle, sans oubli de périodicité"],
      ["etudier-fonction-trigo", "Étudier une fonction trigonométrique sur un intervalle", "periodicite-parite", "difficile", "Variations cohérentes avec la parité et la période"],
    ],
    prerequisites: ["Trigonométrie (Première)", "Dérivation"],
    methods: ["Réduction au premier quadrant", "Exploitation de la périodicité"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "primitives-et-integrales", title: "Primitives et calcul intégral", domain: "Analyse",
    description: "Primitives usuelles, intégrale d'une fonction continue, aires, valeur moyenne et intégration par parties.",
    objectives: ["Déterminer une primitive", "Calculer une intégrale", "Interpréter une intégrale en termes d'aire et de valeur moyenne"],
    notions: [["primitive", "Primitive d'une fonction"], ["primitives-usuelles", "Primitives usuelles"], ["integrale", "Intégrale d'une fonction continue"], ["aire-sous-courbe", "Aire sous la courbe"], ["valeur-moyenne", "Valeur moyenne"], ["integration-par-parties", "Intégration par parties"]],
    skills: [
      ["determiner-primitive", "Déterminer une primitive d'une fonction", "primitives-usuelles", "moyen", "Primitive exacte vérifiée par dérivation"],
      ["calculer-integrale", "Calculer une intégrale à l'aide d'une primitive", "integrale", "moyen", "Valeur exacte et bornes correctes"],
      ["calculer-aire", "Calculer l'aire d'un domaine délimité par des courbes", "aire-sous-courbe", "moyen", "Aire exacte avec position relative des courbes justifiée"],
      ["calculer-valeur-moyenne", "Calculer la valeur moyenne d'une fonction sur un intervalle", "valeur-moyenne", "facile", "Valeur exacte"],
      ["integrer-par-parties", "Calculer une intégrale par intégration par parties", "integration-par-parties", "difficile", "Choix de u et v' justifié, résultat exact"],
    ],
    prerequisites: ["Dérivation", "Fonctions exponentielles et logarithme"],
    methods: ["Reconnaissance de la forme u'·u^n", "Intégration par parties"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "equations-differentielles", title: "Équations différentielles", domain: "Analyse",
    description: "Résolution de y' = ay et y' = ay + b, condition initiale et modélisation d'évolution.",
    objectives: ["Résoudre une équation différentielle linéaire du premier ordre", "Déterminer la solution vérifiant une condition initiale", "Modéliser une évolution"],
    notions: [["equation-y-prime-ay", "Équation y' = ay"], ["equation-second-membre", "Équation y' = ay + b"], ["condition-initiale", "Condition initiale"], ["modelisation-differentielle", "Modélisation différentielle"]],
    skills: [
      ["resoudre-y-prime-ay", "Résoudre l'équation différentielle y' = ay", "equation-y-prime-ay", "moyen", "Forme générale des solutions exacte"],
      ["resoudre-avec-second-membre", "Résoudre y' = ay + b et déterminer une solution particulière constante", "equation-second-membre", "difficile", "Solution particulière et générale cohérentes"],
      ["determiner-solution-particuliere", "Déterminer la solution vérifiant une condition initiale", "condition-initiale", "moyen", "Constante déterminée exactement"],
      ["modeliser-evolution", "Modéliser une évolution par une équation différentielle", "modelisation-differentielle", "difficile", "Équation posée puis interprétation des paramètres"],
    ],
    prerequisites: ["Fonction exponentielle", "Dérivation"],
    methods: ["Recherche d'une solution constante", "Exploitation de la condition initiale"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "denombrement-probabilites", title: "Dénombrement et probabilités", domain: "Probabilités et combinatoire",
    description: "Combinatoire, épreuves indépendantes, loi binomiale, variables aléatoires et concentration.",
    objectives: ["Dénombrer à l'aide de combinaisons", "Reconnaître et exploiter une loi binomiale", "Calculer espérance et variance"],
    notions: [["principe-multiplicatif", "Principe multiplicatif"], ["combinaisons", "Combinaisons"], ["coefficient-binomial", "Coefficient binomial"], ["epreuves-independantes", "Succession d'épreuves indépendantes"], ["loi-binomiale", "Loi binomiale"], ["variable-aleatoire", "Variable aléatoire"], ["esperance-variance", "Espérance et variance"], ["somme-variables", "Somme de variables aléatoires"], ["concentration", "Concentration et loi des grands nombres"]],
    skills: [
      ["denombrer-combinaisons", "Dénombrer des sous-ensembles à l'aide de combinaisons", "combinaisons", "moyen", "Décompte exact avec justification du modèle"],
      ["reconnaitre-loi-binomiale", "Reconnaître une situation relevant d'une loi binomiale", "loi-binomiale", "moyen", "Paramètres n et p justifiés par les hypothèses"],
      ["calculer-binomiale", "Calculer une probabilité avec la loi binomiale", "loi-binomiale", "moyen", "Probabilité exacte ou arrondie correctement"],
      ["calculer-esperance", "Calculer l'espérance d'une variable aléatoire", "esperance-variance", "facile", "Valeur exacte"],
      ["calculer-variance", "Calculer la variance et l'écart type d'une variable aléatoire", "esperance-variance", "moyen", "Variance exacte et écart type cohérent"],
      ["appliquer-concentration", "Appliquer une inégalité de concentration pour majorer un écart", "concentration", "difficile", "Majoration justifiée et interprétée"],
    ],
    prerequisites: ["Probabilités conditionnelles (Première)", "Variables aléatoires (Première)"],
    methods: ["Arbre de dénombrement", "Reconnaissance des hypothèses de Bernoulli"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "geometrie-dans-l-espace", title: "Géométrie dans l'espace", domain: "Géométrie",
    description: "Vecteurs de l'espace, droites et plans, représentations paramétriques, produit scalaire et distances.",
    objectives: ["Déterminer une représentation paramétrique", "Calculer un produit scalaire dans l'espace", "Étudier orthogonalité et distances"],
    notions: [["vecteurs-espace", "Vecteurs de l'espace"], ["droites-plans", "Droites et plans"], ["representation-parametrique", "Représentation paramétrique"], ["produit-scalaire-espace", "Produit scalaire dans l'espace"], ["orthogonalite", "Orthogonalité"], ["distances", "Distances point-plan et point-droite"]],
    skills: [
      ["determiner-representation-parametrique", "Déterminer une représentation paramétrique d'une droite", "representation-parametrique", "moyen", "Système paramétrique exact"],
      ["calculer-produit-scalaire", "Calculer un produit scalaire dans l'espace", "produit-scalaire-espace", "facile", "Valeur exacte"],
      ["etudier-orthogonalite", "Étudier l'orthogonalité d'une droite et d'un plan", "orthogonalite", "moyen", "Argument vectoriel correct"],
      ["determiner-intersection", "Déterminer l'intersection d'une droite et d'un plan", "droites-plans", "difficile", "Point d'intersection exact ou parallélisme démontré"],
      ["calculer-distance-point-plan", "Calculer la distance d'un point à un plan", "distances", "difficile", "Distance exacte avec formule justifiée"],
    ],
    prerequisites: ["Vecteurs et repérage (Seconde et Première)"],
    methods: ["Vecteur normal à un plan", "Système pour l'intersection"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS", grade: "FR_TERM", slug: "algorithmique", title: "Algorithmique et programmation", domain: "Algorithmique",
    description: "Programmation Python au service des suites, des probabilités et de la recherche de seuil.",
    objectives: ["Écrire un algorithme de seuil", "Simuler une expérience aléatoire", "Traduire un algorithme en Python"],
    notions: [["variables-boucles", "Variables, boucles et tests"], ["fonctions-python", "Fonctions en Python"], ["simulation-aleatoire", "Simulation aléatoire"], ["recherche-seuil", "Recherche de seuil"], ["algorithmes-numeriques", "Algorithmes numériques"]],
    skills: [
      ["ecrire-algorithme-seuil", "Écrire un algorithme de recherche de seuil", "recherche-seuil", "moyen", "Algorithme terminant et seuil correct"],
      ["simuler-experience-aleatoire", "Simuler une expérience aléatoire et interpréter la fréquence", "simulation-aleatoire", "moyen", "Simulation conforme au modèle probabiliste"],
      ["traduire-en-python", "Traduire un algorithme en programme Python", "fonctions-python", "moyen", "Programme exécutable donnant le résultat attendu"],
      ["interpreter-resultat", "Interpréter le résultat d'un algorithme numérique", "algorithmes-numeriques", "facile", "Interprétation conforme aux calculs"],
    ],
    prerequisites: ["Boucles et fonctions (Seconde et Première)"],
    methods: ["Boucle while pour un seuil", "Comparaison fréquence / probabilité"],
    activities: ["campaign", "speed"],
  },
];

export const MATHS_EXPERTES: SeedChapter[] = [
  {
    subject: "FR_MATHS_EXPERTES", grade: "FR_TERM", slug: "nombres-complexes", title: "Nombres complexes", track: "specialite", domain: "Algèbre",
    description: "Formes algébrique, trigonométrique et exponentielle ; équations et interprétation géométrique.",
    objectives: ["Calculer avec les formes algébrique et exponentielle", "Résoudre une équation du second degré à coefficients réels", "Interpréter un complexe géométriquement"],
    notions: [["forme-algebrique", "Forme algébrique"], ["conjugue", "Conjugué"], ["module-argument", "Module et argument"], ["forme-exponentielle", "Forme exponentielle"], ["equation-second-degre", "Équation du second degré"], ["racines-niemes", "Racines n-ièmes"], ["interpretation-geometrique", "Interprétation géométrique"]],
    skills: [
      ["calculer-forme-algebrique", "Calculer sous forme algébrique un quotient de complexes", "forme-algebrique", "moyen", "Résultat exact, partie réelle et imaginaire séparées"],
      ["determiner-module-argument", "Déterminer module et argument d'un complexe", "module-argument", "moyen", "Module exact et argument dans le bon quadrant"],
      ["passer-forme-exponentielle", "Passer de la forme algébrique à la forme exponentielle", "forme-exponentielle", "moyen", "Écriture exacte cohérente avec module et argument"],
      ["resoudre-second-degre", "Résoudre une équation du second degré dans C", "equation-second-degre", "difficile", "Solutions exactes avec discriminant"],
      ["interpreter-geometriquement", "Interpréter un complexe comme point ou transformation du plan", "interpretation-geometrique", "difficile", "Traduction géométrique justifiée"],
    ],
    prerequisites: ["Nombres complexes (Première)", "Trigonométrie"],
    methods: ["Multiplication par le conjugué", "Factorisation par le module"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS_EXPERTES", grade: "FR_TERM", slug: "arithmetique", title: "Arithmétique", track: "specialite", domain: "Algèbre",
    description: "Divisibilité, congruences, PGCD, théorème de Bézout, Gauss et nombres premiers.",
    objectives: ["Raisonner avec les congruences", "Utiliser Bézout et Gauss", "Démontrer une propriété arithmétique"],
    notions: [["divisibilite", "Divisibilité"], ["division-euclidienne", "Division euclidienne"], ["congruences", "Congruences"], ["pgcd", "PGCD"], ["bezout", "Théorème de Bézout"], ["gauss", "Théorème de Gauss"], ["nombres-premiers", "Nombres premiers"], ["fermat", "Petit théorème de Fermat"]],
    skills: [
      ["raisonner-congruences", "Résoudre une équation ou un système de congruences", "congruences", "difficile", "Solutions complètes modulo n"],
      ["calculer-pgcd", "Calculer un PGCD par l'algorithme d'Euclide", "pgcd", "facile", "PGCD exact avec étapes"],
      ["appliquer-bezout", "Déterminer des coefficients de Bézout", "bezout", "difficile", "Couple (u, v) vérifié"],
      ["demontrer-divisibilite", "Démontrer une divisibilité", "divisibilite", "moyen", "Démonstration structurée"],
      ["utiliser-fermat", "Utiliser le petit théorème de Fermat", "fermat", "difficile", "Application correcte avec hypothèse p premier"],
    ],
    prerequisites: ["Arithmétique de base", "Raisonnement par récurrence"],
    methods: ["Algorithme d'Euclide étendu", "Descente infinie"],
    activities: ["campaign"],
  },
  {
    subject: "FR_MATHS_EXPERTES", grade: "FR_TERM", slug: "graphes-et-matrices", title: "Graphes et matrices", track: "specialite", domain: "Algèbre linéaire",
    description: "Graphes, matrices, calcul matriciel et marches aléatoires.",
    objectives: ["Modéliser une situation par un graphe", "Calculer avec des matrices", "Exploiter une puissance de matrice"],
    notions: [["graphe", "Graphe"], ["degre", "Degré d'un sommet"], ["matrice-adjacence", "Matrice d'adjacence"], ["produit-matriciel", "Produit matriciel"], ["puissance-matrice", "Puissance d'une matrice"], ["marche-aleatoire", "Marche aléatoire"]],
    skills: [
      ["modeliser-graphe", "Modéliser une situation par un graphe et sa matrice d'adjacence", "matrice-adjacence", "moyen", "Graphe et matrice cohérents"],
      ["calculer-produit-matriciel", "Calculer un produit de matrices", "produit-matriciel", "moyen", "Produit exact, dimensions compatibles"],
      ["interpreter-puissance", "Interpréter une puissance de matrice d'adjacence", "puissance-matrice", "difficile", "Nombre de chemins de longueur n correctement interprété"],
      ["etudier-marche-aleatoire", "Étudier une marche aléatoire à l'aide d'une suite de matrices", "marche-aleatoire", "difficile", "État probabiliste calculé et interprété"],
    ],
    prerequisites: ["Matrices (Première)", "Suites"],
    methods: ["Matrice d'adjacence et chemins", "Récurrence matricielle"],
    activities: ["campaign"],
  },
];