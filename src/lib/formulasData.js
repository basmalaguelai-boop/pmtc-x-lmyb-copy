// Master Database of Formulas — Maths & SPC — 6ème à Terminale

export const FORMULAS = [
  // ─── MATHÉMATIQUES ───────────────────────────────────────────────────────

  // === 6ème ===
  {
    id: "perimetre-rectangle", subject: "Mathématiques", level: "6ème", chapter: "Géométrie",
    name: "Périmètre du rectangle", latex: "P = 2 \\times (L + l)",
    usage: "Pour calculer le contour d'un rectangle quand on connaît sa longueur et sa largeur.",
    variables: [
      { symbol: "P", desc: "Périmètre", unit: "cm ou m" },
      { symbol: "L", desc: "Longueur", unit: "cm ou m" },
      { symbol: "l", desc: "Largeur", unit: "cm ou m" },
    ],
    anecdote: "Les Égyptiens utilisaient déjà ce calcul 3000 ans avant J.-C. pour délimiter les champs après les crues du Nil !",
    keywords: ["périmètre", "rectangle", "contour"],
  },
  {
    id: "perimetre-cercle", subject: "Mathématiques", level: "6ème", chapter: "Géométrie",
    name: "Périmètre du cercle", latex: "P = 2 \\pi r",
    usage: "Pour calculer la longueur du bord d'un cercle (circonférence) à partir de son rayon.",
    variables: [
      { symbol: "P", desc: "Périmètre (circonférence)", unit: "cm ou m" },
      { symbol: "\\pi", desc: "Pi ≈ 3,14159…", unit: "sans unité" },
      { symbol: "r", desc: "Rayon", unit: "cm ou m" },
    ],
    anecdote: "Archimède calculait π en inscrivant des polygones dans un cercle. Il avait trouvé que π est entre 3,1408 et 3,1429 !",
    keywords: ["périmètre", "cercle", "circonférence", "pi"],
  },
  {
    id: "aire-rectangle", subject: "Mathématiques", level: "6ème", chapter: "Géométrie",
    name: "Aire du rectangle", latex: "A = L \\times l",
    usage: "Quand tu connais la longueur et la largeur et que tu veux l'aire (la surface intérieure).",
    variables: [
      { symbol: "A", desc: "Aire", unit: "cm² ou m²" },
      { symbol: "L", desc: "Longueur", unit: "cm ou m" },
      { symbol: "l", desc: "Largeur", unit: "cm ou m" },
    ],
    anecdote: "La notion d'aire était utilisée par les Babyloniens pour taxer les terres agricoles il y a plus de 4 000 ans.",
    keywords: ["aire", "rectangle", "surface"],
  },
  {
    id: "aire-triangle", subject: "Mathématiques", level: "6ème", chapter: "Géométrie",
    name: "Aire du triangle", latex: "A = \\frac{b \\times h}{2}",
    usage: "Pour calculer la surface d'un triangle : prends la base, multiplie par la hauteur correspondante, divise par 2.",
    variables: [
      { symbol: "A", desc: "Aire", unit: "cm² ou m²" },
      { symbol: "b", desc: "Base", unit: "cm ou m" },
      { symbol: "h", desc: "Hauteur perpendiculaire à la base", unit: "cm ou m" },
    ],
    anecdote: "Cette formule est directement liée au fait qu'un triangle est exactement la moitié d'un rectangle de mêmes dimensions.",
    keywords: ["aire", "triangle", "surface", "base", "hauteur"],
  },
  {
    id: "aire-cercle", subject: "Mathématiques", level: "6ème", chapter: "Géométrie",
    name: "Aire du disque", latex: "A = \\pi r^2",
    usage: "Pour calculer la surface d'un disque (l'intérieur d'un cercle) à partir de son rayon.",
    variables: [
      { symbol: "A", desc: "Aire", unit: "cm² ou m²" },
      { symbol: "\\pi", desc: "Pi ≈ 3,14159", unit: "sans unité" },
      { symbol: "r", desc: "Rayon", unit: "cm ou m" },
    ],
    anecdote: "Archimède a prouvé cette formule vers 250 av. J.-C. en découpant le cercle en tranches infiniment fines !",
    keywords: ["aire", "cercle", "disque", "pi", "rayon"],
  },
  {
    id: "volume-pave-6", subject: "Mathématiques", level: "6ème", chapter: "Volumes",
    name: "Volume du pavé droit (cube)", latex: "V = L \\times l \\times h",
    usage: "Pour calculer le volume d'une boîte rectangulaire ou d'un cube (L=l=h) à partir de ses trois dimensions.",
    variables: [
      { symbol: "V", desc: "Volume", unit: "cm³ ou m³" },
      { symbol: "L", desc: "Longueur", unit: "cm ou m" },
      { symbol: "l", desc: "Largeur", unit: "cm ou m" },
      { symbol: "h", desc: "Hauteur", unit: "cm ou m" },
    ],
    anecdote: "Archimède découvrit le principe du volume par immersion en criant 'Eurêka !' dans son bain.",
    keywords: ["volume", "pavé", "cube", "boîte"],
  },
  {
    id: "proportionnalite-6", subject: "Mathématiques", level: "6ème", chapter: "Proportionnalité",
    name: "Règle de trois (proportionnalité)", latex: "\\frac{a}{b} = \\frac{c}{d} \\Rightarrow a \\times d = b \\times c",
    usage: "Si deux grandeurs sont proportionnelles, le produit en croix permet de trouver une valeur manquante.",
    variables: [
      { symbol: "a, b", desc: "Première paire de valeurs proportionnelles", unit: "variable" },
      { symbol: "c, d", desc: "Deuxième paire de valeurs proportionnelles", unit: "variable" },
    ],
    anecdote: "La règle de trois est utilisée depuis l'Antiquité. On la retrouve dans des papyrus égyptiens datant de 1650 av. J.-C. !",
    keywords: ["proportionnalité", "règle de trois", "produit en croix"],
  },

  // === 5ème ===
  {
    id: "pourcentage", subject: "Mathématiques", level: "5ème", chapter: "Proportionnalité",
    name: "Calcul d'un pourcentage", latex: "\\text{Valeur} = \\frac{p}{100} \\times \\text{Total}",
    usage: "Pour calculer p% d'une valeur totale. Ex : 20% de 150 = (20/100) × 150 = 30.",
    variables: [
      { symbol: "p", desc: "Pourcentage cherché", unit: "%" },
      { symbol: "\\text{Total}", desc: "Valeur de référence (le tout)", unit: "unité quelconque" },
    ],
    anecdote: "Le symbole % vient de l'abréviation italienne 'per cento'. Il est apparu dans des manuscrits du XVe siècle pour les calculs de marchands.",
    keywords: ["pourcentage", "proportion", "taux"],
  },
  {
    id: "vitesse-distance-temps", subject: "Mathématiques", level: "5ème", chapter: "Proportionnalité",
    name: "Vitesse — Distance — Temps", latex: "v = \\frac{d}{t}",
    usage: "Quand tu connais distance et durée, tu trouves la vitesse. Transpose : d = v × t ou t = d / v.",
    variables: [
      { symbol: "v", desc: "Vitesse", unit: "km/h ou m/s" },
      { symbol: "d", desc: "Distance", unit: "km ou m" },
      { symbol: "t", desc: "Temps (durée)", unit: "h ou s" },
    ],
    anecdote: "Galilée fut le premier à mesurer scientifiquement la vitesse en faisant rouler des billes sur des plans inclinés au XVIIe siècle.",
    keywords: ["vitesse", "distance", "temps", "déplacement"],
  },
  {
    id: "aire-parallelogramme", subject: "Mathématiques", level: "5ème", chapter: "Géométrie",
    name: "Aire du parallélogramme", latex: "A = b \\times h",
    usage: "L'aire d'un parallélogramme est la base multipliée par la hauteur (perpendiculaire à la base).",
    variables: [
      { symbol: "A", desc: "Aire", unit: "cm² ou m²" },
      { symbol: "b", desc: "Base", unit: "cm ou m" },
      { symbol: "h", desc: "Hauteur (perpendiculaire à la base)", unit: "cm ou m" },
    ],
    anecdote: "Un parallélogramme est un rectangle 'penché'. Si on coupe un triangle d'un côté et le recolle de l'autre, on obtient un rectangle de même aire !",
    keywords: ["aire", "parallélogramme", "surface"],
  },
  {
    id: "fraction-operations", subject: "Mathématiques", level: "5ème", chapter: "Fractions",
    name: "Addition & Soustraction de fractions", latex: "\\frac{a}{b} \\pm \\frac{c}{b} = \\frac{a \\pm c}{b}",
    usage: "Pour additionner ou soustraire des fractions de même dénominateur. Si les dénominateurs diffèrent, ramener au même dénominateur d'abord.",
    variables: [
      { symbol: "a, c", desc: "Numérateurs", unit: "entiers" },
      { symbol: "b", desc: "Dénominateur commun", unit: "entier non nul" },
    ],
    anecdote: "Les Égyptiens n'utilisaient que des fractions unitaires (1/n). Pour écrire 3/5 ils devaient l'écrire comme 1/2 + 1/10 !",
    keywords: ["fraction", "addition", "dénominateur"],
  },

  // === 4ème ===
  {
    id: "pythagore", subject: "Mathématiques", level: "4ème", chapter: "Géométrie",
    name: "Théorème de Pythagore", latex: "a^2 + b^2 = c^2",
    usage: "Dans un triangle rectangle, la somme des carrés des deux côtés de l'angle droit est égale au carré de l'hypoténuse.",
    variables: [
      { symbol: "a", desc: "Premier côté de l'angle droit", unit: "cm ou m" },
      { symbol: "b", desc: "Deuxième côté de l'angle droit", unit: "cm ou m" },
      { symbol: "c", desc: "Hypoténuse (côté opposé à l'angle droit)", unit: "cm ou m" },
    ],
    anecdote: "Le théorème était connu des Babyloniens 1 000 ans avant Pythagore ! Une tablette d'argile de 1900 av. J.-C. liste des triplets pythagoriciens.",
    keywords: ["pythagore", "triangle", "rectangle", "hypoténuse"],
  },
  {
    id: "thales-4", subject: "Mathématiques", level: "4ème", chapter: "Géométrie",
    name: "Théorème de Thalès", latex: "\\frac{AM}{AB} = \\frac{AN}{AC} = \\frac{MN}{BC}",
    usage: "Quand deux droites parallèles coupent deux sécantes, les rapports de longueurs correspondants sont égaux.",
    variables: [
      { symbol: "AM, AN, MN", desc: "Segments sur les sécantes et parallèle", unit: "cm ou m" },
      { symbol: "AB, AC, BC", desc: "Segments du triangle complet", unit: "cm ou m" },
    ],
    anecdote: "Thalès de Milet (625–547 av. J.-C.) aurait mesuré la hauteur de la pyramide de Khéops en comparant son ombre à celle d'un bâton !",
    keywords: ["Thalès", "parallèle", "proportion", "triangle"],
  },
  {
    id: "identite-a2b2", subject: "Mathématiques", level: "4ème", chapter: "Calcul littéral",
    name: "Identité remarquable (a+b)²", latex: "(a+b)^2 = a^2 + 2ab + b^2",
    usage: "Pour développer rapidement le carré d'une somme sans faire de calcul intermédiaire.",
    variables: [
      { symbol: "a", desc: "Premier terme", unit: "sans unité" },
      { symbol: "b", desc: "Deuxième terme", unit: "sans unité" },
    ],
    anecdote: "Ces identités sont utilisées depuis Al-Khwarizmi (IXe siècle), dont le nom a donné le mot 'algorithme' !",
    keywords: ["identité remarquable", "carré", "développement"],
  },
  {
    id: "identite-a-b2", subject: "Mathématiques", level: "4ème", chapter: "Calcul littéral",
    name: "Identité remarquable (a−b)²", latex: "(a-b)^2 = a^2 - 2ab + b^2",
    usage: "Pour développer le carré d'une différence de deux termes.",
    variables: [
      { symbol: "a", desc: "Premier terme", unit: "sans unité" },
      { symbol: "b", desc: "Deuxième terme", unit: "sans unité" },
    ],
    anecdote: "Viète au XVIe siècle fut l'un des premiers à utiliser des lettres pour les inconnues, rendant ces formules générales possibles.",
    keywords: ["identité remarquable", "carré", "différence"],
  },
  {
    id: "identite-produit", subject: "Mathématiques", level: "4ème", chapter: "Calcul littéral",
    name: "Identité remarquable (a+b)(a−b)", latex: "(a+b)(a-b) = a^2 - b^2",
    usage: "Pour factoriser ou développer le produit d'une somme et d'une différence identiques.",
    variables: [
      { symbol: "a", desc: "Premier terme", unit: "sans unité" },
      { symbol: "b", desc: "Deuxième terme", unit: "sans unité" },
    ],
    anecdote: "Ex : 99 × 101 = (100−1)(100+1) = 10 000 − 1 = 9 999. Pratique pour les calculs mentaux !",
    keywords: ["identité remarquable", "différence de carrés", "factorisation"],
  },
  {
    id: "equation-1er-degre", subject: "Mathématiques", level: "4ème", chapter: "Équations",
    name: "Équation du 1er degré", latex: "ax + b = 0 \\Rightarrow x = -\\frac{b}{a}",
    usage: "Pour résoudre une équation du 1er degré : isole x en transposant b de l'autre côté et en divisant par a.",
    variables: [
      { symbol: "a", desc: "Coefficient de x (a ≠ 0)", unit: "sans unité" },
      { symbol: "b", desc: "Terme constant", unit: "sans unité" },
      { symbol: "x", desc: "Inconnue à trouver", unit: "sans unité" },
    ],
    anecdote: "Le mot 'équation' vient du latin 'aequatio' (égalité). Les mathématiciens arabes du IXe siècle ont systématisé leur résolution.",
    keywords: ["équation", "premier degré", "inconnue"],
  },

  // === 3ème ===
  {
    id: "equation-second-degre", subject: "Mathématiques", level: "3ème", chapter: "Équations",
    name: "Discriminant et équation du 2nd degré", latex: "\\Delta = b^2 - 4ac \\quad \\Rightarrow \\quad x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}",
    usage: "Pour résoudre ax²+bx+c=0 : calcule Δ. Si Δ>0 : 2 solutions. Si Δ=0 : 1 solution. Si Δ<0 : pas de solution réelle.",
    variables: [
      { symbol: "a", desc: "Coefficient du terme x²", unit: "sans unité" },
      { symbol: "b", desc: "Coefficient du terme x", unit: "sans unité" },
      { symbol: "c", desc: "Terme constant", unit: "sans unité" },
      { symbol: "\\Delta", desc: "Discriminant", unit: "sans unité" },
    ],
    anecdote: "Al-Khwarizmi résolvait déjà les équations du 2nd degré en 820 dans 'Al-jabr'. Le mot 'algèbre' vient de là !",
    keywords: ["discriminant", "équation", "second degré", "racine", "delta"],
  },
  {
    id: "theoreme-thales", subject: "Mathématiques", level: "3ème", chapter: "Géométrie",
    name: "Théorème de Thalès (réciproque)", latex: "\\frac{AM}{AB} = \\frac{AN}{AC} = \\frac{MN}{BC}",
    usage: "Quand deux droites parallèles coupent deux sécantes, les rapports de longueurs correspondants sont égaux.",
    variables: [
      { symbol: "AM, AN, MN", desc: "Segments sur les sécantes et la droite parallèle", unit: "cm ou m" },
      { symbol: "AB, AC, BC", desc: "Segments correspondants du triangle", unit: "cm ou m" },
    ],
    anecdote: "Thalès de Milet (625–547 av. J.-C.) aurait mesuré la hauteur de la pyramide de Khéops en comparant son ombre à celle d'un bâton !",
    keywords: ["Thalès", "parallèle", "proportion", "sécante"],
  },
  {
    id: "trigonometrie", subject: "Mathématiques", level: "3ème", chapter: "Trigonométrie",
    name: "Trigonométrie — SOH CAH TOA",
    latex: "\\sin\\theta = \\frac{\\text{opp}}{\\text{hyp}}, \\quad \\cos\\theta = \\frac{\\text{adj}}{\\text{hyp}}, \\quad \\tan\\theta = \\frac{\\text{opp}}{\\text{adj}}",
    usage: "Dans un triangle rectangle, pour trouver un angle ou un côté en connaissant deux des trois éléments.",
    variables: [
      { symbol: "\\theta", desc: "Angle considéré", unit: "degrés (°)" },
      { symbol: "\\text{opp}", desc: "Côté opposé à θ", unit: "cm ou m" },
      { symbol: "\\text{adj}", desc: "Côté adjacent à θ", unit: "cm ou m" },
      { symbol: "\\text{hyp}", desc: "Hypoténuse", unit: "cm ou m" },
    ],
    anecdote: "Le mot 'sinus' vient d'une traduction latine erronée d'un mot arabe. Le traducteur a confondu 'jiba' (corde) avec 'jaib' (poche) !",
    keywords: ["trigonométrie", "sinus", "cosinus", "tangente", "angle"],
  },
  {
    id: "probabilite-simple", subject: "Mathématiques", level: "3ème", chapter: "Probabilités",
    name: "Probabilité d'un événement", latex: "P(A) = \\frac{\\text{Nombre de cas favorables}}{\\text{Nombre de cas possibles}}",
    usage: "Pour calculer la probabilité d'un événement dans une expérience aléatoire à équiprobabilité.",
    variables: [
      { symbol: "P(A)", desc: "Probabilité de l'événement A", unit: "sans unité (entre 0 et 1)" },
    ],
    anecdote: "Pascal et Fermat ont fondé le calcul des probabilités en 1654 en correspondant sur un problème de jeu de dés !",
    keywords: ["probabilité", "événement", "aléatoire", "favorable"],
  },

  // === 2nde ===
  {
    id: "fonction-affine", subject: "Mathématiques", level: "2nde", chapter: "Fonctions",
    name: "Fonction affine", latex: "f(x) = mx + p",
    usage: "Représente une droite. m est la pente (si m>0 : monte, si m<0 : descend). p est l'ordonnée à l'origine.",
    variables: [
      { symbol: "m", desc: "Coefficient directeur (pente)", unit: "sans unité" },
      { symbol: "p", desc: "Ordonnée à l'origine", unit: "sans unité" },
      { symbol: "x", desc: "Variable", unit: "sans unité" },
    ],
    anecdote: "René Descartes inventa le repère cartésien (x,y) en 1637. La légende dit qu'il eut l'idée en observant une mouche sur le plafond de sa chambre !",
    keywords: ["fonction affine", "droite", "pente", "coefficient directeur"],
  },
  {
    id: "fonction-carre", subject: "Mathématiques", level: "2nde", chapter: "Fonctions",
    name: "Fonction carré (parabole)", latex: "f(x) = x^2",
    usage: "Parabole symétrique par rapport à l'axe des ordonnées. Minimum en (0,0). Croissante sur [0;+∞), décroissante sur (-∞;0].",
    variables: [
      { symbol: "x", desc: "Variable réelle", unit: "sans unité" },
      { symbol: "f(x)", desc: "Image de x", unit: "sans unité" },
    ],
    anecdote: "La parabole est la trajectoire d'un projectile (sans frottement). Les paraboles sont aussi utilisées dans les antennes satellite et les phares de voiture !",
    keywords: ["parabole", "carré", "fonction", "courbe"],
  },
  {
    id: "vecteurs-norme", subject: "Mathématiques", level: "2nde", chapter: "Géométrie vectorielle",
    name: "Norme d'un vecteur", latex: "\\|\\vec{u}\\| = \\sqrt{x^2 + y^2}",
    usage: "Pour calculer la longueur (norme) d'un vecteur de coordonnées (x, y).",
    variables: [
      { symbol: "\\|\\vec{u}\\|", desc: "Norme du vecteur", unit: "unité de longueur" },
      { symbol: "x, y", desc: "Coordonnées du vecteur", unit: "sans unité" },
    ],
    anecdote: "La notion de vecteur fut développée par Hamilton en 1843. Il grava la formule des quaternions sur un pont à Dublin tellement il était excité par sa découverte !",
    keywords: ["vecteur", "norme", "distance", "coordonnées"],
  },
  {
    id: "trig-identite-2nde", subject: "Mathématiques", level: "2nde", chapter: "Trigonométrie",
    name: "Identité trigonométrique fondamentale", latex: "\\sin^2(x) + \\cos^2(x) = 1",
    usage: "Relation fondamentale toujours vraie pour tout angle x. Permet de passer de sin à cos et vice versa.",
    variables: [
      { symbol: "\\sin(x)", desc: "Sinus de l'angle x", unit: "sans unité" },
      { symbol: "\\cos(x)", desc: "Cosinus de l'angle x", unit: "sans unité" },
    ],
    anecdote: "Cette identité découle directement du théorème de Pythagore appliqué au cercle unité. C'est pourquoi on l'appelle parfois 'Pythagore trigonométrique' !",
    keywords: ["trigonométrie", "identité", "sinus", "cosinus", "cercle unité"],
  },
  {
    id: "volume-pave", subject: "Mathématiques", level: "2nde", chapter: "Géométrie dans l'espace",
    name: "Volume du pavé droit", latex: "V = L \\times l \\times h",
    usage: "Pour calculer le volume d'un parallélépipède rectangle (une boîte) à partir de ses trois dimensions.",
    variables: [
      { symbol: "V", desc: "Volume", unit: "cm³ ou m³" },
      { symbol: "L", desc: "Longueur", unit: "cm ou m" },
      { symbol: "l", desc: "Largeur", unit: "cm ou m" },
      { symbol: "h", desc: "Hauteur", unit: "cm ou m" },
    ],
    anecdote: "Archimède découvrit le principe du volume par immersion en criant 'Eurêka !' dans son bain.",
    keywords: ["volume", "pavé", "parallélépipède"],
  },
  {
    id: "volume-sphere", subject: "Mathématiques", level: "2nde", chapter: "Géométrie dans l'espace",
    name: "Volume de la sphère", latex: "V = \\frac{4}{3} \\pi r^3",
    usage: "Pour calculer le volume d'une sphère (une boule) à partir de son rayon.",
    variables: [
      { symbol: "V", desc: "Volume", unit: "cm³ ou m³" },
      { symbol: "r", desc: "Rayon", unit: "cm ou m" },
      { symbol: "\\pi", desc: "Pi ≈ 3,14159", unit: "sans unité" },
    ],
    anecdote: "Archimède était si fier de cette formule qu'il demanda qu'on grave une sphère inscrite dans un cylindre sur sa tombe !",
    keywords: ["volume", "sphère", "boule", "rayon"],
  },

  // === 1ère ===
  {
    id: "discriminant-1ere", subject: "Mathématiques", level: "1ère", chapter: "Second degré",
    name: "Discriminant — second degré", latex: "\\Delta = b^2 - 4ac",
    usage: "Pour résoudre ax²+bx+c=0. Δ>0 → 2 racines réelles ; Δ=0 → 1 racine double ; Δ<0 → pas de racine réelle.",
    variables: [
      { symbol: "\\Delta", desc: "Discriminant", unit: "sans unité" },
      { symbol: "a", desc: "Coefficient de x²", unit: "sans unité" },
      { symbol: "b", desc: "Coefficient de x", unit: "sans unité" },
      { symbol: "c", desc: "Terme constant", unit: "sans unité" },
    ],
    anecdote: "La formule quadratique a été découverte indépendamment par des mathématiciens indiens, arabes et européens sur plus de 1000 ans !",
    keywords: ["discriminant", "second degré", "racines", "delta"],
  },
  {
    id: "derivee-puissance", subject: "Mathématiques", level: "1ère", chapter: "Dérivation",
    name: "Dérivée de xⁿ", latex: "f(x) = x^n \\Rightarrow f'(x) = n \\cdot x^{n-1}",
    usage: "Pour dériver une fonction puissance. Ex : si f(x) = x³, alors f'(x) = 3x².",
    variables: [
      { symbol: "n", desc: "L'exposant (un réel)", unit: "sans unité" },
      { symbol: "f'(x)", desc: "La dérivée de f", unit: "sans unité" },
    ],
    anecdote: "Newton et Leibniz ont inventé le calcul différentiel indépendamment au XVIIe siècle, provoquant l'une des plus grandes querelles de priorité de l'histoire des sciences !",
    keywords: ["dérivée", "puissance", "calcul différentiel"],
  },
  {
    id: "derivee-produit", subject: "Mathématiques", level: "1ère", chapter: "Dérivation",
    name: "Dérivée d'un produit", latex: "(uv)' = u'v + uv'",
    usage: "Pour dériver le produit de deux fonctions u(x) et v(x).",
    variables: [
      { symbol: "u", desc: "Première fonction", unit: "sans unité" },
      { symbol: "v", desc: "Deuxième fonction", unit: "sans unité" },
      { symbol: "u', v'", desc: "Dérivées respectives", unit: "sans unité" },
    ],
    anecdote: "Leibniz nota la dérivée 'dy/dx', une notation encore utilisée aujourd'hui. Newton utilisait un point au-dessus : ẋ.",
    keywords: ["dérivée", "produit", "règle du produit"],
  },
  {
    id: "suite-arithmetique", subject: "Mathématiques", level: "1ère", chapter: "Suites",
    name: "Suite arithmétique", latex: "u_n = u_0 + n \\cdot r",
    usage: "Pour trouver le terme de rang n d'une suite arithmétique (où l'on ajoute toujours la même valeur r).",
    variables: [
      { symbol: "u_n", desc: "Terme de rang n", unit: "sans unité" },
      { symbol: "u_0", desc: "Premier terme", unit: "sans unité" },
      { symbol: "r", desc: "Raison (valeur ajoutée à chaque étape)", unit: "sans unité" },
      { symbol: "n", desc: "Rang du terme", unit: "entier ≥ 0" },
    ],
    anecdote: "Le jeune Gauss (9 ans) épata son professeur en calculant la somme 1+2+…+100 en quelques secondes en trouvant intuitivement cette formule !",
    keywords: ["suite", "arithmétique", "raison", "terme"],
  },
  {
    id: "suite-geometrique", subject: "Mathématiques", level: "1ère", chapter: "Suites",
    name: "Suite géométrique", latex: "u_n = u_0 \\times q^n",
    usage: "Pour trouver le terme de rang n d'une suite géométrique (où l'on multiplie toujours par la même valeur q).",
    variables: [
      { symbol: "u_n", desc: "Terme de rang n", unit: "sans unité" },
      { symbol: "u_0", desc: "Premier terme", unit: "sans unité" },
      { symbol: "q", desc: "Raison (facteur multiplicatif)", unit: "sans unité" },
      { symbol: "n", desc: "Rang du terme", unit: "entier ≥ 0" },
    ],
    anecdote: "Les intérêts composés bancaires suivent une suite géométrique. Einstein aurait dit que les intérêts composés sont 'la huitième merveille du monde' !",
    keywords: ["suite", "géométrique", "raison", "progression"],
  },
  {
    id: "probabilite-conditionnelle", subject: "Mathématiques", level: "1ère", chapter: "Probabilités",
    name: "Probabilité conditionnelle", latex: "P(A|B) = \\frac{P(A \\cap B)}{P(B)}",
    usage: "Probabilité que A se produise sachant que B s'est produit. Utile quand les événements ne sont pas indépendants.",
    variables: [
      { symbol: "P(A|B)", desc: "Probabilité de A sachant B", unit: "sans unité (entre 0 et 1)" },
      { symbol: "P(A \\cap B)", desc: "Probabilité que A et B se produisent ensemble", unit: "sans unité" },
      { symbol: "P(B)", desc: "Probabilité de B (doit être > 0)", unit: "sans unité" },
    ],
    anecdote: "Thomas Bayes, un pasteur anglais du XVIIIe siècle, formula ce théorème. Aujourd'hui, il est utilisé dans les filtres anti-spam et les IA !",
    keywords: ["probabilité", "conditionnelle", "Bayes"],
  },

  // === Terminale ===
  {
    id: "limite-infini", subject: "Mathématiques", level: "Terminale", chapter: "Limites",
    name: "Limite d'une fonction en l'infini", latex: "\\lim_{x \\to +\\infty} \\frac{1}{x} = 0 \\quad ; \\quad \\lim_{x \\to 0^+} \\frac{1}{x} = +\\infty",
    usage: "Pour étudier le comportement d'une fonction quand x tend vers l'infini ou vers une valeur particulière.",
    variables: [
      { symbol: "\\lim", desc: "Opérateur limite", unit: "sans unité" },
      { symbol: "x \\to a", desc: "x tend vers la valeur a", unit: "sans unité" },
    ],
    anecdote: "La notion rigoureuse de limite a été formalisée par Cauchy en 1821 avec les fameux ε-δ. Avant lui, on raisonnait de façon intuitive et parfois fausse !",
    keywords: ["limite", "infini", "asymptote", "comportement"],
  },
  {
    id: "derivee-exp", subject: "Mathématiques", level: "Terminale", chapter: "Exponentielle & Logarithme",
    name: "Dérivée de l'exponentielle", latex: "(e^x)' = e^x \\quad ; \\quad (e^{u(x)})' = u'(x) \\cdot e^{u(x)}",
    usage: "La fonction exponentielle est l'unique fonction égale à sa propre dérivée. Utile pour modéliser la croissance.",
    variables: [
      { symbol: "e", desc: "Constante d'Euler ≈ 2,71828…", unit: "sans unité" },
      { symbol: "u(x)", desc: "Fonction composée", unit: "sans unité" },
      { symbol: "u'(x)", desc: "Dérivée de u", unit: "sans unité" },
    ],
    anecdote: "Euler découvrit la constante e en 1731 en étudiant les intérêts composés. Elle apparaît dans la formule la plus belle des maths : e^(iπ) + 1 = 0 !",
    keywords: ["exponentielle", "dérivée", "Euler", "croissance"],
  },
  {
    id: "derivee-ln", subject: "Mathématiques", level: "Terminale", chapter: "Exponentielle & Logarithme",
    name: "Dérivée du logarithme naturel", latex: "(\\ln x)' = \\frac{1}{x} \\quad ; \\quad (\\ln u)' = \\frac{u'}{u}",
    usage: "Pour dériver ln(x) ou ln(u(x)). Valable pour x > 0.",
    variables: [
      { symbol: "\\ln x", desc: "Logarithme naturel (en base e)", unit: "sans unité" },
      { symbol: "u(x)", desc: "Fonction composée (u > 0)", unit: "sans unité" },
    ],
    anecdote: "Le logarithme fut inventé par Napier en 1614 pour simplifier les calculs astronomiques. Avant les calculatrices, les tables de logarithmes étaient indispensables !",
    keywords: ["logarithme", "dérivée", "ln", "naturel"],
  },
  {
    id: "integrale-primitive", subject: "Mathématiques", level: "Terminale", chapter: "Intégration",
    name: "Intégrale définie (théorème fondamental)", latex: "\\int_a^b f(x)\\,dx = [F(x)]_a^b = F(b) - F(a)",
    usage: "Pour calculer une aire sous une courbe entre a et b, en utilisant la primitive F de f.",
    variables: [
      { symbol: "F(x)", desc: "Primitive de f(x)", unit: "sans unité" },
      { symbol: "a, b", desc: "Bornes d'intégration", unit: "sans unité" },
      { symbol: "f(x)", desc: "Fonction à intégrer", unit: "sans unité" },
    ],
    anecdote: "Newton et Leibniz ont compris que dérivation et intégration sont des opérations inverses. C'est le théorème fondamental de l'analyse, une révolution intellectuelle !",
    keywords: ["intégrale", "primitive", "aire", "théorème fondamental"],
  },
  {
    id: "complexes", subject: "Mathématiques", level: "Terminale", chapter: "Nombres complexes",
    name: "Forme algébrique et module", latex: "z = a + bi \\quad ; \\quad |z| = \\sqrt{a^2 + b^2}",
    usage: "Un nombre complexe a une partie réelle a et une partie imaginaire b. Le module |z| est sa distance à l'origine.",
    variables: [
      { symbol: "a", desc: "Partie réelle de z", unit: "sans unité" },
      { symbol: "b", desc: "Partie imaginaire de z", unit: "sans unité" },
      { symbol: "i", desc: "Unité imaginaire (i² = -1)", unit: "sans unité" },
      { symbol: "|z|", desc: "Module de z", unit: "sans unité" },
    ],
    anecdote: "Cardano utilisa les nombres complexes en 1545 pour résoudre des équations cubiques, bien qu'il les appelât 'sophistiqués et inutiles' !",
    keywords: ["complexe", "imaginaire", "module", "algèbre"],
  },
  {
    id: "complexes-euler", subject: "Mathématiques", level: "Terminale", chapter: "Nombres complexes",
    name: "Forme exponentielle d'Euler", latex: "z = r \\cdot e^{i\\theta} = r(\\cos\\theta + i\\sin\\theta)",
    usage: "Pour représenter un nombre complexe en coordonnées polaires. r est le module, θ est l'argument.",
    variables: [
      { symbol: "r", desc: "Module de z", unit: "sans unité" },
      { symbol: "\\theta", desc: "Argument (angle en radians)", unit: "radians" },
      { symbol: "e^{i\\theta}", desc: "Forme exponentielle d'Euler", unit: "sans unité" },
    ],
    anecdote: "La formule e^(iπ) + 1 = 0 est souvent citée comme la plus belle équation des mathématiques car elle réunit les 5 constantes les plus importantes : e, i, π, 1 et 0.",
    keywords: ["complexe", "Euler", "exponentielle", "argument", "module"],
  },

  // ─── SPC (Sciences Physiques & Chimiques) ────────────────────────────────

  // === 6ème ===
  {
    id: "conversion-longueur", subject: "SPC", level: "6ème", chapter: "Mesures et unités",
    name: "Tableau de conversion des longueurs", latex: "1 \\text{ m} = 10 \\text{ dm} = 100 \\text{ cm} = 1000 \\text{ mm}",
    usage: "Pour convertir entre mètre, décimètre, centimètre et millimètre. Multiplie par 10 à chaque descente d'unité.",
    variables: [
      { symbol: "m", desc: "Mètre — unité de base SI", unit: "m" },
      { symbol: "dm", desc: "Décimètre = 0,1 m", unit: "dm" },
      { symbol: "cm", desc: "Centimètre = 0,01 m", unit: "cm" },
      { symbol: "mm", desc: "Millimètre = 0,001 m", unit: "mm" },
    ],
    anecdote: "Le mètre fut défini en 1791 comme 1/10 000 000 de la distance du pôle Nord à l'équateur. Aujourd'hui, il est défini par la vitesse de la lumière !",
    keywords: ["conversion", "longueur", "mètre", "centimètre"],
  },

  // === 5ème SPC ===
  {
    id: "vitesse-spc-5", subject: "SPC", level: "5ème", chapter: "Mouvement",
    name: "Vitesse moyenne", latex: "v = \\frac{d}{t}",
    usage: "Pour calculer la vitesse moyenne d'un objet sur une distance d parcourue en un temps t.",
    variables: [
      { symbol: "v", desc: "Vitesse moyenne", unit: "m/s ou km/h" },
      { symbol: "d", desc: "Distance parcourue", unit: "m ou km" },
      { symbol: "t", desc: "Durée", unit: "s ou h" },
    ],
    anecdote: "Galilée fut le premier à mesurer scientifiquement la vitesse en faisant rouler des billes sur des plans inclinés !",
    keywords: ["vitesse", "distance", "temps", "mouvement", "déplacement"],
  },
  {
    id: "poids-5eme", subject: "SPC", level: "5ème", chapter: "Forces",
    name: "Poids d'un objet", latex: "P = m \\times g",
    usage: "Le poids est la force exercée par la Terre sur un objet. g ≈ 10 N/kg sur Terre.",
    variables: [
      { symbol: "P", desc: "Poids", unit: "Newton (N)" },
      { symbol: "m", desc: "Masse", unit: "kg" },
      { symbol: "g", desc: "Intensité de la pesanteur (≈ 10 N/kg)", unit: "N/kg" },
    ],
    anecdote: "Sur la Lune, g = 1,6 N/kg. Les astronautes d'Apollo bondissaient comme des kangourous ! Leur masse restait la même, mais leur poids était 6 fois plus faible.",
    keywords: ["poids", "masse", "gravité", "pesanteur", "force"],
  },
  {
    id: "masse-volumique", subject: "SPC", level: "5ème", chapter: "Propriétés de la matière",
    name: "Masse volumique", latex: "\\rho = \\frac{m}{V}",
    usage: "Pour calculer la masse volumique d'un corps homogène à partir de sa masse et de son volume.",
    variables: [
      { symbol: "\\rho", desc: "Masse volumique (rho)", unit: "g/cm³ ou kg/m³" },
      { symbol: "m", desc: "Masse", unit: "g ou kg" },
      { symbol: "V", desc: "Volume", unit: "cm³ ou m³" },
    ],
    anecdote: "L'eau a une masse volumique de 1 g/cm³. C'est Archimède qui découvrit comment la mesurer avec son fameux bain !",
    keywords: ["masse volumique", "densité", "masse", "volume"],
  },

  // === 4ème SPC ===
  {
    id: "ec-4eme", subject: "SPC", level: "4ème", chapter: "Énergie",
    name: "Énergie cinétique", latex: "E_c = \\frac{1}{2} m v^2",
    usage: "Pour calculer l'énergie de mouvement d'un objet en fonction de sa masse et sa vitesse.",
    variables: [
      { symbol: "E_c", desc: "Énergie cinétique", unit: "Joule (J)" },
      { symbol: "m", desc: "Masse", unit: "kg" },
      { symbol: "v", desc: "Vitesse", unit: "m/s" },
    ],
    anecdote: "C'est pour ça qu'un accident à 120 km/h est 4× plus violent qu'à 60 km/h : la vitesse est au carré !",
    keywords: ["énergie cinétique", "vitesse", "masse", "mouvement"],
  },
  {
    id: "ep-4eme", subject: "SPC", level: "4ème", chapter: "Énergie",
    name: "Énergie potentielle de pesanteur", latex: "E_p = m \\times g \\times h",
    usage: "Énergie stockée par un objet en hauteur. Elle se convertit en énergie cinétique lors de la chute.",
    variables: [
      { symbol: "E_p", desc: "Énergie potentielle", unit: "Joule (J)" },
      { symbol: "m", desc: "Masse", unit: "kg" },
      { symbol: "g", desc: "Gravité (≈ 10 m/s²)", unit: "m/s²" },
      { symbol: "h", desc: "Hauteur", unit: "m" },
    ],
    anecdote: "C'est le principe des centrales hydroélectriques ! L'eau stockée en hauteur possède une énergie potentielle qui se transforme en électricité.",
    keywords: ["énergie potentielle", "pesanteur", "hauteur", "mécanique"],
  },
  {
    id: "puissance-4eme", subject: "SPC", level: "4ème", chapter: "Énergie",
    name: "Puissance", latex: "P = \\frac{E}{t}",
    usage: "La puissance est la quantité d'énergie transférée par unité de temps.",
    variables: [
      { symbol: "P", desc: "Puissance", unit: "Watt (W)" },
      { symbol: "E", desc: "Énergie", unit: "Joule (J)" },
      { symbol: "t", desc: "Durée", unit: "seconde (s)" },
    ],
    anecdote: "Un humain au repos consomme environ 80 W. Une ampoule LED consomme 10 W. Un athlète peut produire 1 000 W en sprint !",
    keywords: ["puissance", "énergie", "temps", "watt"],
  },
  {
    id: "chaleur-4eme", subject: "SPC", level: "4ème", chapter: "Thermique",
    name: "Chaleur et capacité thermique", latex: "Q = m \\times c \\times \\Delta T",
    usage: "Pour calculer la quantité de chaleur nécessaire pour faire varier la température d'un objet de ΔT degrés.",
    variables: [
      { symbol: "Q", desc: "Chaleur échangée", unit: "Joule (J)" },
      { symbol: "m", desc: "Masse", unit: "kg" },
      { symbol: "c", desc: "Capacité thermique massique", unit: "J·kg⁻¹·K⁻¹" },
      { symbol: "\\Delta T", desc: "Variation de température", unit: "°C ou K" },
    ],
    anecdote: "L'eau a une capacité thermique très élevée (4 186 J·kg⁻¹·K⁻¹). C'est pour ça que la mer met du temps à se réchauffer... et à se refroidir !",
    keywords: ["chaleur", "température", "capacité thermique", "thermique"],
  },
  {
    id: "ohm-4eme", subject: "SPC", level: "4ème", chapter: "Électricité",
    name: "Loi d'Ohm", latex: "U = R \\times I",
    usage: "La tension aux bornes d'un conducteur ohmique est proportionnelle à l'intensité qui le traverse.",
    variables: [
      { symbol: "U", desc: "Tension", unit: "Volt (V)" },
      { symbol: "R", desc: "Résistance", unit: "Ohm (Ω)" },
      { symbol: "I", desc: "Intensité", unit: "Ampère (A)" },
    ],
    anecdote: "Georg Ohm fut d'abord moqué par ses collègues. Sa loi fut rejetée pendant des années avant d'être reconnue universellement !",
    keywords: ["Ohm", "tension", "résistance", "intensité", "électricité"],
  },
  {
    id: "indice-refraction", subject: "SPC", level: "4ème", chapter: "Optique",
    name: "Loi de Snell-Descartes (réfraction)", latex: "n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2",
    usage: "Décrit comment la lumière change de direction quand elle passe d'un milieu à un autre.",
    variables: [
      { symbol: "n_1", desc: "Indice du premier milieu", unit: "sans unité" },
      { symbol: "n_2", desc: "Indice du deuxième milieu", unit: "sans unité" },
      { symbol: "\\theta_1", desc: "Angle d'incidence", unit: "degrés (°)" },
      { symbol: "\\theta_2", desc: "Angle de réfraction", unit: "degrés (°)" },
    ],
    anecdote: "Descartes et Snell ont découvert cette loi indépendamment au XVIIe siècle. Ibn al-Haytham l'avait partiellement formulée en 1015 !",
    keywords: ["réfraction", "Snell", "optique", "indice", "lumière"],
  },

  // === 3ème ===
  {
    id: "loi-ohm", subject: "SPC", level: "3ème", chapter: "Électricité",
    name: "Loi d'Ohm", latex: "U = R \\times I",
    usage: "Dans un circuit électrique, la tension aux bornes d'un dipôle ohmique est proportionnelle à l'intensité.",
    variables: [
      { symbol: "U", desc: "Tension (différence de potentiel)", unit: "Volt (V)" },
      { symbol: "R", desc: "Résistance", unit: "Ohm (Ω)" },
      { symbol: "I", desc: "Intensité du courant", unit: "Ampère (A)" },
    ],
    anecdote: "Georg Ohm publia sa loi en 1827. Elle fut d'abord rejetée par la communauté scientifique ! Il fut reconnu seulement en 1841 avec la médaille Copley.",
    keywords: ["Ohm", "tension", "résistance", "intensité", "électricité"],
  },
  {
    id: "puissance-electrique", subject: "SPC", level: "3ème", chapter: "Électricité",
    name: "Puissance électrique", latex: "P = U \\times I",
    usage: "Pour calculer la puissance consommée par un appareil électrique.",
    variables: [
      { symbol: "P", desc: "Puissance", unit: "Watt (W)" },
      { symbol: "U", desc: "Tension", unit: "Volt (V)" },
      { symbol: "I", desc: "Intensité", unit: "Ampère (A)" },
    ],
    anecdote: "James Watt (1736–1819) n'a pas inventé la machine à vapeur, mais il l'a tellement améliorée que son nom est devenu l'unité de puissance !",
    keywords: ["puissance", "électrique", "watt", "énergie"],
  },
  {
    id: "energie-cinetique", subject: "SPC", level: "3ème", chapter: "Mécanique",
    name: "Énergie cinétique", latex: "E_c = \\frac{1}{2} m v^2",
    usage: "Pour calculer l'énergie de mouvement d'un objet.",
    variables: [
      { symbol: "E_c", desc: "Énergie cinétique", unit: "Joule (J)" },
      { symbol: "m", desc: "Masse de l'objet", unit: "kg" },
      { symbol: "v", desc: "Vitesse de l'objet", unit: "m/s" },
    ],
    anecdote: "C'est pour cette raison que l'énergie d'impact d'une voiture à 120 km/h est 4 fois plus grande qu'à 60 km/h ! La vitesse est au carré.",
    keywords: ["énergie cinétique", "vitesse", "masse", "mouvement"],
  },

  // === 2nde ===
  {
    id: "concentration-molaire", subject: "SPC", level: "2nde", chapter: "Chimie des solutions",
    name: "Concentration molaire", latex: "C = \\frac{n}{V}",
    usage: "Pour calculer la concentration d'une solution : combien de moles de soluté sont dissoutes dans un litre.",
    variables: [
      { symbol: "C", desc: "Concentration molaire", unit: "mol/L" },
      { symbol: "n", desc: "Quantité de matière", unit: "mol" },
      { symbol: "V", desc: "Volume de la solution", unit: "L" },
    ],
    anecdote: "La mole (6,022 × 10²³ entités) fut nommée en l'honneur d'Avogadro. Ce nombre relie le monde microscopique (atomes) au monde macroscopique (grammes) !",
    keywords: ["concentration", "molaire", "mole", "solution"],
  },
  {
    id: "loi-gravitation", subject: "SPC", level: "2nde", chapter: "Mécanique",
    name: "Poids et gravité", latex: "P = m \\times g",
    usage: "Pour calculer le poids d'un objet sur Terre (g ≈ 9,8 N/kg) ou sur d'autres planètes.",
    variables: [
      { symbol: "P", desc: "Poids", unit: "Newton (N)" },
      { symbol: "m", desc: "Masse", unit: "kg" },
      { symbol: "g", desc: "Accélération gravitationnelle", unit: "N/kg ou m/s²" },
    ],
    anecdote: "Sur la Lune, g = 1,6 m/s². C'est pourquoi les astronautes d'Apollo bondissaient ! Ils pesaient 6 fois moins mais leur masse restait identique.",
    keywords: ["poids", "gravité", "masse", "Newton"],
  },

  // === 1ère ===
  {
    id: "ondes-lumiere", subject: "SPC", level: "1ère", chapter: "Ondes",
    name: "Relation onde — longueur d'onde", latex: "c = \\lambda \\times f",
    usage: "Relation entre la vitesse de la lumière, la longueur d'onde et la fréquence d'une onde électromagnétique.",
    variables: [
      { symbol: "c", desc: "Vitesse de la lumière (3 × 10⁸ m/s)", unit: "m/s" },
      { symbol: "\\lambda", desc: "Longueur d'onde (lambda)", unit: "m ou nm" },
      { symbol: "f", desc: "Fréquence", unit: "Hz (hertz)" },
    ],
    anecdote: "Maxwell prédit l'existence des ondes électromagnétiques en 1865 par le calcul pur, avant qu'elles soient confirmées expérimentalement par Hertz en 1888 !",
    keywords: ["onde", "lumière", "fréquence", "longueur d'onde"],
  },
  {
    id: "ph-solution", subject: "SPC", level: "1ère", chapter: "Chimie des solutions",
    name: "pH et concentration en ions H₃O⁺", latex: "pH = -\\log([H_3O^+])",
    usage: "Pour calculer le pH d'une solution acide à partir de sa concentration en ions oxonium.",
    variables: [
      { symbol: "pH", desc: "Potentiel hydrogène", unit: "sans unité (entre 0 et 14)" },
      { symbol: "[H_3O^+]", desc: "Concentration en ions oxonium", unit: "mol/L" },
    ],
    anecdote: "Le concept de pH fut introduit par le chimiste danois Søren Sørensen en 1909 pour standardiser les mesures d'acidité dans les brasseries de bière !",
    keywords: ["pH", "acidité", "ions", "oxonium", "logarithme"],
  },
  {
    id: "loi-newton", subject: "SPC", level: "1ère", chapter: "Mécanique",
    name: "Deuxième loi de Newton", latex: "\\sum \\vec{F} = m \\times \\vec{a}",
    usage: "La résultante des forces appliquées à un objet est égale à sa masse multipliée par son accélération.",
    variables: [
      { symbol: "\\sum\\vec{F}", desc: "Somme des forces (résultante)", unit: "Newton (N)" },
      { symbol: "m", desc: "Masse de l'objet", unit: "kg" },
      { symbol: "\\vec{a}", desc: "Accélération", unit: "m/s²" },
    ],
    anecdote: "Newton formula ses trois lois en 1687 dans les 'Principia Mathematica'. Selon la légende, c'est une pomme tombant d'un arbre qui lui donna l'inspiration.",
    keywords: ["Newton", "force", "accélération", "masse", "mécanique"],
  },

  // === Terminale SPC ===
  {
    id: "energie-potentielle", subject: "SPC", level: "Terminale", chapter: "Mécanique",
    name: "Énergie potentielle de pesanteur", latex: "E_p = m \\times g \\times h",
    usage: "Énergie stockée par un objet en hauteur. Se convertit en énergie cinétique lors de la chute.",
    variables: [
      { symbol: "E_p", desc: "Énergie potentielle", unit: "Joule (J)" },
      { symbol: "m", desc: "Masse", unit: "kg" },
      { symbol: "g", desc: "Gravité (≈ 9,8 m/s²)", unit: "m/s²" },
      { symbol: "h", desc: "Hauteur par rapport à la référence", unit: "m" },
    ],
    anecdote: "La conservation de l'énergie mécanique (Ec + Ep = constante) est l'un des principes les plus puissants de la physique. Elle permet de résoudre des problèmes sans connaître les forces !",
    keywords: ["énergie potentielle", "pesanteur", "hauteur", "mécanique"],
  },
  {
    id: "radioactivite", subject: "SPC", level: "Terminale", chapter: "Nucléaire",
    name: "Loi de décroissance radioactive", latex: "N(t) = N_0 \\times e^{-\\lambda t} = N_0 \\times \\left(\\frac{1}{2}\\right)^{t/t_{1/2}}",
    usage: "Pour calculer le nombre de noyaux radioactifs restants après un temps t. t₁/₂ est la demi-vie.",
    variables: [
      { symbol: "N(t)", desc: "Nombre de noyaux au temps t", unit: "sans unité" },
      { symbol: "N_0", desc: "Nombre de noyaux initial", unit: "sans unité" },
      { symbol: "\\lambda", desc: "Constante radioactive", unit: "s⁻¹" },
      { symbol: "t_{1/2}", desc: "Demi-vie (temps pour que N diminue de moitié)", unit: "s, ans..." },
    ],
    anecdote: "La datation au carbone 14 (demi-vie : 5730 ans) utilise cette loi pour dater des vestiges archéologiques. Elle a révolutionné l'archéologie !",
    keywords: ["radioactivité", "décroissance", "demi-vie", "nucléaire"],
  },
  {
    id: "loi-gaz-parfait", subject: "SPC", level: "Terminale", chapter: "Thermodynamique",
    name: "Loi des gaz parfaits", latex: "PV = nRT",
    usage: "Relation entre pression, volume, quantité de matière et température d'un gaz parfait.",
    variables: [
      { symbol: "P", desc: "Pression", unit: "Pa (Pascal)" },
      { symbol: "V", desc: "Volume", unit: "m³" },
      { symbol: "n", desc: "Quantité de matière", unit: "mol" },
      { symbol: "R", desc: "Constante des gaz parfaits (8,314)", unit: "J·mol⁻¹·K⁻¹" },
      { symbol: "T", desc: "Température absolue", unit: "Kelvin (K)" },
    ],
    anecdote: "Cette loi combine les travaux de Boyle (1662), Charles (1787) et Gay-Lussac (1808). Elle décrit parfaitement les gaz à basse pression et haute température !",
    keywords: ["gaz parfait", "pression", "volume", "température", "thermodynamique"],
  },
  {
    id: "loi-coulomb", subject: "SPC", level: "Terminale", chapter: "Électrostatique",
    name: "Loi de Coulomb", latex: "F = k \\frac{q_1 q_2}{r^2}",
    usage: "Force électrostatique entre deux charges ponctuelles. k = 9 × 10⁹ N·m²·C⁻².",
    variables: [
      { symbol: "F", desc: "Force électrostatique", unit: "Newton (N)" },
      { symbol: "k", desc: "Constante de Coulomb (9 × 10⁹)", unit: "N·m²·C⁻²" },
      { symbol: "q_1, q_2", desc: "Charges électriques", unit: "Coulomb (C)" },
      { symbol: "r", desc: "Distance entre les charges", unit: "m" },
    ],
    anecdote: "La loi de Coulomb (1785) a exactement la même forme mathématique que la gravitation universelle de Newton. Fascinant non ? La nature adore répéter ses motifs !",
    keywords: ["Coulomb", "force électrostatique", "charge", "électricité"],
  },
];

export const SUBJECTS = ["Mathématiques", "SPC"];
export const LEVELS = ["6ème", "5ème", "4ème", "3ème", "2nde", "1ère", "Terminale"];